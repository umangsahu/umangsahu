(() => {
  const portfolio = new URL('.', document.currentScript.src);
  const profileUrl = new URL('Umang-Sahu-Profile.md', portfolio);
  const onHomePage = location.pathname === portfolio.pathname;

  document.body.insertAdjacentHTML('beforeend', `
  <aside id="local-chat" data-stage="closed" aria-label="Portfolio chatbot">
    <button id="chat-launch" type="button" aria-label="Open Ask Umang" aria-controls="chat-panel" aria-expanded="false" title="Ask Umang">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" aria-hidden="true">
        <defs>
        <linearGradient id="owl-shell" x2=".72" y2="1"><stop stop-color="#fff4d7"/><stop offset=".27" stop-color="#f9bc89"/><stop offset=".59" stop-color="#d37459"/><stop offset=".83" stop-color="#924c52"/><stop offset="1" stop-color="#512f44"/></linearGradient>
        <linearGradient id="owl-glass" x2=".4" y2="1"><stop stop-color="#46586b"/><stop offset=".43" stop-color="#182e41"/><stop offset="1" stop-color="#081724"/></linearGradient>
        <radialGradient id="owl-eye"><stop stop-color="#fff"/><stop offset=".42" stop-color="#baffff"/><stop offset=".8" stop-color="#52eaff"/><stop offset="1" stop-color="#00b9f0"/></radialGradient>
        </defs>
        <path d="M12 46Q10 32 16 19L20 9Q21 6 24 9L37 18Q48 15 59 18L74 9Q77 7 78 11L82 27Q90 41 84 60Q80 76 62 81L49 90Q45 93 44 88L43 83Q15 82 12 60Z" fill="url(#owl-shell)" stroke="#714550" stroke-width="1.5"/>
        <path d="m19 24 4-12 10 8m30 1 11-8 3 12" fill="none" stroke="#fff2ce" stroke-width="2" stroke-linecap="round"/>
        <path d="M18 45Q20 29 35 32L47 36L59 32Q76 28 80 43Q84 61 67 67Q57 71 48 65Q34 73 23 64Q16 58 18 45Z" fill="url(#owl-glass)" stroke="#f5ba98" stroke-width="2.3"/>
        <path d="M24 40Q28 34 36 36m23 0q9-3 15 3" fill="none" stroke="#aacddb" opacity=".63" stroke-width="2" stroke-linecap="round"/>
        <g class="owl-eyes" fill="url(#owl-eye)"><ellipse class="owl-eye-left" cx="34" cy="50" rx="5.5" ry="8"/><ellipse class="owl-eye-right" cx="63" cy="50" rx="5.5" ry="8"/></g>
        <path d="m44 59 4 5 5-5q-4-4-9 0" fill="#f8bf82"/>
        <path d="M30 74q7 5 15 4" fill="none" stroke="#f5c4a0" stroke-linecap="round" opacity=".8"/>
        </svg>
    </button>
    <section id="chat-panel" role="dialog" hidden aria-labelledby="chat-heading">
      <svg class="chat-thread" aria-hidden="true" viewBox="0 0 50 24">
        <path pathLength="1" d="M31 24C30 10 14 15 14 0"/>
      </svg>
      <svg class="chat-rim" aria-hidden="true" viewBox="0 0 400 300" preserveAspectRatio="none">
        <path pathLength="1" vector-effect="non-scaling-stroke" d="M352 299H20Q1 299 1 280V20Q1 1 20 1H380Q399 1 399 20V280Q399 299 380 299H352"/>
      </svg>
      <div class="chat-sheet">
        <div class="chat-header">
          <svg class="chat-sigil" viewBox="0 0 32 32" aria-hidden="true">
            <path d="M6 16h5c6 0 4-9 10-9h4M11 16h14M11 16c6 0 4 9 10 9h4"/>
            <circle cx="6" cy="16" r="2.5"/><circle cx="25" cy="7" r="2"/><circle cx="25" cy="16" r="2"/><circle cx="25" cy="25" r="2"/>
          </svg>
          <h2 id="chat-heading">Ask Umang</h2>
          <button id="chat-close" type="button" class="chat-icon-button" aria-label="Close chatbot">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>
          </button>
        </div>
        <div class="chat-body">
          <div id="chat-consent" data-stages="consent">
            <p class="chat-invitation">Ask about my work.</p>
            <p id="chat-permission">Allow the owl to use your device to search this portfolio for answers? Your questions stay in your browser.</p>
            <p class="chat-aside">nothing is harmless. believe me!</p>
            <div class="chat-actions">
              <button id="chat-allow" class="chat-primary" type="button" aria-describedby="chat-permission">Run on my device <span aria-hidden="true">↗</span></button>
              <button id="chat-decline" class="chat-text-button" type="button">No thanks</button>
            </div>
          </div>
          <form id="chat-qa" data-stages="questions" hidden>
            <label for="chat-question">Ask a question</label>
            <input id="chat-question" placeholder="What did Umang build?" required maxlength="300">
            <button class="chat-primary">Ask</button>
            <div role="status"><p id="chat-answer"></p><a id="chat-source" hidden></a></div>
          </form>
        </div>
      </div>
    </section>
  </aside>
  `);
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
    const response = await fetch(profileUrl, {cache: 'no-cache'});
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
      const section = best.section ? '#' + best.section : '';
      link.href = section ? (onHomePage ? section : new URL(section, portfolio)) : profileUrl;
      link.textContent = 'Read ' + best.label;
    }
    revealAnswer(reply, Boolean(best?.score));
  };
  get('source').onclick = () => closeChat();
})();
