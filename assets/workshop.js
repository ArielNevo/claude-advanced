// Builds an agent brief from four fields. Everything stays in this browser.
(() => {
  const ids = ['goal', 'ctx', 'lim', 'chk'], $ = id => document.getElementById(id), KEY = 'claude-advanced-brief';
  const EX = {
    study: ['טבלה שמסכמת את חמשת המאמרים שלי לסמינר, בשבילי ובשביל המנחה.', 'חמישה קובצי PDF בתיקייה ״מאמרים״. שאלת המחקר נמצאת בקובץ ״שאלה״.', 'לא לשנות את הקבצים. לא להוסיף מאמר שלא נמצא בתיקייה. אם פרט חסר, לכתוב ״לא נמצא״.', 'ליד כל טענה יופיע מספר עמוד. אבדוק שלוש טענות מול המקור.'],
    life: ['דף אחד שמראה לאן הלך הכסף שלי החודש, ומה חוזר בכל חודש.', 'עותק של קובץ הבנק וקובץ האשראי, אחרי שמחקתי מספרי חשבון. החיוב החודשי בבנק הוא סיכום של האשראי.', 'לא לשנות את קובצי המקור. לא לבטל ולא לשלם דבר. חיוב לא ברור: לסמן ולשאול.', 'הסכום צריך להתאים לקבצים גם בחישוב שני. אבדוק חמש שורות בעצמי.']
  };
  const labels = ['מטרה', 'הקשר', 'גבולות', 'בדיקה'];
  const draw = () => {
    const v = ids.map(i => $(i).value.trim());
    $('out').textContent = v.some(Boolean)
      ? v.map((x, i) => `${labels[i]}:\n${x || '(חסר)'}`).join('\n\n') + '\n\nלפני שאתה מתחיל, הצג תוכנית קצרה ושאל אותי מה שלא ברור. בסוף כתוב מה בדקת ומה לא הצלחת לבדוק.'
      : 'ההנחיה תופיע כאן תוך כדי כתיבה.';
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {}
  };
  const set = v => { ids.forEach((i, k) => { $(i).value = v[k] || ''; }); draw(); };
  ids.forEach(i => $(i).addEventListener('input', draw));
  document.querySelectorAll('[data-ex]').forEach(b => b.addEventListener('click', () => {
    if (ids.some(i => $(i).value.trim()) && !confirm('להחליף את מה שכתבתם בדוגמה?')) return;
    set(EX[b.dataset.ex]);
  }));
  $('clear').addEventListener('click', () => { if (confirm('למחוק את מה שכתבתם?')) set([]); });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('out').textContent); $('copied').textContent = 'הועתק'; }
    catch { getSelection().selectAllChildren($('out')); $('copied').textContent = 'הטקסט סומן. העתיקו ידנית.'; }
    $('copied').hidden = false; setTimeout(() => { $('copied').hidden = true; }, 2500);
  });
  let saved = []; try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
  set(saved);
})();
