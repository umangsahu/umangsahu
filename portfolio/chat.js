(() => {
  const root = document.getElementById('local-chat');
  const get = id => document.getElementById('chat-' + id);
  const launch = get('launch');
  const panel = get('panel');
  const prompt = get('prompt');
  const sentence = get('sentence');
  const choices = get('choices');
  const stageElements = panel.querySelectorAll('[data-stages]');
  const initialPrompt = prompt.defaultValue;

  let allowed = false;
  let worker;
  let requestId = 0;
  let fork;
  let lastEnding;
  let chosenWord;
  let revealStart;
  let revealedWords;

  function show(stage) {
    root.dataset.stage = stage;
    panel.hidden = stage === 'closed';
    launch.setAttribute('aria-expanded', String(!panel.hidden));
    launch.setAttribute('aria-label', panel.hidden ? 'Open Ask Umang' : 'Close Ask Umang');
    for (const element of stageElements) {
      element.hidden = !element.dataset.stages.split(' ').includes(stage);
    }
  }

  function releaseWorker() {
    requestId++;
    worker?.terminate();
    worker = undefined;
  }

  function resetSentence(text) {
    get('caption').textContent = 'Starting phrase';
    get('prefix').textContent = text;
    get('picked').hidden = true;
    get('picked').textContent = '';
    get('tail').replaceChildren();
  }

  function closeChat() {
    allowed = false;
    releaseWorker();
    fork = lastEnding = undefined;
    prompt.value = initialPrompt;
    choices.replaceChildren();
    resetSentence('');
    get('compare').hidden = true;
    get('compare').open = false;
    get('previous').textContent = '';
    get('live').textContent = '';
    show('closed');
    launch.focus();
  }

  function editPrompt(message = '', invalid = false) {
    // Editing during a run also cancels any unfinished work on the device.
    if (['ranking', 'writing'].includes(root.dataset.stage)) releaseWorker();
    show('editing');
    get('error').hidden = !message;
    get('error').textContent = message;
    prompt.setAttribute('aria-invalid', String(invalid));
    prompt.setAttribute('aria-describedby', message ? 'chat-input-hint chat-error' : 'chat-input-hint');
    prompt.focus();
  }

  function formatProbability(value) {
    const percent = value * 100;
    if (percent < 0.01) return '<0.01%';
    if (percent > 99.9) return '>99.9%';
    return Number(percent.toFixed(percent < 1 ? 2 : 1)) + '%';
  }

  function showChoices(focusWord) {
    resetSentence(fork.prompt);
    choices.replaceChildren();
    let focusTarget;
    for (const {word, probability} of fork.choices) {
      const button = document.createElement('button');
      const token = document.createElement('strong');
      const score = document.createElement('span');
      button.type = 'button';
      token.textContent = word;
      score.textContent = formatProbability(probability);
      button.style.setProperty('--probability', probability);
      button.setAttribute('aria-label', 'Choose ' + word + ', probability ' + score.textContent);
      button.append(token, score);
      button.addEventListener('click', () => chooseWord(word));
      choices.append(button);
      if (word === focusWord) focusTarget = button;
    }
    const focusInside = panel.contains(document.activeElement);
    show('choosing');
    get('live').textContent = 'Three next-word choices ready.';
    if (focusInside) (focusTarget || choices.firstElementChild).focus({preventScroll: true});
  }

  function finish() {
    const text = sentence.textContent;
    const canCompare = Boolean(lastEnding && lastEnding.word !== chosenWord);
    get('compare').hidden = !canCompare;
    get('compare').open = false;
    get('previous').textContent = canCompare ? lastEnding.text : '';
    lastEnding = {word: chosenWord, text};
    show('finished');
    get('live').textContent = 'Model continuation: ' + text;
    if (document.activeElement === sentence) get('rewind').focus({preventScroll: true});
  }

  function acceptReply(reply) {
    if (!allowed || reply.id !== requestId) return;
    switch (reply.type) {
      case 'choices':
        fork = reply;
        prompt.value = reply.prompt;
        showChoices();
        break;
      case 'word': {
        const token = document.createElement('span');
        token.className = 'chat-new-word';
        token.textContent = reply.word;
        const delay = Math.max(0, revealedWords++ * 38 - (performance.now() - revealStart));
        token.style.setProperty('--delay', delay + 'ms');
        get('tail').append(' ', token);
        break;
      }
      case 'done':
        finish();
        break;
      case 'input-error':
      case 'error':
        editPrompt(reply.message, reply.type === 'input-error');
        break;
    }
  }

  function request(message) {
    if (!allowed) return;
    try {
      if (!worker) {
        const instance = new Worker('chat-worker.js?v=2');
        worker = instance;
        instance.onmessage = event => {
          if (worker === instance) acceptReply(event.data);
        };
        instance.onerror = () => {
          if (worker === instance) editPrompt('The local model could not start. Try again.');
        };
      }
      worker.postMessage({...message, id: ++requestId});
    } catch {
      const message = location.protocol === 'file:'
        ? 'Open this portfolio through a web server so the browser can load the model.'
        : 'The local model could not start. Try again.';
      editPrompt(message);
    }
  }

  function findChoices(text) {
    if (!allowed || !text.trim()) return;
    fork = lastEnding = undefined;
    prompt.value = text.trim();
    get('compare').hidden = true;
    get('previous').textContent = '';
    resetSentence(prompt.value);
    show('ranking');
    sentence.focus({preventScroll: true});
    get('live').textContent = 'Finding the next words on your device.';
    request({type: 'rank', prompt: prompt.value});
  }

  function chooseWord(word) {
    if (!allowed || root.dataset.stage !== 'choosing') return;
    chosenWord = word;
    get('caption').textContent = 'Model continuation';
    get('prefix').textContent = fork.prompt + ' ';
    get('picked').textContent = word;
    get('picked').hidden = false;
    revealStart = performance.now();
    revealedWords = 0;
    show('writing');
    sentence.focus({preventScroll: true});
    request({type: 'complete', forkId: fork.id, word});
  }

  launch.addEventListener('click', () => {
    if (!panel.hidden) return closeChat();
    show('consent');
    get('allow').focus({preventScroll: true});
  });
  get('decline').addEventListener('click', closeChat);
  get('close').addEventListener('click', closeChat);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) closeChat();
  });
  get('allow').addEventListener('click', () => {
    if (root.dataset.stage !== 'consent') return;
    allowed = true;
    findChoices(initialPrompt);
  });
  get('edit').addEventListener('click', () => editPrompt());
  get('form').addEventListener('submit', event => {
    event.preventDefault();
    findChoices(prompt.value);
  });
  for (const button of panel.querySelectorAll('.chat-seeds button')) {
    button.addEventListener('click', () => findChoices(button.textContent));
  }
  get('rewind').addEventListener('click', () => showChoices(chosenWord));
})();
