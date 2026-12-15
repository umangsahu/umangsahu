(() => {
  const root = document.getElementById('local-chat');
  const get = id => document.getElementById('chat-' + id);
  const launch = get('launch');
  const panel = get('panel');
  let allowed = false;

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
    get('qa').reset();
    get('answer').textContent = '';
    get('source').hidden = true;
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
  get('qa').onsubmit = event => {
    event.preventDefault();
    if (!allowed) return;
    const query = get('question').value.toLowerCase();
    const stop = new Set('what who which where why how when did does do is are was were umang sahu your you his he my the a an in to on for at of about tell me has have and'.split(' '));
    const terms = new Set((query.match(/[a-z0-9]+/g) || []).filter(word => !stop.has(word)));
    const passages = [];
    function add(selector, aliases, section, label) {
      for (const node of document.querySelectorAll(selector)) {
        const text = node.matches('#skills > div')
          ? node.querySelector('h3').textContent + ' — ' + Array.from(node.querySelectorAll('li'), li => li.textContent).join(', ')
          : node.textContent.trim();
        const context = node.closest('article, #experience li')?.querySelector('h3')?.textContent || '';
        const tokens = new Set((text + ' ' + context + ' ' + aliases).toLowerCase().match(/[a-z0-9]+/g));
        passages.push({text, tokens, section, label});
      }
    }
    add('#work article > p:not(.meta)', 'build built projects project', 'work', 'Projects');
    add('#work details li', 'contributions', 'work', 'Projects');
    add('#experience li p', 'jobs experience employer', 'experience', 'Experience');
    add('#skills > div', 'skills technologies stack', 'about', 'Skills');
    add('#about .about-copy', 'background career', 'about', 'About');
    add('#intro .intro, #intro .role', 'introduction', 'intro', 'Introduction');
    for (const item of passages) {
      item.score = 0;
      for (const term of terms) {
        if (item.tokens.has(term)) item.score += 1 / passages.filter(p => p.tokens.has(term)).length;
      }
    }
    passages.sort((a,b) => b.score - a.score);
    const best = passages[0];
    get('answer').textContent = best?.score ? best.text : 'I couldn’t find that detail in my portfolio. Try asking about a project, skill or employer.';
    const link = get('source');
    link.hidden = !best?.score;
    if (best?.score) {
      link.href = '#' + best.section;
      link.textContent = 'Read ' + best.label;
    }
  };
  get('source').onclick = () => closeChat();
})();
