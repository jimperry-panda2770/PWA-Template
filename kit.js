/* kit.js: the parts our apps share. Reference version 1.0.0. See docs/kit.md for every function.
   Sheets, messages, help, feedback, updates, sharing, installing, read aloud and the look choices.
   Nothing here is about one app: the app gives its name, version, notes and addresses in version.js.
   Needs: version.js and working.js first, and the #update, #ksheet, #ktoast and #ksay elements in index.html.
   Optional: qrcode.js, for the QR code in the share sheet. */
'use strict';
self.Kit = (() => {
  const VERSION = '1.0.0';
  const $ = (selector, within = document) => within.querySelector(selector);

  // Anything that didn't come from this app's own code goes through esc() before it is put into a page.
  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ESCAPES[c]);

  // Small settings, saved under this app's own name. People's real information belongs in data.js, not here.
  const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(`${APP.id}.${key}`)); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(`${APP.id}.${key}`, JSON.stringify(value)); return true; } catch { return false; } }
  };
  const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');

  // The "aloud" icon is from Fluent System Icons, copyright (c) Microsoft Corporation, used under the MIT License:
  // https://github.com/microsoft/fluentui-system-icons
  const ICONS = {
    help: 'M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18zM9.5 9.5a2.6 2.6 0 1 1 3.7 2.5c-.8.4-1.2.9-1.2 1.7M12 16.8v.1',
    more: 'M5 12h.1M12 12h.1M19 12h.1',
    aloud: 'M14.6 2.08a1 1 0 0 1 1.32-.49c.26.14 0 0 0 0h.01l.02.02.3.16q.31.15.8.49c.65.43 1.5 1.1 2.32 2.01A10.8 10.8 0 0 1 22 13.13a1 1 0 0 1-1.98-.26 8.8 8.8 0 0 0-2.13-7.27 10 10 0 0 0-2.8-2.19 1 1 0 0 1-.49-1.33M9.92 4.63a1 1 0 0 0-1.86 0l-5.5 14a1 1 0 0 0 1.86.74L6.15 15h5.7l1.72 4.37a1 1 0 0 0 1.86-.74zM11.07 13H6.93L9 7.73zm4.38-7.4a1 1 0 0 0-.9 1.8c.3.14.8.57 1.23 1.26.42.67.72 1.48.72 2.34a1 1 0 0 0 2 0c0-1.31-.45-2.5-1.03-3.41a5.6 5.6 0 0 0-2.02-1.98',
    stop: 'M7 7h10v10H7z',
    star: 'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z',
    look: 'M12 21a9 9 0 1 1 9-9c0 2-1.500 3-3 3h-2.500c-1.500 0-2 1.500-1.200 2.500c1 1.500 0 3.500-2.300 3.500zM7.500 12h.1M9.500 8h.1M14.500 8h.1M17 11.500h.1',
    save: 'M12 3.500v11m0 0l-4-4m4 4l4-4M4.500 16v4.500h15V16',
    talk: 'M4 5h16v11H11l-5 4v-4H4z',
    share: 'M12 15V3m0 0L8 7m4-4l4 4M6 11H5v10h14V11h-1',
    phone: 'M7 2.5h10v19H7zM11 18.5h2',
    news: 'M5 4h14v16H5zM8.500 8.500h7M8.500 12h7M8.500 15.500h4',
    apps: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    info: 'M12 2.8a9.2 9.2 0 1 0 0 18.4a9.2 9.2 0 1 0 0-18.4M12 11v6M12 7.2v.1',
    lock: 'M5.500 11h13v9.500h-13zM8.500 11V7.500a3.500 3.500 0 0 1 7 0V11',
    walk: 'M7 4l13 8l-13 8z',
    bin: 'M4.500 7h15M9 7V4.500h6V7M6.500 7l1 13.500h9l1-13.500M10 11v5.500M14 11v5.500',
    tick: 'M5 12.500l4.500 4.500L19 7.500',
    flag: 'M6 21V4h11l-2 4 2 4H6'
  };
  const icon = name => `<svg class="ico${name === 'more' ? ' fat' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path${name === 'aloud' ? ' fill="currentColor" stroke="none"' : ''} d="${ICONS[name]}"/></svg>`;

  /* ---------- Messages ---------- */
  const sheet = $('#ksheet');
  // Tells a screen reader something without showing it.
  function say(text) { $('#ksay').textContent = ''; setTimeout(() => { $('#ksay').textContent = text; }, 60); }
  let toastTimer = 0;
  function toast(text) {
    if (Working.on) { Working.done(text); return; }
    const box = $('#ktoast'); box.textContent = text; box.className = 'on';
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { box.className = ''; }, 4500);
  }

  /* ---------- Buttons ---------- */
  // <button data-do="name"> runs ACTIONS.name(button, event). Apps add their own names to ACTIONS.
  const ACTIONS = {};
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-do]');
    if (button && Object.hasOwn(ACTIONS, button.dataset.do)) ACTIONS[button.dataset.do](button, event);
  });

  /* ---------- Sheets: the panel that slides up ---------- */
  let onClose = null;
  // title is plain text. html must be the app's own code, with esc() around anything else.
  function open(title, html, closeWord = 'Close') {
    hush(); onClose = null;
    sheet.innerHTML = `<div class="bar"><h2 id="sheet-title" tabindex="-1">${esc(title)}</h2>${speech ? `<button class="round" type="button" data-do="read" aria-label="Read this aloud">${icon('aloud')}</button>` : ''}</div><div class="body">${html}</div><div class="foot"><button class="btn" type="button" data-do="close">${esc(closeWord)}</button></div>`;
    if (!sheet.open) sheet.showModal();
    $('.body', sheet).scrollTop = 0; $('#sheet-title').focus({ preventScroll: true });
  }
  function close() { if (sheet.open) sheet.close(); }
  // The browser reports a close a moment later. By then another sheet may be open, and it isn't the one that closed.
  sheet.addEventListener('close', () => { if (sheet.open) return; hush(); const then = onClose; onClose = null; then?.(); });
  sheet.addEventListener('click', event => { if (event.target === sheet) close(); }); // a tap outside
  ACTIONS.close = close;

  // Asks before something that matters. Nothing happens unless the person taps the yes button.
  let yes = null;
  function ask(title, text, yesWord, then, { danger = false } = {}) {
    open(title, `<p>${esc(text)}</p><button class="btn main${danger ? ' bad' : ''}" type="button" data-do="askyes">${esc(yesWord)}</button>`, 'Cancel');
    yes = then; onClose = () => { yes = null; };
  }
  ACTIONS.askyes = () => { const then = yes; yes = null; close(); then?.(); };

  // One line in a menu. text and now are plain text.
  const row = (picture, text, action, now = '') => `<button class="line" type="button" data-do="${esc(action)}">${icon(picture)}<span>${esc(text)}</span>${now ? `<small>${esc(now)}</small>` : ''}</button>`;

  /* ---------- Read aloud, with the device's own voices ---------- */
  // Only voices stored on this device: some others send the words over the internet.
  const speech = self.speechSynthesis;
  let reading = 0;
  function ownVoice() {
    const own = (speech?.getVoices() || []).filter(v => v.localService && /^en/i.test(v.lang));
    return own.find(v => v.default) || own.find(v => /^en.US/i.test(v.lang)) || own[0];
  }
  // kit.css hides the read aloud buttons when the device has no voice of its own.
  const checkVoices = () => { document.documentElement.dataset.voice = ownVoice() ? 'yes' : 'no'; };
  checkVoices(); speech?.addEventListener?.('voiceschanged', checkVoices); setTimeout(checkVoices, 1500);

  function hush() {
    reading++; try { speech?.cancel(); } catch { /* nothing to stop */ }
    for (const part of document.querySelectorAll('.now-reading')) part.classList.remove('now-reading');
    const button = $('[data-do=read].on');
    if (button) { button.classList.remove('on'); button.innerHTML = icon('aloud'); button.setAttribute('aria-label', button.dataset.label || 'Read this aloud'); }
  }
  // Reads the sheet or screen the button is in. data-read="…" on an element gives different words to say.
  ACTIONS.read = button => {
    if (button.classList.contains('on') || !ownVoice()) { hush(); return; }
    hush();
    const run = reading, box = button.closest('dialog') || $('#main') || document.body, whole = '[data-read],li,p,label,.line';
    const parts = [...box.querySelectorAll('[data-read],h1,h2,h3,p,li,summary,dt,dd,label,.line')].filter(part => (part.offsetParent || part.closest('dialog')) && !part.closest('.foot, [aria-hidden=true]') && !part.parentElement.closest(whole));
    button.dataset.label = button.getAttribute('aria-label'); button.classList.add('on'); button.innerHTML = icon('stop'); button.setAttribute('aria-label', 'Stop reading');
    let i = 0;
    const next = () => {
      if (run !== reading) return;
      parts[i - 1]?.classList.remove('now-reading');
      const part = parts[i++]; if (!part) { hush(); return; }
      const text = (part.dataset.read || part.innerText).trim(); if (!text) { next(); return; }
      const voice = ownVoice(); if (!voice) { hush(); return; }
      part.classList.add('now-reading'); part.scrollIntoView({ block: 'nearest' });
      const words = new SpeechSynthesisUtterance(text);
      words.voice = voice; words.lang = voice.lang; words.onend = next; words.onerror = () => { if (run === reading) hush(); };
      speech.speak(words);
    };
    next();
  };

  /* ---------- Feedback and ratings ---------- */
  // Off while APP.inbox is blank: nothing is sent, and nothing is stored to send later.
  // Each message gets its own random numbers, used once, so nothing sent can be tied to a person or an earlier message.
  const KINDS = ['Idea', 'Problem', 'Question', 'Comment'], STARS = ['', 'Not good', 'Could be better', 'It’s okay', 'Good', 'Love it'];
  const CANT_SAVE = 'This device wouldn’t save it. Check that private browsing is off.';

  function queue(message) {
    if (!APP.inbox) return false;
    const box = store.get('outbox') || [];
    box.push({ app: APP.id, id: newId(), phone: newId(), version: APP.version, stars: 0, admin: false, ...message });
    return store.set('outbox', box.slice(-20));
  }

  let sending = null;
  // Sends what is waiting, oldest first. Resolves to how many are still waiting.
  function sendBox() {
    if (!APP.inbox) return Promise.resolve(0);
    sending ||= (async () => {
      let box = store.get('outbox') || [];
      while (box.length) {
        let received = false;
        try {
          const reply = await fetch(APP.inbox, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(box[0]), signal: AbortSignal.timeout(20000) });
          received = (await reply.json()).ok === true;
        } catch { /* no signal: it stays in the box */ }
        if (!received) break;
        const { id } = box[0]; box = (store.get('outbox') || []).filter(m => m.id !== id); store.set('outbox', box);
      }
      return box.length;
    })().finally(() => { sending = null; });
    return sending;
  }
  addEventListener('online', () => { sendBox(); });

  ACTIONS.feedback = () => {
    if (!APP.inbox) { open('Feedback', '<p>Feedback isn’t set up for this app yet. Nothing is sent.</p>'); return; }
    // APP.context() may return a few words about the app, such as the screen or level. Never about the person.
    const about = APP.context?.() || '', had = store.get('stars') || 0, waiting = (store.get('outbox') || []).length;
    open('Feedback', `<form id="fb"><fieldset class="stars"><legend>How do you like it?</legend>${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="stars" value="${n}" ${n === had ? 'checked' : ''}><span class="sr">${n} ${n === 1 ? 'star' : 'stars'}: ${STARS[n]}</span>${icon('star')}</label>`).join('')}<output>${had ? STARS[had] : 'Tap a star'}</output></fieldset>
      <fieldset class="seg two"><legend>What would you like to tell us?</legend>${KINDS.map((kind, i) => `<label><input type="radio" name="kind" value="${kind}" ${i ? '' : 'checked'}><span>${kind}</span></label>`).join('')}</fieldset>
      <label class="field">Comment <span class="soft">(optional)</span><textarea name="comment" rows="4" maxlength="700"></textarea></label>
      ${about ? `<label class="check"><input type="checkbox" name="about" checked><span>Include where I was in the app<small>${esc(about)}</small></span></label>` : ''}
      <p class="err" role="alert"></p><button class="btn main" type="submit">Send</button><p class="soft small">Sends your stars, comment and the app’s version. No name or email.${APP.careful ? ' ' + esc(APP.careful) : ''}${waiting ? ` ${waiting} waiting to be sent.` : ''}</p></form>`, 'Cancel');
    const form = $('#fb'), problem = $('.err', form);
    form.addEventListener('input', event => { if (event.target.name === 'stars') $('output', form).textContent = STARS[event.target.value]; });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const data = new FormData(form), stars = Number(data.get('stars')) || 0, comment = data.get('comment').trim().slice(0, 700);
      if (!comment && (!stars || stars === had)) { problem.textContent = stars ? 'Change your stars or add a comment.' : 'Tap a star or write a comment.'; return; }
      const extra = comment && about && data.get('about') ? `\n\n[${about}]` : '';
      if (!queue({ stars: stars === had ? 0 : stars, kind: comment ? data.get('kind') : 'Rating', comment: comment + extra })) { problem.textContent = CANT_SAVE; return; }
      if (stars) store.set('stars', stars);
      Working.show('Sending…'); const left = await sendBox(); close();
      Working.done(left ? 'Saved. It will be sent later, by itself.' : 'Sent. Thank you!');
    });
  };

  /* ---------- Share and install ---------- */
  // Draws a QR code for any address, or nothing when qrcode.js isn't included.
  function qr(address) {
    if (typeof self.qrcode !== 'function') return '';
    const code = self.qrcode(0, 'M'); code.addData(address); code.make();
    const size = code.getModuleCount(); let dots = '';
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (code.isDark(y, x)) dots += `M${x + 4} ${y + 4}h1v1h-1z`;
    return `<svg class="qr" viewBox="0 0 ${size + 8} ${size + 8}" role="img" aria-label="QR code that opens ${esc(APP.name)}"><path fill="#fff" d="M0 0h${size + 8}v${size + 8}H0z"/><path fill="#000" d="${dots}"/></svg>`;
  }
  ACTIONS.share = () => { const code = qr(APP.url); open('Share this app', `${code ? `${code}<p class="center">Someone nearby can point their camera at this.</p>` : ''}<button class="btn main" type="button" data-do="sharelink">Send the link</button>`); };
  ACTIONS.sharelink = async () => {
    const text = APP.invite || `Try ${APP.name}.`;
    if (navigator.share) { try { await navigator.share({ title: APP.name, text, url: APP.url }); return; } catch (error) { if (error.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(`${text} ${APP.url}`); close(); toast('Copied. Paste it into a message.'); } catch { close(); toast(APP.url); }
  };

  let offer = null; // the browser's own install question, when it has one
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  addEventListener('beforeinstallprompt', event => { event.preventDefault(); offer = event; });
  addEventListener('appinstalled', () => { offer = null; toast(`Installed. Look for ${APP.name} on your Home Screen.`); });
  ACTIONS.install = () => {
    if (installed()) { open('Put it on your phone', '<p>It’s already installed. You’re using it now.</p>'); return; }
    const agent = navigator.userAgent, apple = /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1), android = /Android/.test(agent);
    const ways = [
      ['Android phone', ['Open this page in Chrome.', 'Tap the three dots at the top right.', 'Tap <b>Add to Home screen</b> or <b>Install app</b>.'], android],
      ['iPhone or iPad', ['Open this page in Safari.', 'Tap the Share button, the square with an arrow pointing up.', 'Tap <b>Add to Home Screen</b>.'], apple],
      ['Computer', ['Open this page in Chrome or Edge.', 'Click the install icon at the right end of the address bar.'], !apple && !android]
    ].sort((a, b) => b[2] - a[2]);
    open('Put it on your phone', `<p>It opens from its own icon and works without a signal.</p>${offer ? '<button class="btn main" type="button" data-do="installnow">Install now</button>' : ''}${ways.map(([name, steps], i) => `<details ${i ? '' : 'open'}><summary>${name}</summary><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol></details>`).join('')}`);
  };
  ACTIONS.installnow = async () => { const question = offer; offer = null; close(); if (question) { question.prompt(); try { await question.userChoice; } catch { /* closed */ } } };

  /* ---------- Help, credits and what's new ---------- */
  // True when version a is higher than version b.
  function newer(a, b) {
    const x = String(a).split('.'), y = String(b).split('.');
    for (let i = 0; i < 3; i++) { const m = Number(x[i]) || 0, n = Number(y[i]) || 0; if (m !== n) return m > n; }
    return false;
  }
  const notesHtml = (list, from) => list.map((n, i) => { const fresh = from && newer(n.version, from); return `<details ${!i || fresh ? 'open' : ''}><summary>Version ${esc(n.version)}, ${esc(n.date)}${fresh ? ' <span class="fresh">New</span>' : ''}</summary><ul>${n.items.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>`; }).join('');

  // topics: [['Title', ['Paragraph', …]], …], written by the app. lead: buttons to show first.
  function help(topics, lead = '') {
    open('Help', `<p class="ver" data-read="${esc(APP.name)}, version ${esc(APP.version)}">Version ${esc(APP.version)}</p><label class="field"><span class="sr">Search Help</span><input id="hs" type="search" placeholder="Search Help" autocomplete="off"></label><div id="hl">${lead}${topics.map(([title, body]) => `<details class="topic" name="help"><summary>${title}</summary>${body.map(p => `<p>${p}</p>`).join('')}</details>`).join('')}${row('news', 'What’s new', 'news')}</div><p id="hn" class="soft" hidden>Nothing found. Try a different word.</p>`);
    const list = $('#hl'), all = list.innerHTML, news = APP.notes.flatMap(n => n.items.map(t => [`Version ${n.version}`, t]));
    $('#hs').addEventListener('input', event => {
      const wanted = event.target.value.trim().toLowerCase();
      if (!wanted) { list.innerHTML = all; $('#hn').hidden = true; return; }
      const found = topics.filter(([title, body]) => `${title} ${body.join(' ')}`.replace(/<[^>]+>/g, '').toLowerCase().includes(wanted)), inNews = news.filter(([, t]) => t.toLowerCase().includes(wanted));
      list.innerHTML = found.map(([title, body]) => `<h3>${title}</h3>${body.map(p => `<p>${p}</p>`).join('')}`).join('') + inNews.map(([title, t]) => `<h3>${esc(title)}</h3><p>${esc(t)}</p>`).join('');
      const count = found.length + inNews.length; $('#hn').hidden = count > 0; say(count ? `${count} found` : 'Nothing found');
    });
  }
  ACTIONS.apps = () => { if (APP.more) self.open(APP.more, '_blank', 'noopener'); };
  const moreLink = () => (APP.more ? `<p><a class="btn" href="${esc(APP.more)}" target="_blank" rel="noopener">More of our apps</a></p>` : '');
  ACTIONS.about = () => open('About this app', `<p class="by">Made by Jim Perry and Claude.</p><dl><dt>Jim Perry</dt><dd>The idea, the decisions and the testing</dd><dt>Claude</dt><dd>The design, code and writing. Claude is an AI made by Anthropic.</dd></dl>${APP.thanks ? `<p>${esc(APP.thanks)}</p>` : ''}${moreLink()}<p class="soft small">${esc(APP.name)}, version ${esc(APP.version)}</p>`);

  /* ---------- Updates: a new version downloads quietly, then waits for a yes ---------- */
  let registration = null, ready = null, wanted = false, cameFrom = null;
  const updateBar = html => { $('#update').innerHTML = html ? `<div class="up">${html}</div>` : ''; };
  const button = (action, text, main) => `<button class="btn${main ? ' main' : ''}" type="button" data-do="${action}">${text}</button>`;

  ACTIONS.news = () => open('What’s new', `<p>You have version ${esc(APP.version)}.</p>${ready ? `<h3>Ready to install</h3>${notesHtml(ready.notes.filter(n => newer(n.version, APP.version)), APP.version)}${button('update', 'Update now', true)}<h3>Already installed</h3>` : ''}${notesHtml(APP.notes, cameFrom)}${ready ? '' : button('check', 'Check for an update')}`);

  // Shows "Update ready". Call it again when APP.busy() stops being true, such as at the end of a game.
  function banner() {
    if (!ready) { updateBar(''); return; }
    const main = ready.notes.find(n => newer(n.version, APP.version))?.main || 'Small fixes.';
    updateBar(`<p><b>Update ready: ${esc(APP.version)} to ${esc(ready.version)}</b><br>${esc(main)}</p><div>${button('update', 'Update now', true)}${button('news', 'What’s new')}${button('later', 'Later')}</div>`);
  }
  ACTIONS.later = () => { updateBar(''); };
  ACTIONS.reload = () => { location.reload(); };

  ACTIONS.update = () => {
    const waiting = registration?.waiting;
    if (!waiting) { location.reload(); return; }
    if (APP.beforeUpdate?.() === false) return; // the app can finish saving first, or say not now
    wanted = true; Working.show('Updating…'); waiting.postMessage('update');
    // The page reloads by itself when the new version takes over. If it never does, nothing is lost.
    setTimeout(() => { if (wanted) { wanted = false; Working.fail('The update didn’t finish. Your information is safe. Close the app completely, then open it again.'); } }, 12000);
  };

  ACTIONS.check = async () => {
    if (!registration) { toast('Updates aren’t available in this browser.'); return; }
    Working.show('Checking for updates…'); let missed = false;
    try { await registration.update(); await new Promise(done => setTimeout(done, 2500)); } catch { missed = true; }
    if (missed) Working.fail('Couldn’t check. Try again with a signal.');
    else Working.done(ready ? 'An update is ready.' : registration.installing ? 'An update is on its way. A message will say when it’s ready.' : 'You have the latest version.');
  };

  async function found(worker) {
    const app = await new Promise(done => { const line = new MessageChannel(); line.port1.onmessage = e => done(e.data); worker.postMessage('about', [line.port2]); setTimeout(() => done(null), 3000); });
    if (!app || typeof app.version !== 'string' || !Array.isArray(app.notes)) return;
    // The page can already be the new version, such as after a reload that skipped the saved copy.
    if (app.version === APP.version) { worker.postMessage('update'); return; }
    ready = app; if (APP.busy?.()) APP.waiting?.(); else banner();
  }

  // Call once, after the first screen is drawn. extra: another button for the "Updated" message.
  function startUpdates({ extra = '' } = {}) {
    const last = store.get('version');
    if (last && newer(APP.version, last)) { cameFrom = last; updateBar(`<p><b>Updated to version ${esc(APP.version)}</b><br>${esc(APP.notes[0].main)}</p><div>${extra}${button('news', 'What’s new')}${button('later', 'OK')}</div>`); }
    store.set('version', APP.version); sendBox();
    if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (wanted) { wanted = false; location.reload(); return; }
      // Another window installed the update. This one keeps its place until the person is ready.
      if (had) updateBar(`<p><b>The app was updated in another window.</b><br>Reload this one when you’re ready.</p><div>${button('reload', 'Reload', true)}</div>`);
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
      registration = r;
      if (r.waiting && had) found(r.waiting);
      r.addEventListener('updatefound', () => {
        const worker = r.installing;
        // A failed download becomes "redundant" and is dropped. The current version keeps working.
        worker?.addEventListener('statechange', () => { if (worker.state === 'installed' && navigator.serviceWorker.controller) found(worker); });
      });
      let checked = Date.now();
      document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - checked > 36e5) { checked = Date.now(); r.update().catch(() => {}); sendBox(); } });
    }).catch(() => { /* the app still works, but not without a signal */ });
  }

  /* ---------- Look choices ---------- */
  const TEXTS = { normal: 'Standard', large: 'Large', xl: 'Larger', xxl: 'Largest' }, MODES = { auto: 'Match my phone', light: 'Light', dark: 'Dark' };
  // A row of choices: { value: 'Words' }.
  const seg = (name, choices, now, label) => `<fieldset class="seg${Object.keys(choices).length === 4 ? ' two' : ''}"><legend>${esc(label)}</legend>${Object.entries(choices).map(([value, text]) => `<label><input type="radio" name="${esc(name)}" value="${esc(value)}" ${value === now ? 'checked' : ''}><span>${esc(text)}</span></label>`).join('')}</fieldset>`;
  // Theme tiles. Each swatch is drawn in styles.css as .sw-value
  const looks = (choices, now) => `<fieldset class="looks"><legend>Color theme</legend>${Object.entries(choices).map(([value, text]) => `<label class="sw-${esc(value)}"><input type="radio" name="look" value="${esc(value)}" ${value === now ? 'checked' : ''}><i aria-hidden="true"></i><span>${esc(text)}</span></label>`).join('')}</fieldset>`;
  const tick = (name, on, text) => `<label class="check"><input type="checkbox" name="${esc(name)}" ${on ? 'checked' : ''}><span>${esc(text)}</span></label>`;

  // Hands the person a file. Works without a signal.
  function saveFile(text, name, type = 'application/json') {
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([text], { type }));
    link.download = name; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(link.href), 9000);
  }

  return { VERSION, $, esc, store, newId, icon, say, toast, ACTIONS, open, close, ask, row, sheet, whenClosed(then) { onClose = then; }, hush, help, newer, qr, queue, sendBox, CANT_SAVE, installed, banner, startUpdates, TEXTS, MODES, seg, looks, tick, saveFile };
})();
