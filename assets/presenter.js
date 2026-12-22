// Presenter window: notes, next slide, clock against the plan. Talks to the deck over BroadcastChannel.
(() => {
  let PLAN = [];
  const $ = id => document.getElementById(id);
  const ch = new BroadcastChannel(new URLSearchParams(location.search).get('ch') || 'web-deck');
  let section = null;
  let starts = [];
  function drawPlan(pl) {
    if (JSON.stringify(pl) === JSON.stringify(PLAN)) return; PLAN = pl; starts = []; let a = 0; PLAN.forEach(p => { starts.push(a); a += p[1]; });
    $('plan').innerHTML = PLAN.map((p, i) => `<li data-i="${i}"><span>${p[0]}</span><span>${String(starts[i]).padStart(3, ' ')}′ · ${p[1]} ד׳</span></li>`).join('');
    const t = document.getElementById('plan-total'); if (t) t.textContent = a;
  }

  ch.onmessage = e => {
    const d = e.data; if (d.type !== 'state') return;
    if (d.plan) drawPlan(d.plan);
    $('pos').textContent = `שקף ${d.i + 1} מתוך ${d.total}` + (d.steps ? ` · חלק ${d.shown} מתוך ${d.steps}` : '');
    $('cur').textContent = d.title;
    $('next').textContent = d.next;
    $('notes').innerHTML = d.notes || '<p class="meta">אין הערות לשקף הזה.</p>';
    section = d.section;
    document.querySelectorAll('#plan li').forEach(li => li.classList.toggle('cur', section && starts[+li.dataset.i] === section.start));
    tick();
  };
  ch.postMessage({ type: 'cmd', cmd: 'hello' });
  $('b-next').onclick = () => ch.postMessage({ type: 'cmd', cmd: 'next' });
  $('b-prev').onclick = () => ch.postMessage({ type: 'cmd', cmd: 'prev' });
  addEventListener('keydown', e => {
    if (['ArrowLeft', ' ', 'PageDown'].includes(e.key)) { e.preventDefault(); ch.postMessage({ type: 'cmd', cmd: 'next' }); }
    if (['ArrowRight', 'PageUp'].includes(e.key)) { e.preventDefault(); ch.postMessage({ type: 'cmd', cmd: 'prev' }); }
  });
  const st = () => +localStorage.getItem('presenter-start') || 0;
  $('b-start').onclick = () => { if (!st()) localStorage.setItem('presenter-start', Date.now()); tick(); };
  $('b-reset').onclick = () => { localStorage.removeItem('presenter-start'); tick(); };
  function tick() {
    const s = st(); if (!s) { $('elapsed').textContent = '00:00'; $('status').textContent = 'השעון לא התחיל'; return; }
    const min = (Date.now() - s) / 60000; const m = Math.floor(min);
    $('elapsed').textContent = `${String(m).padStart(2, '0')}:${String(Math.floor((min - m) * 60)).padStart(2, '0')}`;
    if (section) { const d = Math.round(min - section.start); $('status').innerHTML = d > 3 ? `<span class="late">מאחרים ב־${d} דקות מול התכנון</span>` : d < -3 ? `<span class="early">מקדימים ב־${-d} דקות</span>` : 'בזמן'; }
  }
  setInterval(tick, 1000);
})();
