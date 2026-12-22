// Ariel's web deck · common interactions: copy buttons, chips, play covers, film player, timers, layers explorer.
// Slide-specific tools (prompt builders, explorers) go in a separate tools.js; see examples/tools-ai-storytelling.js.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // copy: <button data-copy="id-of-element">, optional sibling <span class="copied" hidden>
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    const t = document.getElementById(b.dataset.copy).textContent;
    try { await navigator.clipboard.writeText(t); } catch { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    const ok = b.parentElement.querySelector('.copied'); if (ok) { ok.hidden = false; setTimeout(() => ok.hidden = true, 1800); }
  });

  // single-select chip groups: <div class="chips" data-chips> <button class="chip" aria-pressed="true">
  window.chips = (group, cb) => {
    if (!group) return;
    group.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', group).forEach(x => x.setAttribute('aria-pressed', x === b));
      cb && cb(b);
    });
  };
  $$('[data-chips]').forEach(g => chips(g));

  // full-screen film: <button class="playcover" data-play="video-id">
  $$('[data-play]').forEach(b => b.addEventListener('click', () => {
    const v = document.getElementById(b.dataset.play); b.remove(); v.play().catch(() => {});
  }));

  // modal player: any element with data-film-local="url" data-title data-poster
  const dlg = $('#player'), pv = $('#player-video');
  window.openPlayer = (t, src, poster) => { $('#player-title').textContent = t; pv.poster = poster || ''; pv.src = src; dlg.showModal(); pv.play().catch(() => {}); };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-film-local]'); if (!b) return;
    openPlayer(b.dataset.title, b.dataset.filmLocal, b.dataset.poster);
  });
  if (dlg) { $('#player-close').onclick = () => dlg.close(); dlg.addEventListener('close', () => { pv.pause(); pv.removeAttribute('src'); pv.load(); }); }

  // timers (workshop only; no minutes anywhere else): <div class="timer" id="t1">05:00</div>
  // <button data-timer="t1" data-sec="300">התחלה</button> <button data-timer-reset="t1" data-sec="300">איפוס</button>
  const timers = {};
  const fmt = s => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  function runTimer(id, sec, btn) {
    const el = document.getElementById(id); const t = timers[id] || (timers[id] = { left: sec, h: null });
    if (t.h) { clearInterval(t.h); t.h = null; btn.textContent = 'המשך'; return; }
    btn.textContent = 'השהיה';
    const end = Date.now() + t.left * 1000;
    t.h = setInterval(() => {
      t.left = (end - Date.now()) / 1000; el.textContent = fmt(t.left);
      el.classList.toggle('low', t.left < 60);
      if (t.left <= 0) { clearInterval(t.h); t.h = null; btn.textContent = 'התחלה'; t.left = 0; }
    }, 250);
  }
  window.resetTimer = (id, sec) => {
    const t = timers[id]; if (t && t.h) clearInterval(t.h);
    timers[id] = { left: sec, h: null }; const el = document.getElementById(id); el.textContent = fmt(sec); el.classList.remove('low');
    const b = document.querySelector(`[data-timer="${id}"]`); if (b) b.textContent = 'התחלה';
  };
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-timer]'); if (s) runTimer(s.dataset.timer, +s.dataset.sec, s);
    const r = e.target.closest('[data-timer-reset]'); if (r) resetTimer(r.dataset.timerReset, +r.dataset.sec);
  });
  // timer phases: <div class="chips" data-phases="t1" data-title="phase-title-id"> <button class="chip" data-sec="300" data-name="...">
  $$('[data-phases]').forEach(g => chips(g, b => {
    const id = g.dataset.phases, sec = +b.dataset.sec;
    const tt = document.getElementById(g.dataset.title); if (tt) tt.textContent = b.dataset.name;
    $$(`[data-timer="${id}"],[data-timer-reset="${id}"]`).forEach(x => { x.dataset.sec = sec; });
    resetTimer(id, sec);
  }));

  // layers explorer (e.g. Google Vids timeline): <div data-layers> <div class="shotwrap"><img><div class="hot"></div></div>
  // <div class="layers"> <button class="layer c-teal" data-box="left,top,width,height in %" data-img="optional.webp">
  $$('[data-layers]').forEach(w => {
    const hot = $('.hot', w), img = $('.shotwrap img', w);
    const pick = b => {
      $$('.layer', w).forEach(x => x.setAttribute('aria-pressed', x === b));
      if (b.dataset.img && img) img.src = b.dataset.img;
      const [l, t, wd, h] = (b.dataset.box || '0,0,100,100').split(',');
      if (hot) Object.assign(hot.style, { left: l + '%', top: t + '%', width: wd + '%', height: h + '%' });
    };
    w.addEventListener('click', e => { const b = e.target.closest('.layer'); if (b) pick(b); });
    const first = $('.layer', w); if (first) pick(first);
  });
})();
