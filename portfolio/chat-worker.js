// The page creates this worker only after the visitor grants consent.
const WIDTH = 64;
const HEAD_WIDTH = 16;
const CONTEXT = 16;
const MAX_NEW_WORDS = 24;
let modelPromise;
let fork;
let latestRequest;

async function loadModel() {
  const response = await fetch('chat-weights.json', {cache: 'no-cache'});
  if (!response.ok) throw new Error('Model download failed');
  const {words, weights} = await response.json();
  for (const [key, data] of Object.entries(weights)) {
    const bytes = Uint8Array.from(atob(data), char => char.charCodeAt(0));
    weights[key] = new Float32Array(bytes.buffer);
  }
  return {words, weights};
}

function add(left, right) {
  return left.map((value, index) => value + right[index]);
}

function linear(input, matrix, bias) {
  return bias.map((sum, row) => {
    const offset = row * input.length;
    for (let i = 0; i < input.length; i++) sum += input[i] * matrix[offset + i];
    return sum;
  });
}

function layerNorm(row, scale, bias) {
  const mean = row.reduce((sum, value) => sum + value, 0) / row.length;
  const variance = row.reduce((sum, value) => sum + (value - mean) ** 2, 0) / row.length;
  const divisor = Math.sqrt(variance + 1e-5);
  return row.map((value, index) => (value - mean) / divisor * scale[index] + bias[index]);
}

function attend(qkv, position) {
  const mixed = new Float32Array(WIDTH);
  for (let head = 0; head < WIDTH; head += HEAD_WIDTH) {
    // Each head can attend only to the current and previous positions.
    const scores = qkv.slice(0, position + 1).map(key => {
      let dot = 0;
      for (let i = head; i < head + HEAD_WIDTH; i++) dot += qkv[position][i] * key[WIDTH + i];
      return dot / Math.sqrt(HEAD_WIDTH);
    });
    const max = Math.max(...scores);
    const exponentials = scores.map(score => Math.exp(score - max));
    const sum = exponentials.reduce((total, value) => total + value, 0);
    exponentials.forEach((value, token) => {
      const probability = value / sum;
      for (let i = head; i < head + HEAD_WIDTH; i++) mixed[i] += probability * qkv[token][2 * WIDTH + i];
    });
  }
  return mixed;
}

function nextLogits(ids, weights) {
  let rows = ids.slice(-CONTEXT).map((id, t) => add(
    weights['tokens.weight'].subarray(id * WIDTH, (id + 1) * WIDTH),
    weights['positions.weight'].subarray(t * WIDTH, (t + 1) * WIDTH)
  ));
  for (let layer = 0; layer < 2; layer++) {
    const block = 'blocks.' + layer + '.';
    const attn = block + 'self_attn.';
    const qkv = rows.map(row => linear(
      layerNorm(row, weights[block + 'norm1.weight'], weights[block + 'norm1.bias']),
      weights[attn + 'in_proj_weight'], weights[attn + 'in_proj_bias']
    ));
    rows = rows.map((row, position) => {
      const attended = add(row, linear(attend(qkv, position), weights[attn + 'out_proj.weight'], weights[attn + 'out_proj.bias']));
      const hidden = linear(
        layerNorm(attended, weights[block + 'norm2.weight'], weights[block + 'norm2.bias']),
        weights[block + 'linear1.weight'], weights[block + 'linear1.bias']
      );
      const activated = hidden.map(x => 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3))));
      return add(attended, linear(activated, weights[block + 'linear2.weight'], weights[block + 'linear2.bias']));
    });
  }
  const last = layerNorm(rows.at(-1), weights['norm.weight'], weights['norm.bias']);
  return linear(last, weights['head.weight'], weights['head.bias']);
}

function topThree(logits, words) {
  // Normalize over the entire vocabulary before selecting the three highest scores.
  const max = Math.max(...logits);
  const exp = Array.from(logits, score => Math.exp(score - max));
  const total = exp.reduce((sum, value) => sum + value, 0);
  return Array.from(logits.keys())
    .sort((a, b) => logits[b] - logits[a] || a - b)
    .slice(0, 3)
    .map(id => ({word: words[id], probability: exp[id] / total}));
}

function lookupWord(token, words) {
  const exact = words.indexOf(token);
  if (exact >= 0) return exact;
  const folded = token.toLowerCase();
  const caseMatch = words.findIndex(word => word.toLowerCase() === folded);
  if (caseMatch >= 0) return caseMatch;
  // Paste-friendly matching keeps internal punctuation in names such as Next.js.
  const clean = word => word.toLowerCase().normalize('NFKC')
    .replace(/^[“”‘’"'(]+|[“”‘’"').,!?;:]+$/gu, '');
  const target = clean(token);
  return target ? words.findIndex(word => clean(word) === target) : -1;
}

function rank(request, model) {
  fork = undefined;
  const {words, weights} = model;
  const ids = [];
  for (const token of request.prompt.trim().split(/\s+/)) {
    const id = lookupWord(token, words);
    if (id < 0) {
      postMessage({type: 'input-error', id: request.id, message: '“' + token + '” is outside my vocabulary. Pick an opening below or edit the phrase.'});
      return;
    }
    ids.push(id);
  }
  const choices = topThree(nextLogits(ids, weights), words);
  fork = {id: request.id, ids, choices};
  postMessage({type: 'choices', id: request.id, prompt: ids.map(id => words[id]).join(' '), choices});
}

function complete(request, model) {
  const {words, weights} = model;
  if (fork?.id !== request.forkId || !fork.choices.some(option => option.word === request.word)) {
    postMessage({type: 'error', id: request.id, message: 'Find the next words again to start a new continuation.'});
    return;
  }
  // The visitor supplies the first new word. Greedy decoding continues from that choice.
  const ids = [...fork.ids, words.indexOf(request.word)];
  for (let count = 1; count < MAX_NEW_WORDS && !/[.!?]$/.test(words[ids.at(-1)]); count++) {
    const scores = nextLogits(ids, weights);
    const next = scores.indexOf(Math.max(...scores));
    ids.push(next);
    postMessage({type: 'word', id: request.id, word: words[next]});
  }
  postMessage({type: 'done', id: request.id});
}

self.onmessage = async ({data: request}) => {
  latestRequest = request.id;
  try {
    const model = await (modelPromise ??= loadModel());
    if (latestRequest !== request.id) return;
    if (request.type === 'rank') rank(request, model);
    if (request.type === 'complete') complete(request, model);
  } catch {
    modelPromise = undefined;
    fork = undefined;
    postMessage({type: 'error', id: request.id, message: 'The local model could not start. Try finding the next words again.'});
  }
};
