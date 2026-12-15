(() => {
  const root = document.getElementById('local-chat');
  const get = id => document.getElementById('chat-' + id);
  const launch = get('launch');
  const panel = get('panel');
  let allowed = false;
  let profile;
  let requestId = 0;
  let revealTimer;

  function clearAnswer() {
    clearTimeout(revealTimer);
    get('answer').textContent = '';
    get('answer').parentElement.setAttribute('aria-busy', 'false');
    get('source').hidden = true;
  }

  function revealAnswer(text, showSource) {
    const answer = get('answer');
    const words = text.split(/\s+/);
    let count = 0;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function write() {
      count = motion.matches ? words.length : count + 1;
      answer.textContent = words.slice(0, count).join(' ');
      if (count < words.length) {
        revealTimer = setTimeout(write, 45);
      } else {
        get('source').hidden = !showSource;
        answer.parentElement.setAttribute('aria-busy', 'false');
      }
    }
    answer.parentElement.setAttribute('aria-busy', 'true');
    write();
  }

  function show(stage) {
    root.dataset.stage = stage;
    panel.hidden = stage === 'closed';
    launch.setAttribute('aria-expanded', String(!panel.hidden));
    launch.setAttribute('aria-label', panel.hidden ? 'Open Ask Umang' : 'Close Ask Umang');
    get('consent').hidden = stage !== 'consent';
    get('qa').hidden = stage !== 'questions';
  }

  function closeChat() {
    allowed = false;
    requestId++;
    get('qa').reset();
    clearAnswer();
    show('closed');
    launch.focus();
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
    show('questions');
    get('question').focus();
  });
  async function loadProfile() {
    const response = await fetch('Umang-Sahu-Profile.md', {cache: 'no-cache'});
    if (!response.ok) throw new Error('Profile unavailable');
    const markdown = await response.text();
    const sections = {Introduction: 'intro', Projects: 'work', Experience: 'experience', About: 'about', Skills: 'skills', Contact: 'contact'};
    const passages = [];
    for (const block of markdown.trim().split(/\n(?=## )/)) {
      const [heading, ...entries] = block.split(/^### /m);
      const label = heading.trim().replace(/^## /, '');
      for (const entry of entries) {
        const [question, ...lines] = entry.trim().split('\n');
        const text = lines.join(' ').trim();
        if (!text) continue;
        const tokens = new Set((label + ' ' + question + ' ' + text).toLowerCase().match(/[a-z0-9]+/g));
        const keywords = new Set(question.toLowerCase().match(/[a-z0-9]+/g));
        passages.push({text, tokens, keywords, label, section: sections[label]});
      }
    }
    if (!passages.length) throw new Error('Empty profile');
    return passages;
  }

  get('qa').onsubmit = async event => {
    event.preventDefault();
    if (!allowed) return;
    const id = ++requestId;
    clearAnswer();
    const query = get('question').value.toLowerCase();
    const stop = new Set('what who which where why how when did does do is are was were umang sahu your you his he my the a an in to on for at of about tell me has have and'.split(' '));
    const normalized = query.replace(/who['’]s/g, 'who is').match(/[a-z0-9]+/g) || [];
    const terms = new Set(normalized.filter(word => !stop.has(word)));
    // Recognize an introduction request before discarding the person's name.
    const subject = '(?:umang(?: sahu)?|you|he)';
    const introduction = new RegExp('^(?:(?:who (?:is|are)|tell me about) ' + subject +
      '|umang(?: sahu)?|introduce yourself|tell me about yourself)$');
    if (introduction.test(normalized.join(' '))) terms.add('introduction');
    let passages;
    try {
      profile ??= loadProfile().catch(error => { profile = undefined; throw error; });
      passages = await profile;
    } catch {
      if (allowed && id === requestId) {
        get('answer').textContent = 'The profile could not load. Please try again.';
        get('source').hidden = true;
      }
      return;
    }
    if (!allowed || id !== requestId) return;
    for (const item of passages) {
      item.score = 0;
      for (const term of terms) {
        if (item.tokens.has(term)) item.score += (item.keywords.has(term) ? 2 : 1) / passages.filter(p => p.tokens.has(term)).length;
      }
    }
    const best = passages.reduce((top, item) => item.score > top.score ? item : top);
    const reply = best?.score ? best.text : 'I couldn’t find that detail in my portfolio. Try asking about a project, skill or employer.';
    const link = get('source');
    if (best?.score) {
      link.href = best.section ? '#' + best.section : 'Umang-Sahu-Profile.md';
      link.textContent = 'Read ' + best.label;
    }
    revealAnswer(reply, Boolean(best?.score));
  };
  get('source').onclick = () => closeChat();
})();
