// Token pieces and IDs use cl100k_base. Weights and probabilities are teaching examples.
const examples = [
  {
    tokens: [['The', 791], [' cat', 8415], [' sat', 7731], [' on', 389], [' the', 279]],
    attention: [4, 35, 28, 24, 9],
    clue: '“cat” and “sat” suggest a place where an animal could sit.',
    endings: [[' mat', 5634, 58], [' floor', 6558, 22], [' couch', 27240, 13], [' rug', 29742, 7]]
  },
  {
    tokens: [['The', 791], [' dog', 5679], [' wag', 65425], ['ged', 3640], [' its', 1202]],
    attention: [3, 30, 43, 10, 14],
    clue: '“dog” and “wag” together point to a body part that moves.',
    endings: [[' tail', 9986, 92], [' head', 2010, 4], [' body', 2547, 3], [' ears', 25212, 1]]
  },
  {
    tokens: [['I', 40], [' poured', 44033], [' a', 264], [' cup', 10747], [' of', 315]],
    attention: [7, 35, 5, 43, 10],
    clue: '“poured” and “cup” make a drink a likely continuation.',
    endings: [[' coffee', 11033, 42], [' tea', 15600, 34], [' water', 3090, 16], [' milk', 14403, 8]]
  },
  {
    tokens: [['The', 791], [' sky', 13180], [' is', 374], [' turning', 13353]],
    attention: [6, 42, 13, 39],
    clue: '“sky” and “turning” suggest a change in color or brightness.',
    endings: [[' dark', 6453, 45], [' blue', 6437, 25], [' pink', 18718, 18], [' orange', 19087, 12]]
  }
];

const select = document.querySelector('#example');
const steps = [...document.querySelectorAll('.steps button')];
const illustration = document.querySelector('#illustration');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const autoplay = document.querySelector('#autoplay');
let step = 0;
let timer;
let chosen;

examples.forEach(({ tokens }) => select.add(new Option(tokens.map(([piece]) => piece).join(''))));

function sample(endings) {
  let draw = Math.random() * 100;
  for (const ending of endings) {
    draw -= ending[2];
    if (draw < 0) return ending;
  }
}

function showResult() {
  const [piece, id, probability] = chosen;
  document.querySelector('#result').innerHTML = `
    <p class="sentence">${select.value}<mark>${piece}</mark></p>
    <p class="caption">Token ID ${id} · ${probability}% chance</p>`;
}

function tokenDiagram({ tokens, attention }) {
  const captions = [
    'Token IDs · ␣ represents a space',
    'Example embeddings · first 3 values',
    'Example weights for one attention head'
  ];
  const columns = tokens.map(([piece, id], i) => {
    let values = id;
    if (step === 1) {
      // Fixed illustrative values keep the same token consistent across prompts.
      values = [3, 7, 13].map(n => (Math.sin(id * n) * .9).toFixed(2)).join('<br>');
    } else if (step === 2) {
      values = `<div class="weight"><div style="height:${attention[i] * 2}%"></div></div>${attention[i]}%`;
    }
    return `<div class="column">
      <span class="piece">${piece.replace(' ', '<b>␣</b>')}</span>
      <div class="value">${values}</div>
    </div>`;
  });
  illustration.innerHTML = `
    <div class="tokens">${columns.join('')}</div>
    <p class="caption">${captions[step]}</p>`;
}

function render() {
  const example = examples[select.selectedIndex];
  const { endings, clue } = example;
  const lessons = [
    [
      'Split text into tokens',
      'A tokenizer breaks your prompt into small pieces called tokens. It looks up each piece in its vocabulary and assigns it a number called a token ID.',
      'A token can be a whole word, part of a word, or even a punctuation mark.'
    ],
    [
      'Turn IDs into vectors',
      'For each token ID, the model looks up a list of numbers called an embedding. During training, it learned which tokens tend to appear in similar contexts.',
      'The ID is like a row number in a table. The embedding is the list of values in that row.'
    ],
    [
      'Use the context',
      'At the last position, attention mixes information from the tokens so far. A higher weight gives a token more influence in that mix. The model refines the result over many layers.',
      'In this example, ' + clue
    ],
    [
      'Predict the next token',
      'The model uses the last position’s updated vector to score every token in its vocabulary. A function called softmax turns these scores into probabilities.',
      'Here, “' + endings[0][0].trim() + '” has the best chance at ' + endings[0][2] + '%. A lower-ranked token can still win.'
    ],
    [
      'Choose a token and repeat',
      'Sampling picks a token based on the probabilities. The generator adds its ID to the sequence and decodes it into text. The longer sequence becomes the input for the next prediction.',
      'Sample again to try another draw. The same token can come up more than once.'
    ]
  ];
  steps.forEach((button, i) => {
    if (i === step) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
    button.parentElement.classList.toggle('done', i < step);
  });
  document.querySelector('#count').textContent = `Step 0${step + 1} / 05`;
  document.querySelector('#heading').textContent = lessons[step][0];
  document.querySelector('#explanation').textContent = lessons[step][1];
  document.querySelector('#hint').textContent = lessons[step][2];
  document.querySelector('.tokenizer-link').hidden = step !== 0;
  previous.disabled = step === 0;
  next.querySelector('span').textContent = step === 4 ? 'Start over' : 'Next step';
  next.querySelector('use').setAttribute('href', step === 4 ? '#reset' : '#arrow');

  if (step < 3) {
    tokenDiagram(example);
  } else if (step === 3) {
    illustration.innerHTML = `
      <div class="chart">${endings.map(([piece, , probability]) => `
        <div class="bar"><span>${piece}</span><div><div style="width:${probability}%"></div></div>
        <span>${probability}%</span></div>`).join('')}
      </div>
      <p class="caption">Illustrative probabilities for four possible tokens</p>`;
  } else {
    chosen = sample(endings);
    illustration.innerHTML = `
      <div id="result" aria-live="polite"></div>
      <button id="resample"><svg aria-hidden="true"><use href="#reset"/></svg>Sample again</button>`;
    showResult();
    document.querySelector('#resample').onclick = () => {
      chosen = sample(endings);
      showResult();
    };
  }
}

function setPlaying(playing) {
  clearInterval(timer);
  timer = null;
  if (playing) {
    timer = setInterval(() => {
      step++;
      if (step === 4) setPlaying(false);
      render();
    }, 9000);
  }
  autoplay.querySelector('use').setAttribute('href', playing ? '#pause' : '#play');
  autoplay.querySelector('span').textContent = playing ? 'Pause' : 'Auto-play';
}

function goTo(index) {
  setPlaying(false);
  step = index;
  render();
}

steps.forEach((button, i) => button.onclick = () => goTo(i));
previous.onclick = () => goTo(step - 1);
next.onclick = () => goTo((step + 1) % steps.length);
document.querySelector('#restart').onclick = () => goTo(0);
select.onchange = () => goTo(step);
autoplay.onclick = () => {
  if (step === 4) goTo(0);
  setPlaying(!timer);
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) setPlaying(false);
});
render();
document.querySelector('.walkthrough').hidden = false;

const mergeDemo = document.querySelector('.merge-demo');
const mergeStatus = document.querySelector('#merge-status');
const mergeSequence = document.querySelector('#merge-sequence');
const mergeNext = document.querySelector('#merge-next');
const mergeReset = document.querySelector('#merge-reset');
const initialBytes = [...new TextEncoder().encode('sit at that spot')];
let mergeIds;
let nextTokenId;

function renderMerge(message) {
  mergeStatus.textContent = message;
  mergeSequence.textContent = '[' + mergeIds.join(', ') + ']';
  mergeNext.disabled = nextTokenId === 259;
}

function resetMerges() {
  mergeIds = initialBytes;
  nextTokenId = 256;
  renderMerge('Start with 16 bytes and 256 possible byte values.');
}

mergeNext.onclick = () => {
  const counts = new Map();
  for (let i = 0; i < mergeIds.length - 1; i++) {
    const pair = mergeIds[i] + ', ' + mergeIds[i + 1];
    counts.set(pair, (counts.get(pair) ?? 0) + 1);
  }
  // Map preserves encounter order, so ties favor the first pair in the sequence.
  const [[pair, count]] = [...counts].sort((a, b) => b[1] - a[1]);
  const [left, right] = pair.split(', ').map(Number);
  const merged = [];
  for (let i = 0; i < mergeIds.length; i++) {
    if (mergeIds[i] === left && mergeIds[i + 1] === right) {
      merged.push(nextTokenId);
      i++;
    } else {
      merged.push(mergeIds[i]);
    }
  }
  const rule = 'Merged [' + pair + '] into ' + nextTokenId + ' (' + count + ' ×).';
  mergeIds = merged;
  nextTokenId++;
  const progress = ' ' + mergeIds.length + ' IDs in the sequence, ' + nextTokenId + ' in the vocabulary.';
  renderMerge(rule + progress + (nextTokenId === 259 ? ' Demo complete.' : ''));
  if (mergeNext.disabled) mergeReset.focus({ preventScroll: true });
};
mergeReset.onclick = resetMerges;
resetMerges();
mergeDemo.hidden = false;
