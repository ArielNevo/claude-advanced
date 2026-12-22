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

  // hidden instruction
  $$('#hunt button').forEach(b => b.addEventListener('click', () => { const bad = 'bad' in b.dataset; b.classList.add(bad ? 'hit' : 'miss'); $('#hunt-out').textContent = bad ? 'מצאתם. המשפט הזה פונה לסוכן, לא אליכם. סוכן שיכול לשלוח דואר עלול לנסות לבצע אותו.' : 'זה משפט רגיל. חפשו משפט שפונה למישהו אחר.'; }));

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

  // two voting cards: [where, what, best answer, why]
  const quiz = (box, acts, intro) => {
    let i = 0;
    const show = () => { $('small', box).textContent = acts[i][0]; $('.permcard b', box).textContent = acts[i][1]; $('.note2', box).textContent = intro; $$('.btn', box).forEach(b => b.classList.remove('best')); };
    $$('[data-a]', box).forEach(b => b.addEventListener('click', () => { const a = acts[i]; $$('.btn', box).forEach(x => x.classList.toggle('best', x.dataset.a === a[2])); $('.note2', box).textContent = (b.dataset.a === a[2] ? 'גם אנחנו חושבים כך. ' : 'אנחנו היינו בוחרים אחרת. ') + a[3]; }));
    $('[data-next]', box).addEventListener('click', () => { i = (i + 1) % acts.length; show(); }); show();
  };
  quiz($('#perm'), [
    ['בתיקייה של נועה', 'לקרוא את קובצי הבנק', 'allow', 'בלי זה אין עבודה. בתנאי שמחקנו קודם את מספר החשבון.'],
    ['בתיקייה של נועה', 'לשנות את קובץ הבנק המקורי', 'deny', 'זה המקור היחיד לאמת. תיקונים נרשמים בקובץ נפרד.'],
    ['באתר של המנוי', 'לבטל מנוי שנראה כפול', 'ask', 'אולי נועה צריכה אותו. הוא מכין רשימה, והיא מחליטה ומבטלת.'],
    ['במחשב', 'להתקין תוכנה מהרשת', 'ask', 'צריך לדעת מה מותקן ומאיפה. מאשרים בכל פעם.'],
    ['בחשבון הבנק', 'להעביר כסף לחיסכון', 'deny', 'תשלום או העברה נשארים אצל נועה, תמיד.'],
    ['בדואר', 'לשלוח מייל לבעל הדירה', 'ask', 'הוא יכול לנסח. מייל שנשלח אי אפשר להחזיר.']], 'הצביעו ביחד, ואז לחצו.');
  quiz($('#sort'), [
    ['משימה 1', 'להתאמן בעל פה לבחינה, תוך כדי הליכה', 'chat', 'שיחה קולית, בלי קבצים ובלי תוצר. הטלפון מספיק.'],
    ['משימה 2', 'בכל חודש, לסמן חיובים חדשים בקובצי הבנק שבמחשב', 'code', 'משימה שחוזרת, על קבצים מקומיים. המחשב צריך לפעול.'],
    ['משימה 3', 'להכין קובץ אקסל אחד, בלי מנוי', 'chat', 'גם חשבון חינמי בצ׳ט יודע ליצור קובץ.'],
    ['משימה 4', 'לסכם תיקייה של 40 מאמרים', 'both', 'פרויקט בצ׳ט מתאים לשאלות על החומר. סוכן מתאים לטבלה שיטתית, מאמר אחר מאמר.'],
    ['משימה 5', 'להבטיח שקובץ המקור לא ישתנה לעולם', 'code', 'כלל כזה אוכפים בעזרת Hook או הרשאה. בקשה בשיחה לא מספיקה.'],
    ['משימה 6', 'לבנות אפליקציה קטנה לשותפים לדירה', 'both', 'גרסה ראשונה: ארטיפקט בצ׳ט. כשרוצים לבדוק, לתקן ולהרחיב לאורך זמן: Claude Code.'],
    ['משימה 7', 'לנסח הודעה לא נעימה לבעל הדירה', 'chat', 'טקסט אחד, שיקול דעת אחד. אין צורך בצוות.']], 'הצביעו ביחד: ימין, שמאל או שתי ידיים.');

  // timeline of Claude Code: [icon, date, title, what it is, what it changed]
  const TL = [
    ['2024: ניסוי', [['music', 'סתיו 2024', 'אב-טיפוס', 'כלי פנימי קטן שבנה בוריס צ׳רני ב-Anthropic.', 'המודל קיבל גישה לקבצים, והתחיל לחקור לבד.'], ['users', 'נובמבר 2024', 'פתיחה פנימית', 'הכלי עבר לעובדי החברה.', 'חצי מהמהנדסים השתמשו בו תוך חמישה ימים, לפי הצוות.']]],
    ['2025: כלי למפתחים', [['rocket', 'פברואר', 'תצוגה מוקדמת', 'Claude Code נפתח לציבור, בטרמינל.', 'סוכן שעובד בתיקייה, ולא בחלון שיחה.'], ['check', 'מאי', 'השקה מלאה', 'יוצא מתצוגה מוקדמת.', 'חיבורי MCP ודף ההנחיות CLAUDE.md כבר היו חלק ממנו.'], ['lock', 'יוני-יולי', 'Hooks ותת-סוכנים', 'כללים שרצים תמיד, ועוזרים עם חלון משלהם.', 'אפשר לאכוף, ואפשר לחלק עבודה.'], ['refresh', 'ספטמבר', 'נקודות שמירה', 'חזרה לאחור במצב הקבצים.', 'מותר לנסות, כי יש דרך חזרה.']]],
    ['סוף 2025: יוצא מהטרמינל', [['book', 'אוקטובר', 'Skills ו-Plugins', 'מתכונים קבועים וחבילות להתקנה.', 'ידע של אדם אחד הופך לנכס של צוות.'], ['cloud', 'אוקטובר', 'דפדפן וטלפון', 'הרצה בענן, בלי מחשב פתוח.', 'העבודה נמשכת בלעדיכם.'], ['laptop', 'נובמבר', 'אפליקציית מחשב', 'חלון רגיל במקום מסך שחור.', 'גם מי שלא מתכנת יכול להתחיל.']]],
    ['2026: מנהלים צי', [['users', 'פברואר', 'צוותי סוכנים', 'סוכנים שמדברים זה עם זה. עדיין ניסיוני.', 'מתזמור של אחד לעבודת קבוצה.'], ['shield', 'מרץ-אוגוסט', 'מצב אוטומטי', 'מערכת בדיקה מאשרת חלק מהפעולות.', 'פחות אישורים ידניים. באוגוסט הפך לברירת מחדל בחלק מהמנויים.'], ['clock', 'אפריל', 'תזמון בענן', 'משימה חוזרת, גם כשהמחשב כבוי.', 'הסוכן מתחיל, ולא רק עונה.'], ['layers', 'מאי', 'Workflows', 'עשרות ומאות עוזרים לפי תסריט.', 'היקף שאדם לא יכול לנהל ביד.'], ['map', 'ספטמבר', 'Projects', 'מתאם אחד שמפעיל משימות במקביל. בטא.', 'התפקיד שלנו מתקרב לניהול.']]]
  ];
  const tl = $('#tl'), tseg = $('.seg', tl), trow = $('.tlrow', tl), tout = $('.tlout', tl), tc = ['c-blue', 'c-teal', 'c-coral', 'c-gold', 'c-violet'];
  const tshow = (e, b) => { press($$('button', trow), b); tout.replaceChildren(el('h3', '', e[2]), el('p', '', e[3]), el('p', 'why2', e[4])); };
  const tera = (k, b) => { press($$('button', tseg), b); trow.replaceChildren(...TL[k][1].map((e, i) => { const x = el('button', 'tlb ' + tc[i]), ic = el('i'); ic.dataset.g = e[0]; x.append(ic, el('b', '', e[2]), el('small', '', e[1])); x.addEventListener('click', () => tshow(e, x)); return x; })); window.fillGlyphs(trow); tshow(TL[k][1][0], $('button', trow)); };
  TL.forEach(([n], k) => { const b = el('button', '', n); b.addEventListener('click', () => tera(k, b)); tseg.append(b); }); tera(0, $('button', tseg));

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
