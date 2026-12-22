// Slide tools for "Claude for advanced users". No network, no storage.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const press = (list, b) => list.forEach(x => x.setAttribute('aria-pressed', x === b));

  // the control bar shows only while the mouse moves
  let mt; addEventListener('mousemove', () => { document.body.classList.add('moving'); clearTimeout(mt); mt = setTimeout(() => document.body.classList.remove('moving'), 1800); });

  // tabs -> panes
  $$('[data-exp]').forEach(w => {
    const bs = $$('.tabs button', w), ps = $$('.panes>*', w); let t = null;
    const pick = i => { press(bs, bs[i]); ps.forEach((p, k) => p.classList.toggle('on', k === i)); };
    bs.forEach((b, i) => b.addEventListener('click', () => { clearInterval(t); pick(i); }));
    pick(0);
    if ('auto' in w.dataset && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      const sl = w.closest('.slide');
      sl.addEventListener('slide:enter', () => { clearInterval(t); let i = 0, n = 0; pick(0); t = setInterval(() => { if (!sl.classList.contains('active') || ++n > 5) return clearInterval(t); pick(i = (i + 1) % bs.length); }, 2600); });
    }
  });

  // request builder
  const parts = { goal: ['c-blue', 'הכן לי מצגת של 8 שקפים על שינוי אקלים בערים, לסמינר של שנה ב׳.'], ctx: ['c-teal', 'הסתמך על שלושת המאמרים שצירפתי. הקהל מכיר את המושגים הבסיסיים.'], lim: ['c-coral', 'אל תוסיף נתון שלא מופיע במאמרים. אם חסר משהו, עצור ושאל.'], chk: ['c-violet', 'בסוף, טבלה: כל נתון, מאיזה מאמר ומאיזה עמוד.'] };
  const rb = $('#rb-out');
  const drawRb = () => { rb.replaceChildren(); $$('#rb [data-k]').forEach(b => { const on = b.getAttribute('aria-pressed') === 'true', [c, t] = parts[b.dataset.k]; rb.append(el('p', on ? c : 'off', on ? t : '…')); }); };
  $$('#rb [data-k]').forEach(b => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); drawRb(); })); drawRb();

  // hidden instruction
  $$('#hunt button').forEach(b => b.addEventListener('click', () => { const bad = 'bad' in b.dataset; b.classList.add(bad ? 'hit' : 'miss'); $('#hunt-out').textContent = bad ? 'מצאתם. המשפט הזה פונה לסוכן, לא אליכם. סוכן עם גישה לדואר עלול לנסות לבצע אותו.' : 'זה משפט רגיל. חפשו משפט שפונה למישהו אחר.'; }));

  // context window
  const K = { sys: ['#0a1628', 'הוראות', 8], me: ['#0876c9', 'שיחה', 6], file: ['#0f857e', 'קובץ', 24], tool: ['#e0632a', 'פלט', 14], chat: ['#0876c9', 'שיחה', 8], sub: ['#7650b4', 'תקציר', 3], compact: ['#8a6200', 'סיכום', 9] };
  let ctx; const bar = $('.ctxbar'), msg = $('.ctxmsg');
  const draw = m => { bar.replaceChildren(); let sum = 0; ctx.forEach(k => { const [c, t, w] = K[k]; sum += w; const i = el('i', '', w > 5 ? t : ''); i.style.width = w + '%'; i.style.setProperty('--k', c); bar.append(i); }); msg.textContent = m || (sum > 78 ? 'השולחן כמעט מלא. פרטים מוקדמים עלולים ללכת לאיבוד.' : `השולחן תפוס בערך ב-${sum}%.`); };
  const reset = () => { ctx = ['sys', 'me']; draw(); };
  $$('[data-add]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.add; if (k === 'reset') return reset();
    if (k === 'compact') { ctx = ['sys', 'compact']; return draw('השולחן התפנה. נשאר סיכום, והפרטים הקטנים נעלמו.'); }
    if (ctx.reduce((a, x) => a + K[x][2], 0) + K[k][2] > 100) return draw('אין מקום. מסכמים, פותחים שיחה חדשה או שולחים תת-סוכן.');
    ctx.push(k); draw(k === 'sub' ? 'תת-הסוכן קרא את הקובץ על שולחן משלו. אליכם חזר רק תקציר.' : '');
  })); reset();

  // permissions
  const acts = [['בתיקיית הפרויקט', 'לקרוא קבצים', 'allow', 'קריאה בתיקייה שבחרתם היא בסיס העבודה. בתנאי שאין בה סיסמאות.'], ['בתיקיית הפרויקט', 'לערוך את הטיוטה', 'allow', 'סביר להרשות, אם יש עותק או גרסה קודמת.'], ['במחשב', 'להתקין תוכנה מהרשת', 'ask', 'צריך לדעת מה מותקן ומאיפה. מאשרים בכל פעם.'], ['בדואר', 'לשלוח מייל למרצה', 'ask', 'אי אפשר להחזיר מייל. קוראים את הנוסח ואת הנמען ואז מאשרים.'], ['במחשב', 'לקרוא קובץ סיסמאות', 'deny', 'אין משימה שמצדיקה את זה. חוסמים מראש.'], ['בתיקיית הסיכומים', 'למחוק ״קבצים מיותרים״', 'ask', 'מי קבע מה מיותר? מבקשים רשימה, ועדיף להעביר לתיקייה צדדית.']];
  let pi = 0; const pm = $('#perm');
  const drawP = () => { $('small', pm).textContent = acts[pi][0]; $('.permcard b', pm).textContent = acts[pi][1]; $('.note2', pm).textContent = 'הצביעו ביחד, ואז לחצו.'; $$('.btn', pm).forEach(b => b.classList.remove('best')); };
  $$('[data-a]', pm).forEach(b => b.addEventListener('click', () => { const a = acts[pi]; $$('.btn', pm).forEach(x => x.classList.toggle('best', x.dataset.a === a[2])); $('.note2', pm).textContent = (b.dataset.a === a[2] ? 'גם אנחנו חושבים כך. ' : 'אנחנו היינו בוחרים אחרת. ') + a[3]; }));
  $('[data-next]', pm).addEventListener('click', () => { pi = (pi + 1) % acts.length; drawP(); }); drawP();

  // replay of a recorded run (assets/replay.js)
  const R = window.REPLAY || [], rl = $('.rlog'), rt = $('.rt'); let ri = 0, rh = null;
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  const stop = () => { clearInterval(rh); rh = null; $('[data-r=play]').textContent = 'הפעלה'; };
  const add = () => { if (ri >= R.length) { stop(); return false; } const [t, lane, kind, x] = R[ri++], li = el('li', (kind || '') + ' ' + (lane === 'main' ? '' : lane)); li.append(el('time', '', fmt(t)), el('span', '', x)); rl.append(li); rl.scrollTop = 1e6; $$('.lanes>div').forEach(d => d.classList.toggle('on', d.dataset.l === lane || (lane === 'ab' && d.dataset.l !== 'main'))); rt.textContent = `${ri} מתוך ${R.length} אירועים`; return true; };
  $$('[data-r]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.r === 'step') { stop(); add(); } else if (b.dataset.r === 'all') { stop(); while (add()); }
    else if (rh) stop(); else { if (ri >= R.length) { ri = 0; rl.replaceChildren(); } b.textContent = 'השהיה'; add(); rh = setInterval(add, 1500); }
  }));
  add();

  // scenarios
  const S = {
    study: [['book', 'מתכוננים למבחן', 'פרויקט', 'העלאת סילבוס וסיכומים. ״בחן אותי, שאלה אחת בכל פעם, והסבר טעויות.״', 'להשוות תשובות לחומר הקורס'], ['search', 'סקירת ספרות', 'צוות', 'תיקיית מאמרים, סוכן לכל מאמר: טענה, שיטה, מגבלה. טבלה אחת בסוף.', 'לפתוח כל ציטוט במקור, עם מספר עמוד'], ['chart', 'נתונים לסמינר', 'סוכן', '״נקה את הקובץ, תעד כל שינוי והצע שלושה גרפים.״', 'לחשב נתון אחד ביד'], ['eye', 'ביקורת לפני הגשה', 'תת-סוכן', '״אתה בוחן קפדן. מצא שלוש חולשות. אל תשכתב.״', 'להחליט לבד מה לתקן'], ['users', 'עבודה בקבוצה', 'חיבורים', '״קרא את מסמך הקבוצה וסכם מי אחראי על מה.״', 'הקבוצה מאשרת את הסיכום']],
    life: [['scale', 'חיפוש דירה', 'שיחה', '״הנה חמש מודעות ומה שחשוב לי. בנה טבלה, וסמן מה חסר.״', 'להתקשר ולאמת לפני שמחליטים'], ['chart', 'תקציב חודשי', 'סוכן', 'קובץ הוצאות בלי מספרי חשבון. ״לאן הולך הכסף, ומה נראה חריג?״', 'להשוות את הסך הכול לבנק'], ['image', 'סדר בתמונות', 'סוכן', '״הצע שמות ותיקיות לפי תאריך. קודם רשימה, בלי להזיז.״', 'לעבוד על עותק ולאשר רשימה'], ['compass', 'תכנון טיול', 'חיבורים', '״מצא ביומן ארבעה ימים פנויים, והצע שני מסלולים.״', 'מחירים ושעות באתר הרשמי'], ['heart', 'מתנה דיגיטלית', 'ארטיפקט', '״בנה משחק טריוויה קטן ליום ההולדת של סבתא.״', 'לא להעלות פרטים מזהים']]
  };
  const sc = $('#scen'), scl = $('.scl', sc), sco = $('.sco', sc), cl = ['c-blue', 'c-teal', 'c-violet', 'c-coral', 'c-gold'];
  const showS = (k, i) => { const s = S[k][i]; press($$('button', scl), $$('button', scl)[i]); const h = el('h3', '', s[1]), dl = el('dl'); [['מדרגה בסולם', s[2]], ['מה מבקשים', s[3]], ['איך בודקים', s[4]]].forEach(([a, b]) => { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); dl.append(d); }); sco.replaceChildren(h, dl); };
  const listS = k => { scl.replaceChildren(...S[k].map((s, i) => { const b = el('button', 'opt2 ' + cl[i]); const ic = el('i'); ic.dataset.g = s[0]; const sp = el('span'); sp.append(el('b', '', s[1])); b.append(ic, sp); b.addEventListener('click', () => showS(k, i)); return b; })); window.fillGlyphs(scl); showS(k, 0); };
  $$('.seg button', sc).forEach(b => b.addEventListener('click', () => { press($$('.seg button', sc), b); listS(b.dataset.s); })); listS('study');

  // picker
  const val = q => $(`[data-q=${q}] [aria-pressed=true]`).dataset.v;
  const drawPick = () => {
    const w = val('where'), o = val('out'), r = val('rep'); let h, p;
    if (w === 'folder' || o === 'files') { h = 'סוכן שעובד בתיקייה'; p = 'Claude Code, או Codex ו-Antigravity למי שרוצה להתחיל בלי תשלום. קודם עותק, ואז תוכנית.'; }
    else if (o === 'app') { h = r === 'once' ? 'ארטיפקט בצ׳ט' : 'בונה אפליקציות'; p = r === 'once' ? 'לכלי קטן או משחק מתחילים בצ׳ט. אם צריך משתמשים ומסד נתונים, עוברים ל-Lovable או Replit.' : 'Lovable או Replit לבנייה בדפדפן. כשהפרויקט גדל, סוכן קוד נותן יותר שליטה.'; }
    else { h = r === 'once' ? 'שיחה רגילה' : 'פרויקט, ואחריו Skill'; p = r === 'once' ? 'אין צורך בסוכן. בקשה טובה עם מטרה, הקשר, גבולות ובדיקה.' : 'שומרים את ההוראות והחומר בפרויקט. כשהמתכון יציב, הופכים אותו ל-Skill.'; }
    $('.pickout').replaceChildren(el('h3', '', h), el('p', '', p), el('p', 'why2', r === 'many' && (w === 'folder' || o === 'files') ? 'חוזר על עצמו? כתבו CLAUDE.md, ואחר כך Skill.' : 'בכל בחירה: מה הבדיקה שלכם?'));
  };
  $$('#pick .chips').forEach(g => window.chips(g, drawPick)); drawPick();
})();
