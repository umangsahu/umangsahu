(() => {
  const get = id => document.getElementById('chat-' + id);
  const launch = get('launch'), panel = get('panel'), form = get('form');
  let allowed = false;
  let worker;
  function close() {
    allowed = false;
    worker?.terminate();
    worker = undefined;
    get('output').textContent = '';
    get('prompt').value = 'My backend stack';
    get('send').disabled = false;
    form.hidden = true;
    get('consent').hidden = false;
    panel.hidden = true;
    launch.setAttribute('aria-expanded', 'false');
    launch.setAttribute('aria-label', 'Open Ask Umang');
    launch.focus();
  }
  launch.onclick = () => {
    if (!panel.hidden) return close();
    panel.hidden = false;
    launch.setAttribute('aria-expanded', 'true');
    launch.setAttribute('aria-label', 'Close Ask Umang');
    get('allow').focus();
  };
  get('close').onclick = get('decline').onclick = close;
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) close();
  });
  get('allow').onclick = () => {
    allowed = true;
    get('consent').hidden = true;
    form.hidden = false;
    get('prompt').focus();
  };
  form.onsubmit = e => {
    e.preventDefault();
    const prompt = get('prompt').value.trim();
    if (!allowed || !prompt || get('send').disabled) return;
    get('send').disabled = true;
    get('output').textContent = 'Generating on your device…';
    function failed() {
      worker?.terminate();
      worker = undefined;
      get('output').textContent = 'The local model could not start. Please try again.';
      get('send').disabled = false;
    }
    try {
      worker ??= new Worker('chat-worker.js');
      worker.onerror = failed;
      worker.onmessage = ({data}) => {
        get('output').textContent = data.text;
        get('send').disabled = !data.done;
      };
      worker.postMessage(prompt);
    } catch { failed(); }
  };
})();
