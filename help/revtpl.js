/* 📝 HD#540 (#949، مالک کا حکم، 25 دسمبر 2026): پلے اسٹور ریویو کے جواب والے خانے میں 20 تیار جوابات (انگلش / اردو / شکایت والے)۔
   خانے پر ٹچ کریں تو فہرست خود کھلتی ہے؛ جواب پر ٹچ = خانے میں، گاہک کے نام کے ساتھ؛ بھیجنا مالک خود دباتے ہیں۔
   ہر جواب پر «کتنے دن پہلے، کس کو»: ① ریویو کے اصل جواب (گوگل سے آتے ہیں، اس لیے ہر فون پر) ② اس فون کا اپنا اندراج (pbthd_rvtpl)۔
   نیا جواب = T میں ایک لائن: [id, قسم, متن]؛ id کبھی نہ بدلیں۔ قسم: en / ur = خوش گاہک، enx / urx = شکایت۔ {n} = نام، {a} = ایپ کا نام */
(function () {
  'use strict';
  const KEY = 'pbthd_rvtpl', DAY = 864e5, MAX = 350;
  const T = [
    ['e1', 'en', 'Dear {n}, thank you for such a thoughtful review! The honest feedback our customers share has made {a} better for all shopkeepers. Your trust means a great deal to us, and we will keep working at the same speed to deserve it. May your business grow and prosper!'],
    ['e2', 'en', 'Thank you, {n}! Reading your words made our whole day. We build {a} for people like you, and it is wonderful to know it is truly helping. We are only one message away in the Help Desk whenever you need us.'],
    ['e3', 'en', 'Dear {n}, we are grateful for your kind words and your rating. Simple, fast and reliable is exactly what we aim for every day. Thank you for growing with {a}!'],
    ['e4', 'en', 'Hello {n}, your support keeps us going! If there is ever a feature you wish {a} had, please tell us in the Help Desk. Many of our best improvements started as a customer\'s idea.'],
    ['e5', 'en', 'Many thanks, {n}! It is an honour to be part of your daily work. We promise to keep {a} clean, quick and easy to use, with regular updates. Wishing you great success!'],
    ['e6', 'en', 'Dear {n}, thank you for taking a moment out of a busy day to write to us. Reviews like yours help others choose with confidence, and they push our team to do even better.'],
    ['e7', 'en', 'What a lovely review, {n}! Thank you for your trust in {a}. We listen to every suggestion personally, so please keep sharing your thoughts with us. Best wishes to you and your family.'],
    ['e8', 'en', 'Thank you so much, {n}! Happy customers are our real reward. New improvements are always on the way, and your feedback will help shape them. Stay blessed!'],
    ['u1', 'ur', 'محترم {n} صاحب، آپ کے خوبصورت الفاظ کا دل سے شکریہ! آپ کا اعتماد ہمارے لیے بہت قیمتی ہے۔ ہم {a} کو روز بہتر بنانے کی کوشش کرتے رہیں گے۔ اللہ آپ کے کام میں خوب برکت دے۔'],
    ['u2', 'ur', '{n} صاحب، بہت شکریہ! آپ کا ریویو پڑھ کر پوری ٹیم کو خوشی ہوئی۔ کوئی بھی مشورہ یا ضرورت ہو تو ایپ کے ہیلپ ڈیسک پر بتائیں، ہم حاضر ہیں۔'],
    ['u3', 'ur', 'السلام علیکم {n} صاحب! اچھی ریٹنگ اور حوصلہ افزائی کا شکریہ۔ ہماری کوشش یہی ہے کہ {a} سادہ، تیز اور قابلِ بھروسہ رہے۔ اپنی دعاؤں میں یاد رکھیے۔'],
    ['u4', 'ur', 'جزاک اللہ خیراً {n} صاحب! آپ جیسے قدردان لوگ ہی ہماری اصل کمائی ہیں۔ ایپ میں کوئی نئی چیز چاہیے ہو تو ضرور بتائیں، آپ کی رائے پر پورا غور ہوگا۔'],
    ['u5', 'ur', '{n} صاحب، وقت نکال کر رائے دینے کا بہت شکریہ۔ آپ کی تعریف سے حوصلہ بڑھتا ہے اور ذمہ داری بھی۔ اللہ تعالیٰ آپ کے رزق اور کاروبار میں برکت عطا فرمائے۔'],
    ['u6', 'ur', 'محترم {n} صاحب، آپ کی محبت کا شکریہ! {a} آپ ہی کے لیے ہے، اور اسے بہتر بنانے میں آپ کی رائے سب سے اہم ہے۔ نئی اپڈیٹس کے لیے ہمارے ساتھ رہیں۔'],
    ['x1', 'enx', 'Dear {n}, thank you for your honest feedback, and we are sorry for the trouble. Please send us the details through the Help Desk button inside the app. We will look into it personally and do our best to put it right quickly.'],
    ['x2', 'enx', 'Hello {n}, we are sorry {a} did not meet your expectations. Your comments help us improve. Please tell us in the Help Desk what went wrong, with a screenshot if you can, and we will work on it as a priority.'],
    ['x3', 'enx', 'Thank you for telling us, {n}. We would really like to earn your trust back. Please update to the latest version, and if the problem is still there, write to us in the Help Desk so we can solve it with you.'],
    ['y1', 'urx', 'محترم {n} صاحب، آپ کو جو تکلیف ہوئی اس پر معذرت۔ ایپ کے اندر ہیلپ ڈیسک کا بٹن دبا کر مسئلہ لکھ دیں، ہو سکے تو تصویر بھی لگائیں۔ ہم خود دیکھیں گے اور جلد حل کرنے کی پوری کوشش کریں گے۔'],
    ['y2', 'urx', '{n} صاحب، سچی رائے دینے کا شکریہ۔ ہمیں افسوس ہے کہ {a} آپ کی توقع پر پوری نہ اتری۔ براہِ کرم تازہ ورژن لگا کر دیکھیں؛ مسئلہ رہے تو ہیلپ ڈیسک پر بتائیں، ہم آپ کے ساتھ مل کر حل کریں گے۔'],
    ['y3', 'urx', 'السلام علیکم {n} صاحب! آپ کی شکایت ہمارے لیے اہم ہے۔ جو کمی آپ نے بتائی اس پر کام کریں گے۔ مزید تفصیل ہیلپ ڈیسک پر بھیج دیں تاکہ ٹھیک وہی چیز درست ہو جو آپ کو تنگ کر رہی ہے۔']
  ];
  const KN = { en: 'English', ur: 'اردو', enx: 'English · شکایت', urx: 'اردو · شکایت' };
  const APPN = { 'com.pbtcodelabs.aiopos': 'AIO POS', 'com.pbtcodelabs.mycityshines': 'My City Shines' };
  const es = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const log = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const isUr = s => (String(s || '').match(/[\u0600-\u06FF]/g) || []).length > (String(s || '').match(/[A-Za-z]/g) || []).length;
  const words = s => String(s || '').toLowerCase().replace(/\{[na]\}/g, ' ').split(/[^a-z\u0600-\u06ff]+/).filter(w => w.length > 2);
  const TW = T.map(t => new Set(words(t[2])));
  /* جواب کس تیار جواب سے بنا — تھوڑا بدلا ہو تب بھی پہچان (دونوں طرف 70% لفظ ایک) */
  function match(txt) {
    const w = new Set(words(txt)); if (w.size < 6) return ''; let best = '', bs = 0;
    TW.forEach((s, i) => { let k = 0; s.forEach(x => { if (w.has(x)) k++; }); const sc = Math.min(k / s.size, k / w.size); if (sc > bs) { bs = sc; best = T[i][0]; } });
    return bs >= 0.7 ? best : '';
  }
  function used() {
    const U = {}, put = (id, at, who) => { if (id && at && (!U[id] || at > U[id].at)) U[id] = { at, who: who || '' }; };
    const L = log(); Object.keys(L).forEach(id => put(id, +L[id].at, L[id].who));
    let sets = []; try { sets = Object.values(PLAY_PKG).map(p => PRP && PRP.pkg === p ? PRP.revs : prJ(prRevK(p), [])); } catch (e) {}
    sets.forEach(rv => (Array.isArray(rv) ? rv : []).forEach(r => { if (r && r.reply) put(match(r.reply), +r.repAt || +r.at, r.name); }));
    return U;
  }
  function fill(t, r) {
    const nm = String(r.name || '').trim(), known = nm && !/^a google user$/i.test(nm), a = APPN[PRP.pkg] || 'our app', ur = /^ur/.test(t[1]);
    const mk = n => t[2].replace('{n} صاحب', n ? n + ' صاحب' : 'صارف').replace('{n}', n || 'friend').replace(/\{a\}/g, ur && a === 'our app' ? 'یہ ایپ' : a);
    const s = mk(known ? nm : ''); return s.length <= MAX ? s : mk('');
  }
  const day0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  function ago(u) {
    if (!u) return '<span class="n">🟢 ابھی استعمال نہیں ہوا</span>';
    const d = Math.max(0, Math.round((day0(Date.now()) - day0(u.at)) / DAY));
    return `<span class="${d < 30 ? 'r' : 'o'}">${d < 30 ? '🔴' : '🟠'} ${d === 0 ? 'آج' : d === 1 ? 'کل' : `<bdi>${d}</bdi> دن پہلے`} استعمال ہوا${u.who ? ` (<bdi>${es(u.who)}</bdi>)` : ''}</span>`;
  }
  const CSS = `.rvT{margin-top:8px;border:1.5px solid #c2d7fb;border-radius:12px;background:#f8fafd;overflow:hidden}
.rvT>b{display:block;padding:6px 10px;background:#e8f0fe;color:#0b57d0}
.rvT .ls{max-height:46vh;overflow:auto;overscroll-behavior:contain}
.rvT button{display:block;width:100%;box-sizing:border-box;border:0;border-top:1px solid #dbe5f5;background:#fff;padding:9px 10px;cursor:pointer;color:#1f1f1f}
.rvT button.on{background:#e6f4ea;box-shadow:inset -4px 0 0 #188038}
.rvT .h{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:13px;direction:rtl}
.rvT .h i{font-style:normal;color:#5f6368}.rvT .n{color:#188038;font-weight:700}.rvT .r{color:#b3261e;font-weight:700}.rvT .o{color:#b45309;font-weight:700}
.rvT .t{margin-top:4px;font:15px/1.5 Arial,sans-serif;text-align:left}.rvT .t[dir=rtl]{text-align:right;font:17px/2 Noori,'Jameel Noori Nastaleeq',serif}`;
  const revOf = ta => { try { return PRP && (PRP.revs || []).find(r => 'prT_' + r.id === ta.id); } catch (e) { return null; } };
  function open(ta) {
    const r = revOf(ta); if (!r) return; const host = ta.parentElement;
    if (host.querySelector('.rvT')) return;
    document.querySelectorAll('.rvT').forEach(x => x.remove());
    if (!document.getElementById('rvTcss')) { const s = document.createElement('style'); s.id = 'rvTcss'; s.textContent = CSS; document.head.appendChild(s); }
    const U = used(), bad = (r.star || 5) <= 3, ur = isUr(r.text);
    /* پہلے اسی ریویو کی قسم اور زبان والے؛ ان میں نیا پہلے، پھر جو سب سے پرانا استعمال ہوا */
    const rank = t => (/x$/.test(t[1]) === bad ? 0 : 2) + (/^ur/.test(t[1]) === ur ? 0 : 1);
    const L = T.slice().sort((a, b) => rank(a) - rank(b) || ((U[a[0]] || {}).at || 0) - ((U[b[0]] || {}).at || 0));
    const d = document.createElement('div'); d.className = 'rvT';
    d.innerHTML = `<b>📝 تیار جوابات (${T.length}) — ٹچ کریں، خانے میں آ جائے گا<br><small>خود لکھنا ہو تو اوپر خانے پر دوبارہ ٹچ کریں</small></b><div class="ls">${L.map(t => `<button type="button" data-rvt="${t[0]}"><span class="h">${ago(U[t[0]])}<i>${KN[t[1]]}</i></span><div class="t" dir="${/^ur/.test(t[1]) ? 'rtl' : 'ltr'}">${es(fill(t, r))}</div></button>`).join('')}</div>`;
    host.appendChild(d); ta.blur();   /* پہلا ٹچ = فہرست پوری نظر آئے، کی بورڈ اسے نہ ڈھانپے؛ دوسرا ٹچ = خود لکھیں */
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-rvt]'); if (!b) return; e.stopPropagation();
      ta.value = fill(T.find(t => t[0] === b.dataset.rvt), r); ta.rows = 7; ta.blur();
      d.querySelectorAll('.on').forEach(x => x.classList.remove('on')); b.classList.add('on');
      const m = document.getElementById('prM_' + r.id); if (m) m.textContent = '✅ خانے میں آ گیا، چاہیں تو بدل لیں، پھر بھیجیں';
      ta.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  }
  document.addEventListener('focusin', e => { const t = e.target; if (t && t.tagName === 'TEXTAREA' && /^prT_/.test(t.id)) setTimeout(() => { if (document.contains(t)) open(t); }, 120); });   /* انگلی اٹھنے کے بعد — بیچ میں صفحہ نہ سرکے */
  document.addEventListener('pointerdown', e => { window.__ovDn = e.target && e.target.id === 'ov' ? 'ov' : 'in'; }, true);   /* app.js کا شیٹ بند کرنا اسی کو دیکھتا ہے */
  window.PBTRevTpl = { sent(txt, who) { const id = match(txt); if (!id) return; const L = log(); L[id] = { at: Date.now(), who: who || '' }; try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {} }, T, match, used, fill };
})();
