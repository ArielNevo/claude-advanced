// Ariel's web deck engine (from AI Storytelling, Dec 2026). No libraries. RTL: left arrow = next.
(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const stage = document.querySelector('.stage');
  const total = slides.length;
  const chan = 'BroadcastChannel' in window ? new BroadcastChannel(document.body.dataset.channel || 'web-deck') : null;
  const FOOT = document.body.dataset.foot || '';
  let cur = 0;

  // ----- footer + titles -----
  slides.forEach((s, i) => {
    if (!s.querySelector('.foot')) {
      const f = document.createElement('div');
      f.className = 'foot';
      f.innerHTML = `<span>${FOOT}</span><span class="num" dir="ltr">${i + 1} / ${total}</span>`;
      s.appendChild(f);
    }
    s.setAttribute('role', 'group');
    s.setAttribute('aria-roledescription', 'שקף');
    s.setAttribute('aria-label', `${i + 1} מתוך ${total}: ${title(s)}`);
  });
  // ----- motion prep: words in headings rise one by one, blocks enter in sequence -----
  const GRID = '.grid2,.grid3,.grid4,.grid5,.posters,.princ,.flow,.agd,.layers,.chips.rvkids';
  slides.forEach(s => {
    s.querySelectorAll('h1,h2').forEach(h => {
      if (h.closest('.nosplit')) return;
      let n = 0;
      const walk = el => [...el.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/([ \t\n]+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            const w = document.createElement('span'); w.className = 'w'; w.style.setProperty('--wi', n++); w.textContent = t; frag.appendChild(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && !c.matches('.gilt,.hl,br')) walk(c);
      });
      walk(h);
    });
    let i = 0;
    const mark = el => { if (el.hasAttribute('data-step')) return; if (el.classList.contains('card') && el.parentElement.matches('.grid2,.grid3,.grid4,.grid5') && !el.closest('[data-nonet]') && el.parentElement.querySelectorAll(':scope>.card').length > 1) return; el.classList.add('rv'); el.style.setProperty('--i', i++); };
    [...s.children].forEach(c => {
      if (c.matches('.foot,aside,.bgart,.veil,.shade,.sweep,.dust,h1,h2,.video-wrap,.playcover')) return;
      if (c.matches(GRID)) { [...c.children].forEach(mark); return; }
      const inner = c.querySelector(':scope > ' + GRID.split(',').join(',:scope > '));
      mark(c);
      if (inner && !c.hasAttribute('data-step')) { c.classList.remove('rv'); [...inner.children].forEach(mark); }
    });
    s.querySelectorAll('.layers > *').forEach((l, k) => l.style.setProperty('--li', k));
  });

  // ----- scenes: a frame from the series behind each content slide (data-bg), loaded on demand -----
  const BG = 'media/bg/';
  slides.forEach(sl => {
    const k = sl.dataset.bg; if (!k) return;
    sl.classList.add('scene', 'dark');
    const img = document.createElement('img'); img.className = 'bgart'; img.alt = ''; img.decoding = 'async'; img.onload = () => img.classList.add('ok'); img.setAttribute('aria-hidden', 'true'); img.dataset.src = BG + k + '.webp';
    const veil = document.createElement('div'); veil.className = 'veil';
    sl.prepend(veil); sl.prepend(img);
  });
  function loadBg(i) { [i, i + 1, i + 2].forEach(j => { if (!slides[j]) return; const im = slides[j].querySelector(':scope > img.bgart[data-src]'); if (im && !im.src) im.src = im.dataset.src; slides[j].querySelectorAll('img[loading=lazy]').forEach(x => { x.loading = 'eager'; }); }); }

  // ----- the storyteller: a clockwork robot who wakes stories up -----
  const narr = document.createElement('div');
  narr.className = 'narr'; narr.setAttribute('aria-hidden', 'true');
  narr.innerHTML = `<div class="hop"><div class="body"><span class="halo"></span>
    <img class="pose p-idle" src="media/narr/idle.webp" alt=""><img class="pose p-talk" src="media/narr/talk.webp" alt=""><img class="pose p-cast" src="media/narr/cast.webp" alt=""></div></div>`;
  stage.appendChild(narr);
  const bubble = document.createElement('div'); bubble.className = 'say'; narr.appendChild(bubble);
  const POS = { tl: [0, 722, .75], bl: [26, 600, .85], big: [60, 230, 1.85], mid: [40, 450, 1.1], low: [40, 540, 1.08], hide: null };
  let sayTimer = null, lastPos = '';
  function moveNarr(s) {
    const key = s.dataset.narr || 'tl';
    let p = POS[key];
    if (p === undefined) p = key.split(',').map(Number);
    clearTimeout(sayTimer); narr.classList.remove('saying', 'talk', 'posing-talk', 'posing-cast');
    if (!p) { narr.classList.add('hide'); return; }
    narr.classList.remove('hide');
    const [x, y, sc] = p;
    const t = `translate(${x}px,${y}px) scale(${sc})`;
    if (t !== lastPos) { narr.classList.remove('hopping'); void narr.offsetWidth; narr.classList.add('hopping'); lastPos = t; }
    narr.style.transform = t;
    narr.classList.toggle('side', key === 'tl');
    narr.classList.toggle('below', y < 260 && key !== 'tl');
    narr.classList.toggle('corner', key === 'tl');
    bubble.style.scale = String(Math.min(1.6, 1 / sc));
    if (s.classList.contains('chapter') || s.classList.contains('cover') || key === 'big') {
      sayTimer = setTimeout(() => { narr.classList.add('posing-cast'); sayTimer = setTimeout(() => narr.classList.remove('posing-cast'), 2200); }, 1100);
    }
    const line = s.dataset.say;
    if (!line) return;
    bubble.textContent = line;
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => {
      narr.classList.remove('posing-cast');
      narr.classList.add('saying', 'talk', 'posing-talk');
      sayTimer = setTimeout(() => {
        narr.classList.remove('talk', 'posing-talk');
        sayTimer = setTimeout(() => narr.classList.remove('saying'), Math.max(2600, line.length * 55));
      }, Math.min(2800, line.length * 48));
    }, 1100);
  }

  // ----- network reveal: a synapse grows through the cards of a grid; each card blooms from its node -----
  const SVGNS = 'http://www.w3.org/2000/svg';
  const NETSEL = '.grid2,.grid3,.grid4,.grid5';
  slides.forEach(sl => sl.querySelectorAll(NETSEL).forEach(g => {
    const cards = [...g.children].filter(c => c.classList.contains('card'));
    if (cards.length < 2 || g.closest('[data-nonet]') || cards.some(c => c.hidden)) return;
    if (g.dataset.reveal === 'scatter') { g.classList.add('scatter'); return; }
    g.classList.add('net');
    cards.forEach(c => c.classList.add('wait'));
  }));
  function netPoints(g) {
    const gb = g.getBoundingClientRect(); const k = gb.width / g.offsetWidth || 1;
    return [...g.children].filter(c => c.classList.contains('card')).map(c => {
      const ic = c.querySelector(':scope > .ico'); const r = (ic || c).getBoundingClientRect();
      const x = ((ic ? r.left + r.width / 2 : r.right - 40) - gb.left) / k;
      const y = ((ic ? r.top + r.height / 2 : r.top) - gb.top) / k;
      const cr = c.getBoundingClientRect();
      c.style.setProperty('--ox', ((ic ? r.left + r.width / 2 : r.right - 40) - cr.left) / k + 'px');
      return { c, x, y };
    });
  }
  function seg(a, b) {
    const mx = (a.x + b.x) / 2, dy = Math.min(18, Math.abs(b.x - a.x) * .05 + 6);
    return `M${a.x},${a.y} C${mx},${a.y - dy} ${mx},${b.y - dy} ${b.x},${b.y}`;
  }
  function runNet(sl, instant) {
    sl.querySelectorAll('.net').forEach(g => {
      g.querySelector(':scope > svg.syn')?.remove();
      clearTimeout(g._t); (g._timers || []).forEach(clearTimeout); g._timers = [];
      const pts = netPoints(g);
      const svg = document.createElementNS(SVGNS, 'svg'); svg.setAttribute('class', 'syn');
      svg.innerHTML = '<defs><linearGradient id="syng" x1="1" x2="0"><stop offset="0" stop-color="#ffe39a"/><stop offset=".5" stop-color="#f19a5b"/><stop offset="1" stop-color="#9fe0d8"/></linearGradient></defs>';
      g.appendChild(svg);
      const stepped = pts.some(p => p.c.hasAttribute('data-step'));
      const bloom = (p, i) => {
        const n = document.createElementNS(SVGNS, 'circle'); n.setAttribute('class', 'node'); n.setAttribute('cx', p.x); n.setAttribute('cy', p.y); n.setAttribute('r', 0); svg.appendChild(n);
        n.animate([{ r: 0 }, { r: 9 }, { r: 6 }], { duration: 500, fill: 'forwards' });
        // small dendrites, so it reads as a neuron and not a line
        for (let k = 0; k < 3; k++) {
          const ang = (-90 + (k - 1) * 50 + (i % 2 ? 180 : 0)) * Math.PI / 180, L = 26 + k * 6;
          const tw = document.createElementNS(SVGNS, 'path'); tw.setAttribute('class', 'twig');
          const ex = p.x + Math.cos(ang) * L, ey = p.y + Math.sin(ang) * L;
          tw.setAttribute('d', `M${p.x},${p.y} Q${p.x + Math.cos(ang + .5) * L * .6},${p.y + Math.sin(ang + .5) * L * .6} ${ex},${ey}`);
          svg.appendChild(tw); const len = tw.getTotalLength(); tw.style.strokeDasharray = len; tw.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 450, delay: 120, fill: 'both' });
          const bd = document.createElementNS(SVGNS, 'circle'); bd.setAttribute('class', 'bud'); bd.setAttribute('cx', ex); bd.setAttribute('cy', ey); bd.setAttribute('r', 2.6); svg.appendChild(bd);
          bd.animate([{ opacity: 0 }, { opacity: .85 }], { duration: 300, delay: 500, fill: 'both' });
        }
        p.c.classList.remove('wait'); p.c.classList.remove('grow'); void p.c.offsetWidth; p.c.classList.add('grow');
      };
      const link = (a, b, done) => {
        const path = document.createElementNS(SVGNS, 'path'); path.setAttribute('class', 'seg'); path.setAttribute('d', seg(a, b)); svg.insertBefore(path, svg.children[1] || null);
        const len = path.getTotalLength(); path.style.strokeDasharray = len;
        path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 520, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' });
        const pu = document.createElementNS(SVGNS, 'circle'); pu.setAttribute('class', 'pulse'); pu.setAttribute('r', 6); svg.appendChild(pu);
        const t0 = performance.now();
        const tick = now => { const f = Math.min(1, (now - t0) / 520); const pt = path.getPointAtLength(len * f); pu.setAttribute('cx', pt.x); pu.setAttribute('cy', pt.y); if (f < 1) requestAnimationFrame(tick); else { pu.remove(); done(); } };
        requestAnimationFrame(tick);
      };
      if (instant) { pts.forEach((p, i) => { p.c.classList.remove('wait', 'grow'); }); for (let i = 0; i < pts.length; i++) { const n = document.createElementNS(SVGNS, 'circle'); n.setAttribute('class', 'node'); n.setAttribute('cx', pts[i].x); n.setAttribute('cy', pts[i].y); n.setAttribute('r', 6); svg.appendChild(n); if (i) { const pa = document.createElementNS(SVGNS, 'path'); pa.setAttribute('class', 'seg'); pa.setAttribute('d', seg(pts[i - 1], pts[i])); svg.insertBefore(pa, svg.children[1] || null); } } return; }
      g._pts = pts; g._done = 0;
      g._grow = upto => { // grow the network up to card index upto
        const go = () => {
          if (g._done > upto || g._done >= pts.length) return;
          const i = g._done++;
          if (i === 0) { bloom(pts[0], 0); g._timers.push(setTimeout(go, 380)); return; }
          link(pts[i - 1], pts[i], () => { bloom(pts[i], i); g._timers.push(setTimeout(go, 160)); });
        };
        go();
      };
      if (!stepped) g._timers.push(setTimeout(() => g._grow(pts.length - 1), 650));
      else g._timers.push(setTimeout(() => netStep(sl), 650));
    });
  }
  function netStep(sl) {
    sl.querySelectorAll('.net').forEach(g => {
      if (!g._grow) return;
      const shown = g._pts.filter(p => !p.c.hasAttribute('data-step') || p.c.classList.contains('shown')).length;
      g._grow(shown - 1);
    });
  }

  // ----- scatter: the robot raises her hand and the notes fly out of it to their places -----
  function handPoint() {
    const m = new DOMMatrix(getComputedStyle(narr).transform);
    const sc = m.a || 1, W = narr.offsetWidth, H = narr.offsetHeight, iw = H * 609 / 720;
    return { x: m.e + (W / 2 - iw / 2 + iw * .9) * sc, y: m.f + H * .17 * sc };
  }
  function stageBox(el) {
    const sb = stage.getBoundingClientRect(), k = sb.width / 1600, r = el.getBoundingClientRect();
    return { x: (r.left - sb.left) / k, y: (r.top - sb.top) / k, w: r.width / k, h: r.height / k };
  }
  function dustAt(x, y) {
    const d = document.createElement('i'); d.className = 'gdust';
    d.style.left = x + 'px'; d.style.top = y + 'px';
    d.style.setProperty('--dx', (Math.random() * 40 - 20) + 'px'); d.style.setProperty('--dy', (Math.random() * 30 + 10) + 'px');
    stage.appendChild(d); setTimeout(() => d.remove(), 1100);
  }
  function cast(ms) {
    narr.classList.remove('posing-talk'); narr.classList.add('posing-cast');
    clearTimeout(cast.t); cast.t = setTimeout(() => narr.classList.remove('posing-cast'), ms);
  }
  function fly(card, i, from) {
    const b = stageBox(card), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const dx = from.x - cx, dy = from.y - cy, rot = (Math.random() * 50 - 25).toFixed(1), lift = -140 - Math.random() * 80;
    const delay = i * 260;
    const an = card.animate([
      { transform: `translate(${dx}px,${dy}px) scale(.08) rotate(${rot * 2}deg)`, opacity: 0 },
      { offset: .12, opacity: 1 },
      { transform: `translate(${dx * .45}px,${dy * .45 + lift}px) scale(.55) rotate(${rot}deg)`, offset: .55 },
      { transform: 'translate(0,0) scale(1.03) rotate(0deg)', offset: .88 },
      { transform: 'none', opacity: 1 }
    ], { duration: 1250, delay, easing: 'cubic-bezier(.3,.6,.25,1)', fill: 'backwards' });
    const t0 = performance.now() + delay;
    const trail = now => {
      const f = (now - t0) / 1250;
      if (f >= 0 && f < .85) { const r = stageBox(card); dustAt(r.x + r.w / 2, r.y + r.h / 2); }
      if (f < .9) requestAnimationFrame(trail);
    };
    requestAnimationFrame(trail);
    an.onfinish = () => card.classList.remove('await');
    return delay + 1250;
  }
  function runScatter(sl, instant) {
    sl.querySelectorAll('.scatter').forEach(g => {
      const cards = [...g.children].filter(c => c.classList.contains('card'));
      const now = cards.filter(c => !c.hasAttribute('data-step'));
      cards.forEach(c => { c.getAnimations().forEach(a => a.cancel()); c.classList.toggle('await', !c.hasAttribute('data-step') && !instant); });
      if (instant || !now.length) return;
      setTimeout(() => {
        cast(400 + now.length * 260 + 1300);
        setTimeout(() => { const from = handPoint(); now.forEach((c, i) => fly(c, i, from)); }, 350);
      }, 1500);
    });
  }
  function scatterStep(el) {
    if (!el.parentElement || !el.parentElement.classList.contains('scatter')) return;
    cast(1900);
    setTimeout(() => fly(el, 0, handPoint()), 250);
  }

  // ----- agenda: the road draws itself and stations appear as it reaches them; ends at a goal -----
  const jr = document.getElementById('journey');
  function runJourney(instant) {
    if (!jr) return;
    const svg = jr.querySelector('svg.road'), line = svg.querySelector('.line'), dash = svg.querySelector('.dash'), spark = svg.querySelector('.spark');
    const L = line.getTotalLength(), W = jr.offsetWidth, H = jr.offsetHeight;
    const sts = [...jr.querySelectorAll('.station')];
    sts.forEach(b => { const pt = line.getPointAtLength(L * +b.dataset.at); b.style.left = (pt.x / 1500 * W) + 'px'; b.style.top = (pt.y / 600 * H) + 'px'; b.classList.remove('on'); });
    cancelAnimationFrame(jr._raf);
    line.style.strokeDasharray = L; dash.style.opacity = 0;
    if (instant) { line.style.strokeDashoffset = 0; sts.forEach(b => b.classList.add('on')); dash.style.opacity = 1; spark.style.opacity = 0; return; }
    const t0 = performance.now(), D = 3600;
    const tick = now => {
      const f = Math.min(1, (now - t0 - 500) / D); const e = f < 0 ? 0 : 1 - Math.pow(1 - f, 2);
      line.style.strokeDashoffset = L * (1 - e);
      const pt = line.getPointAtLength(L * e); spark.setAttribute('cx', pt.x); spark.setAttribute('cy', pt.y); spark.style.opacity = f > 0 && f < 1 ? 1 : 0;
      sts.forEach(b => { if (e >= +b.dataset.at - .005) b.classList.add('on'); });
      if (f < 1) jr._raf = requestAnimationFrame(tick); else dash.style.opacity = 1;
    };
    jr._raf = requestAnimationFrame(tick);
  }
  // ----- seven films flow into one trailer -----
  const cv = document.getElementById('converge');
  function runConverge() {
    if (!cv) return;
    const svg = cv.querySelector('svg'); svg.querySelectorAll('path').forEach(p => p.remove());
    const W = cv.offsetWidth, H = cv.offsetHeight, tr = cv.querySelector('.tr');
    const tx = W / 2, ty = H - 260 * (W / 1392) * .62;
    const srcs = [...cv.querySelectorAll('.cvs')];
    srcs.forEach(e => e.classList.remove('on')); tr.classList.remove('on');
    (cv._t || []).forEach(clearTimeout); cv._t = [];
    srcs.forEach((e, i) => {
      const x = +e.dataset.x / 100 * W, y = +e.dataset.y / 100 * H + 50;
      e.style.left = x + 'px'; e.style.top = y + 'px';
      cv._t.push(setTimeout(() => {
        e.classList.add('on');
        const pa = document.createElementNS(SVGNS, 'path'); pa.setAttribute('class', 'lnk');
        pa.setAttribute('d', `M${x},${y + 45} C${x},${y + 200} ${tx},${ty - 220} ${tx},${ty}`); svg.appendChild(pa);
        const len = pa.getTotalLength(); pa.style.strokeDasharray = len;
        pa.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 900, delay: 200, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' });
      }, 400 + i * 260));
    });
    cv._t.push(setTimeout(() => tr.classList.add('on'), 400 + srcs.length * 260 + 700));
  }
  document.addEventListener('slide:enter', e => {
    if (jr && e.target.contains(jr)) requestAnimationFrame(() => runJourney(false));
    if (cv && e.target.contains(cv)) requestAnimationFrame(runConverge);
  });
  // any before/after slider without its own logic
  document.querySelectorAll('.ba:not(#ba) input[type=range]').forEach(r => r.addEventListener('input', () => r.closest('.ba').style.setProperty('--cut', (100 - r.value) + '%')));

  function title(s) {
    if (s.dataset.title) return s.dataset.title;
    const h = s.querySelector('h1,h2');
    return h ? h.textContent.trim().replace(/\s+/g, ' ') : 'שקף';
  }

  // ----- scale -----
  function fit() {
    const sc = Math.min(innerWidth / 1600, innerHeight / 900);
    document.documentElement.style.setProperty('--scale', sc);
  }
  addEventListener('resize', fit); fit();

  // ----- navigation -----
  const steps = s => [...s.querySelectorAll('[data-step]')];
  function show(i, allSteps = false, from = 'local') {
    i = Math.max(0, Math.min(total - 1, i));
    const prev = slides[cur];
    const s = slides[i];
    const back = i < cur;
    if (prev && prev !== s) {
      prev.querySelectorAll('video').forEach(v => v.pause());
      prev.classList.remove('active', 'in', 'back');
      prev.classList.toggle('back', back);
      prev.classList.add('leaving');
      setTimeout(() => prev.classList.remove('leaving', 'back'), 520);
    }
    if (prev !== s || !s.classList.contains('active')) {
      slides.forEach(x => { if (x !== prev) x.classList.remove('active', 'in', 'leaving'); });
      s.classList.remove('in', 'back'); void s.offsetWidth;
      s.classList.toggle('back', back);
      s.classList.add('active', 'in');
      clearTimeout(show.settle);
      const maxI = Math.max(0, ...[...s.querySelectorAll('.rv')].map(e => +e.style.getPropertyValue('--i') || 0));
      show.settle = setTimeout(() => s.classList.remove('in', 'back'), Math.max(3200, maxI * 110 + 1700));
      moveNarr(s);
    }
    steps(s).forEach(el => el.classList.toggle('shown', allSteps));
    loadBg(i);
    if (prev !== s || allSteps) requestAnimationFrame(() => { runNet(s, allSteps && from !== 'local'); runScatter(s, allSteps); });
    if (allSteps) setTimeout(() => netStep(s), 700);
    s.querySelectorAll('iframe[data-src]').forEach(f => { if (!f.src) f.src = f.dataset.src; });
    cur = i;
    if (location.hash !== '#/' + (i + 1)) history.replaceState(null, '', '#/' + (i + 1));
    document.querySelector('.progress i').style.width = ((i + 1) / total * 100) + '%';
    document.title = `${title(s)} · ${document.body.dataset.short || ''}`;
    s.dispatchEvent(new CustomEvent('slide:enter', { bubbles: true }));
    broadcast(from);
    updateClock();
  }
  function next() {
    const hidden = steps(slides[cur]).filter(e => !e.classList.contains('shown'));
    if (hidden.length) { hidden[0].classList.add('shown'); netStep(slides[cur]); scatterStep(hidden[0]); broadcast(); return; }
    show(cur + 1);
  }
  function prev() {
    const shown = steps(slides[cur]).filter(e => e.classList.contains('shown'));
    if (shown.length) { const el = shown[shown.length - 1]; el.classList.remove('shown'); if (el.closest('.net')) { runNet(slides[cur], false); setTimeout(() => netStep(slides[cur]), 60); } broadcast(); return; }
    show(cur - 1, true);
  }
  window.deck = { show, next, prev, get index() { return cur; }, slides };

  function broadcast(from) {
    if (!chan || from === 'remote') return;
    const s = slides[cur];
    const n = slides[cur + 1];
    chan.postMessage({
      type: 'state', i: cur, total,
      title: title(s), next: n ? title(n) : '— סוף —',
      notes: (s.querySelector('aside.notes') || {}).innerHTML || '',
      steps: steps(s).length, shown: steps(s).filter(e => e.classList.contains('shown')).length,
      section: sectionOf(cur),
      plan: plan.map(p => [p.name, +slides[p.i].dataset.min])
    });
  }
  if (chan) chan.onmessage = e => {
    const d = e.data;
    if (d.type === 'cmd') { if (d.cmd === 'next') next(); if (d.cmd === 'prev') prev(); if (d.cmd === 'go') show(d.i); if (d.cmd === 'hello') broadcast(); }
  };

  // ----- keyboard -----
  const typing = el => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (typing(document.activeElement)) { if (e.key === 'Escape') document.activeElement.blur(); return; }
    const k = e.key;
    if (document.querySelector('dialog[open]')) return;
    if (['ArrowLeft', 'PageDown', ' ', 'Enter', 'ArrowDown'].includes(k)) {
      if ((k === 'Enter' || k === ' ') && document.activeElement && document.activeElement.closest('button,a,[role=button],input[type=range]')) return;
      e.preventDefault(); next();
    } else if (['ArrowRight', 'PageUp', 'Backspace', 'ArrowUp'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home') show(0);
    else if (k === 'End') show(total - 1);
    else if (k === 'o' || k === 'O' || k === 'ם') toggleOverview();
    else if (k === 'f' || k === 'F' || k === 'כ') toggleFull();
    else if (k === 'p' || k === 'P' || k === 'פ') openPresenter();
    else if (k === 't' || k === 'T' || k === 'א') toggleClock();
    else if (k === 'b' || k === 'B' || k === 'נ' || k === '.') document.querySelector('.blank').classList.toggle('on');
    else if (k === '?' || k === 'h' || k === 'י') document.querySelector('.help').classList.toggle('on');
    else if (k === 'Escape') { document.querySelectorAll('.overview,.help,.blank').forEach(x => x.classList.remove('on')); }
  });

  // touch swipe (RTL: swipe right = next)
  let tx = null;
  addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', e => {
    if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 60 && !e.target.closest('input,textarea,.ba,iframe,video')) dx > 0 ? next() : prev();
  });

  // ----- overview -----
  const ov = document.querySelector('.overview');
  function toggleOverview() {
    if (ov.classList.contains('on')) { ov.classList.remove('on'); return; }
    ov.innerHTML = '<h2>כל השקפים · לחיצה לקפיצה · Esc לסגירה</h2><ol>' + slides.map((s, i) =>
      `<li><button data-go="${i}" class="${i === cur ? 'cur' : ''}"><b>${i + 1}${s.dataset.part ? ' · ' + s.dataset.part : ''}</b><span>${title(s)}</span></button></li>`).join('') + '</ol>';
    ov.classList.add('on');
    const c = ov.querySelector('.cur'); c && c.focus();
  }
  ov.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { ov.classList.remove('on'); show(+b.dataset.go); } });
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-goto]');
    if (g) { const t = document.getElementById(g.dataset.goto); if (t) show(slides.indexOf(t)); }
  });

  function toggleFull() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }
  function openPresenter() { window.open('presenter.html?ch=' + encodeURIComponent(document.body.dataset.channel || 'web-deck'), 'deck-presenter', 'width=1200,height=800'); }

  // ----- clock vs plan -----
  // Each .section slide has data-min (planned minutes for that part). Plan is cumulative from the start.
  const plan = []; let acc = 0;
  slides.forEach((s, i) => { if (s.dataset.min) { plan.push({ i, start: acc, name: title(s) }); acc += +s.dataset.min; } });
  function sectionOf(i) { let p = null; plan.forEach(x => { if (x.i <= i) p = x; }); return p; }
  const clock = document.querySelector('.clock');
  function startTime() { return +sessionStorage.getItem('deck-start') || 0; }
  function toggleClock() {
    if (!startTime()) sessionStorage.setItem('deck-start', Date.now());
    clock.classList.toggle('on'); updateClock();
  }
  function updateClock() {
    const st = startTime(); if (!st || !clock.classList.contains('on')) return;
    const min = (Date.now() - st) / 60000;
    const sec = sectionOf(cur);
    let status = '';
    if (sec) {
      const d = Math.round(min - sec.start);
      status = d > 3 ? `<span class="late">מאחרים ${d} ד׳</span>` : d < -3 ? `<span class="early">מקדימים ${-d} ד׳</span>` : 'בזמן';
    }
    const mm = Math.floor(min), ss = Math.floor((min - mm) * 60);
    clock.innerHTML = `${mm}:${String(ss).padStart(2, '0')} · ${status}`;
  }
  setInterval(updateClock, 1000);
  window.deckPlan = { plan, total: acc };

  // ----- hud -----
  document.querySelector('.hud').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    ({ prev, next, ov: toggleOverview, full: toggleFull, pres: openPresenter, help: () => document.querySelector('.help').classList.toggle('on') })[b.dataset.act]?.();
  });
  document.querySelector('.help').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.classList.remove('on'); });

  // ----- warm the rest of the deck in the background, a few slides at a time -----
  addEventListener('load', () => setTimeout(() => {
    let j = 0;
    const step = () => { if (j >= total) return; loadBg(j); j += 3; setTimeout(() => (window.requestIdleCallback || setTimeout)(step), 400); };
    step();
  }, 4000));

  // ----- start -----
  const m = location.hash.match(/#\/(\d+)/);
  cur = -1;
  show(m ? +m[1] - 1 : 0);
  addEventListener('hashchange', () => { const m = location.hash.match(/#\/(\d+)/); if (m && +m[1] - 1 !== cur) show(+m[1] - 1); });
})();
