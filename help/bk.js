/* HD#554: `lang: 'en'` = انگلش (AIO POS)، ورنہ اردو؛ وقت سب ایپس میں دن 12 + رات 9۔
   ☁️ HD#553 (مالک کا حکم، 26 دسمبر 2026 — «کوئی بندہ ڈرائیو کا بیک اپ لینا بھولے نہیں؛ سب ایپس میں ایک ہی طرح کا»):
   گوگل ڈرائیو بیک اپ کی یاد دہانی — سب ایپس کے لیے یہی ایک فائل؛ «ہمارے پاس نہیں» جیسا جملہ کبھی نہ لکھیں (لوگ سمجھتے ہیں ڈیٹا ہمارے پاس آئے گا) — ہمیشہ «آپ کی اپنی گوگل ڈرائیو»؛ widget.js خود لاتا ہے جب ایپ `window.PBT_BK` رکھے:
     { k: اپنی کلید، what: 'طلبہ' / 'کتابیں'، count(): ریکارڈ کی گنتی، last(): آخری بیک اپ (ISO)، data(): سارا ریکارڈ (متن کی فہرست)،
       ready(): ہوم سامنے ہے (تالا / سائن اپ نہیں)، on(): یہ فون بیک اپ لے سکتا ہے، go(): بیک اپ، restore(): پرانا بیک اپ واپس }
   ایپ بیک اپ کا متن بناتے وقت `pbt-bk-snap` بھیجے — بیک اپ کے بیچ میں ہونے والی تبدیلی «باقی» ہی گنی جائے۔
   حالتیں (`PBTBk.state()`، تبدیلی پر `pbt-bk` واقعہ — گول نشان اسی سے): none ریکارڈ نہیں · never کبھی بیک اپ نہیں (سرخ) · work آج کا کام چل رہا ہے (خاموش) · due رات 9 بجے گزر گئے اور تبدیلی باقی (سرخ) · ok سب محفوظ (سبز)۔
   ⏰ مالک کا حکم: ایک ایک حاضری پر سرخ نہیں ہونا — دن میں ایک ہی وقت، رات 9 بجے (`at`، عشاء کی کلاس کے بعد)؛ اس وقت ایپ بند ہو تو اگلی بار کھلتے ہی۔ ہر تبدیلی پر پٹی یا مغرب والا کارڈ دوبارہ نہ لگائیں۔
   یاد دہانیاں: (1) ریکارڈ خالی: ایک بار تعارف؛ (2) never: بڑا کارڈ، ہر گھنٹے؛ (3) پہلا بیک اپ ہوتے ہی ایک بار سمجھانا؛ (4) due: بڑا کارڈ، «بعد میں» = ایک گھنٹہ۔ آخری تبدیلی کے ڈیڑھ منٹ تک کوئی کارڈ نہیں۔ */
(function () {
  'use strict';
  var A = window.PBT_BK; if (!A || window.PBTBk) return;
  var HOUR = 3600e3, QUIET = 90e3, S = {}, cur = '', curAt = 0, snap = '', st = '', seenLast = null;
  try { S = JSON.parse(localStorage.getItem(A.k) || '{}') || {}; } catch (e) {}
  function save() { try { localStorage.setItem(A.k, JSON.stringify(S)); } catch (e) {} }
  function ses(k, v) { try { if (v === undefined) return +(sessionStorage.getItem(A.k + k) || 0); sessionStorage.setItem(A.k + k, String(v)); } catch (e) {} return 0; }
  function call(f, d) { try { return A[f] ? A[f]() : d; } catch (e) { return d; } }
  function day() { return new Date().toDateString(); }
  /* ایک حرف بھی بدلے تو نشان بدلتا ہے */
  function fp() { var a = call('data', []) || [], h = 2166136261, n = 0; for (var i = 0; i < a.length; i++) { var s = String(a[i] || ''); n += s.length; for (var j = 0; j < s.length; j++) h = Math.imul(h ^ s.charCodeAt(j), 16777619); h = Math.imul(h ^ 31, 16777619); } return n + ':' + (h >>> 0); }
  window.addEventListener('pbt-bk-snap', function () { snap = fp(); });
  /* پچھلا «رات 9 بجے» (پاکستان کا وقت؛ انگلش ایپ دوسرے ملکوں میں بھی چلتی ہے، وہاں فون کا اپنا وقت) */
  function cut() { var o = EN ? -new Date().getTimezoneOffset() * 60e3 : 5 * HOUR, D = 864e5, t = Math.floor((Date.now() + o) / D) * D - o + (A.at || 21) * HOUR; return t > Date.now() ? t - D : t; }
  function scan() {
    var last = call('last', '') || '', f = fp();
    if (f !== cur) { if (cur) curAt = Date.now(); cur = f; }
    if (last && last !== S.last) {   /* نیا بیک اپ ہوا */
      var live = seenLast !== null && Date.now() - Date.parse(last) < 10 * 60e3, first = !S.last && live;
      S.fp = live ? (snap || cur) : (new Date(last).toDateString() === day() ? cur : ''); S.last = last; snap = ''; if (first) S.tell = 1; save(); close();
    }
    seenLast = last;
    var n = call('count', 0), s = !n ? 'none' : !last ? 'never' : S.fp === cur ? 'ok' : 'x';
    if (s === 'x') { if (!S.d) { S.d = Date.now(); save(); } s = S.d < cut() ? 'due' : 'work'; } else if (S.d) { S.d = 0; save(); }
    if (s !== st) { st = s; try { window.dispatchEvent(new CustomEvent('pbt-bk', { detail: s })); } catch (e) {} if (s === 'ok' || s === 'work') close(); }
  }
  function typing() { var a = document.activeElement; return !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox'; }
  function close() { var o = document.getElementById('pbtBkO'); if (o && !o.hasAttribute('data-keep')) o.remove(); }
  var EN = A.lang === 'en', T = EN ? {
    done: '✅ Your first backup is done', doneP: 'Your records are now saved on your own Google Drive.', doneN: 'The app also backs up by itself at 12 noon and 9 pm. If new work is still not saved by 9 pm, the Google Drive button on Home turns <b style="color:#d93025">red</b>. Tap it to back up and it turns <b style="color:#188038">green</b>.', ok: 'Got it',
    in: 'Your data stays on your own phone', inP: 'If the phone is lost or damaged, you need a copy on your own Google Drive to bring your data back.', inN: 'So connect your own Google Drive as soon as you add your first record. The app will remind you.', inOk: 'OK', rs: 'Bring back my old backup',
    nv: 'Your data is not on Google Drive yet', nvP: function (c) { return 'Your data (' + c + ') is only on this phone. If the phone is lost or damaged, it cannot be brought back.'; }, nvN: 'To save it on your own Google Drive, tap the button below, choose your Gmail, tick ✓ Google Drive and tap <b>Continue</b>. It takes about a minute.', go: '☁️ Save to my Google Drive', lt: 'Remind me in 1 hour',
    due: function (h) { return '🌙 It is past ' + h + ' pm — today\'s backup is pending'; }, old: '☁️ Your last backup is pending', dueP: 'Your new work is only on this phone. It is not saved on your Google Drive yet.'
  } : {
    done: '✅ آپ کا پہلا بیک اپ ہو گیا', doneP: 'آپ کا ریکارڈ اب آپ کی اپنی گوگل ڈرائیو میں محفوظ ہے۔', doneN: 'ایپ خود بھی بیک اپ کی کوشش کرتی ہے۔ اگر رات 9 بجے تک نیا کام محفوظ نہ ہوا ہو تو اوپر گوگل ڈرائیو کا نشان <b style="color:#d93025">سرخ</b> ہو جائے گا۔ اسے دبا کر بیک اپ کر لیں، <b style="color:#188038">سبز</b> ہو جائے گا۔', ok: 'سمجھ گیا',
    in: 'آپ کا ڈیٹا آپ کے اپنے موبائل میں رہتا ہے', inP: 'موبائل گم یا خراب ہو جائے تو ڈیٹا واپس لانے کے لیے اس کی ایک کاپی آپ کی اپنی گوگل ڈرائیو میں ہونی چاہیے۔', inN: 'اس لیے پہلا ریکارڈ لکھتے ہی اپنی گوگل ڈرائیو جوڑ لیں۔ ایپ خود یاد دلائے گی۔', inOk: 'ٹھیک ہے', rs: 'میرا پرانا بیک اپ واپس لائیں',
    nv: 'آپ کا ڈیٹا ابھی گوگل ڈرائیو پر محفوظ نہیں', nvP: function (c) { return 'آپ کا ڈیٹا (' + c + ') ابھی صرف آپ کے موبائل میں ہے۔ موبائل گم یا خراب ہوا تو یہ ڈیٹا واپس نہیں آئے گا۔'; }, nvN: 'اپنی گوگل ڈرائیو میں محفوظ کرنے کے لیے نیچے والا بٹن دبائیں، اپنا جی میل چنیں، Google Drive پر ✓ لگا کر <b>Continue</b> دبائیں۔ بس ایک منٹ۔', go: '☁️ اپنی گوگل ڈرائیو میں محفوظ کریں', lt: 'ایک گھنٹے بعد',
    due: function (h) { return '🌙 رات کے ' + h + ' بج گئے، آج کا بیک اپ باقی ہے'; }, old: '☁️ پچھلا بیک اپ باقی ہے', dueP: 'نیا کام ابھی صرف آپ کے موبائل میں ہے، آپ کی گوگل ڈرائیو پر محفوظ نہیں ہوا۔'
  };
  var F = EN ? 'system-ui,Arial,sans-serif' : "'Jameel Noori Nastaleeq','JameelNooriNastaleeq','JNN','Noto Nastaliq Urdu',serif", ICO = '<svg viewBox="0 0 87.3 78" aria-hidden="true"><path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da"/><path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z" fill="#00ac47"/><path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.5l5.85 11.5z" fill="#ea4335"/><path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d"/><path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc"/><path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00"/></svg>';
  window.PBT_BK_ICO = ICO;
  function css() { if (document.getElementById('pbtBkCss')) return; var c = document.createElement('style'); c.id = 'pbtBkCss'; c.textContent =
    'body:has(#pbtBkO) .pbthd-edge{display:none!important}#pbtBkO{direction:' + (EN ? 'ltr' : 'rtl') + ';font-family:' + F + ';box-sizing:border-box;line-height:1.9;color:#1f2937;z-index:2147481600;position:fixed}#pbtBkO *{box-sizing:border-box}'
    + '#pbtBkO.pbkBig{inset:0;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:16px}'
    + '#pbtBkO .pbkX{background:#fff;border-radius:20px;border-top:7px solid #d93025;width:100%;max-width:400px;max-height:92vh;overflow:auto;padding:16px;text-align:center;box-shadow:0 12px 36px rgba(0,0,0,.4)}#pbtBkO.pbkGn .pbkX{border-top-color:#188038}'
    + '#pbtBkO svg{width:52px;height:46px;display:block;margin:0 auto 4px}#pbtBkO h4{margin:0;font:inherit;font-size:24px;color:#b3261e;line-height:1.9}#pbtBkO.pbkGn h4{color:#14532d}#pbtBkO p{margin:4px 0;font-size:18px}'
    + '#pbtBkO .pbkNt{background:#fef2f2;border-radius:12px;padding:4px 10px;font-size:17px}#pbtBkO.pbkGn .pbkNt{background:#ecfdf5}'
    + '#pbtBkO button{border:0;border-radius:14px;font:inherit;line-height:1.7;cursor:pointer;padding:6px 14px}' + (EN ? '#pbtBkO{line-height:1.5}#pbtBkO h4{font-size:20px;font-weight:800;line-height:1.35}#pbtBkO p{font-size:15px}#pbtBkO .pbkNt{font-size:14px;padding:8px 10px}#pbtBkO button{padding:11px 14px;font-weight:700}' : '') + '#pbtBkO .pbkGo{background:#15803d;color:#fff;font-size:20px;width:100%;margin-top:10px}#pbtBkO .pbkLt{background:#f1f5f9;color:#334155;font-size:17px;margin-top:8px}'; document.head.appendChild(c); }
  function show(kind, html, act) {
    if (document.getElementById('pbtBkO')) return false; css();
    var o = document.createElement('div'); o.id = 'pbtBkO'; o.className = kind; o.setAttribute('role', 'dialog'); if (/pbkGn/.test(kind)) o.setAttribute('data-keep', '1');
    o.innerHTML = '<div class="pbkX">' + ICO + html + '</div>';
    o.addEventListener('click', function (e) { var b = e.target.closest('[data-b]'); if (!b) return; o.remove(); var k = b.getAttribute('data-b'); if (act) act(k); if (k === 'go') { ses('go', Date.now()); call('go'); } else if (k === 'rs') call('restore'); });
    document.body.appendChild(o);
    /* تالا یا کوئی اور کھڑکی اوپر ہو تو اس بار نہیں، اگلی بار */
    var t = document.elementFromPoint(innerWidth / 2, innerHeight / 2); if (t && !o.contains(t)) { o.remove(); return false; }
    return true;
  }
  /* MA#209: جس ایپ کی نقل سرور پر بھی بنتی ہو وہ `tx()` سے اپنے سچے جملے دے (نقل بن چکی ہو تبھی)؛ باقی ایپس میں وہی اوپر والے */
  function tx(k) { return (call('tx', null) || {})[k] || (k === 'nvP' ? T.nvP(n()) : T[k]); }
  function later() { ses('later', Date.now()); }
  function n() { var c = call('count', 0); return Number(c).toLocaleString('en-US') + ' ' + (EN && c === 1 ? A.what.replace(/s$/, '') : A.what); }
  function tick(force) {
    if (document.visibilityState !== 'visible') return; scan();
    if (call('on', true) === false || !call('ready', true) || typing() || document.getElementById('pbtBkO') || document.getElementById('pbtTr')) return;
    if (S.tell) { if (show('pbkBig pbkGn', '<h4>' + T.done + '</h4><p>' + T.doneP + '</p><div class="pbkNt">' + T.doneN + '</div><button type="button" class="pbkGo" data-b="x">' + T.ok + '</button>')) { S.tell = 0; save(); } return; }
    if (st === 'ok' || st === 'work' || !force && Date.now() - ses('go') < 3 * 60e3) return;
    if (st === 'none') { if (S.intro || S.last) return; if (show('pbkBig pbkGn', '<h4>' + tx('in') + '</h4><p>' + tx('inP') + '</p><div class="pbkNt">' + T.inN + '</div><button type="button" class="pbkGo" data-b="x">' + T.inOk + '</button>' + (A.restore ? '<button type="button" class="pbkLt" data-b="rs">' + T.rs + '</button>' : ''))) { S.intro = 1; save(); } return; }
    if (!force && (Date.now() - ses('later') < HOUR || curAt && Date.now() - curAt < QUIET)) return;
    var bt = '<button type="button" class="pbkGo" data-b="go">' + T.go + '</button><button type="button" class="pbkLt" data-b="x">' + T.lt + '</button>', lt = function (k) { if (k === 'x') later(); };
    if (st === 'never') { show('pbkBig', '<h4>' + tx('nv') + '</h4><p>' + tx('nvP') + '</p><div class="pbkNt">' + T.nvN + '</div>' + bt, lt); return; }
    show('pbkBig', '<h4>' + (cut() >= new Date().setHours(0, 0, 0, 0) ? T.due((A.at || 21) - 12) : T.old) + '</h4><p>' + tx('dueP') + '</p>' + bt, lt);
  }
  window.PBTBk = { state: function () { return st; }, tick: tick, scan: scan };
  scan(); setTimeout(function () { tick(); }, 5000); setInterval(function () { tick(); }, 15000);
  setInterval(function () { if (document.visibilityState === 'visible' && (call('last', '') || '') !== (S.last || '')) tick(); }, 2000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') setTimeout(function () { tick(); }, 2500); });
})();
