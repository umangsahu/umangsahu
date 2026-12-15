"""Run python3 scripts/train_chat.py after editing the public portfolio copy."""
import base64
from html.parser import HTMLParser
import json
from pathlib import Path

import torch
from torch import nn
from torch.nn import functional as F

SITE = Path(__file__).resolve().parents[1] / "portfolio"
WINDOW, WIDTH, HEADS = 16, 64, 4


class PortfolioCopy(HTMLParser):
    """Collect editorial text only inside the four public profile sections."""
    def __init__(self):
        super().__init__()
        self.section = None
        self.capture = None
        self.parts = []
        self.sections = {key: [] for key in ("intro", "about", "work", "experience")}
        self.demo = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get("class", "").split()
        if tag == "section":
            self.section = attrs.get("id")
        if not self.section in self.sections:
            return
        if "api-demo" in classes:
            self.demo = True
        if self.demo or self.capture:
            return
        wanted = tag in ("h1", "h3", "p") or "dates" in classes
        if self.section in ("about", "work") and tag == "li":
            wanted = True
        if wanted:
            self.capture = tag
            self.parts = []

    def handle_data(self, text):
        if self.capture:
            self.parts.append(text)

    def handle_endtag(self, tag):
        if tag == self.capture:
            text = " ".join("".join(self.parts).split())
            if text:
                self.sections[self.section].append(text)
            self.capture = None
        if tag == "article":
            self.demo = False
        if tag == "section":
            self.section = None


class TinyGPT(nn.Module):
    def __init__(self, vocabulary_size):
        super().__init__()
        self.tokens = nn.Embedding(vocabulary_size, WIDTH)
        self.positions = nn.Embedding(WINDOW, WIDTH)
        # A causally masked self-attention block needs no cross-attention.
        self.blocks = nn.ModuleList([
            nn.TransformerEncoderLayer(
                WIDTH, HEADS, dim_feedforward=2 * WIDTH, dropout=0.0,
                activation="gelu", batch_first=True, norm_first=True,
            ) for _ in range(2)
        ])
        self.norm = nn.LayerNorm(WIDTH)
        self.head = nn.Linear(WIDTH, vocabulary_size)
        # True above the diagonal blocks attention to future words.
        self.register_buffer("mask", torch.ones(WINDOW, WINDOW, dtype=torch.bool).triu(1))

    def forward(self, tokens):
        # B = batch, T = sequence length, V = vocabulary size.
        t = tokens.size(1)
        positions = torch.arange(t, device=tokens.device)
        x = self.tokens(tokens) + self.positions(positions)  # (B,T,64)
        for block in self.blocks:
            x = block(x, src_mask=self.mask[:t, :t])  # (B,T,64)
        return self.head(self.norm(x))  # (B,T,V)


def main():
    parser = PortfolioCopy()
    parser.feed((SITE / "index.html").read_text(encoding="utf-8"))
    if not all(parser.sections.values()):
        raise ValueError("A public profile section is missing or empty")
    corpus = " ".join(line for section in parser.sections.values() for line in section)
    tokens = corpus.split()
    words = sorted(set(tokens))
    lookup = {word: i for i, word in enumerate(words)}
    data = torch.tensor([lookup[token] for token in tokens])
    windows = data.unfold(0, WINDOW + 1, 1)
    torch.manual_seed(7)
    torch.set_num_threads(1)
    model = TinyGPT(len(words))
    optimizer = torch.optim.AdamW(model.parameters(), lr=0.003)
    for _ in range(1000):
        batch = windows[torch.randint(len(windows), (24,))]
        logits = model(batch[:, :-1])
        loss = F.cross_entropy(logits.flatten(0, 1), batch[:, 1:].reshape(-1))
        optimizer.zero_grad(set_to_none=True)
        loss.backward()
        optimizer.step()
    weights = {}
    for name, parameter in model.named_parameters():
        raw = parameter.detach().numpy().astype("<f4").tobytes()
        weights[name] = base64.b64encode(raw).decode("ascii")
    output = SITE / "chat-weights.json"
    temporary = output.with_suffix(".tmp")
    temporary.write_text(json.dumps({"words": words, "weights": weights}, separators=(",", ":")))
    temporary.replace(output)
    print(f"Trained on {len(tokens)} portfolio words ({len(words)} unique).")


if __name__ == "__main__":
    main()
