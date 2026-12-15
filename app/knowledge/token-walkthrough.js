import Script from "next/script";
import "./token-walkthrough.css";

export default function TokenWalkthrough() {
  return (
    <div className="token-lesson">
      <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }} xmlns="http://www.w3.org/2000/svg">
        <symbol id="arrow" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7" /></symbol>
        <symbol id="reset" viewBox="0 0 24 24"><path d="M3 10a9 9 0 1 1 2 8M3 4v6h6" /></symbol>
        <symbol id="play" viewBox="0 0 24 24"><path d="M6 4a1 1 0 0 1 1.5-.8l13 8a1 1 0 0 1 0 1.6l-13 8A1 1 0 0 1 6 20Z" /></symbol>
        <symbol id="pause" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="4" /></symbol>
      </svg>
        <section id="walkthrough" className="walkthrough" aria-label="Interactive token generation walkthrough" hidden>
          <ol className="steps" aria-label="Choose a step">
            <li><button><span>1</span>Tokenize</button></li>
            <li><button><span>2</span>Embed</button></li>
            <li><button><span>3</span>Attention</button></li>
            <li><button><span>4</span>Predict</button></li>
            <li><button><span>5</span>Sample</button></li>
          </ol>
          <div className="stage">
            <div className="lesson" aria-live="polite" aria-atomic="true">
              <p className="eyebrow" id="count"></p>
              <h2 id="heading"></h2>
              <p id="explanation"></p>
              <div className="tip">
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 18c0-4-4-4.3-4-9a7 7 0 1 1 14 0c0 4.7-4 5-4 9ZM10 22h4m-2-4v-6L9.5 10m2.5 2 2.5-2" /></svg>
                <p id="hint"></p>
              </div>
              <a className="tokenizer-link" href="#tokenizer">See how the vocabulary is built ↓</a>
            </div>
            <div className="diagram">
              <div className="prompt">
                <label htmlFor="example">Input prompt</label>
                <div className="select">
                  <select id="example"></select>
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5" /></svg>
                </div>
              </div>
              <div id="illustration"></div>
            </div>
          </div>
          <div className="controls">
            <button id="autoplay"><svg aria-hidden="true"><use href="#play" /></svg><span>Auto-play</span></button>
            <button id="restart" aria-label="Restart walkthrough" title="Restart walkthrough"><svg aria-hidden="true"><use href="#reset" /></svg></button>
            <button id="previous"><svg className="reverse" aria-hidden="true"><use href="#arrow" /></svg>Back</button>
            <button id="next"><span>Next step</span><svg aria-hidden="true"><use href="#arrow" /></svg></button>
          </div>
        </section>
        <noscript>
          <h2>From prompt to prediction</h2>
          <ol>
            <li>A tokenizer splits “The cat sat on the” into pieces and gives each piece a number.</li>
            <li>The model looks up a list of learned numbers called an embedding for each piece.</li>
            <li>Attention lets the model combine information from earlier pieces, such as “cat” and “sat”.</li>
            <li>The model scores possible next tokens. A function called softmax converts those scores into probabilities.</li>
            <li>The model can sample a token such as “ mat” using those probabilities. It adds the token to the text and repeats the process.</li>
          </ol>
        </noscript>

        <section className="tokenizer" id="tokenizer" aria-labelledby="tokenizer-title">
          <h2 id="tokenizer-title">How a tokenizer builds its vocabulary</h2>
          <p>Byte-pair encoding (BPE) learns which pieces of text get their own token IDs. Try the first few merges on <code>sit at that spot</code>, then see how a trained tokenizer encodes a new phrase.</p>
          <ol className="bpe-steps">
            <li>
              <h3>Start with raw text</h3>
              <p>Convert the text to UTF-8 bytes. Each byte starts with an ID from 0 to 255. In this example, <code>t</code> is <code>116</code> and a space is <code>32</code>.</p>
            </li>
            <li>
              <h3>Merge a frequent pair</h3>
              <p>The pair <code>[116, 32]</code> appears three times here. Give it the new ID <code>256</code> and replace each occurrence with that ID. The sequence shrinks from 16 IDs to 13.</p>
              <div className="merge-demo" hidden>
                <p id="merge-status" role="status"></p>
                <p><code id="merge-sequence" aria-label="Current sequence of IDs"></code></p>
                <div className="merge-actions">
                  <button id="merge-next" type="button">Merge next pair</button>
                  <button id="merge-reset" type="button">Reset</button>
                </div>
              </div>
            </li>
            <li>
              <h3>Repeat to build the vocabulary</h3>
              <p>Count adjacent pairs again. A newly created token can now merge with a neighbor. Training repeats until the vocabulary reaches its target size. In GPT-4’s <code>cl100k_base</code> encoding, the ID range runs from 0 to 100,276. Some IDs are unused, so that range has 100,277 slots.</p>
            </li>
            <li>
              <h3>Encode new text with the learned merges</h3>
              <p>The trained tokenizer applies its saved merge rules in rank order and gives the model a flat list of token IDs. In Karpathy’s lecture, one line encodes to 62 tokens. Here’s how the same <code>cl100k_base</code> tokenizer handles small changes to <code>hello world</code>.</p>
              <table className="encoding">
                <thead><tr><th scope="col">Text</th><th scope="col">Token IDs</th></tr></thead>
                <tbody>
                  <tr><td><code>hello world</code></td><td><code>[15339, 1917]</code></td></tr>
                  <tr><td><code>Hello world</code></td><td><code>[9906, 1917]</code></td></tr>
                  <tr><td><code>hello&#32;&#32;world</code></td><td><code>[15339, 220, 1917]</code></td></tr>
                  <tr><td><code>hello world!</code></td><td><code>[15339, 1917, 0]</code></td></tr>
                </tbody>
              </table>
            </li>
          </ol>
          <p className="bpe-source">The model then predicts the next token from that existing vocabulary. <a href="#walkthrough">Return to the generation walkthrough ↑</a></p>
          <figure className="video-reference">
            <iframe
              src="https://www.youtube-nocookie.com/embed/7xTGNNLPyMI?start=467"
              title="Andrej Karpathy explains tokenization in Deep Dive into LLMs like ChatGPT"
              loading="lazy"
              referrerpolicy="strict-origin-when-cross-origin"
              allowFullScreen></iframe>
            <figcaption>Andrej Karpathy explains tokenization in <cite>Deep Dive into LLMs like ChatGPT</cite>. <a href="https://www.youtube.com/watch?v=7xTGNNLPyMI&amp;t=467">Watch on YouTube at 7:47</a>.</figcaption>
          </figure>
        </section>

        <section className="questions" aria-labelledby="questions-title">
          <h2 id="questions-title">Common questions</h2>
          <details>
            <summary>Is a token always a word?</summary>
            <p>A token is one piece of text in a tokenizer’s vocabulary. It can represent a whole word, part of a word, a space or punctuation. For example, the tokenizer used here splits “sunflower” into “sun” and “flower”. Try “The dog wagged its” in the first step to see another split.</p>
          </details>
          <details>
            <summary>Why can the same prompt give different answers?</summary>
            <p>Sampling gives several possible next tokens a chance. Even one different choice changes the context for the next prediction. Lowering a setting called temperature makes high-scoring tokens more likely. Raising it spreads the chances more evenly.</p>
          </details>
          <details>
            <summary>How does the model know when to stop?</summary>
            <p>The model can predict a special end-of-sequence token that tells the generator to stop. An app can also stop generation when the answer reaches a token limit or a particular text sequence.</p>
          </details>
          <details>
            <summary>Where do the numbers in this walkthrough come from?</summary>
            <p>The token IDs come from the <code>cl100k_base</code> encoding in <a href="https://github.com/openai/tiktoken">OpenAI’s tiktoken</a>. Different tokenizers can split text differently. The remaining numbers are simplified examples. The browser samples from four possible endings without calling a live model.</p>
            <p>For more detail, read <a href="https://jalammar.github.io/illustrated-gpt2/">The Illustrated GPT-2</a> or explore <a href="https://huggingface.co/docs/transformers/generation_strategies">Hugging Face’s guide to generation strategies</a>.</p>
          </details>
        </section>
      <Script src="/token-generation.js" />
    </div>
  );
}
