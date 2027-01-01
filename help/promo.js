/* 📣 HD#436 (#735، مالک کا حکم): «مشہوری» — صرف مالک (لاگ اِن) کے لیے۔
   • کنٹیکٹس: .vcf فائل سے سب نام + نمبر ایک بار میں (فون بک میں بار بار جانا نہیں)، نمبر 92 والی شکل میں صاف، ایک نمبر ایک بار؛
     اینڈرائیڈ کروم میں «فون سے چنیں» (نہ ہو تو بٹن چھپا)؛ نام بدلنا، گروپ، «دوبارہ نہ بھیجیں»؛ بیک اپ فائل / واپس۔
   • اشتہار: ہر ایپ کے (ویڈیو / پوسٹر / میسج)، عنوان، لنک، 3 متبادل متن (باری باری)، متن میں {نام}۔
   • بھیجنا: ایپ + اشتہار چنیں ← جنہیں یہ اشتہار نہیں گیا انہیں ترتیب سے؛ «واٹس ایپ پر بھیجیں» = wa.me نئے ٹیب میں؛
     بھیجتے ہی «✅ بھیج دیا» (وقت کے ساتھ)؛ روزانہ حد (25، بدل سکیں)؛ ہر بھیجنے کے بعد 20 سیکنڈ وقفہ۔
     کوئی خودکار / ایک ساتھ بہت سے میسج نہیں — ہر میسج مالک خود واٹس ایپ میں Send دباتا ہے۔
   • HD#437: کئی اشتہار ٹک کر ایک بندے کو ایک ساتھ؛ «بھیجے گئے» الگ ڈبہ (اشتہار کے نشان کے ساتھ، دوبارہ بھیج سکیں)؛
     نئے (جنہیں کچھ نہیں گیا) اوپر؛ نیا خانہ «متن»: 20 اردو + 10 انگلش میسج باری باری، {نام} اور {میرا} بدلنے کی جگہ۔
   • سارا ڈیٹا صرف اسی فون میں (localStorage، کلید pbthd_promo_…) — فائربیس / سرور پر کبھی نہیں۔ پورا localStorage صاف کرنے والا کوئی کام نہیں۔ */
(function () {
  'use strict';
  if (window.__pmLoaded) return; window.__pmLoaded = 1;

  var K_C = 'pbthd_promo_contacts', K_A = 'pbthd_promo_ads', K_L = 'pbthd_promo_log', K_G = 'pbthd_promo_cfg', K_P = 'pbthd_promo_prevbackup', K_R = 'pbthd_promo_groups', K_Q = 'pbthd_promo_glog';
  var GAP = 20;                       // ہر بھیجنے کے بعد وقفہ (سیکنڈ)
  function defG() { return { lim: 25, last: 0, app: '', ad: '', me: 'عبدالحفیظ', meE: 'Abdul Hafeez', src: 'ur', ri: { u: 0, m: 0, e: 0 }, sel: [], hv: 0 }; }
  var D = { c: [], a: [], l: [], g: defG(), r: [], q: [] };
  var LX = { byPhone: {}, byAd: {} }, CM = null;
  var S = { one: '', tx1: 0, txe: {}, oy: 0, av: '', avk: '', ap: '', ak: '', who: '', aw: '', sel: {}, sq: '', sn: 40, fl: false, tab: 's', q: '', f: 'all', g: '', n: 40, edit: '', adEdit: null, aq: '', app: '', ad: '', sg: '', so: 'imp', skip: {}, sl: 40, ra: '', rq: '', rn: 40, imp: '', hist: false, np: null, md: null, back: '', gf: 'all', gpo: null, gc: '', gq: '', gn: false, ge: null, gh: '', vt: '', rv: '', rga: '', rgq: '', rgn: 40, pko: null, nsel: '', flash: '' };
  var root = null, tickT = 0, toastT = 0;
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var KINDS = { msg: '💬 میسج', video: '🎬 ویڈیو', poster: '🖼️ پوسٹر' };

  /* ───── 💬 میسج لائبریری: 20 اردو (1–14 عام، 15–20 مدرسہ) + 10 انگلش ───── */
  var LIB = {
    u: [
      `السلام علیکم {نام}! میں نے اپنی بنائی ہوئی ایپ «{ایپ}» تیار کی ہے۔ محبت سے گزارش ہے کہ موبائل میں انسٹال کر کے چلا کر دیکھیں۔ {لنک} — {میرا}`,
      `{نام}، آپ سے ایک چھوٹی سی درخواست ہے۔ «{ایپ}» انسٹال کریں، دو چار دن استعمال کریں، پھر اپنی رائے بتائیں۔ جزاک اللہ۔ {لنک}`,
      `محترم {نام}، میں سافٹ ویئر بناتا ہوں۔ «{ایپ}» میری اپنی محنت ہے۔ آپ کے کام کی ہو تو ضرور استعمال کریں۔ {لنک} — {میرا}`,
      `{نام}، آپ کی دعاؤں کا طالب ہوں۔ میری ایپ «{ایپ}» انسٹال کریں، اچھی طرح چیک کریں، پھر پلے اسٹور پر پیار بھری ریٹنگ دے دیں۔ {لنک}`,
      `السلام علیکم {نام}! خوشی کی خبر: میری نئی ایپ «{ایپ}» آ گئی ہے۔ ایک نظر ضرور ڈالیں۔ {لنک} — {میرا}`,
      `{نام}، اگر یہ ایپ آپ کے کام کی نہیں تب بھی انسٹال کر لیں، اور کسی ایسے بندے کو بھیج دیں جسے اس کی ضرورت ہو۔ «{ایپ}» {لنک}`,
      `پیارے {نام}، «{ایپ}» میں نے بڑی محنت سے بنائی ہے۔ آپ کی ایک ریٹنگ اور ایک فارورڈ میرے لیے بہت بڑی مدد ہے۔ شکریہ! {لنک}`,
      `{نام}، کسی دکاندار یا کاروباری دوست کو یہ ایپ بھیج دیں، شاید اس کے کام آ جائے۔ «{ایپ}» {لنک} — {میرا}`,
      `السلام علیکم {نام}! آپ کے مشورے میرے لیے قیمتی ہیں۔ «{ایپ}» انسٹال کر کے بتائیں کہ کیا بہتر کروں۔ {لنک}`,
      `{نام}، آج کل ہر کام موبائل پر ہوتا ہے۔ اسی لیے میں نے «{ایپ}» بنائی۔ آسان ہے، ایک بار آزما لیں۔ {لنک} — {میرا}`,
      `محترم {نام}، پلے اسٹور پر میری ایپ «{ایپ}» موجود ہے۔ انسٹال کریں اور اپنے جاننے والوں کو بھی بتائیں۔ اللہ آپ کو جزائے خیر دے۔ {لنک}`,
      `{نام}، یہ میرا ذاتی پروجیکٹ ہے، اس لیے آپ کی رائے بہت اہم ہے۔ «{ایپ}» چلا کر دیکھیں، جو کمی لگے ضرور بتائیں۔ {لنک}`,
      `السلام علیکم {نام}! ایک نیکی کا کام کر دیں: «{ایپ}» انسٹال کریں اور دو چار دن بعد اچھی ریٹنگ دیں۔ شکریہ۔ {لنک} — {میرا}`,
      `{نام}، میں آپ کو اپنی ایپ «{ایپ}» دکھانا چاہتا ہوں۔ فارغ وقت میں انسٹال کر کے دیکھ لیں، آپ کو پسند آئے گی۔ {لنک}`,
      `السلام علیکم {نام}! مدرسے کے حساب کتاب اور حفظ کے ریکارڈ کے لیے میں نے «{ایپ}» بنائی ہے۔ انسٹال کر کے دیکھیں۔ {لنک} — {میرا}`,
      `محترم {نام}، اگر آپ مدرسے سے جڑے ہیں تو یہ ایپ آپ کے کام کی ہے۔ کسی مولوی صاحب کو بھی بھیج دیں۔ «{ایپ}» {لنک}`,
      `{نام}، براہِ کرم یہ ایپ کسی عالم دین یا حافظ صاحب کو فارورڈ کر دیں۔ ان کے کام کی ہو سکتی ہے۔ «{ایپ}» {لنک} — {میرا}`,
      `السلام علیکم {نام}! کسی قاری صاحب یا مدرسے کے ناظم کو یہ ایپ دکھائیں۔ بچوں کی روزانہ کی پڑھائی کا ریکارڈ آسان ہو جائے گا۔ «{ایپ}» {لنک}`,
      `{نام}، آپ کی دعا اور تعاون چاہیے۔ «{ایپ}» انسٹال کریں، دو چار دن چلائیں، پھر پلے اسٹور پر محبت والی ریٹنگ دیں۔ {لنک} — {میرا}`,
      `محترم {نام}، دینی مدرسے کے لیے یہ ایک چھوٹی سی خدمت ہے۔ آپ خود دیکھیں اور کسی مولوی یا حافظ صاحب کو بھی فارورڈ کر دیں۔ جزاک اللہ! «{ایپ}» {لنک}`
    ],
    e: [
      `Hi {name}! I've built a business app called "{app}" and would love your feedback. Please install it and give it a try: {link} — {me}`,
      `Hello {name}, running a shop or small business? "{app}" can make daily work simpler. Free to try: {link}`,
      `Dear {name}, I design software, and "{app}" is my own work. If it suits your business, I'd be happy for you to use it. {link} — {me}`,
      `Hi {name}, a small favor: install "{app}", use it for a few days, then leave an honest rating on the Play Store. It means a lot! {link}`,
      `Hello {name}! Do you know a business owner who needs better sales and stock tracking? Please forward them "{app}". {link} — {me}`,
      `Hi {name}, "{app}" is simple, fast and works right on your mobile. Give it a quick try and tell me what you think. {link}`,
      `Dear {name}, even if this app isn't for you, please install it and share it with someone it could help. Thank you! "{app}" {link} — {me}`,
      `Hello {name}, I'm growing my apps and your support matters. Try "{app}" and let me know how I can improve it. {link}`,
      `Hi {name}! New from me: "{app}". Install it, explore it for a couple of days, and rate it if you like it. {link} — {me}`,
      `Dear {name}, thank you for always supporting me. Please check out "{app}" and pass it on to a friend in business. {link} — {me}`
    ]
  };

  /* ───── چھوٹے مددگار ───── */
  function $(s) { return root ? root.querySelector(s) : null; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ld(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function sv(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('⚠️ فون میں جگہ کم ہے — پہلے بیک اپ فائل لیں'); return false; } }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dayKey(t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function hm(t) { var d = new Date(t), h = d.getHours(), ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + pad(d.getMinutes()) + ' ' + ap; }
  function when(t) {
    var k = dayKey(t), n = Date.now();
    if (k === dayKey(n)) return 'آج ' + hm(t);
    if (k === dayKey(n - 864e5)) return 'کل ' + hm(t);
    var d = new Date(t); return d.getDate() + ' ' + MON[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '') + ' · ' + hm(t);
  }
  function uid() { return 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function showNum(p) { return /^923\d{9}$/.test(p) ? '0' + p.slice(2, 5) + ' ' + p.slice(5) : '+' + p; }
  function toast(m) {
    var t = $('#pmToast'); if (!t) return; t.textContent = m; t.style.display = 'block';
    clearTimeout(toastT); toastT = setTimeout(function () { if (t) t.style.display = 'none'; }, 2800);
  }
  function appList() {
    var A = []; try { A = (typeof APPS !== 'undefined' && APPS) || []; } catch (e) {}
    var arc = ['AB', 'FFPOS']; try { if (typeof arcList === 'function') { var al = arcList(); arc = arc.concat(Array.isArray(al) ? al : ((al && al.ids) || [])); } } catch (e) {}   /* HD#464 (مالک کا حکم): arcList() فہرست (array) دیتا ہے، .ids نہیں — الماری والی ایپس (آڑھت بک، FFPOS، …) Promo میں کبھی نہیں */
    return A.filter(function (a) { return a && !a.gone && !a.hide && a.id !== 'HD' && NOPROMO.indexOf(a.id) < 0 && arc.indexOf(a.id) < 0; });
  }
  /* HD#450 (مالک کا حکم): فروٹ منڈی (FM) گاہک کی ذاتی ایپ ہے — اس کی پرومو کبھی نہیں؛ ARCHIVE والی ایپس بھی نہیں */
  var NOPROMO = ['FM'];
  function appName(id) {
    var A = []; try { A = (typeof APPS !== 'undefined' && APPS) || []; } catch (e) {}
    for (var i = 0; i < A.length; i++) if (A[i].id === id) return A[i].ur || A[i].en || id;
    return id || '';
  }
  function uniq(a) { var o = {}, r = []; a.forEach(function (x) { if (x && !o[x]) { o[x] = 1; r.push(x); } }); return r; }

  /* ───── 📎 HD#441 (#748): گیلری کی فائلیں (پوسٹر / ویڈیو) — IndexedDB میں، صرف اسی فون میں ───── */
  var MU = {}, CS = null, GS = null;
  function idb() {
    return new Promise(function (res, rej) {
      try {
        var q = indexedDB.open('pbthd_promo_media', 1);
        q.onupgradeneeded = function () { q.result.createObjectStore('m'); };
        q.onsuccess = function () { res(q.result); };
        q.onerror = function () { rej(q.error); };
      } catch (e) { rej(e); }
    });
  }
  function idbOp(mode, fn) {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction('m', mode), r = fn(t.objectStore('m'));
        t.oncomplete = function () { db.close(); res(r && r.result); };
        t.onerror = t.onabort = function () { db.close(); rej(t.error); };
      });
    });
  }
  function muDrop(id) { if (MU[id]) { try { URL.revokeObjectURL(MU[id]); } catch (e) {} delete MU[id]; } }
  function mPut(id, blob) { muDrop(id); return idbOp('readwrite', function (s) { return s.put(blob, id); }); }
  function mGet(id) { return idbOp('readonly', function (s) { return s.get(id); }); }
  function mDel(id) { muDrop(id); return idbOp('readwrite', function (s) { return s.delete(id); }); }
  function mb(s) { s = +s || 0; return s >= 1048576 ? (s / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(s / 1024)) + ' KB'; }
  function thumbs() {
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll('[data-mid]'), function (el) {
      var id = el.getAttribute('data-mid');
      if (MU[id]) { el.src = MU[id]; return; }
      mGet(id).then(function (b) { if (!b) return; MU[id] = URL.createObjectURL(b); el.src = MU[id]; }).catch(function () {});
    });
  }
  function thumb(a) {
    if (a.m) return /^video/.test(a.m.t) ? (a.pu ? '<img class="pmTh" src="' + esc(absLink(a.pu)) + '" alt="">' : '<span class="pmTh">🎬</span>') : '<img class="pmTh" data-mid="' + esc(a.id) + '" alt="">';
    if (a.pu) return '<img class="pmTh" src="' + esc(absLink(a.pu)) + '" alt="" loading="lazy">';
    return '<span class="pmTh">' + ((KINDS[a.kind] || '').split(' ')[0]) + '</span>';
  }
  /* HD#450: ہیلپ ڈیسک (ریپو) کی ویڈیو / پوسٹر — فون میں فائل نہیں، اس لیے پہلی بار لا کر RF میں رکھیں */
  var RF = {};
  function rmed(a) {
    if (!a || a.m) return '';
    var l = String(a.link || ''), p = String(a.pu || '');
    if (a.kind === 'video') return /\.mp4(\?|$)/i.test(l) ? l : '';
    if (a.kind === 'poster') return /\.(jpe?g|png|webp)(\?|$)/i.test(l) ? l : (/\.(jpe?g|png|webp)(\?|$)/i.test(p) ? p : '');
    return '';
  }
  function hasF(a) { return !!(a && (a.m || rmed(a))); }
  /* HD#493 (#846): کئی صفحوں والا پوسٹر (PROMO_POSTERS میں more) — ایک ہی اشتہار، بھیجتے وقت سارے صفحے اکٹھے */
  function rmeds(a) {
    var l = rmed(a), P = []; if (!l) return [];
    try { P = (typeof PROMO_POSTERS !== 'undefined' && PROMO_POSTERS) || []; } catch (e) {}
    var p = P.filter(function (x) { return x && x.file === l; })[0];
    return [l].concat((p && p.more) || []);
  }
  function fileReady() {
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll('[data-pm="csfile"],[data-pm="gsfile"]'), function (b) { b.textContent = '📤 فائل تیار — ابھی بھیجیں'; b.className = 'pmB grn pmBig'; b.disabled = false; });
  }
  function mdClear() { if (S.md && S.md.u) { try { URL.revokeObjectURL(S.md.u); } catch (e) {} } S.md = null; }
  function medBox() {
    var m = S.md, a = null; if (S.adEdit) D.a.forEach(function (x) { if (x.id === S.adEdit) a = x; });
    if (m && m.blob) return (/^video/.test(m.t) ? '<video class="pmPrev" src="' + m.u + '" controls preload="metadata"></video>' : '<img class="pmPrev" src="' + m.u + '" alt="">') + '<div class="pmM">📎 ' + esc(m.n) + ' · ' + mb(m.s) + '</div>';
    if (m && m.rm) return '<div class="pmM">🗑️ فائل ہٹا دی جائے گی — «✅ محفوظ» دبائیں</div>';
    if (a && a.m) return (/^video/.test(a.m.t) ? '<video class="pmPrev" data-mid="' + esc(a.id) + '" controls preload="metadata"></video>' : '<img class="pmPrev" data-mid="' + esc(a.id) + '" alt="">') + '<div class="pmM">📎 ' + esc(a.m.n) + ' · ' + mb(a.m.s) + '</div>';
    return '<div class="pmM">ابھی کوئی فائل نہیں۔</div>';
  }
  function mdSet(f) {
    if (!f) return;
    if (!/^(image|video)\//.test(f.type || '')) { toast('⚠️ صرف تصویر یا ویڈیو چنیں'); return; }
    mdClear();
    var vid = /^video/.test(f.type);
    S.md = { blob: f, n: f.name || (vid ? 'video.mp4' : 'poster.jpg'), t: f.type, s: f.size, u: URL.createObjectURL(f) };
    var k = $('#pmAkind'); if (k) k.value = vid ? 'video' : 'poster';
    var t = $('#pmAtitle'); if (t && !t.value.trim()) t.value = S.md.n.replace(/\.[^.]+$/, '').slice(0, 80);
    var b = $('#pmMedBox'); if (b) { b.innerHTML = medBox(); thumbs(); }
    toast('✅ فائل چن لی — اب «✅ محفوظ» دبائیں');
  }

  /* HD#494 (#847، مالک کا پکا اصول): جو چیز سب سے آخر میں بنی وہ سب سے اوپر — ہر جگہ (اشتہار، بھیجنا، گروپس، ویڈیوز)۔
     نئی ویڈیو / پوسٹر کے اندراج (VIDEOS / PROMO_POSTERS) میں at: '2026-12-22' لکھیں؛ پرانوں کی تاریخ یہاں */
  var ATS = { '2026-11-19': 'MCS-Status-ur.mp4', '2026-12-22': 'poster-aio-ur-1.jpg poster-mcs-ur-1.jpg poster-hfz-ur-1.jpg' }, ATF = null;
  function base(l) { return String(l || '').split('?')[0].split('/').pop(); }
  function fileT(l) {
    if (!ATF) {
      ATF = {}; Object.keys(ATS).forEach(function (d) { ATS[d].split(' ').forEach(function (n) { ATF[n] = Date.parse(d + 'T12:00:00'); }); });
      try { VIDEOS.concat(PROMO_POSTERS).forEach(function (v) { if (v && v.at && v.file) ATF[base(v.file)] = Date.parse(String(v.at).length > 10 ? v.at : v.at + 'T12:00:00') || 0; }); } catch (e) {}
    }
    return ATF[base(l)] || 0;
  }
  function adT(a) {
    var t = fileT(a.link) || fileT(a.pu) || +a.t || 0; if (t) return t;
    var m = /^a([0-9a-z]{8})[0-9a-z]{1,4}$/.exec(a.id || ''); t = m ? parseInt(m[1], 36) : 0;
    return t > 1.6e12 && t < 4e12 ? t : 0;
  }
  function newest(L) { return L.map(function (a, i) { return { a: a, i: i, t: adT(a) }; }).sort(function (x, y) { return (y.t - x.t) || (x.i - y.i); }).map(function (x) { return x.a; }); }
  function vNewest(L) { return newest(L.map(function (v) { return { id: v.id, link: v.file, v: v }; })).map(function (x) { return x.v; }); }
  function day(t) { var d = new Date(t); return t ? d.getDate() + ' ' + MOU[d.getMonth()] + ' ' + d.getFullYear() : ''; }
  var MOU = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
  /* پلے اسٹور والی ایپس پہلے، پھر باقی */
  function onPlay(id) { try { return !!(APKS[id] && APKS[id].play); } catch (e) { return false; } }
  function appGrp(ids) { return { p: ids.filter(onPlay), o: ids.filter(function (x) { return !onPlay(x); }) }; }

  /* ───── 🎬 ہیلپ ڈیسک کی اپنی ویڈیوز (VIDEOS، app.js) — مشہوری میں ایپ وار ───── */
  function hdVids() {
    var V = [], VA = {}, MAP = { MCS: 'MCS', AIO: 'AIO', MA: 'MA', MD: 'Hifz-progress', HP: 'hafiz-musab-app' }, out = [], ok = {};
    ok.HD = 1; appList().forEach(function (a) { ok[a.id] = 1; });   /* HD#450: سبزی منڈی، دودھ ڈائری… سب — ایپ کا اپنا id بھی چلے؛ FM / ARCHIVE نہیں */
    try { [].concat((typeof PROMO_POSTERS !== 'undefined' && PROMO_POSTERS) || []).forEach(function (p) { if (p && p.file) V.push({ id: p.id, file: p.file, poster: p.file, ur: p.ur, en: p.en, share: p.share, app: p.app, link: p.link || '', _k: 'poster' }); }); } catch (e) {}
    try { V = ((typeof VIDEOS !== 'undefined' && VIDEOS) || []).concat(V); } catch (e) {}
    try { VA =(typeof VAPP !== 'undefined' && VAPP) || {}; } catch (e) {}
    V.forEach(function (v) {
      if (!v || !v.file) return;
      [].concat(v.app || VA[v.id] || 'HD').forEach(function (cd) { var app = MAP[cd] || cd; if (ok[app]) out.push({ id: (v._k ? 'hp_' : 'hv_') + v.id + '_' + app, app: app, v: v }); });
    });
    return out;
  }
  function hvNew() { var have = {}; D.a.forEach(function (a) { have[a.id] = 1; }); return hdVids().filter(function (x) { return !have[x.id]; }); }
  /* HD#450 (مالک کا حکم): ہر بار کھلتے ہی خود — ہیلپ ڈیسک میں جو نئی ویڈیو / پوسٹر آئے وہ اپنی ایپ کے نام کے نیچے خود کھڑا؛
     مالک نے 🗑️ سے ہٹایا ہو تو دوبارہ نہیں (D.g.del)، «📥 ہیلپ ڈیسک کی ویڈیوز» دبانے سے ہٹائے ہوئے بھی واپس */
  /* HD#534 (مالک کا حکم): پرانی اسکرینوں والی ہٹائی گئی ویڈیوز فون میں محفوظ Promo سے بھی نکل جائیں */
  var HVOLD = /^hv_(mcs-intro|mcs-full|mcs-signup|helpdesk|madrasa-guide|madrasa-promo|madrasa-st|aio-staff|aio-staff-en|aio-tour-ur|aio-tour-en|aio-ur|aio-en|maktaba-st)_/;
  function hvSync(force) {
    var del = D.g.del || {}, n = 0, had = D.a.length;
    D.a = D.a.filter(function (a) { return !HVOLD.test(a.id) && !(typeof OFF_APPS !== 'undefined' && OFF_APPS.indexOf(a.app) >= 0); }); if (D.a.length !== had) saveA();
    /* HD#547: مکتبہ کی ویڈیو اسی id پر نئی ہوئی — فون میں محفوظ پرانا عنوان / میسج نیا؛ مالک کا اپنا بدلا ہوا میسج ویسا ہی */
    D.a.forEach(function (a) {
      if (a.id !== 'hv_maktaba_MA' || !/^میرا مکتبہ — پورا مکتبہ ایک ایپ میں/.test(a.title)) return;
      var x = hdVids().filter(function (y) { return y.id === a.id; })[0]; if (!x) return;
      a.title = x.v.ur.slice(0, 80); if (/^السلام علیکم \{نام\}!\n📚 میرا مکتبہ — ہزاروں کتابیں ایک ایپ میں\n/.test(a.tx && a.tx[0] || '')) a.tx[0] = 'السلام علیکم {نام}!\n' + x.v.share; n++;
    });
    hvNew().forEach(function (x) {
      if (del[x.id] && !force) return;
      var v = x.v, pst = v._k === 'poster';
      D.a.push({ id: x.id, app: x.app, kind: pst ? 'poster' : 'video', title: String(v.ur || v.en || v.id).slice(0, 80), link: (pst && v.link) || v.file,
        tx: [v.share ? 'السلام علیکم {نام}!\n' + v.share : 'السلام علیکم {نام}! «{ایپ}» کی یہ ' + (pst ? 'تصویر' : 'ویڈیو') + ' دیکھیں۔ {لنک}', '', ''], rot: 0, m: null, pu: v.poster || '', t: Date.now() });
      delete del[x.id]; n++;
    });
    if (n) { D.g.del = del; saveA(); saveG(); }
    return n;
  }

  /* ───── 📲 بھیجنے سے پہلے میسج والی شیٹ: نام، میرا نام، میسج سامنے اور بدلنے کے قابل ───── */
  function srcl() { var n = (D.g.cm || []).length, SRCL = [['ur', '🇵🇰 اردو'], ['um', '🕌 اردو مدرسہ'], ['en', '🇬🇧 English']].map(function (x) { return [x[0], x[1] + ' (' + libPool(x[0]).length + ')']; }); return n ? SRCL.concat([['cu', '➕ میرے اپنے میسج (' + n + ')']]) : SRCL; }   /* HD#445: «اشتہار کا اپنا متن» ختم */
  function csDefMe(c, src) { return c.s || D.g.me || D.g.meE || ''; }
  function csText() {
    var c = { n: CS.name, s: CS.me }, en = CS.src === 'en';
    if (CS.src === 'ad' && S.one) return sigAdd(ownText(CS.ads[0], CS.name), c.s);
    if (CS.src === 'ad') {
      var parts = CS.ads.filter(function (a) { return adTexts(a).length || absLink(a.link); }).map(function (a) { return adMsg(a, c, pickVariant(a)); });
      return sigAdd(dlAdd((parts.length ? parts : [fill('السلام علیکم {نام}', c, CS.ads, false)]).join('\n\n━━━━━━\n\n'), CS.ads, false), c.s);
    }
    var pool = libPool(CS.src); return sigAdd(dlAdd(fill(pool[CS.idx % pool.length], c, CS.ads, en), CS.ads, en), c.s);
  }
  function csSync() {
    var n = $('#pmCn'), m = $('#pmCm'), t = $('#pmCt');
    if (n) CS.name = n.value; if (m) CS.me = m.value; if (t && CS.edited) CS.text = t.value;
  }
  function csShowText() { var t = $('#pmCt'); if (t) t.value = CS.text; var i = $('#pmCi'); if (i && CS.src !== 'ad') i.textContent = (CS.idx % libPool(CS.src).length + 1) + ' / ' + libPool(CS.src).length; }
  function closeSheet() { CS = null; GS = null; var s = $('#pmSheet'); if (s) s.remove(); }
  function openSheet(c, ads) {
    var src = D.g.src || 'ur'; if (src === 'um' || src === 'ad' || (src === 'cu' && !(D.g.cm || []).length)) src = 'ur';
    if (S.one) src = 'ad';
    CS = { p: c.p, ads: ads, src: src, idx: src === 'ad' ? 0 : ((D.g.ri[libKey(src)] || 0) % libPool(src).length), name: '', me: csDefMe(c, src), edited: false };   /* HD#445: بندے کا نام ہر بار خالی */
    CS.text = csText(); drawSheet();
  }
  function csOpts() {
    var h = S.one ? '<option value="ad|0"' + (CS.src === 'ad' ? ' selected' : '') + '>📌 اسی چیز کا اپنا متن</option>' : '';
    [['ur', '🇵🇰 اردو'], ['en', '🇬🇧 English'], ['cu', '➕ میرے اپنے']].forEach(function (g) {
      var pool = libPool(g[0]); if (!pool.length) return;
      h += '<optgroup label="' + g[1] + '">' + pool.map(function (m, k) {
        var n = muN(g[0], k), txt = String(m).replace(/\{\s*(نام|name)\s*\}[\s،,!]*/gi, '').replace(/\s+/g, ' ').trim().slice(0, 42);
        return '<option value="' + g[0] + '|' + k + '"' + (CS.src === g[0] && CS.idx % pool.length === k ? ' selected' : '') + '>' + (n ? '✅' + n + '× ' : '') + (k + 1) + '. ' + esc(txt) + '</option>';
      }).join('') + '</optgroup>';
    });
    return h;
  }
  function drawSheet() {
    var old = $('#pmSheet'), c = cmap()[CS.p] || {}, lib = CS.src !== 'ad', n = lib ? libPool(CS.src).length : 0;
    if (old) old.remove();
    var att = CS.ads.map(function (a) { return '<div style="flex:none;text-align:center;max-width:70px">' + thumb(a) + '<div class="pmM" style="font-size:11px;line-height:1.4;overflow:hidden;max-height:32px">' + esc(a.title) + '</div></div>'; }).join('');
    var L = (LX.byPhone[CS.p] || []).slice().sort(function (a, b) { return b.t - a.t; }), seen = {}, past = '';
    L.forEach(function (l) { if (seen[l.d]) return; seen[l.d] = 1; past += '<span class="pmTg">' + ((KINDS[l.k] || '').split(' ')[0]) + ' ' + esc(appName(l.a)) + ' · ' + when(l.t) + '</span>'; });
    var hasFile = !(S.one && S.tx1) && CS.ads.some(hasF);
    var d = document.createElement('div'); d.id = 'pmSheet'; d.className = 'pmSheet';
    d.innerHTML = '<div class="pmSh">' +
      '<div class="pmLn"><h3 style="flex:1;margin:0">📲 میسج بھیجیں</h3><button class="pmB gry sm" data-pm="csx">✖ بند</button></div>' +
      '<div class="pmAtt">' + att + '</div>' +
      '<label>👤 کس کو — نام لکھیں</label><input class="pmIn" id="pmCn" data-pmc="cn" maxlength="60" placeholder="مثلاً: محترم نوید صاحب" value="' + esc(CS.name) + '">' +
      '<div class="pmM"><span class="ltr">' + showNum(CS.p) + '</span>' + (c.g ? ' · 🏷️ ' + esc(c.g) : '') + '</div>' +
      '<label>✍️ میرا نام (میسج کے آخر میں لگے گا، یاد بھی رہے گا)</label><input class="pmIn" id="pmCm" data-pmc="cm" maxlength="40" value="' + esc(CS.me) + '">' +
      '<label>📱 کون سا واٹس ایپ</label><select class="pmIn" data-pmc="cwa"><option value="b"' + ((D.g.wa || 'b') !== 'n' ? ' selected' : '') + '>Business WhatsApp</option><option value="n"' + (D.g.wa === 'n' ? ' selected' : '') + '>Normal WhatsApp</option></select>' +
      '<label>💬 میسج چنیں (✅ = پہلے استعمال ہو چکا)</label><select class="pmIn" data-pmc="cmi">' + csOpts() + '</select>' +
      '<label>📝 متن — اس بندے کے لیے بدلیں یا لائنیں بڑھائیں</label><textarea class="pmIn" id="pmCt" data-pmc="ct" rows="9">' + esc(CS.text) + '</textarea>' +
      tpBar(CS.src) + '<div class="pmRow"><button class="pmB gry sm" data-pm="csreset">↺ اصل میسج واپس</button></div>' +
      (past ? '<div class="pmM">📤 اسے پہلے جا چکا:</div><div>' + past + '</div>' : '<div class="pmM">🆕 اسے ابھی کچھ نہیں بھیجا۔</div>') +
      '<label><input type="checkbox" id="pmCsv"> اس کنٹیکٹ کا نام بھی یہی محفوظ کریں</label>' +
      '<div class="pmStick">' + (hasFile ? '<div class="pmRow"><button class="pmB grn pmBig" data-pm="csfile">📎 ' + (CS.ads[0].kind === 'video' ? 'ویڈیو' : 'پوسٹر') + ' + متن بھیجیں</button></div><div class="pmM">فون کی شیئر ونڈو کھلے گی ← واٹس ایپ ← «' + esc(c.n || showNum(CS.p)) + '» چنیں۔</div>' : '') +
      '<div class="pmRow"><button class="pmB ' + (hasFile ? 'blue' : 'grn pmBig') + '" data-pm="cssend">📲 ' + (hasFile ? 'صرف متن — سیدھا اس کی چیٹ میں' : 'سیدھا اس کی واٹس ایپ چیٹ میں بھیجیں') + '</button></div></div></div>';
    if (hasFile && S.one) prep(CS.ads[0]).catch(function () {});   /* فائل پہلے سے تیار — بٹن ایک ہی بار دبانا پڑے */
    root.appendChild(d); thumbs();
  }
  /* HD#444 (مالک کا حکم): پیغام بزنس واٹس ایپ (com.whatsapp.w4b) سے؛ نارمل چننا ہو تو شیٹ میں «کون سا واٹس ایپ» سے بدلیں۔ بزنس ایپ نہ ہو تو عام wa.me */
  function openWa(phone, text) {
    var web = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(text), url = web, biz = (D.g.wa || 'b') !== 'n', tab = true;
    if (biz && /android/i.test(navigator.userAgent || '')) { url = 'intent://send?phone=' + phone + '&text=' + encodeURIComponent(text) + '#Intent;scheme=whatsapp;package=com.whatsapp.w4b;S.browser_fallback_url=' + encodeURIComponent(web) + ';end'; tab = false; }
    var a = document.createElement('a'); a.href = url; if (tab) { a.target = '_blank'; a.rel = 'noopener'; } a.dataset.wd = '1'; a.style.display = 'none';
    document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 800);
  }
  /* HD#455 (#762): «بھیجا» تب لکھا جائے جب خود ٹک لگائیں — واٹس ایپ کھلتے ہی نہیں۔ بٹن دبانے پر صرف واٹس ایپ کھلتا ہے اور نیچے پیلی پٹی «✔️ ٹک — بھیج دیا / ✖ نہیں بھیجا» رہتی ہے؛ ٹک پر ہی ریکارڈ، «بھیجے گئے» ڈبہ اور دھواں؛ ✖ پر کچھ نہیں لکھا جاتا */
  var K_PD = 'pbthd_promo_pending', PD = null;
  function pendSave() { try { if (PD) localStorage.setItem(K_PD, JSON.stringify(PD)); else localStorage.removeItem(K_PD); } catch (e) {} }
  function pendLoad() { if (PD) return; try { var o = JSON.parse(localStorage.getItem(K_PD) || 'null'); if (o && o.p && Array.isArray(o.ids)) PD = o; } catch (e) {} }
  function pendSet(o) { PD = o; pendSave(); pendDraw(); }
  function pendDraw() {
    if (!root) return;
    var old = root.querySelector('#pmPend'); if (old) old.remove();
    root.classList.toggle('pmHasPend', !!PD);
    if (!PD) return;
    var c = cmap()[PD.p] || {}, d = document.createElement('div'); d.id = 'pmPend'; d.className = 'pmPend';
    d.innerHTML = '<div class="pmM" style="color:#78350f;font-size:15px;line-height:1.7">📲 <b>' + esc(c.n || '') + '</b> <span class="ltr">' + showNum(PD.p) + '</span> — واٹس ایپ میں میسج بھیج کر واپس آئیں؛ چلا گیا ہو تو ٹک لگائیں۔</div>' +
      '<div class="pmRow"><button class="pmB grn pmBig" data-pm="pdok">✔️ ٹک — بھیج دیا</button><button class="pmB gry" data-pm="pdno">✖ نہیں بھیجا</button></div>' +
      (PD.text ? '<div class="pmRow"><button class="pmB blue sm" data-pm="pdre">🔁 چیٹ دوبارہ کھولیں</button></div>' : '');
    root.appendChild(d);
  }
  function pendDone() {
    var o = PD; if (!o) return; PD = null; pendSave(); pendDraw();
    var c = cmap()[o.p]; if (!c) { toast('⚠️ کنٹیکٹ نہیں ملا'); return; }
    var ads = D.a.filter(function (a) { return o.ids.indexOf(a.id) >= 0; });
    ads.forEach(function (ad) {
      D.l.push({ p: c.p, n: c.n, a: ad.app, d: ad.id, dt: ad.title, k: ad.kind, v: (o.vs && o.vs[ad.id]) || 0, t: o.t });
      if (o.src === 'ad') ad.rot = (ad.rot || 0) + 1;
    });
    if (o.sheet) {
      if (o.sv && o.nm && o.nm !== c.n) { c.n = o.nm; saveC(); }
      if (o.src !== 'ad') { D.g.ri[libKey(o.src)] = o.idx + 1; muBump(o.src, o.idx); }
      if (o.me) { D.g.me = D.g.meE = o.me; }
    } else { try { muBump(o.src, o.idx); } catch (e) {} }
    D.g.last = o.t; if (o.src !== 'ad') D.g.src = o.src;
    if (c.r) { c.r = 0; saveC(); }
    saveL(); if (o.src === 'ad') saveA(); saveG(); puff(c.p, renderS);
  }
  function pendBlock() { if (!PD) return false; toast('⏳ پہلے نیچے والے میسج پر ✔️ ٹک یا ✖ دبائیں'); return true; }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && PD && root) { pendDraw(); toast('✅ میسج چلا گیا ہو تو نیچے ✔️ ٹک لگائیں'); } });
  function saveBlob(name, blob) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function shareFiles(ads, text, phone) {
    var need = ads.filter(function (a) { return rmed(a) && !RF[a.id]; });
    if (need.length) {
      toast('⏳ فائل تیار ہو رہی ہے…');
      Array.prototype.forEach.call(root ? root.querySelectorAll('[data-pm="csfile"],[data-pm="gsfile"]') : [], function (b) { b.disabled = true; b.textContent = '⏳ فائل تیار ہو رہی ہے…'; });
      return Promise.all(need.map(function (a) {
        return Promise.all(rmeds(a).map(function (l) {
          var u = absLink(l);
          return fetch(u).then(function (r) { if (!r.ok) throw new Error('http'); return r.blob(); }).then(function (b) {
            var nm = decodeURIComponent(u.split('/').pop().split('?')[0] || '') || (a.id + (a.kind === 'video' ? '.mp4' : '.jpg'));
            return new File([b], nm, { type: b.type || (a.kind === 'video' ? 'video/mp4' : 'image/jpeg') });
          });
        })).then(function (fs) { RF[a.id] = fs; });
      })).then(function () { fileReady(); toast('✅ فائل تیار — اب «📤 فائل تیار — ابھی بھیجیں» دبائیں'); return false; })
        .catch(function () { fileReady(); toast('⚠️ فائل نہیں آ سکی — انٹرنیٹ دیکھ کر دوبارہ دبائیں'); return false; });
    }
    return Promise.all(ads.filter(hasF).map(function (a) {
      if (RF[a.id]) return RF[a.id];
      return mGet(a.id).then(function (b) { return b ? new File([b], a.m.n || (a.id + (/^video/.test(a.m.t) ? '.mp4' : '.jpg')), { type: a.m.t || b.type }) : null; });
    })).then(function (fs) {
      fs = [].concat.apply([], fs).filter(Boolean);
      if (!fs.length) { toast('⚠️ فائل فون میں نہیں ملی — اشتہار میں دوبارہ چنیں'); return false; }
      if (navigator.canShare && navigator.canShare({ files: fs })) {
        return navigator.share({ files: fs, text: text }).then(function () { return true; }).catch(function (e) { if (!(e && e.name === 'AbortError')) toast('⚠️ شیئر نہیں ہو سکا'); return false; });
      }
      fs.forEach(function (f) { saveBlob(f.name, f); }); openWa(phone, text);
      toast('📥 فائل ڈاؤن لوڈ میں محفوظ ہوئی — واٹس ایپ میں اٹیچ کریں'); return true;
    }).catch(function () { toast('⚠️ فائل نہیں کھلی'); return false; });
  }
  function sheetSend(withFile) {
    if (!CS) return;
    var c = cmap()[CS.p]; if (!c) return;
    var st = sendState(); if (st.off) { toast(st.t); return; }
    csSync();
    var text = String(CS.edited ? CS.text : ($('#pmCt') ? $('#pmCt').value : CS.text)).trim();
    if (!text) { toast('⚠️ میسج خالی ہے'); return; }
    var ads = CS.ads, src = CS.src, idx = CS.idx, vs = {}, now = Date.now(), nm = (CS.name || '').trim(), sv = $('#pmCsv') && $('#pmCsv').checked;
    ads.forEach(function (a) { var t = adTexts(a); vs[a.id] = src === 'ad' ? (t.length ? (a.rot || 0) % t.length : 0) : idx; });

    var meN = String(CS.me || '').trim();
    function pend(isFile) { closeSheet(); pendSet({ p: c.p, ids: ads.map(function (x) { return x.id; }), vs: vs, src: src, idx: idx, nm: nm, sv: !!sv, me: meN, t: now, sheet: 1, text: isFile ? '' : text }); }
    if (!withFile) { openWa(c.p, text); pend(false); return; }
    shareFiles(ads, text, c.p).then(function (ok) { if (ok) pend(true); });
  }

  /* ───── ڈیٹا ───── */
  function load() {
    var c = ld(K_C, []), a = ld(K_A, []), l = ld(K_L, []), g = ld(K_G, {});
    D.c = Array.isArray(c) ? c : []; D.a = Array.isArray(a) ? a : []; D.l = Array.isArray(l) ? l : [];
    D.a.forEach(function (x) { if (/^hv_madrasa-/.test(x.id) && x.tx && x.tx[0]) x.tx[0] = String(x.tx[0]).replace(/(3|تین) دن بالکل مفت/, '7 دن بالکل مفت'); });   /* HD#531: مدرسہ کا ٹرائل اب 7 دن (MD#262) */
    D.g = defG();
    if (g && typeof g === 'object') for (var k in g) D.g[k] = g[k];
    D.g.lim = Math.max(1, Math.min(500, parseInt(D.g.lim, 10) || 25));
    normG(); loadGroups();
  }
  function normG() {
    var g = D.g, r = g.ri && typeof g.ri === 'object' ? g.ri : {};
    g.ri = { u: +r.u || 0, m: +r.m || 0, e: +r.e || 0, c: +r.c || 0 };
    g.cm = Array.isArray(g.cm) ? g.cm.map(String).filter(function (x) { return x.trim(); }).slice(0, 100) : [];
    g.mu = g.mu && typeof g.mu === 'object' ? g.mu : {};
    g.lx = g.lx && typeof g.lx === 'object' ? g.lx : {}; g.ld = g.ld && typeof g.ld === 'object' ? g.ld : {};
    g.me = String(g.me == null ? 'عبدالحفیظ' : g.me); g.meE = String(g.meE == null ? 'Abdul Hafeez' : g.meE);
    g.land = Array.isArray(g.land) ? g.land.filter(function (c) { return c && /^\d{10,14}$/.test(c.p); }).map(function (c) { return { p: String(c.p), n: String(c.n || '') }; }) : [];   /* HD#498 */
    g.bad = Array.isArray(g.bad) ? g.bad.filter(function (c) { return c && c.t; }).slice(0, 300) : [];
    g.src = /^(ur|um|en|cu)$/.test(g.src) ? g.src : 'ur';
    g.wa = g.wa === 'n' ? 'n' : 'b';
    g.sel = Array.isArray(g.sel) ? g.sel.map(String) : [];
  }
  function reindex() {
    LX = { byPhone: {}, byAd: {} }; CM = null;
    D.l.forEach(function (l) { (LX.byPhone[l.p] = LX.byPhone[l.p] || []).push(l); (LX.byAd[l.d] = LX.byAd[l.d] || {})[l.p] = l; });
  }
  function cmap() { if (!CM) { CM = {}; D.c.forEach(function (c) { CM[c.p] = c; }); } return CM; }
  function saveC() { CM = null; return sv(K_C, D.c); }
  function saveA() { return sv(K_A, D.a); }
  function saveL() { reindex(); return sv(K_L, D.l); }
  function saveG() { return sv(K_G, D.g); }
  function lim() { return D.g.lim; }
  function todayN() { var k = dayKey(Date.now()), o = {}, n = 0; D.l.forEach(function (l) { if (dayKey(l.t) === k && !o[l.t]) { o[l.t] = 1; n++; } }); return n; }
  function waitLeft() { var r = Math.ceil((D.g.last + GAP * 1000 - Date.now()) / 1000); return r > 0 && r <= GAP ? r : 0; }
  function grpList() { return uniq(D.c.map(function (c) { return c.g; })).sort(); }

  /* ───── نمبر صاف کرنا (پاکستانی ← 92…) ───── */
  /* ☎️ HD#498: PTCL / لینڈ لائن — واٹس ایپ کی فہرست (D.c) میں نہیں، صرف پرنٹ والی لسٹ میں (D.g.land)۔ 021 / 042 = کوڈ کے بعد 8 ہندسے، باقی شہر = کل 9 (0 کے بغیر)؛ UAN 111 */
  function landP(d) { return /^(21|42)\d{8}$/.test(d) || (/^[24-9]\d{8}$/.test(d) && !/^(21|42|800|900)/.test(d)) || /^[24-9]\d111\d{6}$/.test(d) ? { skip: 'land', p: '92' + d } : { skip: 'bad' }; }
  /* پرنٹ کے لیے آخری چھلنی: 038 / 039 جیسے کوڈ نہیں ہوتے، آخر میں سات صفر یا 10 سے کم ہندسے = غلط */
  function prOk(p) { return /^923/.test(p) ? /^923[0-7]\d{8}$/.test(p) && !/0{7}$/.test(p) : p.length >= 10 && !/^(\d)\1+$/.test(p); }
  function norm(raw) {
    var s = String(raw == null ? '' : raw).replace(/^\s*tel:/i, '').trim(), plus = /^\+/.test(s), d = s.replace(/\D/g, ''), intl = plus;
    if (!d) return { skip: 'bad' };
    if (d.indexOf('00') === 0) { d = d.slice(2); intl = true; }
    if (!intl) {
      if (/^03\d{9}$/.test(d)) return '92' + d.slice(1);
      if (/^3\d{9}$/.test(d)) return '92' + d;
      if (d.charAt(0) === '0') return landP(d.slice(1));          // لینڈ لائن / نامکمل
      if (d.length < 10) return { skip: 'bad' };                  // HD#498: شہر کے کوڈ کے بغیر / ادھورا — پہلے بیرونِ ملک سمجھا جاتا تھا
    }
    if (d.indexOf('920') === 0) d = '92' + d.slice(3);            // +92 (0)300…
    if (d.indexOf('92') === 0) return /^923\d{9}$/.test(d) ? d : landP(d.slice(2));
    if (d.length >= 8 && d.length <= 15) return d;                // بیرونِ ملک نمبر جیسا ہے
    return { skip: 'bad' };
  }

  /* ───── vCard (.vcf) پڑھنا ───── */
  function qp(v) {
    var b = [], enc = new TextEncoder(), i = 0, ch;
    while (i < v.length) {
      if (v.charAt(i) === '=' && /^[0-9A-Fa-f]{2}$/.test(v.substr(i + 1, 2))) { b.push(parseInt(v.substr(i + 1, 2), 16)); i += 3; }
      else { ch = String.fromCodePoint(v.codePointAt(i)); enc.encode(ch).forEach(function (x) { b.push(x); }); i += ch.length; }
    }
    try { return new TextDecoder('utf-8').decode(new Uint8Array(b)); } catch (e) { return v; }
  }
  function unesc(v) { return String(v || '').replace(/\\n/gi, ' ').replace(/\\([,;:\\])/g, '$1').replace(/\s+/g, ' ').trim(); }
  function parseVcf(txt) {
    var raw = String(txt || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n'), lines = [], i, last;
    for (i = 0; i < raw.length; i++) {
      last = lines.length - 1;
      if (last >= 0 && /QUOTED-PRINTABLE/i.test(lines[last]) && /=$/.test(lines[last])) lines[last] = lines[last].slice(0, -1) + raw[i];
      else if (last >= 0 && /^[ \t]/.test(raw[i])) lines[last] += raw[i].slice(1);
      else lines.push(raw[i]);
    }
    var out = [], cur = null;
    lines.forEach(function (ln) {
      var u = ln.trim(); if (!u) return;
      if (/^BEGIN:VCARD/i.test(u)) { cur = { fn: '', n: '', org: '', tels: [] }; return; }
      if (/^END:VCARD/i.test(u)) { if (cur) out.push(cur); cur = null; return; }
      if (!cur) return;
      var ix = ln.indexOf(':'); if (ix < 1) return;
      var head = ln.slice(0, ix), val = ln.slice(ix + 1), prop = head.split(';')[0].split('.').pop().toUpperCase();
      if (/QUOTED-PRINTABLE/i.test(head)) val = qp(val);
      if (prop === 'FN') cur.fn = unesc(val);
      else if (prop === 'N') { var q = val.split(';'); cur.n = unesc([q[1], q[2], q[0]].filter(Boolean).join(' ')); }
      else if (prop === 'ORG') cur.org = unesc(val.split(';')[0]);
      else if (prop === 'TEL') { if (val.trim()) cur.tels.push(val.trim()); }
    });
    return out.map(function (c) { return { n: c.fn || c.n || c.org || '', tels: c.tels }; });
  }

  /* ───── کنٹیکٹس شامل کرنا (پرانے نام / نشان / ریکارڈ ویسے ہی رہتے ہیں) ───── */
  function addContacts(list) {
    var map = cmap(), r = { cards: list.length, add: 0, dup: 0, land: 0, bad: 0 }, now = Date.now(), lm = {}, bm = {};
    D.g.land.forEach(function (c) { lm[c.p] = c; }); D.g.bad.forEach(function (c) { bm[c.t] = 1; });
    list.forEach(function (it) {
      (it.tels || []).forEach(function (t) {
        var p = norm(t);
        if (p && p.skip) { if (p.skip === 'land') { r.land++; if (!lm[p.p]) D.g.land.push(lm[p.p] = { p: p.p, n: it.n || '' }); else if (it.n) lm[p.p].n = it.n; } else { r.bad++; t = String(t).slice(0, 40); if (!bm[t] && D.g.bad.length < 300) { bm[t] = 1; D.g.bad.push({ n: String(it.n || '').slice(0, 60), t: t }); } } return; }
        if (!p) { r.bad++; return; }
        if (map[p]) { r.dup++; if (!map[p].o && it.n) { map[p].o = it.n; if (!map[p].n || map[p].n === showNum(p)) map[p].n = it.n; } return; }
        var c = { p: p, n: it.n || showNum(p), o: it.n || '', g: it.g || '', x: 0, t: now };
        D.c.push(c); map[p] = c; r.add++;
      });
    });
    saveC(); saveG(); PKT = null; return r;
  }
  /* ───── کال لاگ / پیسٹ کیے نمبر (سیو نہ ہوں تب بھی) ───── */
  function parseCalls(txt) {
    var out = [], re = /<call\s[^>]*>/gi, m;
    function at(tag, k) { var r = new RegExp('\\b' + k + '="([^"]*)"', 'i').exec(tag); return r ? r[1] : ''; }
    function dec(v) { return String(v).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, function (x, n) { return String.fromCharCode(+n); }); }
    while ((m = re.exec(txt))) {
      var num = at(m[0], 'number'), nm = dec(at(m[0], 'contact_name')); if (!num) continue;
      if (/^\(?unknown\)?$/i.test(nm)) nm = '';
      out.push({ n: nm, tels: [num], g: at(m[0], 'type') === '3' ? 'مس کال' : 'کال لاگ' });
    }
    return out;
  }
  function parseNums(txt, g) {
    var out = [], m, re = /\+?\d[\d \t\-()]{8,16}\d/g;
    while ((m = re.exec(String(txt || '')))) out.push({ n: '', tels: [m[0]], g: g || 'نمبر' });
    return out;
  }
  function impMsg(r, extra) {
    return '<div class="pmNote ok">✅ ' + r.cards + ' کنٹیکٹ پڑھے — نئے نمبر <b>' + r.add + '</b> · پہلے سے موجود <b>' + r.dup + '</b>' +
      (r.sync ? ' · نام بدلے <b>' + r.ren + '</b> · فون بک میں اب نہیں <b>' + r.gone + '</b>' : '') +
      (r.land ? ' · ☎️ PTCL (صرف پرنٹ میں) <b>' + r.land + '</b>' : '') + (r.bad ? ' · غلط نمبر چھوڑے <b>' + r.bad + '</b>' : '') + (extra ? '<br>' + extra : '') + '</div>';
  }
  function readFile(f) {
    return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result || '')); }; r.onerror = function () { rej(r.error); }; r.readAsText(f, 'utf-8'); });
  }
  function importFiles(files) {
    if (!files || !files.length) return;
    var all = [], notV = 0, p = Promise.resolve();
    Array.prototype.forEach.call(files, function (f) {
      p = p.then(function () { return readFile(f); }).then(function (t) { if (/BEGIN:VCARD/i.test(t)) all = all.concat(parseVcf(t)); else if (/<call\s/i.test(t)) { try { if (window.PBTNum) window.PBTNum.take(t); } catch (e) {} all = all.concat(parseCalls(t)); } else { var pn = parseNums(t, 'کال لاگ'); if (pn.length) all = all.concat(pn); else notV++; } }).catch(function () { notV++; });
    });
    p.then(function () {
      if (!all.length) { S.imp = '<div class="pmNote bad">⚠️ اس فائل میں کوئی کنٹیکٹ یا نمبر نہیں ملا — .vcf فائل یا کال لاگ فائل (XML / CSV) چنیں۔</div>'; }
      else S.imp = impMsg(addContacts(all), notV ? '⚠️ ' + notV + ' فائل .vcf نہیں تھی' : '');
      if (root && S.tab === 'c') renderC();
    });
  }
  /* 🔄 HD#496 (مالک کا حکم، #853): «فون بک سے تازہ کریں» — گوگل فون بک چپ چاپ پڑھنے نہیں دیتا، اس لیے فون کی اپنی فہرست میں «Select all» ← «Done» (HD#501 سے .vcf فائل، `syncFile`)؛
     پھر فہرست عین فون بک جیسی: نئے شامل، بدلے نام تازہ، ہٹے ہوئے نمبر `z` (فہرست / پرنٹ سے چھپے، ریکارڈ محفوظ — «📵 فون بک میں نہیں»)۔ مالک کا اپنا بدلا نام نہیں چھیڑتا۔ */
  function syncPhone(list) {
    var got = {}, n = 0, had = D.c.filter(function (c) { return !c.z; }).length;
    list.forEach(function (it) { (it.tels || []).forEach(function (t) { var p = norm(t); if (p && !p.skip && !got[p]) { got[p] = it.n || ' '; n++; } }); });
    if (!n) { toast('⚠️ کوئی موبائل نمبر نہیں ملا — پرانی فہرست ویسی ہی ہے'); return; }
    if (n < had * 0.8 && !confirm('اس فائل میں صرف ' + n + ' نمبر ہیں، پہلے ' + had + ' تھے۔\n\nفہرست صرف انہی ' + n + ' کی رہ جائے؟\n(شاید فائل پرانی یا ادھوری ہے — «Cancel» کر کے تازہ فائل چنیں)')) return;
    D.g.land = []; D.g.bad = [];   /* HD#498: PTCL اور غلط نمبر بھی عین تازہ فون بک کے */
    var r = addContacts(list); r.sync = 1; r.ren = 0; r.gone = 0;
    D.c.forEach(function (c) {
      var g = got[c.p]; if (!g) { if (!c.z) r.gone++; c.z = 1; return; }
      delete c.z; g = g.trim(); if (g && g !== c.o) { if (!c.o || c.n === c.o || c.n === showNum(c.p)) { if (c.n !== g) r.ren++; c.n = g; } c.o = g; }
    });
    D.g.pbAt = Date.now(); saveC(); saveG(); PKT = null; S.imp = impMsg(r); if (root && S.tab === 'c') renderC(); return true;
  }
  /* HD#501 (مالک کی اسکرین شاٹ): Chrome کی «Select contacts» اسکرین میں Select all ہے ہی نہیں اور ہم لگا نہیں سکتے — اس لیے تازہ کرنا فون بک کی .vcf فائل سے (navigator.contacts.select سے پوری فہرست تازہ کرنا دوبارہ نہ لگائیں) */
  var SYQ = false;
  function syncFile(files) {
    if (!files || !files.length) return;
    var all = [], bad = 0, p = Promise.resolve();
    Array.prototype.forEach.call(files, function (f) { p = p.then(function () { return readFile(f); }).then(function (t) { if (/BEGIN:VCARD/i.test(t)) all = all.concat(parseVcf(t)); else bad++; }).catch(function () { bad++; }); });
    p.then(function () {
      if (bad || !all.length) { toast('⚠️ یہ فون بک کی فائل نہیں — وہ فائل چنیں جس کے آخر میں .vcf لکھا ہو'); return; }
      if (syncPhone(all)) { SYQ = false; pktDraw(); toast('✅ فون بک تازہ — ' + pktList().L.length + ' نمبر'); var e = $('#pmPkt'); if (e) e.scrollIntoView(); }
    });
  }
  /* 🖨️ جیبی لسٹ (help/pocket.js) — HD#498 (مالک کا حکم): «واٹس ایپ پر بھیجیں» ← پوچھے 2 یا 4 صفحے ← PDF بنے ← سبز بٹن سے شیئر۔
     PDF بننے کے بعد شیئر خود نہیں کھلتا (فون ٹچ مانگتا ہے)، اس لیے دوسرا بٹن۔ ویب لنک نہیں: لوگوں کے نمبر کبھی سرور پر نہیں جاتے */
  var PKT = null, PKB = false;
  function pktList() {
    var seen = {}, o = { L: [], land: 0, bad: D.g.bad.slice() };
    D.c.forEach(function (c) { if (c.z || seen[c.p]) return; seen[c.p] = 1; if (prOk(c.p)) o.L.push(c); else o.bad.push({ n: c.n, t: showNum(c.p) }); });
    if (!D.g.noLand) D.g.land.forEach(function (c) { if (!seen[c.p]) { seen[c.p] = 1; o.L.push(c); o.land++; } });
    return o;
  }
  /* HD#505 (مالک کا حکم): پرنٹ کی دو ترتیبیں — A to Z (نام) / نمبر (0300، 0301 … اکٹھے)؛ چنی ہوئی D.g.pks میں یاد */
  function pks() { return D.g.pks === 'num' ? 'num' : 'az'; }
  function pksBtns(sm) { return [['az', '🔤 A to Z — نام سے'], ['num', '🔢 نمبر سے — 0300، 0301…']].map(function (k) { var on = pks() === k[0]; return '<button style="flex:1 1 0;padding:0 4px" class="pmB ' + (sm ? 'sm ' : '') + (on ? 'blue' : 'gry') + '" data-pm="pksort" data-v="' + k[0] + '" aria-pressed="' + on + '">' + (on ? '✅ ' : '') + k[1] + '</button>'; }).join(''); }
  function pktHtml() {
    var o = pktList();
    return '<div class="pmCard"><b>🖨️ کنٹیکٹس کی پرنٹ لسٹ — A4</b><div class="pmM">' + o.L.length + ' نمبر' + (o.land ? ' (☎️ PTCL ' + o.land + ')' : '') + ' · ہر نمبر ایک بار · غلط نمبر کے بغیر<br>' + (D.g.pbAt ? 'فون بک سے تازہ: ' + when(D.g.pbAt) : 'پہلے 🔄 سے فون بک تازہ کر لیں') + '</div>' +
      '<div class="pmRow"><button class="pmB blue" data-pm="pbsync">🔄 فون بک سے تازہ کریں</button></div>' +
      (SYQ ? '<div class="pmNote warn"><b>1️⃣ فون کی «Contacts» ایپ کھولیں</b><br>نیچے <b dir="ltr">Organize</b> ← <b dir="ltr">Export to file</b> ← <b dir="ltr">Save</b><br><b>2️⃣ واپس یہاں آ کر یہی فائل چنیں</b><div class="pmRow"><button class="pmB grn" data-pm="pbfile">📁 فائل چنیں (contacts.vcf)</button></div>سارے نمبر ایک ساتھ آ جائیں گے، ایک ایک چننا نہیں پڑے گا۔</div>' : '') +
      '<div class="pmRow"><button class="pmB gry" data-pm="pktland">' + (D.g.noLand ? '⬜' : '✅') + ' ☎️ PTCL نمبر بھی پرنٹ میں</button></div>' +
      '<div class="pmM"><b>پرنٹ کی ترتیب چنیں:</b></div><div class="pmRow" style="flex-wrap:nowrap">' + pksBtns() + '</div>' +
      (PKB ? '<div class="pmNote">⏳ PDF بن رہی ہے…</div>' : '<div class="pmRow"><button class="pmB grn" data-pm="pktask">📤 پرنٹ لسٹ واٹس ایپ پر بھیجیں</button></div>') +
      (PKT ? '<div class="pmNote ok">✅ لسٹ تیار — ' + PKT.n + ' نمبر · ' + PKT.pages + ' صفحے · حرف ' + PKT.pt.toFixed(1) + ' پوائنٹ' + '</div><div class="pmRow"><button class="pmB blue" data-pm="pvopen">👁️ پری ویو — اصل سائز میں دیکھیں</button></div><div class="pmRow"><button class="pmB grn" data-pm="pktsh">📤 بھیجیں — WhatsApp چنیں</button><button class="pmB gry" data-pm="pktsv">⬇️ فون میں محفوظ</button></div>' +
        PKT.urls.map(function (u) { return '<img src="' + u + '" alt="" style="display:block;width:100%;border:1px solid #cbd5e1;margin-top:6px">'; }).join('') : '') +
      (o.bad.length ? '<details><summary>⚠️ غلط / ادھورے نمبر جو پرنٹ میں نہیں (' + o.bad.length + ')</summary>' + o.bad.map(function (c) { return '<div class="pmM">' + esc(c.n || '—') + ' · <span dir="ltr">' + esc(c.t) + '</span></div>'; }).join('') + '</details>' : '') + '</div>';
  }
  /* HD#549 (مالک کا حکم): لسٹ ہمیشہ 4 صفحے — 2 صفحے والی باریک تھی، پڑھی نہیں جاتی */
  function pktMake() {
    if (PKB) return; var L = pktList().L; if (!L.length) { toast('پہلے کنٹیکٹس ڈالیں'); return; }
    PKB = true; PKT = null; PKU.forEach(function (u) { if (u) URL.revokeObjectURL(u); }); PKU = []; pktDraw(); if (PV) pvDraw();
    new Promise(function (res, rej) { if (window.PBTPocket) return res(); var s = document.createElement('script'); s.src = 'pocket.js'; s.onload = res; s.onerror = function () { s.remove(); rej(new Error('انٹرنیٹ دیکھیں')); }; document.head.appendChild(s); })
      .then(function () { return new Promise(function (r) { setTimeout(r, 60); }); }).then(function () { return window.PBTPocket.make(L, 4, pks()); })
      .then(function (r) { PKT = r; PKU = r.big; if (root) { if (PV) PV.i = 0; else PV = { i: 0, m: 'real', cal: 0 }; } }).catch(function (e) { toast('⚠️ PDF نہیں بنی — ' + (e && e.message || e)); }).then(function () { PKB = false; pktDraw(); if (PV && !PKT) pvClose(); else if (PV) pvDraw(); });
  }
  function pktDraw() { var e = $('#pmPkt'); if (e) e.innerHTML = pktHtml(); }
  /* 👁️ HD#499 (مالک کا حکم): پری ویو — صفحہ اسی سائز میں جو کاغذ پر چھپے گا۔ براؤزر اسکرین کا اصل ناپ نہیں بتاتا، اس لیے اندازہ (فون ≈ 160 نقطے فی انچ) + ایک بار شناختی / اے ٹی ایم کارڈ
     (چھوٹی طرف 53.98 ملی میٹر) رکھ کر برابر کرنا؛ ناپ D.g.mm (css px فی ملی میٹر) میں اسی فون میں محفوظ */
  var PV = null, PKU = [];
  function pvMM() { var v = +D.g.mm; if (v >= 2.5 && v <= 12) return v; try { return matchMedia('(pointer:coarse)').matches ? 160 / 25.4 : 96 / 25.4; } catch (e) { return 6.3; } }
  function pvClose() { PV = null; var e = $('#pmPv'); if (e) e.remove(); }
  function pvBtn(k, v, t, on) { return '<button class="pmB sm ' + (on ? 'blue' : 'gry') + '" data-pm="' + k + '" data-v="' + v + '">' + t + '</button>'; }
  function pvW() { return Math.round(210 * pvMM()); }
  function pvDraw() {
    if (!root || !PV) return; var e = $('#pmPv');
    if (!e) { e = document.createElement('div'); e.id = 'pmPv'; e.style.cssText = 'position:fixed;inset:0;z-index:60;background:#475569;display:flex;flex-direction:column'; root.appendChild(e); }
    var bar = 'flex:0 0 auto;background:#fff;padding:4px 8px', i, pg = '';
    if (PKB || !PKT) { e.innerHTML = '<div style="' + bar + '"><div class="pmNote">⏳ صفحے بن رہے ہیں…</div></div>'; return; }
    for (i = 0; i < PKT.pages; i++) pg += pvBtn('pvpg', i, 'صفحہ ' + (i + 1), i === PV.i);
    var h = '<div style="' + bar + '"><div class="pmRow" style="flex-wrap:nowrap"><b style="flex:0 0 auto;white-space:nowrap;line-height:38px">👁️ پری ویو</b>' + '<span style="flex:1 1 0"></span><button class="pmB sm red" style="flex:0 0 44px;padding:0" data-pm="pvx" aria-label="بند">✕</button></div>' +
      '<div class="pmRow" style="flex-wrap:nowrap">' + pksBtns(1) + '</div><div class="pmRow">' + pvBtn('pvm', 'real', '📏 اصل سائز', PV.m === 'real') + pvBtn('pvm', 'fit', '📄 پورا صفحہ', PV.m === 'fit') + '</div><div class="pmRow" style="flex-wrap:nowrap">' + pg.replace(/class="pmB sm/g, 'style="flex:1 1 0;padding:0 2px" class="pmB sm') + '</div></div>';
    if (PV.cal) h += '<div style="flex:1 1 auto;overflow:auto;background:#fff;padding:8px"><div class="pmNote warn">شناختی کارڈ یا اے ٹی ایم کارڈ کی <b>چھوٹی طرف</b> نیلے ڈبے پر رکھیں، پھر پٹی سرکا کر ڈبہ کارڈ جتنا چوڑا کریں۔</div>' +
      '<input type="range" id="pmPvR" dir="ltr" min="2.5" max="9" step="0.02" value="' + pvMM() + '" style="width:100%;height:44px"><div id="pmPvC" style="margin:8px auto;background:#1e3a8a;color:#fff;border-radius:10px;text-align:center;height:150px;line-height:150px;width:' + 53.98 * pvMM() + 'px">کارڈ کی چوڑائی</div>' +
      '<div class="pmRow"><button class="pmB grn" data-pm="pvok">✅ برابر ہو گیا</button></div></div>';
    else h += '<div id="pmPvS" dir="ltr" style="flex:1 1 auto;overflow:auto;min-height:0;-webkit-overflow-scrolling:touch"><img src="' + (PKT.big[PV.i] || PKT.urls[PV.i]) + '" alt="صفحہ ' + (PV.i + 1) + '" style="display:block;background:#fff;height:auto;margin:0 auto;' + (PV.m === 'real' ? 'max-width:none;width:' + pvW() + 'px' : 'width:auto;max-width:100%;max-height:100%') + '"></div>' +
      '<div style="' + bar + '"><div class="pmM">' + (PV.m === 'real' ? 'کاغذ پر حروف اور ڈبے اتنے ہی بڑے چھپیں گے — باقی صفحہ انگلی سے سرکا کر دیکھیں۔' : 'پورے A4 صفحے کی شکل (فون پر چھوٹی دکھتی ہے)۔') + '</div><div class="pmRow">' + (PV.m === 'real' ? '<button class="pmB gry" data-pm="pvcal">' + (D.g.mm ? '✅ ناپ درست ہے — دوبارہ ملائیں' : '💳 ناپ کارڈ سے ملائیں') + '</button>' : '') + '<button class="pmB grn" data-pm="pktsh">📤 بھیجیں — WhatsApp</button></div></div>';
    e.innerHTML = h;
    var r = $('#pmPvR'); if (r) r.oninput = function () { PV.v = +r.value; $('#pmPvC').style.width = 53.98 * PV.v + 'px'; };
  }
  /* 🪪 HD#500: شناختی کارڈ — سب کچھ help/idcard.js میں */
  function idcOpen() {
    new Promise(function (res, rej) { if (window.PBTId) return res(); var s = document.createElement('script'); s.src = 'idcard.js'; s.onload = res; s.onerror = function () { s.remove(); rej(); }; document.head.appendChild(s); })
      .then(function () { if (root) window.PBTId.open(root, { toast: toast, mm: pvMM }); }).catch(function () { toast('⚠️ نہیں کھلا — انٹرنیٹ دیکھیں'); });
  }
  function pktName() { return 'Contacts-' + (pks() === 'num' ? 'Number-' : 'AtoZ-') + dayKey(Date.now()) + '.pdf'; }
  function pktSave() { if (!PKT) return; var a = document.createElement('a'); a.href = URL.createObjectURL(PKT.blob); a.download = pktName(); document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); toast('✅ PDF محفوظ — Downloads میں'); }
  function pktShare() {
    if (!PKT) return; var f = new File([PKT.blob], pktName(), { type: 'application/pdf' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function (e) { if (!e || e.name !== 'AbortError') pktSave(); }); else pktSave();
  }
  function pickPhone() {
    try {
      navigator.contacts.select(['name', 'tel'], { multiple: true }).then(function (res) {
        var list = (res || []).map(function (x) { return { n: (x.name && x.name[0]) || '', tels: x.tel || [] }; });
        if (!list.length) return;
        S.imp = impMsg(addContacts(list)); if (root && S.tab === 'c') renderC();
      }).catch(function () { toast('فون بک نہیں کھلی'); });
    } catch (e) { toast('اس فون / براؤزر میں یہ سہولت نہیں'); }
  }
  function canPick() { try { return !!(navigator.contacts && navigator.contacts.select && window.ContactsManager); } catch (e) { return false; } }

  /* ───── بیک اپ ───── */
  function download(name, text) {
    var b = new Blob([text], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  /* HD#450 (مالک کا حکم): بیک اپ میں گیلری سے ڈالے پوسٹر / ویڈیو بھی (پہلے صرف نام جاتا تھا — فون بدلنے پر فائلیں گم) */
  function b64(blob) { return new Promise(function (res) { var r = new FileReader(); r.onload = function () { res(String(r.result || '')); }; r.onerror = function () { res(''); }; r.readAsDataURL(blob); }); }
  function backup() {
    toast('⏳ بیک اپ بن رہا ہے…');
    var ids = D.a.filter(function (a) { return a.m; }).map(function (a) { return a.id; }), media = {};
    Promise.all(ids.map(function (id) { return mGet(id).then(function (b) { return b ? b64(b) : ''; }).then(function (u) { if (u) media[id] = u; }).catch(function () {}); })).then(function () {
      D.g.bk = Date.now(); saveG();
      download('PBT-PromotionalAds-Backup-' + dayKey(Date.now()) + '.json', JSON.stringify({ app: 'pbthd-promo', v: 2, at: Date.now(), contacts: D.c, ads: D.a, log: D.l, cfg: D.g, groups: D.r, glog: D.q, rvMy: ld('pbthd_rvtpl_my', null), media: media }));
      toast('⬇️ بیک اپ فائل محفوظ ہو گئی' + (ids.length ? ' (' + Object.keys(media).length + ' تصویر / ویڈیو سمیت)' : ''));
      if (root && S.tab === 'c') renderC(); bkNote();
    });
  }
  /* HD#450: 7 دن سے بیک اپ نہیں تو اوپر پیلی یاد دہانی */
  function bkDue() { return (D.c.length || D.a.some(function (a) { return a.m; })) && (Date.now() - (+D.g.bk || 0) > 7 * 864e5); }
  function bkNote() {
    var n = $('#pmBkN'); if (!n) return;
    if (!bkDue()) { n.innerHTML = ''; return; }
    var d = D.g.bk ? Math.floor((Date.now() - D.g.bk) / 864e5) : 0;
    n.innerHTML = '<div class="pmConf" style="margin:4px 8px">💾 ' + (D.g.bk ? d + ' دن سے بیک اپ نہیں بنا' : 'ابھی تک کوئی بیک اپ نہیں بنا') + ' — فون بدلنے پر کنٹیکٹس اور ریکارڈ گم ہو سکتے ہیں۔ <button class="pmB grn sm" data-pm="bk">⬇️ ابھی بیک اپ</button></div>';
  }
  function restore(f) {
    if (!f) return;
    readFile(f).then(function (t) {
      var o; try { o = JSON.parse(t); } catch (e) { o = null; }
      if (!o || o.app !== 'pbthd-promo' || !Array.isArray(o.contacts)) { toast('⚠️ یہ Promotional Ads کی بیک اپ فائل نہیں'); return; }
      if (!confirm('موجودہ ڈیٹا (' + D.c.length + ' کنٹیکٹ، ' + D.l.length + ' ریکارڈ) کی جگہ بیک اپ (' + o.contacts.length + ' کنٹیکٹ، ' + (o.log || []).length + ' ریکارڈ) لگے؟\nپرانا ڈیٹا ایک نقل کے طور پر فون میں رہے گا۔')) return;
      if (!sv(K_P, { at: Date.now(), contacts: D.c, ads: D.a, log: D.l, cfg: D.g, groups: D.r, glog: D.q })) return;
      var cs = [], seen = {};
      o.contacts.forEach(function (c) {
        if (!c || !/^\d{8,15}$/.test(String(c.p || '')) || seen[c.p]) return; seen[c.p] = 1;
        cs.push({ p: String(c.p), n: String(c.n || ''), o: String(c.o || ''), g: String(c.g || ''), s: String(c.s || ''), x: c.x ? 1 : 0, r: c.r ? 1 : 0, t: +c.t || Date.now() }); if (c.z) cs[cs.length - 1].z = 1;
      });
      var as = (Array.isArray(o.ads) ? o.ads : []).filter(function (a) { return a && a.id; }).map(function (a) {
        return { id: String(a.id), app: String(a.app || ''), kind: KINDS[a.kind] ? a.kind : 'msg', title: String(a.title || ''), link: String(a.link || ''), tx: [0, 1, 2].map(function (i) { return String((a.tx || [])[i] || ''); }), rot: +a.rot || 0, m: (a.m && a.m.n && a.vu !== 2) ? { n: String(a.m.n), t: String(a.m.t || ''), s: +a.m.s || 0 } : null, pu: a.vu === 2 ? String(a.link || '').replace(/\.\w+$/, '.jpg') : String(a.pu || ''), vu: a.vu === 1 ? 1 : undefined, ve: a.vu === 1 ? String(a.ve || 'mp4') : undefined, du: a.du ? String(a.du) : undefined, t: +a.t || 0, own: a.own ? 1 : 0, tx0: Array.isArray(a.tx0) ? a.tx0.map(String) : undefined };
      });
      var ls = (Array.isArray(o.log) ? o.log : []).filter(function (l) { return l && l.p && l.t; }).map(function (l) {
        return { p: String(l.p), n: String(l.n || ''), a: String(l.a || ''), d: String(l.d || ''), dt: String(l.dt || ''), k: String(l.k || ''), v: +l.v || 0, t: +l.t };
      });
      D.c = cs; D.a = as; D.l = ls;
      if (o.media && typeof o.media === 'object') Object.keys(o.media).forEach(function (id) {   /* HD#450: تصویریں / ویڈیوز بھی واپس */
        var u = String(o.media[id] || ''); if (!/^data:/.test(u)) return;
        fetch(u).then(function (r) { return r.blob(); }).then(function (b) { return mPut(id, b); }).then(function () { if (root) thumbs(); }).catch(function () {});
      });
      if (Array.isArray(o.groups)) {
        D.r = o.groups.filter(function (x) { return x && x.n; }).map(normGroup);
        D.q = (Array.isArray(o.glog) ? o.glog : []).filter(function (x) { return x && x.g && x.t; }).map(normQ);
        saveR(); saveQ();
      }
      if (o.rvMy && typeof o.rvMy === 'object') sv('pbthd_rvtpl_my', o.rvMy);   /* HD#545: ریویو کے اپنے / بدلے ہوئے جواب */
      var g = o.cfg || {}; D.g.lim = Math.max(1, Math.min(500, parseInt(g.lim, 10) || 25)); D.g.last = +g.last || 0; D.g.app = String(g.app || ''); D.g.ad = String(g.ad || '');
      D.g.me = g.me; D.g.meE = g.meE; D.g.src = g.src; D.g.ri = g.ri; if (Array.isArray(g.cm)) D.g.cm = g.cm; if (g.mu) D.g.mu = g.mu; if (g.lx) D.g.lx = g.lx; if (g.ld) D.g.ld = g.ld; D.g.sel = g.sel; D.g.land = g.land || D.g.land; D.g.bad = g.bad || D.g.bad; D.g.noLand = g.noLand ? 1 : 0; D.g.del = g.del || D.g.del; D.g.bk = +g.bk || D.g.bk || 0; normG();
      saveC(); saveA(); saveL(); saveG(); S.imp = '<div class="pmNote ok">✅ بیک اپ واپس آ گیا — ' + cs.length + ' کنٹیکٹ، ' + as.length + ' اشتہار، ' + ls.length + ' ریکارڈ</div>';
      S.app = ''; S.ad = ''; S.sel = {}; D.g.sel.forEach(function (id) { S.sel[id] = 1; }); tab(S.tab);
    }).catch(function () { toast('⚠️ فائل نہیں کھلی'); });
  }

  /* ───── پیغام بنانا ───── */
  function adTexts(ad) { return (ad.tx || []).map(function (x) { return String(x || '').trim(); }).filter(Boolean); }
  function pickVariant(ad) {
    var t = adTexts(ad); if (!t.length) return { i: 0, t: 'السلام علیکم {نام}' };
    var i = (ad.rot || 0) % t.length; return { i: i, t: t[i] };
  }
  function absLink(l) {
    l = String(l || '').trim(); if (!l) return '';
    if (/^https?:\/\//i.test(l)) return l;
    if (/^\/\//.test(l)) return 'https:' + l;
    if (/^data:image\//.test(l)) return l;
    try { return /^help\//i.test(l) ? new URL('/' + l, location.origin).href : new URL(l, location.href).href; } catch (e) { return l; }
  }
  function selAds() { return D.a.filter(function (a) { return S.sel[a.id]; }); }
  /* ✏️ HD#545 (مالک کا حکم): ہمارے بنائے ہوئے میسج بھی وہیں بدلیں / حذف کریں — D.g.lx = بدلا ہوا متن، D.g.ld = حذف؛ کلید اصل جگہ والی («u:3»)، اس لیے گنتی (D.g.mu) کبھی نہیں ہلتی۔ LIB خود نہیں بدلتا */
  function libRows(s) {
    if (s === 'cu') return (D.g.cm || []).map(function (m, i) { return { k: 'c:' + i, o: i, m: m }; });
    var c = s === 'en' ? 'e' : 'u', X = D.g.lx || {}, Z = D.g.ld || {};
    return LIB[c].map(function (m, i) { var k = c + ':' + i; return { k: k, o: i, m: X[k] || m }; }).filter(function (r) { return !Z[r.k] && (s !== 'um' || r.o >= 14); });
  }
  function libPool(s) { return libRows(s).map(function (r) { return r.m; }); }
  function libKey(s) { return s === 'en' ? 'e' : (s === 'cu' ? 'c' : (s === 'um' ? 'm' : 'u')); }
  /* HD#445: ہر میسج کتنی بار استعمال ہوا (اسی فون میں) — میسج ٹیب میں سبز ڈبہ + گنتی */
  function mkey(src, idx) { var R = libRows(src), n = R.length || 1, i = ((+idx || 0) % n + n) % n; return R[i] ? R[i].k : libKey(src) + ':' + i; }
  function muN(src, idx) { return (D.g.mu && D.g.mu[mkey(src, idx)]) || 0; }
  function muBump(src, idx) { D.g.mu = D.g.mu || {}; var k = mkey(src, idx); D.g.mu[k] = (D.g.mu[k] || 0) + 1; }
  function adNames(ads, en) { return uniq(ads.map(function (a) { return appName(a.app); })).join(en ? ' + ' : ' اور '); }
  function linkBlock(ads) {
    var L = ads.map(function (a) { return { n: appName(a.app), l: absLink(a.link) }; }).filter(function (x) { return x.l; });
    if (!L.length) return '';
    if (L.length === 1 && ads.length === 1) return L[0].l;
    return '\n' + L.map(function (x) { return '• ' + x.n + ': ' + x.l; }).join('\n') + '\n';
  }
  /* HD#444: اشتہار کے اپنے متن میں {میرا} نہ ہو تو آخر میں «— میرا نام» خود لگ جائے */
  function sigAdd(t, me) { me = String(me || '').trim(); t = String(t || ''); return (me && t.indexOf(me) < 0) ? t.replace(/\s+$/, '') + '\n\n— ' + me : t; }
  function fill(t, c, ads, en) {
    var me = c.s || D.g.me || D.g.meE || '';
    return fillTidy(c, String(t).replace(/\{\s*(نام|name)\s*\}/gi, function () { return c.n || ''; })
      .replace(/\{\s*(ایپ|app)\s*\}/gi, function () { return adNames(ads, en); })
      .replace(/\{\s*(لنک|link)\s*\}/gi, function () { return linkBlock(ads); })
      .replace(/\{\s*(میرا|me)\s*\}/gi, function () { return me; })
      .replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n').replace(/\n{3,}/g, '\n\n').trim());
  }
  /* HD#445: بندے کا نام خالی ہو تو شروع کی «،» اور اکیلے رہ جانے والے فاصلے صاف */
  function fillTidy(c, s) { if (c.n) return s; return s.replace(/^[\s،,:؛\-]+/, '').replace(/[ \t]+([!،,؟?۔.:])/g, '$1'); }
  function adMsg(ad, c, v) {
    var has = /\{\s*(لنک|link)\s*\}/i.test(v.t), body = fill(v.t, c, [ad], false), lk = absLink(ad.link);
    return (!has && lk) ? body + '\n' + lk : body;
  }
  /* HD#447 (#755): ہر میسج کے ساتھ ایپ کا ڈاؤن لوڈ لنک (پلے اسٹور والی ایپ کا پلے اسٹور لنک) + «انسٹال کریں، کچھ دن چلائیں، اچھی ریٹنگ دیں / خود استعمال کریں / ضرورت مند کو فارورڈ کریں» */
  function dlLink(id) {
    var k = null, p = '';
    try { k = (typeof APKS !== 'undefined' && APKS && APKS[id]) || null; } catch (e) {}
    try { p = (typeof PLAY_PKG !== 'undefined' && PLAY_PKG && PLAY_PKG[id]) || ''; } catch (e) {}
    if (k && k.play) return { l: k.play, p: true };
    if (k && k.web) return { l: k.web, p: false };   /* HD#450: APK سے پہلے ویب لنک — گاہک سیدھا کھول لے */
    if (k && k.apk) return { l: k.apk, p: false };
    if (p) return { l: 'https://play.google.com/store/apps/details?id=' + p, p: true };
    return null;
  }
  /* HD#452 (#759، مالک کا حکم): ہر میسج کے آخر میں کسٹم سافٹ ویئر / ایپ والی لائن — مدرسہ، مکتبہ، سب میں */
  var CUST_UR = '\u200Fاپنی ضرورت اور ریکوائرمنٹ کے مطابق کوئی بھی سافٹ ویئر یا اینڈرائیڈ ایپ بنوانے کے لیے بھی ہم سے رابطہ کر سکتے ہیں۔ 💼';   /* HD#453: انگلش (APK) اور شروع کا نشان ہٹایا — اردو الٹی سیدھی نہ ہو */
  var CUST_EN = '💼 We also build custom software and Android apps (APK) as per your needs and requirements — feel free to contact us.';
  function custAdd(body, en) { var t = en ? CUST_EN : CUST_UR; body = String(body || ''); return body.indexOf(t) > -1 ? body : body.replace(/\s+$/, '') + '\n\n' + t; }
  function dlAdd(body, ads, en) { return custAdd(dlAdd0(body, ads, en), en); }
  function dlAdd0(body, ads, en) {
    body = String(body || '');
    var seen = {}, L = [];
    (ads || []).forEach(function (a) {
      var id = a && a.app; if (!id || seen[id]) return; seen[id] = 1;
      var d = dlLink(id); if (d) L.push({ n: appName(id), l: d.l, p: d.p });
    });
    if (!L.length) return body;
    var np = L.filter(function (x) { return x.p; }).length, all = np === L.length, none = np === 0;
    var show = L.filter(function (x) { return body.indexOf(x.l) < 0; }), parts = [];
    if (show.length) {
      if (L.length === 1) parts.push((en ? (all ? '📲 Play Store link:' : '📲 Download link:') : (all ? '📲 پلے اسٹور لنک:' : '📲 ڈاؤن لوڈ لنک:')) + '\n' + show[0].l);
      else parts.push((en ? '📲 Download links:' : '📲 ڈاؤن لوڈ لنک:') + '\n' + show.map(function (x) { return '• ' + x.n + ': ' + x.l; }).join('\n'));
    }
    var rt = (en
      ? (all ? '✅ Please download and install the app from the Play Store and use it for a few days. After that, kindly give it a good rating, keep using it yourself, or forward it to someone who needs it. Thank you!'
        : none ? '✅ Please download and install the app from the link above and use it for a few days. After that, keep using it yourself or forward it to someone who needs it. Thank you!'
        : '✅ Please download and install the app (Play Store apps from the Play Store) and use it for a few days. After that, kindly give a good rating, keep using it yourself, or forward it to someone who needs it. Thank you!')
      : (all ? '✅ براہِ کرم ایپ کو پلے اسٹور سے ڈاؤن لوڈ کر کے انسٹال کریں اور کچھ دن استعمال کریں۔ اس کے بعد اچھی ریٹنگ سے نوازیں، یا خود استعمال کریں، یا کسی ضرورت مند کو آگے فارورڈ کر دیں۔ جزاک اللہ!'
        : none ? '✅ براہِ کرم اس لنک سے ایپ ڈاؤن لوڈ کر کے انسٹال کریں اور کچھ دن استعمال کریں۔ اس کے بعد خود استعمال کریں، یا کسی ضرورت مند کو آگے فارورڈ کر دیں۔ جزاک اللہ!'
        : '✅ براہِ کرم ایپ ڈاؤن لوڈ کر کے انسٹال کریں (پلے اسٹور والی ایپ پلے اسٹور سے) اور کچھ دن استعمال کریں۔ اس کے بعد اچھی ریٹنگ سے نوازیں، یا خود استعمال کریں، یا کسی ضرورت مند کو آگے فارورڈ کر دیں۔ جزاک اللہ!'));
    if (body.indexOf(rt) < 0) parts.push(rt);
    if (!parts.length) return body;
    return body.replace(/\s+$/, '') + '\n\n' + parts.join('\n\n');
  }

  /* ───── بھیجنا ───── */
  function sendState() {
    if (todayN() >= lim()) return { off: true, t: '🚫 آج کی حد پوری — کل', s: '🚫' };
    var w = waitLeft(); if (w > 0) return { off: true, t: '⏳ ' + w + ' سیکنڈ ٹھہریں', s: '⏳ ' + w };
    return { off: false, t: '📲 بھیجیں', s: '📲 بھیجیں' };
  }
  function refreshBtn() {
    if (!root || !$('#pmCnt')) { stopTick(); return; }
    var st = sendState();
    Array.prototype.forEach.call(root.querySelectorAll('.pmSb'), function (b) { b.disabled = st.off; b.textContent = st.s; });
    var c = $('#pmCnt'); if (c) c.textContent = todayN() + ' / ' + lim();
  }
  function startTick() { stopTick(); tickT = setInterval(refreshBtn, 1000); }
  function stopTick() { if (tickT) { clearInterval(tickT); tickT = 0; } }
  function doSend(phone) {
    if (pendBlock()) return;
    var c = cmap()[phone]; if (!c || c.x) return;
    var ads = selAds(); if (!ads.length) { toast('⚠️ پہلے اوپر سے اشتہار چنیں'); return; }
    var st = sendState(); if (st.off) { toast(st.t); refreshBtn(); return; }
    var have = {}; (LX.byPhone[c.p] || []).forEach(function (l) { have[l.d] = 1; });
    var dup = ads.filter(function (a) { return have[a.id]; });
    if (dup.length && !confirm('«' + c.n + '» کو یہ اشتہار پہلے جا چکا:\n' + dup.map(function (a) { return a.title; }).join('، ') + '\nپھر بھی بھیجیں؟')) return;
    openSheet(c, ads);
  }
  function doSendDirect(phone) {
    if (pendBlock()) return;
    var c = cmap()[phone]; if (!c || c.x) return;
    var ads = selAds(); if (!ads.length) { toast('⚠️ پہلے اوپر سے اشتہار چنیں'); return; }
    var st = sendState(); if (st.off) { toast(st.t); refreshBtn(); return; }
    var have = {}; (LX.byPhone[c.p] || []).forEach(function (l) { have[l.d] = 1; });
    var dup = ads.filter(function (a) { return have[a.id]; });
    if (dup.length && !confirm('«' + c.n + '» کو یہ اشتہار پہلے جا چکا:\n' + dup.map(function (a) { return a.title; }).join('، ') + '\nپھر بھی بھیجیں؟')) return;
    /* HD#451 (#758): ایک ٹچ — شیٹ کے بغیر سیدھا واٹس ایپ؛ بندے کا نام خالی (HD#445)، میرا نام آخر میں */
    var src = D.g.src || 'ur', vs = {}, now = Date.now();
    if (src === 'um' || src === 'ad' || (src === 'cu' && !(D.g.cm || []).length)) src = 'ur';
    var en = src === 'en', me = csDefMe(c, src), pool = libPool(src), k = libKey(src), i = (D.g.ri[k] || 0) % pool.length;
    var text = sigAdd(dlAdd(fill(pool[i], { n: '', s: me }, ads, en), ads, en), me);
    ads.forEach(function (a) { vs[a.id] = i; });
    D.g.ri[k] = i; D.g.src = src;   /* چنا ہوا میسج ہی رہے — خود آگے نہیں بڑھتا؛ HD#455: گنتی / ریکارڈ ٹک پر */
    openWa(c.p, text);
    pendSet({ p: c.p, ids: ads.map(function (x) { return x.id; }), vs: vs, src: src, idx: i, t: now, sheet: 0, text: text });
  }

/* ───── ڈھانچہ ───── */
  function css() {
    if (document.getElementById('pmCss')) return;
    var s = document.createElement('style'); s.id = 'pmCss';
    s.textContent = [
      '#pmRoot{position:fixed;inset:0;z-index:2147483100;background:#f3f5fb;display:flex;flex-direction:column;color:#13203f;font-family:Noori,"Jameel Noori Nastaleeq","Noto Nastaliq Urdu",serif;font-size:15px;line-height:2;overflow:hidden;max-width:100vw;direction:rtl;text-align:right}',
      '#pmRoot *{box-sizing:border-box;min-width:0}',
      '#pmRoot .pmHd{background:linear-gradient(135deg,#1e3a8a,#0f766e);color:#fff;padding:calc(env(safe-area-inset-top) + 4px) 10px 4px;display:flex;align-items:center;gap:8px;flex:none}',
      '#pmRoot .pmHd b{flex:1;font-size:19px;font-weight:normal;line-height:1.8}',
      '#pmRoot .pmX{border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:12px;padding:2px 12px;min-height:40px;font:inherit;font-size:14.5px}',
      '#pmRoot .pmTabs{display:flex;background:#fff;border-bottom:1px solid #e3e8f2;flex:none}',
      '#pmRoot .pmTabs button{flex:1;border:0;background:none;font:inherit;font-size:13px;padding:2px 1px;line-height:1.55;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#66728f;border-bottom:3px solid transparent;min-height:54px}',
      '#pmRoot .pmTabs button.on{color:#1e3a8a;border-bottom-color:#1e3a8a;font-weight:bold}',
      '#pmRoot .pmTabs button i{font-style:normal;font-size:18px;line-height:1.3}',
      '#pmRoot .pmBody{flex:1;overflow-y:auto;overflow-x:hidden;padding:10px 10px calc(24px + env(safe-area-inset-bottom));overscroll-behavior:contain;-webkit-overflow-scrolling:touch}',
      '#pmRoot .pmCard{background:#fff;border-radius:16px;padding:8px 12px;margin:0 0 10px;box-shadow:0 1px 4px rgba(0,0,0,.07);overflow-wrap:anywhere}',
      '#pmRoot .pmRow{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}',
      '#pmRoot .pmRow>*{flex:1 1 120px}',
      '#pmRoot .pmB{border:0;border-radius:12px;padding:2px 10px;min-height:44px;font:inherit;font-size:14.5px;line-height:1.6;color:#fff;background:#64748b;cursor:pointer}',
      '#pmRoot .pmB.blue{background:#1e3a8a}#pmRoot .pmB.grn{background:#16a34a}#pmRoot .pmB.red{background:#dc2626}#pmRoot .pmB.gry{background:#e2e8f0;color:#13203f}#pmRoot .pmB.sm{min-height:38px;font-size:13.5px;padding:0 10px}',
      '#pmRoot .pmB:disabled{opacity:.55}',
      '#pmRoot .pmBig{width:100%;min-height:54px;font-size:17px;border-radius:14px}',
      '#pmRoot .pmIn{width:100%;border:1.5px solid #cfd8ea;border-radius:12px;padding:4px 10px;font:inherit;font-size:15px;line-height:1.8;background:#fff;min-height:44px;color:#13203f;direction:rtl}',
      '#pmRoot textarea.pmIn{min-height:78px;line-height:2;resize:vertical}',
      '#pmRoot .ltr{direction:ltr;unicode-bidi:isolate;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;display:inline-block}',
      '#pmRoot input.ltr,#pmRoot input[type=number]{direction:ltr;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-align:left}',
      '#pmRoot label{display:block;font-size:13.5px;color:#66728f;margin:6px 0 0;line-height:1.8}',
      '#pmRoot .pmStat{font-size:14.5px}',
      '#pmRoot .pmChips{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}',
      '#pmRoot .pmChip{border:1.5px solid #cfd8ea;background:#fff;border-radius:20px;padding:0 12px;min-height:38px;font:inherit;font-size:13.5px;color:#13203f}',
      '#pmRoot .pmChip.on{background:#1e3a8a;border-color:#1e3a8a;color:#fff}',
      '#pmRoot .pmC{background:#fff;border:1.5px solid #e3e8f2;border-radius:14px;padding:4px 10px;margin:0 0 6px;overflow-wrap:anywhere}',
      '#pmRoot .pmC.sent{background:#fef2f2;border-color:#fca5a5}',
      '#pmRoot .pmC.ok{background:#f0fdf4;border-color:#86efac}',
      '#pmRoot .pmC.no{background:#f1f5f9;opacity:.85}',
      '#pmRoot .pmC.pmSmoke{position:relative;pointer-events:none;background:#e5e7eb;animation:pmSmoke .9s ease-out forwards}',
      '#pmRoot .pmC.pmSmoke::after{content:"💨";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:34px}',
      '@keyframes pmSmoke{0%{opacity:1;filter:blur(0);transform:translateY(0) scale(1)}60%{opacity:.5;filter:blur(3px);transform:translateY(-14px) scale(1.03)}100%{opacity:0;filter:blur(10px);transform:translateY(-38px) scale(1.12)}}',
      '#pmRoot .pmC small,#pmRoot .pmM{color:#66728f;font-size:13px;line-height:1.8}',
      '#pmRoot .pmAc{display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 4px}',
      '#pmRoot .pmNote{border-radius:12px;padding:4px 10px;margin:6px 0;font-size:14px;line-height:1.9}',
      '#pmRoot .pmNote.ok{background:#f0fdf4;color:#166534}#pmRoot .pmNote.bad{background:#fef2f2;color:#991b1b}#pmRoot .pmNote.warn{background:#fffbeb;color:#92400e}',
      '#pmRoot .pmGt{display:flex;align-items:center;gap:6px;font-size:16.5px;color:#1e3a8a;border-bottom:1.5px solid #e3e8f2;margin:2px 0 6px}',
      '#pmRoot .pmIcs{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:8px 4px;margin-bottom:10px}',
      '#pmRoot .pmIc{border:2px solid transparent;background:none;border-radius:14px;padding:6px 2px 2px;font:inherit;color:#13203f;display:flex;flex-direction:column;align-items:center;cursor:pointer}#pmRoot .pmIc.on{background:#eaf0ff;border-color:#1e3a8a}#pmRoot .pmIc.nil{opacity:.55}',
      '#pmRoot .pmIc img,#pmRoot .pmIc .em{width:52px;height:52px;border-radius:13px;object-fit:cover;font-size:34px;line-height:52px;box-shadow:0 1px 4px rgba(0,0,0,.2)}#pmRoot .pmIc b{font-size:13px;font-weight:normal;line-height:1.7;text-align:center;margin-top:2px}#pmRoot .pmIc small{font-size:11.5px;line-height:1.5;color:#66728f}',
      '#pmRoot .pmK{border-right-width:6px}#pmRoot .pmK.poster{border-right-color:#7c3aed}#pmRoot .pmK.video{border-right-color:#dc2626}#pmRoot .pmK.msg{border-right-color:#16a34a}',
      '#pmRoot .pmKh{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:4px 0}#pmRoot .pmKb,#pmRoot .pmNw{border-radius:9px;padding:0 10px;font-size:14px;line-height:1.9;color:#fff;background:#16a34a}#pmRoot .poster .pmKb{background:#7c3aed}#pmRoot .video .pmKb{background:#dc2626}#pmRoot .pmNw{background:#fde047;color:#3f2d00}',
      '#pmRoot .pmTb{border:0;background:none;padding:0;position:relative;flex:none;cursor:pointer;line-height:0}#pmRoot .pmK .pmTh{width:74px;height:74px;object-position:top}#pmRoot .pmTb i{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-style:normal;font-size:26px;text-shadow:0 1px 6px #000}',
      '#pmRoot .pmPlay{background:linear-gradient(140deg,#e6f7ec,#e4f1ff 60%,#fff8e1);border:2px solid #34a853;border-radius:18px;padding:8px 12px 2px;margin:0 0 10px;box-shadow:0 2px 10px rgba(52,168,83,.2)}#pmRoot .pmPlay .pmGt{border-color:#a7dcb7;color:#14532d}#pmRoot .pmPlay .pmIcs{grid-template-columns:repeat(3,1fr)}#pmRoot .pmPlay .pmIc img{width:64px;height:64px;border-radius:16px}',
      '#pmRoot .pmPb{background:#fff;border:1.5px solid #34a853;color:#14532d;border-radius:20px;padding:0 10px;font-size:12.5px;line-height:1.9;display:inline-flex;align-items:center;gap:4px;margin-right:auto}',
      '#pmRoot .pmIc{position:relative}#pmRoot .pmPg{position:absolute;top:1px;right:calc(50% - 38px);width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center}',
      '#pmRoot .pmStrip{background:#fff;border-radius:16px;padding:2px 4px;margin:0 0 8px;box-shadow:0 1px 4px rgba(0,0,0,.07)}#pmRoot .pmStrip .pmIcs{display:flex;overflow-x:auto;gap:2px;margin:0;scrollbar-width:none}#pmRoot .pmStrip .pmIc{flex:0 0 74px}#pmRoot .pmStrip .pmIc img{width:44px;height:44px}#pmRoot .pmStrip .pmIc small{display:none}#pmRoot .pmStrip .pmPg{right:calc(50% - 30px);width:20px;height:20px}',
      '#pmRoot .pmAppH{display:flex;align-items:center;gap:8px;border-radius:14px;padding:4px 12px;margin:0 0 8px;background:#e8edf9}#pmRoot .pmAppH.play{background:linear-gradient(120deg,#d9f3e2,#e4f1ff);border:1.5px solid #34a853}#pmRoot .pmAppH>b{font-size:19px;font-weight:normal;line-height:1.8}#pmRoot .pmAppH .pmPb{margin:0}#pmRoot .pmAppH .pmB{margin-right:auto}',
      '#pmRoot .pmT4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 10px}#pmRoot .pmT4 button{border:1.5px solid #cfd8ea;background:#fff;border-radius:14px;font:inherit;font-size:13.5px;line-height:1.6;color:#13203f;padding:4px 2px;min-height:62px;cursor:pointer}#pmRoot .pmT4 i{display:block;font-style:normal;font-size:20px;line-height:1.3}#pmRoot .pmT4 small{font-size:12px}#pmRoot .pmT4 .on{color:#fff;background:#0f766e;border-color:#0f766e}#pmRoot .pmT4 .p.on{background:#7c3aed;border-color:#7c3aed}#pmRoot .pmT4 .v.on{background:#dc2626;border-color:#dc2626}#pmRoot .pmT4 .m.on{background:#16a34a;border-color:#16a34a}',
      '#pmRoot .pmSb5{display:grid;grid-template-columns:repeat(5,1fr);gap:2px;background:#f3f6fc;border-radius:14px;padding:6px 2px 2px;margin:6px 0}#pmRoot .pmSb5 button{border:0;background:none;font:inherit;font-size:13px;line-height:1.7;color:#13203f;padding:0;display:flex;flex-direction:column;align-items:center;cursor:pointer}#pmRoot .pmSb5 i{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 5px rgba(0,0,0,.2)}#pmRoot .pmSb5 button:disabled{opacity:.6}',
      '#pmRoot .pmOtx{min-height:150px}#pmRoot .pmOne{border:2px solid #16a34a}#pmRoot .pmTxd summary{cursor:pointer}',
      '#pmRoot .pmEmpty{text-align:center;color:#66728f;padding:14px 8px}',
      '#pmRoot .pmMsg{background:#f8fafc;border:1.5px dashed #cbd5e1;border-radius:12px;padding:4px 10px;margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14.5px;line-height:2}',
      '#pmRoot .pmNext{font-size:22px;line-height:1.8;margin:0}',
      '#pmRoot h3{margin:8px 0 4px;font-size:16.5px;font-weight:normal;line-height:1.9;color:#1e3a8a}',
      '#pmRoot details{margin:6px 0;font-size:14px;line-height:2}#pmRoot summary{color:#1e3a8a;min-height:38px}',
      '#pmRoot .pmChip.sm{min-height:30px;font-size:12.5px;line-height:1.5;padding:0 9px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '#pmRoot .pmSel{max-height:104px;overflow-y:auto;margin:0 0 4px}',
      '#pmRoot .pmPick{background:#eff6ff;border:2px solid #1e3a8a;border-radius:14px;padding:4px 8px;margin:4px 0 6px}',
      '#pmRoot .pmPi{display:flex;align-items:center;gap:6px;background:#fff;border:1.5px solid #93c5fd;border-radius:12px;padding:2px 4px 2px 8px;margin:4px 0}',
      '#pmRoot .pmPt{flex:1;font-size:14px;line-height:1.7;overflow-wrap:anywhere}',
      '#pmRoot .pmPx{flex:none;border:0;background:#fee2e2;color:#b91c1c;border-radius:10px;width:40px;height:38px;font-size:17px;cursor:pointer}',
      '#pmRoot .pmPop{animation:pmPop .7s ease-out}',
      '@keyframes pmPop{0%{opacity:0;transform:translateY(60px) scale(.85);background:#dbeafe}60%{opacity:1;transform:translateY(-4px) scale(1.03)}100%{transform:none}}',
      '#pmRoot .pmSent{background:#ecfdf5;border:2px solid #16a34a;border-radius:14px;padding:4px 8px;margin:0 0 10px}',
      '#pmRoot .pmMsgP{background:#fffbeb;border:2px solid #f59e0b;border-radius:12px;padding:4px 10px;margin:4px 0;white-space:pre-wrap;max-height:180px;overflow-y:auto;font-size:14px;line-height:1.9}',
      '#pmRoot .pmSent.pmFlash{box-shadow:0 0 0 4px #bbf7d0}',
      '#pmRoot .pmSent .pmC>.pmLn{flex-wrap:wrap}#pmRoot .pmSent .pmC .pmNm{flex:1 1 100%}',
      '#pmRoot .pmC.pmFlash{animation:pmFl 1.6s ease-out}',
      '@keyframes pmFl{0%{opacity:0;transform:translateY(-30px);background:#bbf7d0}40%{opacity:1;transform:none;background:#bbf7d0}100%{background:#f0fdf4}}',
      '#pmRoot .pmNvB{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;font-size:18px;margin:0 0 10px;padding:8px}#pmRoot .pmNvB i{font-style:normal;font-size:20px}',
      '#pmRoot .pmNv{font-size:13.5px;line-height:1.9;color:#475569;margin:4px 0}#pmRoot .pmNv.ok{color:#166534}#pmRoot .pmNv.bad{color:#b45309}',
      '#pmRoot .pmLn{display:flex;align-items:center;gap:6px}',
      '#pmRoot .pmLn .pmNm{flex:1 1 auto;line-height:1.8}',
      '#pmRoot .pmLn .pmB{flex:0 0 auto}',
      '#pmRoot .pmTg{display:inline-flex;align-items:center;background:#dcfce7;color:#166534;border-radius:12px;padding:0 8px;font-size:12px;line-height:1.7;margin:2px 0 0 4px}',
      '#pmRoot .pmTx{border:0;background:none;color:#991b1b;font:inherit;font-size:15px;padding:0 6px;min-height:24px}',
      '#pmRoot .pmWho{background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:2px 8px;margin:2px 0 4px;max-height:220px;overflow-y:auto}',
      '#pmRoot .pmToast{position:absolute;bottom:calc(20px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#13203f;color:#fff;border-radius:20px;padding:2px 16px;display:none;max-width:90%;text-align:center;z-index:5;font-size:14px}',
      '#pmRoot .pmSheet{position:absolute;inset:0;background:rgba(15,23,42,.55);display:flex;align-items:flex-end;z-index:3}',
      '#pmRoot .pmSh{background:#fff;width:100%;max-height:94%;overflow-y:auto;overflow-x:hidden;border-radius:20px 20px 0 0;padding:8px 12px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -4px 20px rgba(0,0,0,.25)}',
      '#pmRoot .pmTh{width:52px;height:52px;border-radius:10px;object-fit:cover;flex:none;background:#e2e8f0;display:inline-flex;align-items:center;justify-content:center;font-size:24px;line-height:1}',
      '#pmRoot .pmPrev{max-width:100%;max-height:200px;border-radius:12px;margin:4px 0;display:block}',
      '#pmRoot .pmAtt{display:flex;gap:8px;overflow-x:auto;margin:4px 0}',
      '#pmRoot .pmStick{position:sticky;bottom:0;background:#fff;padding:6px 0 2px;border-top:1px solid #e3e8f2;margin-top:6px}',
      '#pmRoot label input[type=checkbox]{width:20px;height:20px;vertical-align:middle;margin:0 0 0 6px}',
      '#pmRoot .pmDoc{display:flex;align-items:center;gap:12px;width:100%;border:1px solid #dbe3f0;border-radius:16px;background:#fff;color:#13203f;font:inherit;text-align:right;padding:10px 14px;margin:8px 0;box-shadow:0 1px 4px rgba(15,23,42,.08);cursor:pointer}',
      '#pmRoot .pmDoc i{font-style:normal;font-size:32px;line-height:1.2;flex:none}#pmRoot .pmDoc span{flex:1;min-width:0}#pmRoot .pmDoc b{display:block;font-size:19px}#pmRoot .pmDoc small{display:block;color:#475569;font-size:14px}#pmRoot .pmDoc em{font-style:normal;font-size:24px;color:#64748b}',
      '#pmRoot .pmTabs{overflow-x:auto;-webkit-overflow-scrolling:touch}',
      '#pmRoot .pmTabs button{flex:1 0 auto;min-width:50px;padding:2px 5px;font-size:12px}',
      '#pmRoot .pmAc .pmB{flex:1 1 auto}',
      '#pmRoot a.pmB{text-decoration:none;display:inline-flex;align-items:center;justify-content:center}',
      '#pmRoot .pmConf{background:#fffbeb;border:1.5px solid #fcd34d;border-radius:12px;padding:4px 10px;margin:4px 0}',
      '#pmRoot .pmPend{position:absolute;left:0;right:0;bottom:0;z-index:4;background:#fff7d6;border-top:3px solid #f59e0b;padding:6px 12px calc(10px + env(safe-area-inset-bottom));box-shadow:0 -4px 16px rgba(0,0,0,.25)}',
      '#pmRoot.pmHasPend .pmBody{padding-bottom:190px}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function shell() {
    return '<div class="pmHd"><button class="pmX" data-pm="close">→ واپس</button><b>' + (S.docs ? '🗂️ My Documents' : '📣 Promotional Ads') + '</b></div>' +
      (S.docs ? '' : '<div class="pmTabs">' +
      '<button data-pm="tab" data-v="a"><i>📱</i>ایپس</button>' +
      '<button data-pm="tab" data-v="g"><i>👥</i>گروپس</button>' +
      '<button data-pm="tab" data-v="r"><i>📜</i>ریکارڈ</button></div>') + '<div id="pmBkN"></div>' +
      '<div class="pmBody" id="pmBody"></div><div class="pmToast" id="pmToast"></div>' +
      '<input type="file" id="pmVcf" multiple hidden><input type="file" id="pmSyn" multiple hidden><input type="file" id="pmBkIn" hidden><input type="file" id="pmMed" accept="image/*,video/*" hidden><input type="file" id="pmNv" accept="video/*" hidden>';
  }
  function open(v) {
    try { if (!(typeof Store !== 'undefined' && Store.isOwner && Store.isOwner())) return; } catch (e) { return; }
    var docs = v === 'docs';
    if (root) { if (docs !== !!S.docs) { S.docs = docs; root.innerHTML = shell(); pendDraw(); tab(docs ? 'd' : 'a'); } else if (typeof v === 'string' && /^[asmgvr]$/.test(v)) tab(v); return; }
    S.docs = docs;
    css(); load(); reindex(); try { var _hn = hvSync(false); if (_hn && !docs) setTimeout(function () { toast('🆕 ' + _hn + ' نئی ویڈیو / پوسٹر خود شامل ہوئیں'); }, 400); } catch (e) { console.warn('[promo]', e); }
    root = document.createElement('div'); root.id = 'pmRoot'; root.setAttribute('dir', 'rtl'); root.innerHTML = shell();
    document.body.appendChild(root);
    pendLoad(); pendDraw();
    try { history.pushState({ pm: 1 }, '', location.href); S.hist = true; } catch (e) { S.hist = false; }
    S.skip = {}; S.edit = ''; S.adEdit = null; S.imp = ''; S.np = null; S.back = ''; mdClear(); CS = null; GS = null; S.ge = null; S.gh = ''; S.gpo = null; S.pko = null; S.nsel = ''; S.flash = '';
    S.sel = {}; (D.g.sel || []).forEach(function (id) { S.sel[id] = 1; });
    S.one = ''; S.txe = {}; S.av = ''; S.avk = ''; S.aw = '';
    if (!docs) nvOpen();
    tab(docs ? 'd' : typeof v === 'string' && /^[asmgr]$/.test(v) ? v : 'a');   /* HD#495: ہمیشہ پہلے ایپس کے آئیکن */
  }
  function close(fromPop) {
    stopTick(); PV = null; if (window.PBTId) window.PBTId.close(); if (root) { root.remove(); root = null; }
    if (!fromPop && S.hist) { S.hist = false; try { history.back(); } catch (e) {} }
    S.hist = false;
  }
  /* HD#495: «واپس» ایک قدم پیچھے — شیٹ ← چیز ← ایپ ← سب ایپس ← پھر Promo بند */
  function up() {
    if (window.PBTId && window.PBTId.up()) return true;   /* HD#500 */
    if (PV) { if (PV.cal) { PV.cal = 0; pvDraw(); } else pvClose(); return true; }   /* HD#499 */
    if ($('#pmTp')) { tpClose(); return true; }   /* HD#545 */
    if ($('#pmSheet')) { closeSheet(); return true; }
    if (S.docs) { if (S.tab === 'd') return false; tab('d'); return true; }
    if (S.tab === 'a' && S.adEdit !== null) { H.acancel(); return true; }
    if (S.one) { oneBack(); return true; }
    if (/^[smv]$/.test(S.tab)) { tab('a'); return true; }
    if (S.tab === 'a' && S.av) { S.av = ''; S.avk = ''; renderA(); $('#pmBody').scrollTop = 0; return true; }
    return false;
  }
  function oneBack() { var y = S.oy || 0; S.one = ''; S.tx1 = 0; tab('a'); $('#pmBody').scrollTop = y; }
  window.addEventListener('popstate', function () {
    if (!root) return;
    if (up()) { try { history.pushState({ pm: 1 }, '', location.href); S.hist = true; } catch (e) {} return; }
    S.hist = false; close(true);
  });

  function tab(v) {
    S.tab = v; stopTick();
    Array.prototype.forEach.call(root.querySelectorAll('.pmTabs button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === (/^[smv]$/.test(v) || S.one ? 'a' : v)); });
    bkNote();
    if (v === 'd') renderD(); else if (v === 'p') $('#pmBody').innerHTML = '<div id="pmPkt">' + pktHtml() + '</div>'; else if (v === 'c') renderC(); else if (v === 'a') renderA(); else if (v === 's') renderS(); else if (v === 'm') renderM(); else if (v === 'g') renderG(); else if (v === 'v') renderV(); else renderR();
    var b = $('#pmBody'); if (b) b.scrollTop = 0;
  }

  /* ───── 🗂️ My Documents — HD#555 (#973، مالک کا پکا حکم، 26 دسمبر 2026): مالک کی ہر ذاتی چیز یہیں (شناختی کارڈ، کنٹیکٹس، پرنٹ لسٹ)؛
     Promo میں صرف ایپس کی چیزیں۔ آئندہ جو بھی ذاتی چیز محفوظ کرنی ہو، یہاں ایک اور خانہ بنے */
  function renderD() {
    var n = D.c.filter(function (c) { return !c.z; }).length;
    $('#pmBody').innerHTML = [['idc', '', '🪪', 'شناختی کارڈ', 'اپنا، بیگم، بچے — اور ان کی کاپیاں'], ['tab', 'c', '📇', 'میرے کنٹیکٹس', n ? n + ' نمبر' : 'ابھی فون بک نہیں ڈالی'], ['tab', 'p', '🖨️', 'کنٹیکٹس کی پرنٹ لسٹ', 'A4 پر، جیب میں رکھنے والی']].map(function (x) {
      return '<button class="pmDoc" data-pm="' + x[0] + '" data-v="' + x[1] + '"><i>' + x[2] + '</i><span><b>' + x[3] + '</b><small>' + x[4] + '</small></span><em>‹</em></button>'; }).join('');
  }

  /* ───── 📇 کنٹیکٹس ───── */
  function renderC() {
    var b = $('#pmBody'), tot = D.c.length, sent = 0, no = 0, gl = grpList(), gone = D.c.filter(function (c) { return c.z; }).length; if (!gone && S.f === 'z') S.f = 'all';
    D.c.forEach(function (c) { if (LX.byPhone[c.p]) sent++; if (c.x) no++; });
    var chips = [['all', 'سب'], ['todo', 'باقی'], ['sent', '📤 بھیجے گئے'], ['no', '🚫 نہ بھیجیں']].concat(gone ? [['z', '📵 فون بک میں نہیں ' + gone]] : []).map(function (x) {
      return '<button class="pmChip' + (S.f === x[0] ? ' on' : '') + '" data-pm="f" data-v="' + x[0] + '">' + x[1] + '</button>';
    }).join('');
    b.innerHTML =
      '<div class="pmCard"><div class="pmStat">📇 کل <b>' + (tot - gone) + '</b> · 📤 بھیجے گئے <b>' + sent + '</b> · 🚫 نہ بھیجیں <b>' + no + '</b></div>' +
      '<div class="pmRow"><button class="pmB blue" data-pm="vcf">📁 VCF / کال لاگ فائل</button>' + (canPick() ? '<button class="pmB" data-pm="pick">📱 فون سے چنیں</button>' : '') + '</div>' +
      '<div class="pmRow"><button class="pmB gry" data-pm="bk">⬇️ بیک اپ فائل</button><button class="pmB gry" data-pm="rs">⬆️ بیک اپ واپس</button></div>' +
      '<details><summary>📞 نمبر پیسٹ کریں (مس کال / سیو نہ ہوئے)</summary><textarea class="pmIn ltr" id="pmPaste" rows="3" placeholder="0300 1234567"></textarea><div class="pmRow"><button class="pmB blue" data-pm="paste">➕ شامل کریں</button></div></details>' +
      '<div id="pmImp">' + (S.imp || '') + '</div>' +
      '<details' + (tot ? '' : ' open') + '><summary>📖 فون سے سارے کنٹیکٹس نکالنے کا طریقہ</summary>' +
      '١) فون کی «Contacts / کنٹیکٹس» ایپ کھولیں ← اوپر ☰ یا ⋮ دبائیں ← «Manage contacts / کنٹیکٹس سنبھالیں» (یا Settings)۔<br>' +
      '٢) «Export contacts / ایکسپورٹ» ← «.vcf فائل» چنیں ← Save کریں (فائل فون میں Downloads میں آ جاتی ہے)۔<br>' +
      '٣) یہاں «📁 VCF فائل اپ لوڈ» دبا کر وہی فائل چنیں — سارے نام اور نمبر ایک ساتھ آ جائیں گے (1500 / 1600 بھی)۔<br>' +
      '٤) نئے کنٹیکٹس بنیں تو دوبارہ ایکسپورٹ کر کے اپ لوڈ کریں — پرانے نام، نشان اور ریکارڈ ویسے ہی رہیں گے، صرف نئے نمبر شامل ہوں گے۔<br>' +
      'کال لاگ (مس کال سمیت): Play Store سے «SMS Backup &amp; Restore» لگا کر صرف Call Logs کا بیک اپ بنائیں (XML فائل)، پھر وہی فائل اوپر اپ لوڈ کریں؛ مس کال والے «مس کال» گروپ میں آئیں گے۔<br>' +
      'متبادل: contacts.google.com ← Export ← vCard۔<br>🔒 سارا ڈیٹا صرف اسی فون میں رہتا ہے، سرور / فائربیس پر نہیں جاتا۔</details></div>' +
      (tot ? '<input class="pmIn" id="pmQ" data-pmc="q" placeholder="🔍 نام یا نمبر ڈھونڈیں" value="' + esc(S.q) + '">' +
        '<div class="pmChips">' + chips + '</div>' +
        (gl.length ? '<select class="pmIn" data-pmc="g"><option value="">🏷️ سب گروپ</option>' + gl.map(function (g) { return '<option value="' + esc(g) + '"' + (S.g === g ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select>' : '') +
        '<div id="pmList"></div>' : '<div class="pmCard pmEmpty">ابھی کوئی کنٹیکٹ نہیں — اوپر «📁 VCF فائل اپ لوڈ» دبائیں۔</div>');
    listC();
  }
  function listC() {
    var el = $('#pmList'); if (!el) return;
    var q = S.q.trim().toLowerCase(), qd = q.replace(/\D/g, '');
    var res = D.c.filter(function (c) {
      if ((S.f === 'z') !== !!c.z) return false;   /* HD#496 */
      if (S.g && (c.g || '') !== S.g) return false;
      var n = (LX.byPhone[c.p] || []).length;
      if (S.f === 'todo' && (n || c.x)) return false;
      if (S.f === 'sent' && !n) return false;
      if (S.f === 'no' && !c.x) return false;
      if (q) {
        var hit = String(c.n || '').toLowerCase().indexOf(q) > -1 || String(c.o || '').toLowerCase().indexOf(q) > -1 ||
          (qd && (c.p.indexOf(qd) > -1 || ('0' + c.p.slice(2)).indexOf(qd) > -1));
        if (!hit) return false;
      }
      return true;
    });
    var show = res.slice(0, S.n);
    el.innerHTML = '<div class="pmM">' + res.length + ' کنٹیکٹ</div>' + show.map(row).join('') +
      (res.length > show.length ? '<button class="pmB gry pmBig" data-pm="more">⬇️ مزید دکھائیں (باقی ' + (res.length - show.length) + ')</button>' : '');
    if (S.edit) { var i = $('#pmEn'); if (i) i.focus(); }
  }
  function editBox(c) {
    var n = (LX.byPhone[c.p] || []).length;
    return '<div class="pmC' + (n ? ' ok' : '') + '"><label>نام</label><input class="pmIn" id="pmEn" value="' + esc(c.n) + '" maxlength="60">' +
      '<label>میرا نام اس کے لیے (خالی = عام)</label><input class="pmIn" id="pmEs" value="' + esc(c.s || '') + '" maxlength="40">' +
      '<label>گروپ</label><input class="pmIn" id="pmEg" list="pmGl" value="' + esc(c.g || '') + '" maxlength="30">' +
      '<datalist id="pmGl">' + grpList().map(function (g) { return '<option value="' + esc(g) + '">'; }).join('') + '</datalist>' +
      '<div class="pmM"><span class="ltr">' + showNum(c.p) + '</span>' + (c.o && c.o !== c.n ? ' · اصل نام: ' + esc(c.o) : '') + '</div>' +
      '<div class="pmRow"><button class="pmB grn" data-pm="edsave" data-p="' + c.p + '">✅ محفوظ</button><button class="pmB gry" data-pm="edcancel">رد</button></div></div>';
  }
  function refList() { if (S.tab === 's') listS(); else listC(); }
  function row(c) {
    var L = LX.byPhone[c.p] || [], n = L.length, last = 0; L.forEach(function (l) { if (l.t > last) last = l.t; });
    if (S.edit === c.p) return editBox(c);
    return '<div class="pmC' + (n ? ' sent' : '') + (c.x ? ' no' : '') + '"><div><b>' + esc(c.n) + '</b>' + (c.o && c.o !== c.n ? ' <small>(' + esc(c.o) + ')</small>' : '') + '</div>' +
      '<div class="pmM"><span class="ltr">' + showNum(c.p) + '</span>' + (c.g ? ' · 🏷️ ' + esc(c.g) : '') + (c.s ? ' · ✍️ ' + esc(c.s) : '') + (n ? ' · <button class="pmB gry sm" data-pm="chist" data-p="' + c.p + '">📜 ' + n + ' بار · آخری ' + when(last) + '</button>' : '') + (c.x ? ' · 🚫 دوبارہ نہ بھیجیں' : '') + '</div>' +
      '<div class="pmAc"><button class="pmB gry sm" data-pm="ed" data-p="' + c.p + '">✏️ نام بدلیں</button>' +
      '<button class="pmB gry sm" data-pm="nx" data-p="' + c.p + '">' + (c.x ? '↩️ بھیجنا کھولیں' : '🚫 دوبارہ نہ بھیجیں') + '</button>' +
      '<button class="pmB gry sm" data-pm="cdel" data-p="' + c.p + '">🗑️</button></div>' + (S.ch === c.p ? hList(LX.byPhone[c.p] || [], 'اس نمبر پر ابھی کچھ نہیں بھیجا گیا۔') : '') + '</div>';
  }

  /* ───── 🗂️ اشتہار ───── */
  function renderA() { renderA0(); thumbs(); mkMount(); }
  /* HD#462 (مالک کا حکم): «🖼 اپنا پوسٹر خود بنائیں» Promo کے اندر — بنا پوسٹر یہیں اشتہار بن کر کنٹیکٹس / گروپس / واٹس ایپ کے اسی نظام سے جاتا ہے */
  function mkMount() { try { var h = $('#pmMkHost'); if (h && window.PBTPosterMake && !h.querySelector('#pbtMkBar')) window.PBTPosterMake.mount(h); } catch (e) {} }
  /* HD#463 (مالک کا حکم): پوسٹر کے لیے لمبا «➕ نیا اشتہار» فارم نہیں — ایک ٹچ میں ایپ چنیں، اشتہار خود بنے، سیدھا «📤 بھیجنا» */
  function addPoster(blob, title) {
    if (!blob) return false;
    if (!root) open('a'); if (!root) return false;
    var f = blob instanceof File ? blob : new File([blob], (String(title || 'poster').replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 30) || 'poster') + (/png/.test(blob.type) ? '.png' : '.jpg'), { type: blob.type || 'image/png' });
    var old = root.querySelector('#pmMkApp'); if (old) old.remove();
    var apps = appList(), d = document.createElement('div'); d.id = 'pmMkApp';
    d.style.cssText = 'position:absolute;inset:0;z-index:50;background:rgba(15,23,42,.6);display:flex;align-items:flex-end;justify-content:center';
    d.innerHTML = '<div style="background:#fff;border-radius:18px 18px 0 0;width:100%;max-width:560px;max-height:80vh;overflow:auto;padding:14px;box-sizing:border-box">' +
      '<div class="pmLn"><b style="flex:1;font-size:18px">🖼️ یہ پوسٹر کس ایپ کا ہے؟</b><button class="pmB gry sm" data-mkapp="">✖</button></div>' +
      '<div class="pmM" style="margin:4px 0 10px">ایپ دبائیں — اشتہار خود بن جائے گا اور «📤 بھیجنا» کھل جائے گا</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px">' + apps.map(function (a) { return '<button class="pmB ' + (a.id === (D.g.app || '') ? 'grn' : 'blue') + '" data-mkapp="' + esc(a.id) + '">' + esc(a.ur || a.en) + '</button>'; }).join('') + '</div></div>';
    root.appendChild(d);
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mkapp]'); if (!b && e.target !== d) return; d.remove();
      var app = b ? b.getAttribute('data-mkapp') : ''; if (!app) return;
      var id = uid(), tt = String(title || '').trim().slice(0, 80) || ('پوسٹر — ' + appName(app));
      mPut(id, f).then(function () {
        D.a.push({ id: id, app: app, kind: 'poster', title: tt, link: '', tx: ['', '', ''], rot: 0, m: { n: f.name, t: f.type, s: f.size }, pu: '' });
        saveA(); D.g.app = app; S.ap = app; S.ak = 'poster'; S.sel = {}; S.sel[id] = 1; D.g.sel = [id]; saveG();
        S.av = app; S.avk = 'p'; S.one = ''; S.adEdit = null; tab('a'); toast('✅ پوسٹر اسی ایپ میں آ گیا — نیچے کے بٹن سے بھیجیں');
      }).catch(function () { toast('⚠️ پوسٹر محفوظ نہیں ہو سکا — فون میں جگہ کم ہو سکتی ہے'); });
    });
    return true;
  }
  /* 📎 HD#531 (#937): پیکجز کے صفحے (attach.js) کو ایک ایپ کی چیزیں — سب سے نئی اوپر؛ فروٹ منڈی / ARCHIVE پر null (بٹن بھی نہیں) */
  window.PBTPromoAds = function (cd, name, only) {
    try { if (!(typeof Store !== 'undefined' && Store.isOwner && Store.isOwner())) return null; } catch (e) { return null; }
    var app = { MD: 'Hifz-progress', FF: 'FFPOS' }[cd] || cd;
    if (!appList().some(function (a) { return a.id === app; })) return null;
    if (only) return [];
    if (!root) { load(); reindex(); try { hvSync(false); } catch (e) {} }
    return newest(D.a.filter(function (a) { return a.app === app && (hasF(a) || a.kind === 'msg'); })).map(function (a) {
      var f = rmeds(a).map(absLink), vid = /^hv_(.+)_[^_]+$/.exec(a.id), t = adTexts(a)[0] || '', o = { id: a.id, kind: a.kind, title: a.title, files: f, pu: a.m ? '' : absLink(a.pu), pg: a.kind === 'video' && vid && (f.length || a.vu === 2) ? vid[1] : '' };
      if (!f.length && a.vu === 2) o.files = [absLink(a.link)];
      o.text = fill(t || 'السلام علیکم {نام}!', { n: String(name || '').trim(), s: '' }, a.kind === 'video' ? [] : [a], false);
      if (a.kind !== 'video' && /^https?:/i.test(a.link || '') && f.indexOf(a.link) < 0 && o.text.indexOf(a.link) < 0) o.text += '\n' + a.link;
      if (a.m) o.blob = function () { return mGet(a.id).then(function (b) { if (!b) throw new Error('nofile'); return new File([b], a.m.n || 'file', { type: a.m.t || b.type }); }); };
      return o;
    });
  };
  window.PBTPromoAddPoster = function (blob, title) { try { if (!(typeof Store !== 'undefined' && Store.isOwner && Store.isOwner())) return false; } catch (e) { return false; } return addPoster(blob, title); };
  function renderA0() {
    var b = $('#pmBody'), apps = appList(), shown = D.a; S.aq = '';
    if (S.adEdit !== null) { b.innerHTML = adForm(); return; }
    var ids = uniq(apps.map(function (a) { return a.id; }).concat(shown.map(function (a) { return a.app; }))), gp = appGrp(ids);
    if (S.av && ids.indexOf(S.av) < 0) S.av = '';
    /* HD#495 (#848، مالک کا حکم): پہلے صرف ایپس کے آئیکن؛ ایپ دبائیں تو آئیکن ایک لائن میں سمٹ جاتے ہیں اور نیچے اسی ایپ کے ٹیب */
    if (!S.av) {
      b.innerHTML = nvBtn() + '<div class="pmPlay"><div class="pmGt">' + PLG(24) + '<b>Google Play والی ایپس</b><span class="pmPb">پلے اسٹور پر موجود</span></div>' + icons(gp.p, shown) + '</div>' +
        '<div class="pmCard"><div class="pmGt">📱 باقی ایپس</div>' + icons(gp.o, shown) + '</div>' +
        '<div class="pmCard"><div class="pmGt">🧰 مزید</div><div class="pmRow"><button class="pmB blue sm" data-pm="tab" data-v="s">📤 کئی چیزیں اکٹھی بھیجیں</button><button class="pmB blue sm" data-pm="tab" data-v="m">💬 تیار میسج</button><button class="pmB gry sm" data-pm="hvimp">📥 ہٹائی ہوئی ویڈیو / پوسٹر واپس</button></div></div><div id="pmMkHost"></div>';
      return;
    }
    var mine = newest(shown.filter(function (a) { return a.app === S.av; })), T = { i: [], p: [], v: [], m: [] };
    mine.forEach(function (a) { T[a.kind === 'video' ? 'v' : a.kind === 'poster' ? 'p' : 'm'].push(a); if (isIntro(a)) T.i.push(a); });
    var seen = {}, tx = mine.filter(function (a) { if (a.kind === 'msg') return false; var k = ownText(a).trim(); if (!k || seen[k]) return false; seen[k] = 1; return true; });
    if (!S.avk) S.avk = mine.length ? (isIntro(mine[0]) ? 'i' : T.p.indexOf(mine[0]) >= 0 ? 'p' : T.v.indexOf(mine[0]) >= 0 ? 'v' : 'm') : 'p';
    var cnt = { i: T.i.length, p: T.p.length, v: T.v.length, m: T.m.length + tx.length }, L = T[S.avk] || [], pl = onPlay(S.av);
    var h = '<div class="pmStrip">' + icons(gp.p.concat(gp.o), shown) + '</div>' +
      '<div class="pmAppH' + (pl ? ' play' : '') + '"><b>' + esc(String(appName(S.av)).split(' — ')[0]) + '</b>' + (pl ? '<span class="pmPb">' + PLG(15) + ' Google Play</span>' : '') + '<button class="pmB gry sm" data-pm="av" data-id="">⬅️ سب ایپس</button></div>' +
      '<div class="pmT4">' + [['i', '📖', 'تعارف'], ['p', '🖼️', 'اشتہار / پوسٹر'], ['v', '🎬', 'ویڈیو'], ['m', '💬', 'متن']].map(function (x) {
        return '<button class="' + x[0] + (S.avk === x[0] ? ' on' : '') + '" data-pm="avk" data-id="' + x[0] + '"><i>' + x[1] + '</i>' + x[2] + ' <small>(' + cnt[x[0]] + ')</small></button>'; }).join('') + '</div>';
    if (S.avk === 'v') h += nvBtn();
    h += L.map(function (a) { return adCard(a, a === mine[0]); }).join('');
    if (S.avk === 'm') h += tx.map(txCard).join('');
    if (!L.length && !(S.avk === 'm' && tx.length)) h += '<div class="pmCard pmEmpty">اس ایپ میں یہ ابھی نہیں بنا — نئی چیز یہیں آ جائے گی۔</div>';
    if (S.avk !== 'v') h += '<div class="pmRow"><button class="pmB blue" data-pm="anewk" data-id="' + esc(S.av) + '" data-k="' + ({ m: 'msg' }[S.avk] || 'poster') + '">➕ ' + ({ m: 'نیا متن', i: 'نیا تعارفی پوسٹر' }[S.avk] || 'نیا اشتہار / پوسٹر') + ' شامل کریں</button></div>';
    b.innerHTML = h;
    var on = b.querySelector('.pmStrip .pmIc.on'), sp = b.querySelector('.pmStrip .pmIcs'); if (on && sp) { var r1 = on.getBoundingClientRect(), r2 = sp.getBoundingClientRect(); sp.scrollLeft += (r1.left + r1.width / 2) - (r2.left + r2.width / 2); }
  }
  function PLG(n) { return '<svg viewBox="0 0 24 24" width="' + n + '" height="' + n + '" aria-hidden="true"><path fill="#34a853" d="M4 2.500v19l10-9.500z"/><path fill="#fbbc04" d="m17.500 8.600 3.400 2c1.100.7 1.100 2.100 0 2.800l-3.400 2L14 12z"/><path fill="#ea4335" d="M4 2.500 14 12l3.500-3.400z"/><path fill="#4285f4" d="M4 21.500 14 12l3.500 3.400z"/></svg>'; }
  /* HD#494 (#847): ایپ کے آئیکن — نیچے کتنے پوسٹر / ویڈیو / میسج */
  function icons(ids, all) {
    var A = {}; try { APPS.forEach(function (a) { A[a.id] = a; }); } catch (e) {}
    return '<div class="pmIcs">' + ids.map(function (id) {
      var a = A[id] || {}, n = { poster: 0, video: 0, msg: 0 }, t = 0; all.forEach(function (x) { if (x.app === id) { n[x.kind]++; t++; } });
      return '<button class="pmIc' + (S.av === id ? ' on' : '') + (t ? '' : ' nil') + '" data-pm="av" data-id="' + esc(id) + '">' + (a.img ? '<img src="' + esc(a.img) + '" alt="" loading="lazy">' : '<span class="em">' + esc(a.emoji || '📱') + '</span>') + (onPlay(id) ? '<span class="pmPg">' + PLG(15) + '</span>' : '') +
        '<b>' + esc(String(appName(id)).split(' — ')[0]) + '</b><small>' + (t ? [['🖼️', n.poster], ['🎬', n.video], ['💬', n.msg]].filter(function (x) { return x[1]; }).map(function (x) { return x[0] + x[1]; }).join(' ') : 'خالی') + '</small></button>';
    }).join('') + '</div>';
  }
  function adBody(a) {
    var v = pickVariant(a), lk = absLink(a.link), en = /-en_/.test(a.id), t;
    if (a.own) return String((a.tx || [])[0] || '');   /* مالک کا اپنا محفوظ کیا ہوا متن — لفظ بہ لفظ */
    if (!adTexts(a).length) t = (a.title && a.kind !== 'msg' ? a.title : '') + (lk ? '\n' + lk : '');
    else t = (hasF(a) && /https?:\/\//.test(v.t)) || !lk ? fill(v.t, { n: '' }, [a], false) : adMsg(a, { n: '' }, v);
    return dlAdd(t.trim(), [a], en);
  }
  /* HD#495 (#848): چیز کے ساتھ جانے والا متن — کارڈ میں بدلا ہو تو وہی ہر جگہ جاتا ہے؛ بندے کا نام دیں تو سلام کے ساتھ لگ جاتا ہے */
  function ownText(a, name) {
    var t = S.txe[a.id] != null ? S.txe[a.id] : adBody(a); name = String(name || '').trim();
    return name ? t.replace(/^\s*السلام علیکم\s*!/, function () { return 'السلام علیکم ' + name + '!'; }) : t;
  }
  function oneAd() { return S.one ? D.a.filter(function (x) { return x.id === S.one; })[0] : null; }
  function txBox(a, open) {
    var ed = S.txe[a.id] != null;
    return '<details class="pmTxd"' + (open || (ed && !S.one) ? ' open' : '') + '><summary>✏️ ساتھ جانے والا متن — دیکھیں / بدلیں</summary><textarea class="pmIn pmOtx" data-pmc="otx" data-id="' + esc(a.id) + '" rows="8">' + esc(ownText(a)) + '</textarea>' +
      '<div class="pmM">یہیں لکھ کر بدلیں یا لائنیں بڑھائیں — نیچے کے ہر بٹن سے یہی متن جائے گا۔</div>' +
      '<div class="pmRow"><button class="pmB blue sm" data-pm="otsave" data-id="' + esc(a.id) + '"' + (ed ? '' : ' disabled') + '>💾 ہمیشہ کے لیے یہی رکھیں</button><button class="pmB gry sm" data-pm="otreset" data-id="' + esc(a.id) + '"' + (ed || a.own ? '' : ' disabled') + '>↺ اصل متن واپس</button><button class="pmB gry sm" data-pm="acopy" data-id="' + esc(a.id) + '">📋 کاپی</button></div></details>';
  }
  function isIntro(a) { return /taaruf|intro/i.test(a.id) || /تعارف|introduction/i.test(a.title || ''); }
  function vDur(a) { var d = a.du || ''; if (a.kind === 'video') vidAll().forEach(function (v) { if (v.file === a.link) d = v.dur || ''; }); return d; }
  /* ہر چیز کے نیچے بھیجنے کے پانچ بٹن */
  function shBar(a, tx) {
    var W = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke-dasharray="15 3.850"/><circle cx="12" cy="12" r="4.500" fill="#fff" stroke="none"/></svg>',
      H = '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="#fff" stroke-width="2" aria-hidden="true"><path d="M8.600 10.600 15.400 6.400M8.600 13.400l6.800 4.200"/><g fill="#fff" stroke="none"><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/></g></svg>',
      P = function (d) { return '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
    return '<div class="pmSb5">' + [['c', '#2563eb', P('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>'), 'کنٹیکٹس'], ['g', '#7c3aed', P('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6"/><path d="M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2.200.8 3.500 2.700 3.500 5.500"/>'), 'گروپس'], ['s', '#16a34a', W, 'اسٹیٹس'], ['a', '#ea580c', H, 'عام شیئر'], ['d', '#475569', P('<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>'), 'محفوظ']].map(function (x) {
      return '<button data-pm="sh5" data-v="' + x[0] + '" data-id="' + esc(a.id) + '"' + (tx ? ' data-tx="1"' : '') + '><i style="background:' + x[1] + '">' + x[2] + '</i><span>' + x[3] + '</span></button>';
    }).join('') + '</div>';
  }
  function adCard(a, top) {
    var n = Object.keys(LX.byAd[a.id] || {}).length, pg = rmeds(a), id = esc(a.id), t = adT(a), dur = vDur(a), k = KINDS[a.kind] ? a.kind : 'msg';
    var lab = k === 'poster' ? '🖼️ پوسٹر' + (pg.length > 1 ? ' · ' + pg.length + ' صفحے' : '') : k === 'video' ? '🎬 ویڈیو' + (dur ? ' · <span class="ltr">' + esc(dur) + '</span>' : '') : (a.link ? '🔗 لنک والا میسج' : '💬 میسج');
    var pv = k !== 'msg' && (hasF(a) || a.pu);
    return '<div class="pmC pmK ' + k + '"><div class="pmKh"><span class="pmKb">' + lab + '</span>' + (top ? '<span class="pmNw">🆕 سب سے نئی</span>' : '') + '<span class="pmM" style="margin-right:auto">' + day(t) + '</span></div>' +
      '<div class="pmLn">' + (pv ? '<button class="pmTb" data-pm="aview" data-id="' + id + '" aria-label="دیکھیں">' + thumb(a) + (k === 'video' ? '<i>▶</i>' : '') + '</button>' : thumb(a)) + '<div class="pmNm"><b>' + esc(a.title || '(بغیر عنوان)') + '</b>' +
      (pv ? '<div><button class="pmB gry sm" data-pm="aview" data-id="' + id + '">' + (k === 'video' ? '▶️ چلا کر دیکھیں' : '👁️ بڑا کر کے دیکھیں') + '</button></div>' : '') + '</div></div>' +
      nvState(a) + txBox(a, k === 'msg') + shBar(a) +
      '<details class="pmTxd"' + (S.aw === a.id ? ' open' : '') + '><summary>⋯ مزید (' + n + ' بندوں کو گیا)</summary><div class="pmAc"><button class="pmB gry sm" data-pm="aw" data-id="' + id + '">👥 کس کس کو گیا</button><button class="pmB gry sm" data-pm="aed" data-id="' + id + '">✏️ عنوان / فائل بدلیں</button><button class="pmB gry sm" data-pm="adel" data-id="' + id + '">🗑️ ہٹائیں</button></div>' + (S.aw === a.id ? whoHtml(a) : '') + '</details></div>';
  }
  /* «متن» ٹیب: پوسٹر / ویڈیو کا متن اکیلا بھی بھیجا جا سکے (فائل کے بغیر) */
  function txCard(a) {
    return '<div class="pmC pmK msg"><div class="pmKh"><span class="pmKb">💬 متن</span><span class="pmM" style="margin-right:auto">' + day(adT(a)) + '</span></div><b>' + esc(a.title) + '</b><div class="pmM">' + (a.kind === 'video' ? 'اس ویڈیو' : 'اس پوسٹر') + ' کا متن — یہاں سے صرف متن جائے گا، فائل نہیں۔</div>' + txBox(a, false) + shBar(a, 1) + '</div>';
  }
  function adById(t) { var id = t.getAttribute('data-id'); return D.a.filter(function (x) { return x.id === id; })[0]; }
  var AF = {};   /* گیلری والی فائل — بدلے تو دوبارہ */
  function mk(a) { return a.m ? a.m.n + '|' + a.m.s : ''; }
  function filesOf(a) { return !hasF(a) ? [] : a.m ? (AF[a.id] && AF[a.id].k === mk(a) ? AF[a.id].f : null) : (RF[a.id] ? [].concat(RF[a.id]) : null); }
  function prep(a) {
    var f = filesOf(a); if (f) return Promise.resolve(f);
    if (a.m) return mGet(a.id).then(function (b) { if (!b) throw new Error('nofile'); AF[a.id] = { k: mk(a), f: [new File([b], a.m.n || 'file', { type: a.m.t || b.type })] }; return AF[a.id].f; });
    return Promise.all(rmeds(a).map(function (l) {
      var u = absLink(l); return fetch(u).then(function (r) { if (!r.ok) throw new Error('http'); return r.blob(); }).then(function (b) { return new File([b], decodeURIComponent(base(u)) || a.id, { type: b.type || (a.kind === 'video' ? 'video/mp4' : 'image/jpeg') }); });
    })).then(function (fs) { RF[a.id] = fs; return fs; });
  }
  function busy(t, on) { var s = t.querySelector('span'); if (!s) return; if (on) { t._l = t._l || s.textContent; t.disabled = true; s.textContent = '⏳'; } else { t.disabled = false; s.textContent = on === 0 ? 'پھر دبائیں' : (t._l || s.textContent); } }
  function shOut(a, t, tx, st) {
    var text = ownText(a).trim();
    function go(fs, late) {
      var o = { text: text }; if (fs.length) o.files = fs;
      if (!navigator.share || (fs.length && !(navigator.canShare && navigator.canShare({ files: fs })))) { fs.forEach(function (f) { saveBlob(f.name, f); }); copyQ(text); toast(fs.length ? '📥 فائل ڈاؤن لوڈ ہو گئی، متن کاپی ہے — واٹس ایپ میں لگائیں' : '📋 متن کاپی ہو گیا — واٹس ایپ میں پیسٹ کریں'); return; }
      copyQ(text);
      if (st) toast('🟢 اگلی ونڈو میں واٹس ایپ ← «My status» چنیں' + (vLong(a) && fs.length ? ' (لمبی ویڈیو کو واٹس ایپ کاٹ سکتا ہے)' : ''));
      navigator.share(o).then(function () { toast('✅ متن کاپی بھی ہے — ساتھ نہ آئے تو پیسٹ کر دیں'); }).catch(function (e) {
        if (e && e.name === 'AbortError') return;
        if (late) { busy(t, 0); toast('✅ فائل تیار ہو گئی — وہی بٹن ایک بار پھر دبائیں'); } else toast('⚠️ شیئر نہیں ہو سکا — دوبارہ دبائیں');
      });
    }
    var f = tx ? [] : filesOf(a); if (f) { busy(t, false); go(f); return; }
    busy(t, true); prep(a).then(function (fs) { busy(t, false); go(fs, true); }).catch(function () { busy(t, false); toast('⚠️ فائل نہیں آ سکی — انٹرنیٹ دیکھ کر دوبارہ دبائیں'); });
  }
  function vLong(a) { var m = /^(\d+):(\d+)$/.exec(vDur(a)); return m ? (+m[1] * 60 + +m[2]) > 60 : false; }
  function copyQ(t) { try { navigator.clipboard.writeText(t).catch(function () {}); } catch (e) {} }
  function shSave(a, t, tx) {
    var text = ownText(a).trim();
    if (tx || !hasF(a)) { saveBlob((String(a.title || 'message').replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 50) || 'message') + '.txt', new Blob(['\uFEFF' + text], { type: 'text/plain;charset=utf-8' })); copyQ(text); toast('💾 متن فون میں محفوظ ہو گیا (کاپی بھی ہے)'); return; }
    busy(t, true); prep(a).then(function (fs) {
      busy(t, false); copyQ(text); fs.forEach(function (f, i) { setTimeout(function () { saveBlob(f.name, f); }, i * 350); });
      toast('💾 ' + (fs.length > 1 ? fs.length + ' صفحے' : 'فائل') + ' فون کے Downloads / گیلری میں — متن کاپی بھی ہے');
    }).catch(function () { busy(t, false); toast('⚠️ فائل نہیں آ سکی — انٹرنیٹ دیکھ کر دوبارہ دبائیں'); });
  }
  /* کنٹیکٹس / گروپس کے صفحے پر اوپر: کون سی چیز جا رہی ہے + اس کا بدلنے والا متن */
  function oneBox(a) {
    return '<div class="pmCard pmOne"><div class="pmLn">' + thumb(a) + '<div class="pmNm"><b>' + esc(a.title) + '</b><div class="pmM">📱 ' + esc(appName(a.app)) + ' · ' + (S.tx1 ? '💬 صرف متن' : KINDS[a.kind]) + '</div></div><button class="pmB gry sm" data-pm="onex">↩️ واپس</button></div>' + txBox(a, false) + '</div>';
  }
  /* ───── ➕🎬 HD#596 (عبدالحفیظ صاحب کا حکم): گیلری سے ویڈیو — ایک ٹچ، پہلے فون میں (فوراً استعمال)، پھر پیچھے خود سائٹ پر (vidup.js)۔
     a.vu: 1 = چڑھنی باقی / چڑھ رہی ہے، 2 = مستقل لگ گئی؛ نہ ہو = صرف اس فون میں */
  var NV = null, NVP = {};
  function nvBtn() { return '<button class="pmB grn pmNvB" data-pm="nvgo"><i>➕</i> گیلری سے ویڈیو لگائیں</button>'; }
  function nvApp() { return S.tab === 'v' ? ({ MD: 'Hifz-progress', HP: 'hafiz-musab-app' }[S.vt] || S.vt) : S.av; }
  function nvPick(f) {
    if (!f) return;
    if (f.type && !/^video\//.test(f.type)) { toast('⚠️ یہ ویڈیو نہیں — گیلری سے ویڈیو چنیں'); return; }
    closeSheet(); if (NV) { try { URL.revokeObjectURL(NV.u); } catch (e) {} }
    NV = { f: f, u: URL.createObjectURL(f), big: f.size > PBTVidUp.MAX }; NV.meta = PBTVidUp.meta(f);
    var app = nvApp(), d = document.createElement('div'); d.id = 'pmSheet'; d.className = 'pmSheet';
    d.innerHTML = '<div class="pmSh"><div class="pmLn"><h3 style="flex:1;margin:0">🎬 ویڈیو لگائیں</h3><button class="pmB gry sm" data-pm="csx">✖ بند</button></div>' +
      '<video class="pmPrev" style="max-height:34vh;width:100%;background:#000" src="' + NV.u + '" controls playsinline preload="metadata"></video><div class="pmM">' + mb(f.size) + '</div>' +
      '<label>ایپ</label><select class="pmIn" id="pmNvA"><option value="">— ایپ چنیں —</option>' + appList().map(function (x) { return '<option value="' + esc(x.id) + '"' + (app === x.id ? ' selected' : '') + '>' + esc(x.ur || x.en) + '</option>'; }).join('') + '</select>' +
      '<label>عنوان (اختیاری)</label><input class="pmIn" id="pmNvT" maxlength="70" placeholder="مثلاً: گاہک کیسے ڈھونڈیں">' +
      (NV.big ? '<div class="pmM" style="color:#b91c1c">⚠️ یہ ویڈیو بہت بڑی ہے (حد 48 MB)، اس لیے صرف اسی فون میں رہے گی۔</div>'
        : '<label class="pmLn" style="gap:10px"><input type="checkbox" id="pmNvP" style="width:24px;height:24px;flex:none"><span>🔒 اس میں قیمت، کمیشن یا کسی کا ذاتی نمبر ہے: صرف میرے فون میں رکھیں</span></label>') +
      '<button class="pmB grn pmBig" data-pm="nvok">✅ لگا دیں</button></div>';
    root.appendChild(d);
  }
  function nvSave(t) {
    if (!NV) return;
    var app = $('#pmNvA').value, tt = $('#pmNvT').value.trim(), N = NV, pv = N.big || !!($('#pmNvP') && $('#pmNvP').checked); if (!app) { toast('⚠️ پہلے ایپ چنیں'); return; }
    t.disabled = true; t.textContent = '⏳ لگ رہی ہے…';
    var nm = String(appName(app)).split(' — ')[0], vid = 'u' + Date.now().toString(36), ext = (/\.(mp4|webm|mov)$/i.exec(N.f.name || '') || [])[1] || ({ 'video/webm': 'webm', 'video/quicktime': 'mov' }[N.f.type] || 'mp4'), id = pv ? uid() : 'hv_' + vid + '_' + app;
    var ttl = (tt || nm + ' کی ویڈیو').slice(0, 80), K = {}; try { K = APKS[app] || {}; } catch (e) {}
    var url = K.play || K.apk || '', fn = ttl.replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 50) + '.' + ext.toLowerCase();
    N.meta.then(function (m) {
      return mPut(id, N.f).then(function () {
        var a = { id: id, app: app, kind: 'video', title: ttl, link: '', tx: ['السلام علیکم {نام}!\n🎬 ' + (tt ? nm + ': ' + tt : nm + ' کی یہ ویڈیو دیکھیں') + (url ? '\n📲 ' + url : ''), '', ''], rot: 0, m: { n: fn, t: N.f.type || 'video/mp4', s: N.f.size }, pu: m.small, du: m.dur, t: Date.now() };
        if (!pv) { a.vu = 1; a.ve = ext.toLowerCase(); }
        D.a.push(a); if (!saveA()) { D.a.pop(); mDel(id).catch(function () {}); throw new Error('full'); }
        try { URL.revokeObjectURL(N.u); } catch (e) {} NV = null; closeSheet(); S.one = ''; S.adEdit = null; S.av = app; S.avk = 'v'; tab('a'); $('#pmBody').scrollTop = 0;
        toast(pv ? '✅ لگ گئی — صرف اسی فون میں' : '✅ لگ گئی — ابھی بھیج سکتے ہیں'); if (!pv) nvUp(a);
      });
    }).catch(function () { if (t.isConnected) { t.disabled = false; t.textContent = '✅ لگا دیں'; } toast('⚠️ ویڈیو محفوظ نہیں ہو سکی — فون میں جگہ کم ہو سکتی ہے'); });
  }
  function nvState(a) {
    var p = NVP[a.id], id = esc(a.id); if (a.vu === 2) return '<div class="pmNv ok">☁️ مستقل محفوظ: ہر فون پر آئے گی</div>';
    if (a.vu !== 1) return a.m && a.kind === 'video' ? '<div class="pmNv">🔒 صرف اسی فون میں</div>' : '';
    if (p && p.on) return '<div class="pmNv"><span data-nvp="' + id + '">⏳ مستقل محفوظ ہو رہی ہے… ' + p.pct + '%</span> (ہیلپ ڈیسک کھلا رکھیں)</div>';
    if (!PBTVidUp.has()) return '<div class="pmNv bad">📱 ابھی صرف اسی فون میں ہے <button class="pmB blue sm" data-pm="nvkey">🔑 اجازت نامہ ڈالیں</button></div>';
    return '<div class="pmNv bad">⚠️ ابھی صرف اسی فون میں ہے' + (p && p.err ? ': ' + esc(p.err) : '') + ' <button class="pmB blue sm" data-pm="nvup" data-id="' + id + '">🔁 دوبارہ</button></div>';
  }
  function nvDraw() { if (root && S.tab === 'a' && S.av && S.avk === 'v' && S.adEdit === null && !$('#pmSheet') && !(document.activeElement && /TEXTAREA|INPUT/.test(document.activeElement.tagName))) { var b = $('#pmBody'), y = b.scrollTop; renderA(); b.scrollTop = y; } }
  function nvUp(a) {
    var id = a.id, p = NVP[id]; if (a.vu !== 1 || (p && p.on)) return Promise.resolve();
    if (!PBTVidUp.has()) { nvDraw(); return Promise.resolve(); }
    p = NVP[id] = { on: 1, pct: 0 }; nvDraw();
    var vid = /^hv_(.+)_[^_]+$/.exec(id)[1], K = {}; try { K = APKS[a.app] || {}; } catch (e) {}
    var v = { id: vid, app: { 'Hifz-progress': 'MD', 'hafiz-musab-app': 'HP' }[a.app] || a.app, at: new Date(a.t).toISOString(), file: 'media/my/' + vid + '.' + a.ve, poster: 'media/my/' + vid + '.jpg', ur: a.title, en: a.title, dur: a.du || '', dl: a.m.n.replace(/\.[^.]+$/, ''), share: String(a.tx[0] || '').replace(/^السلام علیکم \{نام\}!\n/, '') };
    return mGet(id).then(function (f) {
      if (!f) throw new Error('فون میں فائل نہیں ملی');
      return PBTVidUp.meta(f).then(function (m) {
        if (!D.a.some(function (x) { return x.id === id; })) return;   /* اس دوران ہٹا دی گئی */
        return PBTVidUp.push(v, f, m.poster, { name: String(appName(a.app)).split(' — ')[0], url: K.play || K.apk || '' }, function (n) { p.pct = n; var e = root && root.querySelector('[data-nvp="' + id + '"]'); if (e) e.textContent = '⏳ مستقل محفوظ ہو رہی ہے… ' + n + '%'; }).then(function () {
          D.a.forEach(function (x) { if (x.id === id) { x.vu = 2; x.link = v.file; } }); saveA(); delete NVP[id]; nvDraw(); toast('☁️ ویڈیو مستقل محفوظ ہو گئی — لنک دو منٹ میں چلنے لگے گا');
        });
      });
    }).catch(function (e) { NVP[id] = { err: String(e && e.message || e).slice(0, 60) }; nvDraw(); toast('⚠️ ویڈیو فون میں محفوظ ہے، سائٹ پر نہیں چڑھی — بعد میں خود دوبارہ'); });
  }
  /* Promo کھلتے ہی: دوسرے فون سے لگی ویڈیوز آئیں، اور جو چڑھنی رہ گئی تھیں وہ خود چڑھیں */
  function nvOpen() {
    PBTVidUp.load().then(function () { if (root && !S.docs && hvSync(false)) { if (S.tab === 'a' && !S.av) renderA(); else nvDraw(); } });
    D.a.filter(function (a) { return a.vu === 1; }).reduce(function (q, a) { return q.then(function () { return nvUp(a); }); }, Promise.resolve());
  }
  function adForm() {
    var a = null, i; if (S.adEdit) for (i = 0; i < D.a.length; i++) if (D.a[i].id === S.adEdit) a = D.a[i];
    var np = S.np || {}; a = a || { app: np.app || S.aq || D.g.app || '', kind: np.kind || 'msg', title: '', link: '', tx: ['', '', ''] };
    var apps = appList();
    return '<div class="pmCard"><h3>' + (S.adEdit ? '✏️ اشتہار بدلیں' : '➕ نیا اشتہار') + '</h3>' +
      '<label>ایپ</label><select class="pmIn" id="pmAapp"><option value="">— ایپ چنیں —</option>' + apps.map(function (x) { return '<option value="' + esc(x.id) + '"' + (a.app === x.id ? ' selected' : '') + '>' + esc(x.ur || x.en) + '</option>'; }).join('') + '</select>' +
      '<label>قسم</label><select class="pmIn" id="pmAkind">' + Object.keys(KINDS).map(function (k) { return '<option value="' + k + '"' + (a.kind === k ? ' selected' : '') + '>' + KINDS[k] + '</option>'; }).join('') + '</select>' +
      '<label>عنوان</label><input class="pmIn" id="pmAtitle" maxlength="80" value="' + esc(a.title) + '">' +
      '<label>لنک (help/media کی فائل یا کوئی بھی URL)</label><input class="pmIn ltr" id="pmAlink" value="' + esc(a.link) + '" placeholder="https://… یا media/video.mp4">' +
      [0, 1, 2].map(function (k) { return '<label>' + (k ? 'متبادل متن ' + (k + 1) + ' (اختیاری)' : 'میسج کا متن 1') + '</label><textarea class="pmIn" id="pmAt' + k + '" rows="3" placeholder="' + (k ? '' : 'السلام علیکم {نام} …') + '">' + esc((a.tx || [])[k] || '') + '</textarea>'; }).join('') +
      '<label>🖼️ پوسٹر / 🎬 ویڈیو — گیلری سے</label><div class="pmRow"><button class="pmB blue" data-pm="amedia">➕ گیلری سے چنیں</button><button class="pmB gry" data-pm="amedrm">🗑️ فائل ہٹائیں</button></div>' +
      '<div id="pmMedBox">' + medBox() + '</div><div class="pmM">فون کی گیلری / ڈاؤن لوڈ سے چنیں، یا کلپ بورڈ کی تصویر یہاں پیسٹ کریں۔ فائل صرف اسی فون میں رہتی ہے (بیک اپ فائل میں شامل نہیں)۔</div>' +
      '<div class="pmRow"><button class="pmB grn" data-pm="asave">✅ محفوظ</button><button class="pmB gry" data-pm="acancel">رد</button></div></div>';
  }
  function saveAd() {
    var app = $('#pmAapp').value, kind = $('#pmAkind').value, title = $('#pmAtitle').value.trim(), link = $('#pmAlink').value.trim(), tx = [0, 1, 2].map(function (k) { return $('#pmAt' + k).value.trim(); });
    var a = null; if (S.adEdit) D.a.forEach(function (x) { if (x.id === S.adEdit) a = x; });
    var md = S.md, hasM = !!((md && md.blob) || (a && a.m && !(md && md.rm)));
    if (!app) { toast('⚠️ پہلے ایپ چنیں'); return; }
    if (!tx[0] && !tx[1] && !tx[2] && !link && !hasM) { toast('⚠️ متن، لنک یا گیلری کی فائل میں سے کچھ دیں'); return; }
    if (!title) title = (md && md.blob && md.n) ? md.n.replace(/\.[^.]+$/, '').slice(0, 80) : (KINDS[kind] || '').replace(/^\S+\s/, '') + ' — ' + appName(app);
    var id = a ? a.id : uid();
    function fin() {
      if (a) { a.app = app; a.kind = kind; a.title = title; a.link = link; a.tx = tx; }
      else { a = { id: id, app: app, kind: kind, title: title, link: link, tx: tx, rot: 0, m: null, pu: '' }; D.a.push(a); }
      if (md && md.blob) a.m = { n: md.n, t: md.t, s: md.s }; else if (md && md.rm) a.m = null;
      if (!a.t) a.t = adT(a) || Date.now();
      S.av = app; S.avk = kind === 'video' ? 'v' : kind === 'poster' ? 'p' : 'm'; delete S.txe[id];   /* نئی چیز اسی ایپ میں سامنے */
      saveA();
      var back = S.back; S.adEdit = null; S.np = null; S.back = ''; mdClear();
      S.aq = S.aq && S.aq !== app ? '' : S.aq;
      if (back) { S.ap = app; S.ak = kind; S.sel[id] = 1; D.g.sel = Object.keys(S.sel); saveG(); tab(back === 'g' ? 'g' : 's'); } else renderA();
      toast('✅ محفوظ');
    }
    var p = Promise.resolve();
    if (md && md.blob) p = mPut(id, md.blob); else if (md && md.rm && a && a.m) p = mDel(id);
    p.then(fin).catch(function () { toast('⚠️ فائل محفوظ نہیں ہو سکی — فون میں جگہ کم ہو سکتی ہے'); });
  }
  function saveAdOld() {
    var app = $('#pmAapp').value, kind = $('#pmAkind').value, title = $('#pmAtitle').value.trim(), link = $('#pmAlink').value.trim(), tx = [0, 1, 2].map(function (k) { return $('#pmAt' + k).value.trim(); });
    if (!app) { toast('⚠️ پہلے ایپ چنیں'); return; }
    if (!tx[0] && !tx[1] && !tx[2] && !link) { toast('⚠️ متن یا لنک میں سے کچھ لکھیں'); return; }
    if (!title) title = (KINDS[kind] || '').replace(/^\S+\s/, '') + ' — ' + appName(app);
    var a = null; if (S.adEdit) D.a.forEach(function (x) { if (x.id === S.adEdit) a = x; });
    if (a) { a.app = app; a.kind = kind; a.title = title; a.link = link; a.tx = tx; }
    else D.a.push({ id: uid(), app: app, kind: kind, title: title, link: link, tx: tx, rot: 0 });
    saveA(); S.adEdit = null; S.aq = S.aq && S.aq !== app ? '' : S.aq; renderA(); toast('✅ محفوظ');
  }

  /* ───── 📤 بھیجنا ───── */
  function sRowBox(c) { return sRow(c, 'box'); }
  /* HD#448 (#755): کنٹیکٹ دھوئیں کی طرح اڑ کر دوسری فہرست میں جاتا ہے */
  function puff(p, cb) {
    var row = null;
    try { var b = root && root.querySelector('#pmSl [data-pm="send"][data-p="' + p + '"]'); row = b && b.closest ? b.closest('.pmC') : null; } catch (e) {}
    S.flash = p; setTimeout(function () { if (S.flash === p) S.flash = ''; }, 2500);   /* HD#451: بھیجے گئے ڈبے میں چمک */
    if (!row) { cb(); return; }
    row.classList.add('pmSmoke');
    setTimeout(function () { if (root && S.tab === 's') cb(); }, 900);
  }
  function lastT(c) { var m = 0; (LX.byPhone[c.p] || []).forEach(function (l) { if (l.t > m) m = l.t; }); return m; }
  function sRow(c, bx) {
    if (S.edit === c.p) return editBox(c);
    var L = (LX.byPhone[c.p] || []).slice().sort(function (a, b) { return b.t - a.t; }), seen = {}, tg = '';
    L.forEach(function (l) {
      if (seen[l.d]) return; seen[l.d] = 1;
      tg += '<span class="pmTg">' + ((KINDS[l.k] || '').split(' ')[0]) + ' ' + esc(appName(l.a)) + ' · ' + when(l.t) +
        '<button class="pmTx" data-pm="undo" data-p="' + c.p + '" data-d="' + esc(l.d) + '" data-t="' + l.t + '">×</button></span>';
    });
    return '<div class="pmC' + (L.length ? ' ok' : '') + (bx === 'box' && S.flash === c.p ? ' pmFlash' : '') + '"><div class="pmLn"><div class="pmNm"><b>' + esc(c.n) + '</b> <span class="pmM ltr">' + showNum(c.p) + '</span>' +
      (c.g ? ' <span class="pmM">· 🏷️ ' + esc(c.g) + '</span>' : '') + '</div>' +
      '<button class="pmB grn sm pmSb" data-pm="send" data-p="' + c.p + '">📲 بھیجیں</button>' +
      (S.one ? '' : '<button class="pmB gry sm" data-pm="sendx" data-p="' + c.p + '" title="نام / میسج بدل کر یا فائل کے ساتھ">' + (selAds().some(hasF) ? '📎' : '✍️') + '</button>') +
      (bx === 'box' ? '<button class="pmB gry sm" data-pm="back" data-p="' + c.p + '">↩️ نارمل میں</button>' : '') +
      '<button class="pmB gry sm" data-pm="ed" data-p="' + c.p + '">✏️</button>' +
      '<button class="pmB gry sm" data-pm="cdel" data-p="' + c.p + '">🗑️</button></div>' + (tg ? '<div>' + tg + '</div>' : '') +
      (L.length ? '<button class="pmB gry sm" data-pm="chist" data-p="' + c.p + '">📜 ' + L.length + ' بار بھیجا — تفصیل</button>' : '') + (S.ch === c.p ? hList(L, '') : '') + '</div>';
  }
  function listS() {
    var el = $('#pmSl'); if (!el) return;
    var q = S.sq.trim().toLowerCase(), qd = q.replace(/\D/g, ''), sel = selAds();
    var base = D.c.filter(function (c) {
      if (c.x) return false;
      if (S.sg && (c.g || '') !== S.sg) return false;
      if (q) {
        var hit = String(c.n || '').toLowerCase().indexOf(q) > -1 || String(c.o || '').toLowerCase().indexOf(q) > -1 ||
          (qd && (c.p.indexOf(qd) > -1 || ('0' + c.p.slice(2)).indexOf(qd) > -1));
        if (!hit) return false;
      }
      return true;
    });
    var fresh = [], sent = [];
    base.forEach(function (c) { if ((LX.byPhone[c.p] || []).length && !c.r) sent.push(c); else fresh.push(c); });
    sent.sort(function (a, b) { return lastT(b) - lastT(a); });
    var sentAll = sent.length;
    if (S.fl && sel.length) sent = sent.filter(function (c) { return sel.some(function (a) { return !(LX.byAd[a.id] || {})[c.p]; }); });
    /* HD#451 (#758): «📦 بھیجے گئے» ڈبہ اوپر اور ہمیشہ نظر آئے — بند ہو تب بھی آخری 3 */
    var shown = S.sbx ? sent.slice(0, S.sl) : sent.slice(0, 3);
    el.innerHTML =
      '<div class="pmSent' + (S.flash ? ' pmFlash' : '') + '"><div class="pmLn"><b style="flex:1;font-size:16.5px">📦 بھیجے گئے (<span id="pmSentN">' + sentAll + '</span>)</b>' +
      (sentAll > 3 || S.sbx ? '<button class="pmB gry sm" data-pm="sbx">' + (S.sbx ? 'چھوٹا کریں ▲' : 'سب دیکھیں ▼') + '</button>' : '') + '</div>' +
      (S.sbx && sentAll ? '<div class="pmChips"><button class="pmChip sm' + (S.fl ? ' on' : '') + '" data-pm="fl">🎯 چنے ہوئے اشتہار جنہیں نہیں گئے</button></div>' : '') +
      (shown.length ? shown.map(sRowBox).join('') + (S.sbx && sent.length > S.sl ? '<button class="pmB gry pmBig" data-pm="smore">⬇️ مزید (باقی ' + (sent.length - S.sl) + ')</button>' : '') + (!S.sbx && sent.length > 3 ? '<div class="pmM">… اور ' + (sent.length - 3) + ' — «سب دیکھیں» دبائیں</div>' : '')
        : '<div class="pmM">ابھی کسی کو نہیں بھیجا — نیچے کنٹیکٹ پر «📲 بھیجیں» دبائیں، بھیجا گیا بندہ یہاں آ جائے گا۔</div>') + '</div>' +
      '<h3>🆕 ابھی نہیں بھیجا (' + fresh.length + ')</h3>' +
      (fresh.length ? fresh.slice(0, S.sn).map(sRow).join('') + (fresh.length > S.sn ? '<button class="pmB gry pmBig" data-pm="nmore">⬇️ مزید (باقی ' + (fresh.length - S.sn) + ')</button>' : '') : '<div class="pmM">سب کو کچھ نہ کچھ بھیجا جا چکا۔</div>');
    if (S.edit) { var i = $('#pmEn'); if (i) i.focus(); }
    refreshBtn();
  }
  var KN = { msg: '💬 میسجز', poster: '🖼️ پوسٹر', video: '🎬 ویڈیوز' };
  function fullDt(t) { var d = new Date(t); return d.getDate() + ' ' + MON[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '') + ' · ' + hm(t); }
  function adLbl(a) { var nm = appName(a.app); return String(a.title || '').indexOf(nm) > -1 ? a.title : nm + ' · ' + a.title; }
  function whoHtml(a) {
    var m = LX.byAd[a.id] || {}, arr = Object.keys(m).map(function (k) { return m[k]; }).sort(function (x, y) { return y.t - x.t; });
    if (!arr.length) return '<div class="pmWho pmM">ابھی کسی کو نہیں گیا۔</div>';
    return '<div class="pmWho"><div class="pmM"><b>📤 ' + arr.length + ' بندوں کو گیا</b></div>' + arr.map(function (l) {
      var c = cmap()[l.p];
      return '<div class="pmM">✔ <b>' + esc(c ? c.n : l.n) + '</b> <span class="ltr">' + showNum(l.p) + '</span> · ' + fullDt(l.t) + '</div>';
    }).join('') + '</div>';
  }
  /* HD#451 (#758): اوپر صاف «چنا ہوا» ڈبہ — ہر اشتہار پر ✖ اور «سب ہٹائیں» */
  function selBox() {
    var sel = selAds();
    return '<div class="pmPick"><div class="pmLn"><b style="flex:1;font-size:16px">📌 چنا ہوا اشتہار (' + sel.length + ')</b>' +
      (sel.length ? '<button class="pmB red sm" data-pm="selclr">🧹 سب ہٹائیں</button>' : '') + '</div>' +
      (sel.length ? sel.map(function (a) {
        return '<div class="pmPi' + (S.nsel === a.id ? ' pmPop' : '') + '"><span class="pmPt">' + (KINDS[a.kind] || '').split(' ')[0] + ' ' + esc(adLbl(a)) + '</span>' +
          '<button class="pmPx" data-pm="tg" data-id="' + esc(a.id) + '" aria-label="ہٹائیں">✖</button></div>';
      }).join('') : '<div class="pmM">ابھی کچھ نہیں چنا — نیچے ایپ ← قسم ← اشتہار پر ٹک کریں، وہ یہاں آ جائے گا۔</div>') + '</div>';
  }
  function pickOpen() { return !selAds().length || (S.pko === null ? false : S.pko); }
  function pickerHtml() {
    var gp = appGrp(uniq(D.a.map(function (a) { return a.app; }))), apps = gp.p.concat(gp.o), h = selBox();
    if (S.tab === 's' && !pickOpen()) return h + '<div class="pmRow"><button class="pmB blue sm" data-pm="pko" data-v="1">➕ اور اشتہار چنیں / بدلیں</button></div>';
    h += '<div class="pmRow"><button class="pmB blue sm" data-pm="aplus" data-id="" data-k="">➕ نیا میسج / پوسٹر / ویڈیو (گیلری سے بھی)</button></div>';
    h += '<div class="pmChips pmSel">' + apps.map(function (id) {
      var n = D.a.filter(function (a) { return a.app === id; }).length, k = D.a.filter(function (a) { return a.app === id && S.sel[a.id]; }).length;
      return '<button class="pmChip sm' + (S.ap === id ? ' on' : '') + '" data-pm="ap" data-id="' + esc(id) + '">' + esc(appName(id)) + ' (' + n + ')' + (k ? ' ✔' + k : '') + '</button>';
    }).join('') + '</div>';
    if (S.ap) {
      var mine = newest(D.a.filter(function (a) { return a.app === S.ap; }));
      h += '<div class="pmChips">' + ['msg', 'poster', 'video'].map(function (k) {
        var n = mine.filter(function (a) { return a.kind === k; }).length;
        return '<button class="pmChip sm' + (S.ak === k ? ' on' : '') + '" data-pm="ak" data-id="' + k + '">' + KN[k] + ' (' + n + ')</button>';
      }).join('') + '</div>';
      if (S.ak) {
        var its = mine.filter(function (a) { return a.kind === S.ak; });
        h += its.length ? its.map(function (a) {
          var n = S.tab === 'g' ? gCount(a.id) : Object.keys(LX.byAd[a.id] || {}).length, on = !!S.sel[a.id];
          return '<div class="pmLn" style="margin:2px 0"><button class="pmChip sm' + (on ? ' on' : '') + '" style="flex:1;text-align:right" data-pm="tg" data-id="' + esc(a.id) + '">' + (on ? '✔ ' : '☐ ') + esc(a.title) + '</button>' +
            '<button class="pmB gry sm" data-pm="who" data-id="' + esc(a.id) + '">👥 ' + n + '</button></div>' + (S.who === a.id ? (S.tab === 'g' ? whoG(a) : whoHtml(a)) : '');
        }).join('') : '<div class="pmM">اس میں ابھی کچھ نہیں۔</div>';
        h += '<div class="pmRow"><button class="pmB blue sm" data-pm="aplus" data-id="' + esc(S.ap) + '" data-k="' + S.ak + '">➕ ' + KN[S.ak] + ' میں نیا شامل کریں</button></div>';
      }
    }
    if (S.tab === 's' && selAds().length) h += '<div class="pmRow"><button class="pmB grn" data-pm="pko" data-v="0">✅ بس — اب نیچے کنٹیکٹ چنیں</button></div>';
    return h;
  }
  /* HD#451 (#758): بھیجنے والے صفحے پر ہی سب میسج ایک ڈراپ ڈاؤن میں — چنا ہوا فوراً ڈبے میں، وہی جاتا ہے */
  function sCur() {
    var src = D.g.src || 'ur'; if (src === 'um' || src === 'ad' || (src === 'cu' && !(D.g.cm || []).length)) src = 'ur';
    var n = libPool(src).length || 1; return { src: src, i: (D.g.ri[libKey(src)] || 0) % n };
  }
  function sOpts() {
    var cur = sCur(), h = '';
    [['ur', '🇵🇰 اردو (مدرسہ والے بھی)'], ['en', '🇬🇧 English'], ['cu', '➕ میرے اپنے']].forEach(function (g) {
      var pool = libPool(g[0]); if (!pool.length) return;
      h += '<optgroup label="' + g[1] + '">' + pool.map(function (m, k) {
        var n = muN(g[0], k), txt = String(m).replace(/\{\s*(نام|name)\s*\}[\s،,!]*/gi, '').replace(/\s+/g, ' ').trim().slice(0, 48);
        return '<option value="' + g[0] + '|' + k + '"' + (cur.src === g[0] && cur.i === k ? ' selected' : '') + '>' + (n ? '✅' + n + '× ' : '') + (k + 1) + '. ' + esc(txt) + '</option>';
      }).join('') + '</optgroup>';
    });
    return h;
  }
  function sMsgPrev() { var c = sCur(), pool = libPool(c.src); return fill(pool[c.i], { n: '', s: '' }, selAds(), c.src === 'en'); }
  function renderS() {
    var b = $('#pmBody'), top = b.scrollTop;
    if (!D.a.length) { b.innerHTML = '<div class="pmCard pmEmpty">پہلے «🗂️ اشتہار» میں ایک اشتہار بنائیں۔</div>'; return; }
    var one = oneAd(); if (S.one && !one) S.one = '';
    if (!D.c.length) { b.innerHTML = (one ? oneBox(one) : '') + '<div class="pmCard pmEmpty">پہلے اپنے کنٹیکٹس کی فائل ڈالیں۔<div class="pmRow"><button class="pmB blue" data-pm="docs">🗂️ My Documents کھولیں</button></div></div>'; return; }
    var ids = {}; D.a.forEach(function (a) { ids[a.id] = 1; }); Object.keys(S.sel).forEach(function (k) { if (!ids[k]) delete S.sel[k]; });
    var gl = grpList(), src = D.g.src || 'ur';
    var SRC = srcl();
    b.innerHTML =
      (one ? oneBox(one) + '<div class="pmCard"><h3 style="margin:0">👤 کس کو بھیجنا ہے؟ نام کے آگے «📲 بھیجیں» دبائیں</h3>' :
      '<div class="pmCard"><h3 style="margin:0">① کون سا اشتہار بھیجنا ہے</h3>' + pickerHtml() + '</div>' +
      '<div class="pmCard"><h3 style="margin:0">② کس کو — «📲 بھیجیں» دبائیں، واٹس ایپ کھلے گا، Send آپ خود دبائیں</h3>' +
      '<label>💬 کون سا میسج جائے (سب یہیں — چنتے ہی نیچے ڈبے میں لگ جاتا ہے)</label><select class="pmIn" data-pmc="smsg">' + sOpts() + '</select>' +
      '<div class="pmMsgP" id="pmMsgP">' + esc(sMsgPrev()) + '</div>' + tpBar('ur')) +
      '<div class="pmRow"><select class="pmIn" data-pmc="sgrp"><option value="">🏷️ سب گروپ</option>' + gl.map(function (g) { return '<option value="' + esc(g) + '"' + (S.sg === g ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select></div>' +
      '<div class="pmRow"><input class="pmIn" data-pmc="sq" placeholder="🔍 نام یا نمبر" value="' + esc(S.sq) + '">' +
      '<div class="pmStat" style="flex:0 0 auto">آج <b id="pmCnt">' + todayN() + ' / ' + lim() + '</b></div>' +
      '<input class="pmIn" type="number" min="1" max="500" inputmode="numeric" data-pmc="lim" value="' + lim() + '" style="flex:0 0 66px"></div></div>' +
      '<div id="pmSl"></div>';
    listS(); b.scrollTop = top; startTick();
  }

  /* ───── 💬 متن ───── */
  function renderM() {
    var b = $('#pmBody'), curI = D.g.ri[libKey(D.g.src || 'ur')] || 0;
    function card(s, i, m, num) {
      var len = libPool(s).length || 1, chk = D.g.src === s && curI % len === i, n = muN(s, i);
      var at = ' data-s="' + s + '" data-i="' + i + '"';
      return '<div class="pmMsg" style="' + (n ? 'background:#dcfce7;border:1px solid #86efac;border-radius:12px;padding:6px 10px;' : '') + '">' +
        '<label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" data-pmc="mck" data-s="' + s + '" data-i="' + i + '"' + (chk ? ' checked' : '') + ' style="width:22px;height:22px;flex:none;margin-top:8px"><span><b>' + num + '.</b> ' + esc(m) + '</span></label>' +
        '<div class="pmRow" style="justify-content:flex-start">' + (n ? '<b style="color:#166534;flex:1 1 auto">✅ ' + n + ' بار استعمال</b>' : '') + '<button class="pmB gry sm" style="flex:0 0 auto" data-pm="tped"' + at + '>✏️ بدلیں</button><button class="pmB gry sm" style="flex:0 0 auto" data-pm="tpdel"' + at + '>🗑️ حذف</button></div>' + '</div>';
    }
    function box(title, s, from, to, open) {
      var pool = libRows(s).map(function (r, i) { return { i: i, o: r.o, m: r.m }; }).filter(function (r) { return r.o >= from && r.o < to; });
      if (S.mo && S.mo[title] !== undefined) open = S.mo[title];
      return '<details data-mo="' + title + '"' + (open ? ' open' : '') + '><summary>' + title + ' (' + pool.length + ')</summary>' + pool.map(function (r) { return card(s, r.i, r.m, r.i + 1); }).join('') + '</details>';
    }
    b.innerHTML = '<div class="pmCard"><label>✍️ میرا نام (ہر میسج کے آخر میں)</label><input class="pmIn" data-pmc="me" maxlength="40" value="' + esc(D.g.me) + '"></div>' +
      '<div class="pmCard"><label>➕ اپنا نیا میسج</label><textarea class="pmIn" id="pmNm" rows="4" maxlength="1500" placeholder="{نام} {ایپ} {لنک} لکھ سکتے ہیں"></textarea><button class="pmB grn" data-pm="cmadd">✅ محفوظ</button></div>' +
      '<div class="pmCard">' + ((D.g.cm || []).length ? box('➕ میرے اپنے', 'cu', 0, 999, true) : '') + box('🇵🇰 اردو — عام', 'ur', 0, 14, false) + box('🕌 اردو — مدرسہ', 'ur', 14, 20, false) + box('🇬🇧 English', 'en', 0, 999, false) +
      (Object.keys(D.g.ld || {}).length ? '<div class="pmRow"><button class="pmB gry sm" data-pm="tpund">↩️ حذف کیے ہوئے ' + Object.keys(D.g.ld).length + ' میسج واپس لائیں</button></div>' : '') + '</div>';
  }

  /* ✏️ HD#545 (مالک کا حکم): میسج لگاتے وقت وہیں بدلیں / نیا جوڑیں / حذف کریں — بھیجنے کی شیٹ، گروپ کی شیٹ، بھیجنے کا صفحہ اور «متن» */
  var TP = null;
  function tpBar(src) {
    var b = function (a, t) { return '<button class="pmB gry sm" style="flex:1 1 0;min-width:0;padding-left:4px;padding-right:4px;white-space:nowrap" data-pm="' + a + '">' + t + '</button>'; };
    return '<div class="pmRow">' + (src === 'ad' ? '' : b('tped', '✏️ بدلیں')) + b('tpnew', '➕ نیا میسج') + (src === 'ad' ? '' : b('tpdel', '🗑️ حذف')) + '</div>';
  }
  function tpAt(t) {
    var s = t && t.getAttribute('data-s'), i, n;
    if (s) i = +t.getAttribute('data-i') || 0; else if (CS || GS) { s = (CS || GS).src; i = (CS || GS).idx; } else { var c = sCur(); s = c.src; i = c.i; }
    n = libPool(s).length || 1; return { s: s, i: ((i % n) + n) % n };
  }
  /* جو صفحہ کھلا ہے وہی تازہ؛ (s, i) = اب کون سا میسج چنا ہوا ہے */
  function tpShow(s, i) {
    var n = libPool(s).length; if (!n) { s = 'ur'; i = 0; n = libPool('ur').length; } i = Math.max(0, Math.min(n - 1, i));
    var X = CS || GS;
    if (X) {
      var sh = $('#pmSheet .pmSh'), y = sh ? sh.scrollTop : 0;
      X.src = s; X.idx = i; X.edited = false; if (CS) { CS.text = csText(); drawSheet(); } else { GS.text = gsText(); gsDraw(); }
      sh = $('#pmSheet .pmSh'); if (sh) sh.scrollTop = y; return;
    }
    var b = $('#pmBody'), yb = b.scrollTop;
    if (S.tab === 'm') { S.mo = {}; Array.prototype.forEach.call(b.querySelectorAll('[data-mo]'), function (d) { S.mo[d.getAttribute('data-mo')] = d.open; }); renderM(); S.mo = null; }
    else { D.g.src = s; D.g.ri[libKey(s)] = i; saveG(); if (S.tab === 's') renderS(); }
    b.scrollTop = yb;
  }
  function tpClose() { TP = null; var d = $('#pmTp'); if (d) d.remove(); }
  function tpOpen(o) {
    tpClose(); TP = o; var d = document.createElement('div'); d.id = 'pmTp'; d.className = 'pmSheet'; d.style.zIndex = 6;
    d.innerHTML = '<div class="pmSh"><div class="pmLn"><h3 style="flex:1;margin:0">' + (o.nw ? '➕ نیا میسج' : '✏️ میسج بدلیں') + '</h3><button class="pmB gry sm" data-pm="tpx">✖ بند</button></div>' +
      '<textarea class="pmIn" id="pmTpT" rows="9" maxlength="3000" dir="auto">' + esc(o.t) + '</textarea>' +
      '<div class="pmM">بھیجتے وقت {نام} کی جگہ بندے کا نام، {ایپ} کی جگہ ایپ کا نام اور {لنک} کی جگہ لنک خود لگ جاتا ہے۔</div>' +
      '<div class="pmRow"><button class="pmB grn pmBig" data-pm="tpsave">✅ محفوظ کریں</button></div>' +
      (o.nw || o.s === 'cu' || !(D.g.lx || {})[o.k] ? '' : '<div class="pmRow"><button class="pmB gry sm" data-pm="tporg">↺ پہلے والا اصل میسج واپس</button></div>') + '</div>';
    root.appendChild(d); var t = $('#pmTpT'); if (o.nw && t) t.focus();
  }
  /* شیٹ میں ہاتھ سے بدلا ہوا متن نیا میسج بناتے وقت ساتھ آئے — آخر کی خود لگنے والی لائنیں (لنک، سافٹ ویئر، نام) ہٹا کر، ورنہ دوہری ہو جائیں */
  function tpTyped() {
    if (CS) csSync(); var X = CS || GS; if (!X || !X.edited) return '';
    var t = String(X.text || ''), cut = t.length;
    ['📲 ', '✅ براہِ کرم', '✅ Please download', CUST_UR, CUST_EN].forEach(function (m) { var p = t.indexOf('\n\n' + m); if (p > 0 && p < cut) cut = p; });
    t = t.slice(0, cut).trim(); var me = String(X.me || '').trim(), e = '— ' + me; if (me && t.slice(-e.length) === e) t = t.slice(0, -e.length).trim();
    return t;
  }

/* ───── 📜 ریکارڈ ───── */
  function renderR() {
    if (S.rv === 'g') { renderRG(); return; }
    var b = $('#pmBody'), apps = uniq(D.l.map(function (l) { return l.a; })), now = Date.now(), tk = dayKey(now), yk = dayKey(now - 864e5), t = 0, y = 0;
    D.l.forEach(function (l) { var k = dayKey(l.t); if (k === tk) t++; else if (k === yk) y++; });
    var q = S.rq.trim().toLowerCase(), qd = q.replace(/\D/g, '');
    var res = D.l.filter(function (l) {
      if (S.ra && l.a !== S.ra) return false;
      if (q && !(String(l.n || '').toLowerCase().indexOf(q) > -1 || (qd && (l.p.indexOf(qd) > -1 || ('0' + l.p.slice(2)).indexOf(qd) > -1)))) return false;
      return true;
    }).sort(function (a, b2) { return b2.t - a.t; });
    b.innerHTML = rvChips() + '<div class="pmCard"><div class="pmStat">📜 کل <b>' + D.l.length + '</b> · آج <b>' + t + '</b> · کل <b>' + y + '</b></div>' +
      '<input class="pmIn" data-pmc="rq" placeholder="🔍 نام یا نمبر ڈھونڈیں" value="' + esc(S.rq) + '">' +
      '<select class="pmIn" data-pmc="ra"><option value="">📱 سب ایپس</option>' + apps.map(function (id) { return '<option value="' + esc(id) + '"' + (S.ra === id ? ' selected' : '') + '>' + esc(appName(id)) + '</option>'; }).join('') + '</select></div>' +
      '<div id="pmRl"></div>';
    listR(res);
  }
  function listR(res) {
    var el = $('#pmRl'); if (!el) return;
    if (!res) { renderR(); return; }
    el.innerHTML = (res.length ? res.slice(0, S.rn).map(function (l) {
      return '<div class="pmC"><div><b>' + esc(l.n) + '</b> <span class="pmM ltr">' + showNum(l.p) + '</span></div>' +
        '<div class="pmM">📱 ' + esc(appName(l.a)) + ' — ' + (KINDS[l.k] || '').split(' ')[0] + ' ' + esc(l.dt || '') + (l.v ? ' · متن ' + (l.v + 1) : '') + '<br>🕒 ' + when(l.t) + '</div></div>';
    }).join('') + (res.length > S.rn ? '<button class="pmB gry pmBig" data-pm="rmore">⬇️ مزید دکھائیں (باقی ' + (res.length - S.rn) + ')</button>' : '') : '<div class="pmCard pmEmpty">ابھی کوئی ریکارڈ نہیں۔</div>');
  }

  /* ───── بٹنوں کے کام ───── */
  var H = {
    close: function () { if (!up()) close(false); },
    tab: function (t) { S.back = ''; S.np = null; S.one = ''; S.tx1 = 0; if (t.getAttribute('data-v') === 'a') { S.av = ''; S.avk = ''; S.adEdit = null; } tab(t.getAttribute('data-v')); },
    vcf: function () { var i = $('#pmVcf'); if (i) { i.value = ''; i.click(); } },
    pick: pickPhone,
    pbsync: function () { SYQ = !SYQ; pktDraw(); }, pbfile: function () { var i = $('#pmSyn'); if (i) { i.value = ''; i.click(); } }, idc: idcOpen, docs: function () { open('docs'); }, pvopen: function () { if (PKT) { PV = { i: 0, m: 'real', cal: 0 }; pvDraw(); } }, pvx: pvClose, pvpg: function (t) { PV.i = +t.getAttribute('data-v'); PV.cal = 0; pvDraw(); }, pvm: function (t) { PV.m = t.getAttribute('data-v'); PV.cal = 0; pvDraw(); }, 
    pvcal: function () { PV.cal = 1; PV.v = pvMM(); pvDraw(); }, pvok: function () { D.g.mm = PV.v; saveG(); PV.cal = 0; pvDraw(); toast('✅ ناپ محفوظ — اب پری ویو کاغذ جتنا ہے'); }, pksort: function (t) { var v = t.getAttribute('data-v'), pg = PKT || PV; if (PKB || v === pks()) return; D.g.pks = v; saveG(); if (pg) { if (PV) PV.cal = 0; pktMake(); } else pktDraw(); }, pktask: pktMake, pktland: function () { D.g.noLand = D.g.noLand ? 0 : 1; saveG(); PKT = null; pktDraw(); }, pktsv: pktSave, pktsh: pktShare,
    paste: function () {
      var el = $('#pmPaste'), l = el ? parseNums(el.value, 'نمبر') : []; if (!l.length) { toast('⚠️ کوئی نمبر نہیں ملا'); return; }
      S.imp = impMsg(addContacts(l)); renderC();
    },
    bk: backup,
    rs: function () { var i = $('#pmBkIn'); if (i) { i.value = ''; i.click(); } },
    f: function (t) { S.f = t.getAttribute('data-v'); S.n = 40; renderC(); },
    more: function () { S.n += 40; listC(); },
    ed: function (t) { S.edit = t.getAttribute('data-p'); refList(); },
    edcancel: function () { S.edit = ''; refList(); },
    edsave: function (t) {
      var c = cmap()[t.getAttribute('data-p')], n = $('#pmEn'), g = $('#pmEg'), m = $('#pmEs'); if (!c || !n) return;
      c.n = n.value.trim() || c.o || showNum(c.p); c.g = g ? g.value.trim() : c.g; c.s = m ? m.value.trim() : (c.s || ''); S.edit = ''; saveC();
      if (S.tab === 's') renderS(); else renderC(); toast('✅ محفوظ');
    },
    nx: function (t) { var c = cmap()[t.getAttribute('data-p')]; if (!c) return; c.x = c.x ? 0 : 1; saveC(); renderC(); },
    cdel: function (t) {
      var c = cmap()[t.getAttribute('data-p')]; if (!c) return;
      if (!confirm('«' + c.n + '» کو کنٹیکٹس سے ہٹائیں؟ (بھیجنے کا ریکارڈ رہے گا، فون بک سے نہیں ہٹے گا)')) return;
      D.c = D.c.filter(function (x) { return x.p !== c.p; }); saveC(); if (S.tab === 's') renderS(); else renderC();   /* HD#446 (#754): بھیجنے والی فہرست سے بھی ہٹانا */
    },
    anewk: function (t) { S.back = ''; mdClear(); S.np = { app: (t && t.getAttribute('data-id')) || '', kind: (t && t.getAttribute('data-k')) || '' }; S.adEdit = ''; tab('a'); },
    anew: function (t) { S.back = ''; mdClear(); S.np = { app: (t && t.getAttribute('data-id')) || '', kind: '' }; S.adEdit = ''; renderA(); var b = $('#pmBody'); if (b) b.scrollTop = 0; },
    aed: function (t) { S.back = ''; S.np = null; mdClear(); S.adEdit = t.getAttribute('data-id'); renderA(); var b = $('#pmBody'); if (b) b.scrollTop = 0; },
    acancel: function () { var back = S.back; S.adEdit = null; S.np = null; S.back = ''; mdClear(); if (back) tab(back === 'g' ? 'g' : 's'); else renderA(); },
    asave: saveAd,
    nvgo: function () { var i = $('#pmNv'); if (i) { i.value = ''; i.click(); } },
    nvok: nvSave,
    nvup: function (t) { var a = adById(t); if (a) nvUp(a); },
    nvkey: function () { close(); setTimeout(function () { try { ghTokSheet(); } catch (e) {} }, 250); },
    adel: function (t) {
      var id = t.getAttribute('data-id'), a = null; D.a.forEach(function (x) { if (x.id === id) a = x; }); if (!a) return;
      if (!confirm('اشتہار «' + a.title + '» ہٹائیں؟ (بھیجنے کا ریکارڈ رہے گا)')) return;
      D.a = D.a.filter(function (x) { return x.id !== id; }); if (a.m) { mDel(a.id).catch(function () {}); }
      if (/^h[vp]_/.test(id)) { D.g.del = D.g.del || {}; D.g.del[id] = Date.now(); saveG(); }   /* HD#450 */
      saveA(); renderA();
    },
    send: function (t) { (S.one ? doSend : doSendDirect)(t.getAttribute('data-p')); },   /* HD#451 (#758): ایک ٹچ سیدھا واٹس ایپ */
    sendx: function (t) { doSend(t.getAttribute('data-p')); },        /* نام / میسج بدل کر یا فائل کے ساتھ */
    tg: function (t) {
      var id = t.getAttribute('data-id'), add = !S.sel[id];
      if (add) S.sel[id] = 1; else delete S.sel[id];
      D.g.sel = Object.keys(S.sel); saveG();
      S.nsel = add ? id : '';
      if (add && S.tab === 's') { S.pko = false; S.ap = ''; S.ak = ''; S.who = ''; }   /* HD#451: ٹک کرتے ہی اوپر ڈبے میں — چننے والا حصہ بند */
      rSel();
      if (add && S.tab === 's') { var b = $('#pmBody'); if (b) b.scrollTop = 0; toast('📌 اوپر «چنا ہوا» ڈبے میں آ گیا'); }
      setTimeout(function () { S.nsel = ''; }, 900);
    },
    selclr: function () { S.sel = {}; D.g.sel = []; saveG(); S.pko = null; S.nsel = ''; rSel(); toast('🧹 سب چنے ہوئے ہٹ گئے'); },
    pko: function (t) { S.pko = t.getAttribute('data-v') === '1'; renderS(); if (!S.pko) { var b = $('#pmBody'); if (b) b.scrollTop = 0; } },
    fl: function () { S.fl = !S.fl; S.sl = 40; listS(); },
    undo: function (t) {
      var p = t.getAttribute('data-p'), d = t.getAttribute('data-d'), tm = +t.getAttribute('data-t');
      for (var i = D.l.length - 1; i >= 0; i--) if (D.l[i].p === p && D.l[i].d === d && D.l[i].t === tm) { D.l.splice(i, 1); break; }
      saveL(); if (S.tab === 's') renderS(); toast('↩️ واپس — بھیجا نہیں مانا');
    },
    ap: function (t) { var id = t.getAttribute('data-id'); S.ap = S.ap === id ? '' : id; S.ak = ''; S.who = ''; rSel(); },
    ak: function (t) { var k = t.getAttribute('data-id'); S.ak = S.ak === k ? '' : k; S.who = ''; rSel(); },
    who: function (t) { var id = t.getAttribute('data-id'); S.who = S.who === id ? '' : id; rSel(); },
    aw: function (t) { var id = t.getAttribute('data-id'); S.aw = S.aw === id ? '' : id; renderA(); },
    nmore: function () { S.sn += 40; listS(); },
    smore: function () { S.sl += 40; listS(); },
    sbx: function () { S.sbx = !S.sbx; listS(); },
    back: function (t) { var p = t.getAttribute('data-p'), c = cmap()[p]; if (!c) return; c.r = 1; saveC(); puff(p, listS); },
    rmore: function () { S.rn += 40; renderR(); },
    aplus: function (t) {
      var app = t.getAttribute('data-id') || S.ap || '', kind = t.getAttribute('data-k') || S.ak || '';
      var bk = S.tab === 'g' ? 'g' : 's'; mdClear(); S.np = { app: app, kind: kind }; S.adEdit = ''; tab('a'); S.back = bk;
    },
    amedia: function () { var i = $('#pmMed'); if (i) { i.value = ''; i.click(); } },
    amedrm: function () { mdClear(); S.md = { rm: 1 }; var b = $('#pmMedBox'); if (b) b.innerHTML = medBox(); },
    hvimp: function () { var n = hvSync(true); renderA(); toast(n ? '✅ ' + n + ' ویڈیو شامل ہوئیں' : 'ساری ویڈیوز پہلے سے شامل ہیں'); },
    usemsg: function (t) {
      var s = t.getAttribute('data-s'), i = parseInt(t.getAttribute('data-i'), 10) || 0;
      D.g.src = s; D.g.ri[libKey(s)] = i; saveG(); toast('✅ اگلی بار بھیجتے وقت پہلے یہی میسج کھلے گا');
    },
    cmadd: function () {
      var t = $('#pmNm'), v = t ? t.value.trim() : ''; if (!v) { toast('⚠️ میسج خالی ہے'); return; }
      D.g.cm = D.g.cm || []; D.g.cm.push(v); saveG(); renderM(); toast('✅ محفوظ');
    },
    tpx: tpClose,
    tped: function (t) {
      var a = tpAt(t), r = libRows(a.s)[a.i]; if (!r) return;
      if (!t.getAttribute('data-s') && (CS || GS) && (CS || GS).edited && !confirm('ڈبے میں جو متن آپ نے ابھی بدلا ہے وہ صرف اسی بار کے لیے ہے۔ محفوظ میسج کھولیں تو وہ ختم ہو جائے گا۔\n(اسی متن کو رکھنا ہو تو «➕ نیا میسج» دبائیں)\nکھولیں؟')) return;
      tpOpen({ s: a.s, i: a.i, k: r.k, o: r.o, t: r.m });
    },
    tpnew: function () { tpOpen({ nw: 1, t: tpTyped() }); },
    tporg: function () { if (!TP) return; var o = TP; delete D.g.lx[o.k]; saveG(); tpClose(); tpShow(o.s, o.i); toast('↺ اصل میسج واپس آ گیا'); },
    tpsave: function () {
      var t = $('#pmTpT'), v = t ? t.value.trim() : '', o = TP; if (!o) return; if (!v) { toast('⚠️ میسج خالی ہے'); return; }
      if (o.nw) { if ((D.g.cm || []).length >= 100) { toast('⚠️ آپ کے 100 میسج ہو گئے — پہلے کوئی حذف کریں'); return; } D.g.cm = (D.g.cm || []).concat([v]); }
      else if (o.s === 'cu') D.g.cm[o.o] = v; else D.g.lx[o.k] = v;
      if (!saveG()) { toast('⚠️ محفوظ نہیں ہوا — فون میں جگہ کم ہے'); return; }
      tpClose(); if (o.nw) tpShow('cu', D.g.cm.length - 1); else tpShow(o.s, o.i); toast('✅ محفوظ ہو گیا');
    },
    tpdel: function (t) {
      var a = tpAt(t), r = libRows(a.s)[a.i]; if (!r) return;
      if (a.s !== 'cu') { var same = libRows(a.s === 'en' ? 'en' : 'ur').filter(function (x) { return a.s === 'en' || (x.o >= 14) === (r.o >= 14); }); if (same.length < 2) { toast('⚠️ اس قسم کا آخری میسج ہے — حذف کے بجائے اسے بدل لیں'); return; } }
      if (!confirm('یہ میسج حذف کر دیں؟\n\n' + r.m.slice(0, 120))) return;
      if (a.s === 'cu') {
        D.g.cm.splice(r.o, 1); var mu = D.g.mu || {}, nm = {};
        Object.keys(mu).forEach(function (k) { var m = /^c:(\d+)$/.exec(k); if (!m) { nm[k] = mu[k]; return; } var j = +m[1]; if (j !== r.o) nm['c:' + (j > r.o ? j - 1 : j)] = mu[k]; });
        D.g.mu = nm;
      } else D.g.ld[r.k] = 1;
      var k = libKey(a.s); if (D.g.ri[k] > a.i) D.g.ri[k]--; if (!D.g.cm.length && D.g.src === 'cu') D.g.src = 'ur';
      saveG(); tpShow(a.s, a.i); toast('🗑️ حذف ہو گیا');
    },
    tpund: function () { D.g.ld = {}; saveG(); tpShow('ur', 0); toast('↩️ سب واپس آ گئے'); },
    csx: closeSheet,
    csprev: function () { csNav(-1); },
    csnext: function () { csNav(1); },
    csreset: function () { csSync(); CS.edited = false; CS.text = csText(); csShowText(); },
    cssend: function () { sheetSend(false); },
    csfile: function () { sheetSend(true); },
    pdok: function () { pendDone(); },
    pdno: function () { PD = null; pendSave(); pendDraw(); toast('↩️ ریکارڈ میں کچھ نہیں لکھا'); },
    pdre: function () { if (PD && PD.text) openWa(PD.p, PD.text); }
  };
  var C = {
    q: function (el) { S.q = el.value; S.n = 40; listC(); },
    g: function (el) { S.g = el.value; S.n = 40; listC(); },
    aq: function (el) { S.aq = el.value; renderA(); },
    src: function (el) { D.g.src = el.value; saveG(); },
    smsg: function (el) { var q = String(el.value).split('|'); D.g.src = q[0]; D.g.ri[libKey(q[0])] = parseInt(q[1], 10) || 0; saveG(); var p = $('#pmMsgP'); if (p) { p.textContent = sMsgPrev(); p.classList.remove('pmPop'); void p.offsetWidth; p.classList.add('pmPop'); } toast('✅ یہی میسج جائے گا'); },
    sgrp: function (el) { S.sg = el.value; S.sn = 40; S.sl = 40; listS(); },
    sq: function (el) { S.sq = el.value; S.sn = 40; S.sl = 40; listS(); },
    me: function (el) { D.g.me = D.g.meE = el.value.trim(); saveG(); },
    meE: function (el) { D.g.meE = el.value.trim(); saveG(); },
    lim: function (el) { D.g.lim = Math.max(1, Math.min(500, parseInt(el.value, 10) || 25)); saveG(); refreshBtn(); },
    rq: function (el) { S.rq = el.value; S.rn = 40; listR(currentR()); },
    ra: function (el) { S.ra = el.value; S.rn = 40; renderR(); }
  };
  function currentR() {
    var q = S.rq.trim().toLowerCase(), qd = q.replace(/\D/g, '');
    return D.l.filter(function (l) {
      if (S.ra && l.a !== S.ra) return false;
      if (q && !(String(l.n || '').toLowerCase().indexOf(q) > -1 || (qd && (l.p.indexOf(qd) > -1 || ('0' + l.p.slice(2)).indexOf(qd) > -1)))) return false;
      return true;
    }).sort(function (a, b) { return b.t - a.t; });
  }

  document.addEventListener('click', function (e) {
    if (!root) return;
    var t = e.target.closest && e.target.closest('[data-pm]'); if (!t || !root.contains(t)) return;
    var f = H[t.getAttribute('data-pm')]; if (f) { try { f(t, e); } catch (x) { console.warn('[promo]', x); toast('⚠️ ' + (x && x.message || x)); } }
  });
  document.addEventListener('input', function (e) {
    if (!root || !e.target.getAttribute) return;
    var k = e.target.getAttribute('data-pmc'); if (k === 'q' || k === 'rq' || k === 'sq' || k === 'me' || k === 'meE') { try { C[k](e.target); } catch (x) {} }
  });
  document.addEventListener('change', function (e) {
    if (!root || !e.target.getAttribute) return;
    var el = e.target;
    if (el.id === 'pmSyn') { syncFile(el.files); return; }
    if (el.id === 'pmVcf') { importFiles(el.files); return; }
    if (el.id === 'pmBkIn') { restore(el.files && el.files[0]); return; }
    var k = el.getAttribute('data-pmc'); if (k && k !== 'q' && k !== 'rq' && k !== 'sq' && k !== 'me' && k !== 'meE' && C[k]) { try { C[k](el); } catch (x) { console.warn('[promo]', x); } }
  });

    function csNav(d) {
    if (!CS || CS.src === 'ad') return;
    if (CS.edited && !confirm('آپ نے میسج بدلا ہے — دوسرا میسج کھولنے سے وہ تبدیلی ختم ہو جائے گی۔ جاری رکھیں؟')) return;
    csSync(); var n = libPool(CS.src).length; CS.idx = ((CS.idx + d) % n + n) % n; CS.edited = false; CS.text = csText(); csShowText();
  }
  var CSH = {
    cmi: function (el) {
      csSync();
      if (CS.edited && !confirm('آپ نے میسج بدلا ہے — دوسرا میسج چننے سے وہ تبدیلی ختم ہو جائے گی۔ جاری رکھیں؟')) { el.value = CS.src + '|' + (CS.idx % libPool(CS.src).length); return; }
      var q = String(el.value).split('|'); CS.src = q[0]; CS.idx = parseInt(q[1], 10) || 0; CS.edited = false; CS.text = csText(); csShowText();
    },
    mck: function (el) {
      if (!el.checked) { el.checked = true; return; }
      var s = el.getAttribute('data-s'), i = parseInt(el.getAttribute('data-i'), 10) || 0;
      D.g.src = s; D.g.ri[libKey(s)] = i; saveG();
      Array.prototype.forEach.call(document.querySelectorAll('#pmBody input[data-pmc="mck"]'), function (x) { if (x !== el) x.checked = false; });
      toast('✅ بھیجتے وقت یہی میسج کھلے گا');
    },
    cwa: function (el) { D.g.wa = el.value === 'n' ? 'n' : 'b'; saveG(); },
    cn: function (el) { CS.name = el.value; if (!CS.edited) { CS.text = csText(); csShowText(); } },
    cm: function (el) { D.g.me = D.g.meE = String(el.value).trim(); saveG(); CS.me = el.value; if (!CS.edited) { CS.text = csText(); csShowText(); } },
    ct: function (el) { CS.edited = true; CS.text = el.value; },
    csrc: function (el) {
      csSync(); var c = cmap()[CS.p] || {}, src = el.value;
      if (CS.edited && !confirm('آپ نے میسج بدلا ہے — قسم بدلنے سے وہ تبدیلی ختم ہو جائے گی۔ جاری رکھیں؟')) { el.value = CS.src; return; }
      CS.src = src; CS.idx = src === 'ad' ? 0 : ((D.g.ri[libKey(src)] || 0) % libPool(src).length); CS.me = csDefMe(c, src); CS.edited = false; CS.text = csText(); drawSheet();
    }
  };
  document.addEventListener('input', function (e) {
    if (!root || !CS || !e.target.getAttribute) return;
    var k = e.target.getAttribute('data-pmc'); if (k === 'cn' || k === 'cm' || k === 'ct') { try { CSH[k](e.target); } catch (x) { console.warn('[promo]', x); } }
  });
  document.addEventListener('change', function (e) {
    if (!root || !e.target) return;
    var el = e.target;
    if (el.id === 'pmNv') { nvPick(el.files && el.files[0]); return; }
    if (el.id === 'pmMed') { mdSet(el.files && el.files[0]); return; }
    if (CS && el.getAttribute && el.getAttribute('data-pmc') === 'csrc') { try { CSH.csrc(el); } catch (x) { console.warn('[promo]', x); } }
  });
  document.addEventListener('paste', function (e) {
    if (!root || S.tab !== 'a' || S.adEdit === null || !$('#pmMedBox')) return;
    var fs = e.clipboardData && e.clipboardData.files; if (!fs || !fs.length) return;
    var f = fs[0]; if (!/^(image|video)\//.test(f.type || '')) return;
    e.preventDefault(); mdSet(f);
  });

  /* ───── 👥 HD#442 (#749): گروپس — فیس بک / واٹس ایپ / انسٹاگرام / ٹک ٹاک؛ اصل گروپ کھولنا؛ کس اشتہار کو کس گروپ میں کتنی بار، آخری بار کب ───── */
  var PF = [['fb', '📘', 'فیس بک'], ['wa', '🟢', 'واٹس ایپ'], ['ig', '📸', 'انسٹاگرام'], ['wb', '💼', 'واٹس ایپ بزنس'], ['tt', '🎵', 'ٹک ٹاک'], ['ot', '🌐', 'دیگر']];
  var PFM = {}; PF.forEach(function (x) { PFM[x[0]] = x; });
  var CAT_B = 'کاروبار (ایپ بیچنے کے لیے)', CAT_F = 'فری لانسنگ (آرڈر لینے کے لیے)';
  var GSEED = [[CAT_B, 'Small Business Owners Pakistan'], [CAT_B, 'E-Commerce Pakistan'], [CAT_B, 'Pakistan Business Community'], [CAT_B, 'Karachi Wholesale Market'], [CAT_B, 'Lahore Wholesale Market'], [CAT_B, 'Islamabad Wholesale Market'],
    [CAT_F, 'Freelancers Pakistan'], [CAT_F, 'App Developers Pakistan'], [CAT_F, 'Learn Freelancing with Hisham Sarwar'], [CAT_F, 'Extreme Commerce by Sunny Ali']];
  var QX = { k: {}, g: {} };
  var VF2 = {};

  function seedGroups() { var t = Date.now(); return GSEED.map(function (x, i) { return { id: 'g' + t.toString(36) + i, pf: 'fb', n: x[1], u: '', cat: x[0], t: t + i }; }); }
  function normGroup(x) { return { id: String(x.id || uid()), pf: PFM[x.pf] ? x.pf : 'ot', n: String(x.n || '').slice(0, 100), u: String(x.u || '').slice(0, 400), cat: String(x.cat || '').slice(0, 60), t: +x.t || Date.now() }; }
  function normQ(x) { return { g: String(x.g), gn: String(x.gn || ''), pf: PFM[x.pf] ? x.pf : 'ot', a: String(x.a || ''), d: String(x.d || ''), dt: String(x.dt || ''), k: String(x.k || ''), t: +x.t }; }
  function saveR() { return sv(K_R, D.r); }
  /* HD#463 (مالک کا حکم): ہر کنٹیکٹ / ہر گروپ کی پوری تفصیل — کس ایپ کے کتنے، کون سا اشتہار / میسج / پوسٹر / ویڈیو کتنی بار، آخری کب */
  function hList(L0, empty, undoG) {
    var L = L0.slice().sort(function (a, b) { return b.t - a.t; });
    if (!L.length) return '<div class="pmWho pmM">' + empty + '</div>';
    var byA = {}, by = {}, ord = [], kc = {};
    L.forEach(function (q) { byA[q.a] = (byA[q.a] || 0) + 1; kc[q.k] = (kc[q.k] || 0) + 1; if (!by[q.d]) { by[q.d] = []; ord.push(q.d); } by[q.d].push(q); });
    return '<div class="pmWho pmHist"><div class="pmM"><b>📊 کل ' + L.length + ' بار</b> · ' + Object.keys(byA).map(function (a) { return '📱 ' + esc(appName(a)) + ': ' + byA[a]; }).join(' · ') + '<br>' +
      Object.keys(kc).map(function (k) { return (KINDS[k] || k) + ': ' + kc[k]; }).join(' · ') + '<br>🕒 آخری بار: ' + fullDt(L[0].t) + '</div>' +
      ord.map(function (d) {
        var l = by[d], f = l[0];
        return '<div class="pmM" style="border-top:1px solid #e2e8f0;padding-top:6px;margin-top:6px"><b>' + (KINDS[f.k] || '').split(' ')[0] + ' ' + esc(f.dt || '(بغیر عنوان)') + '</b> · 📱 ' + esc(appName(f.a)) + '<br>' +
          (l.length > 1 ? '⚠️ <b>' + l.length + ' بار</b> ایک جیسا بھیجا' : '1 بار') + ' · آخری: ' + fullDt(f.t) +
          (l.length > 1 ? '<br>اس سے پہلے: ' + l.slice(1, 6).map(function (x) { return fullDt(x.t); }).join(' · ') + (l.length > 6 ? ' …' : '') : '') +
          (undoG ? '<br><button class="pmB gry sm" data-pm="gundo" data-g="' + esc(undoG) + '" data-d="' + esc(d) + '">↩️ آخری ریکارڈ ہٹائیں</button>' : '') + '</div>';
      }).join('') + '</div>';
  }
  function reindexQ() {
    var tk = dayKey(Date.now());
    QX = { k: {}, g: {} };
    D.q.forEach(function (q) {
      var k = q.g + '|' + q.d, x = QX.k[k] || (QX.k[k] = { n: 0, t: 0, today: false });
      x.n++; if (q.t > x.t) x.t = q.t; if (dayKey(q.t) === tk) x.today = true;
      (QX.g[q.g] = QX.g[q.g] || []).push(q);
    });
  }
  function saveQ() { reindexQ(); return sv(K_Q, D.q); }
  function loadGroups() {
    var r = ld(K_R, null), q = ld(K_Q, []);
    D.q = (Array.isArray(q) ? q : []).filter(function (x) { return x && x.g && x.t; }).map(normQ);
    if (Array.isArray(r)) D.r = r.filter(function (x) { return x && x.n; }).map(normGroup);
    else { D.r = seedGroups(); saveR(); }
    reindexQ();
  }
  function gById(id) { for (var i = 0; i < D.r.length; i++) if (D.r[i].id === id) return D.r[i]; return null; }
  function gStat(g, d) { return QX.k[g + '|' + d] || { n: 0, t: 0, today: false }; }
  function gSentN(adId) { var n = 0; D.r.forEach(function (g) { if (gStat(g.id, adId).n) n++; }); return n; }
  function gCount(adId) { var o = {}, n = 0; D.q.forEach(function (q) { if (q.d === adId && !o[q.g]) { o[q.g] = 1; n++; } }); return n; }
  function gCats() { return uniq(D.r.map(function (g) { return g.cat; })).sort(); }
  function pfIc(p) { return (PFM[p] || PFM.ot)[1]; }
  function pfIdx(p) { for (var i = 0; i < PF.length; i++) if (PF[i][0] === p) return i; return PF.length; }
  function gUrl(g) {
    var u = String(g.u || '').trim();
    if (u) return /^https?:\/\//i.test(u) ? u : 'https://' + u;
    var q = encodeURIComponent(g.n);
    if (g.pf === 'fb') return 'https://www.facebook.com/search/groups/?q=' + q;
    if (g.pf === 'ig') return 'https://www.instagram.com/direct/inbox/';
    if (g.pf === 'tt') return 'https://www.tiktok.com/search?q=' + q;
    return '';
  }
  function openUrl(u) {
    var a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.style.display = 'none';
    document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 800);
  }
  function syncCopy(t) {
    var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.appendChild(a); a.focus(); a.select(); try { a.setSelectionRange(0, a.value.length); } catch (e) {}
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok;
  }
  function copyText(t) {
    if (syncCopy(t)) { toast('📋 میسج کاپی ہو گیا — گروپ میں پوسٹ پر پیسٹ کریں'); return; }
    try { navigator.clipboard.writeText(t).then(function () { toast('📋 میسج کاپی ہو گیا — گروپ میں پوسٹ پر پیسٹ کریں'); }).catch(function () { toast('⚠️ کاپی نہیں ہو سکا — میسج خود چن کر کاپی کریں'); }); }
    catch (e) { toast('⚠️ کاپی نہیں ہو سکا — میسج خود چن کر کاپی کریں'); }
  }
  function rSel() { if (S.tab === 'g') { if (S.gpo === null) S.gpo = true; renderG(); } else renderS(); }
  function whoG(a) {
    var m = {}, arr;
    D.q.forEach(function (q) { if (q.d === a.id) { var x = m[q.g] || (m[q.g] = { g: q.g, n: q.gn, pf: q.pf, c: 0, t: 0 }); x.c++; if (q.t > x.t) x.t = q.t; } });
    arr = Object.keys(m).map(function (k) { return m[k]; }).sort(function (x, y) { return y.t - x.t; });
    if (!arr.length) return '<div class="pmWho pmM">ابھی کسی گروپ میں نہیں گیا۔</div>';
    return '<div class="pmWho"><div class="pmM"><b>📤 ' + arr.length + ' گروپس میں گیا</b></div>' + arr.map(function (x) {
      var g = gById(x.g);
      return '<div class="pmM">✔ <b>' + esc(g ? g.n : x.n) + '</b> ' + pfIc(g ? g.pf : x.pf) + ' · ' + x.c + ' بار · آخری: ' + fullDt(x.t) + '</div>';
    }).join('') + '</div>';
  }

  /* گروپس کا ٹیب */
  function renderG() {
    var b = $('#pmBody'); if (!b) return; var top = b.scrollTop;
    reindexQ();
    var ids = {}; D.a.forEach(function (a) { ids[a.id] = 1; }); Object.keys(S.sel).forEach(function (k) { if (!ids[k]) delete S.sel[k]; });
    var sel = selAds(), cats = gCats(), cnt = {}, h = '';
    D.r.forEach(function (g) { cnt[g.pf] = (cnt[g.pf] || 0) + 1; });
    var po = S.gpo === null ? !sel.length : S.gpo; if (!po && !sel.length) po = true;
    h += '<div class="pmCard">';
    var one = oneAd(); if (S.one && !one) S.one = '';
    if (one) h = oneBox(one) + '<div class="pmCard"><h3 style="margin:0">👥 کس گروپ میں؟</h3>';
    else if (po) h += pickerHtml() + (sel.length ? '<div class="pmRow"><button class="pmB grn" data-pm="gpk" data-v="0">✅ اشتہار چن لیے — گروپس دیکھیں</button></div>' : '');
    else h += selBox() + '<div class="pmRow"><button class="pmB blue sm" data-pm="gpk" data-v="1">✏️ اشتہار بدلیں / اور چنیں</button></div>';
    h += '<div class="pmChips"><button class="pmChip sm' + (S.gf === 'all' ? ' on' : '') + '" data-pm="gf" data-v="all">🌐 سب (' + D.r.length + ')</button>' + PF.map(function (x) {
      if (!cnt[x[0]] && S.gf !== x[0]) return '';
      return '<button class="pmChip sm' + (S.gf === x[0] ? ' on' : '') + '" data-pm="gf" data-v="' + x[0] + '">' + x[1] + ' ' + x[2] + ' (' + (cnt[x[0]] || 0) + ')</button>';
    }).join('') + '</div>';
    if (cats.length > 1) h += '<select class="pmIn" data-pmc="gcat"><option value="">🏷️ سب کیٹیگری</option>' + cats.map(function (c) { return '<option value="' + esc(c) + '"' + (S.gc === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>';
    h += '<div class="pmRow"><input class="pmIn" data-pmc="gq" placeholder="🔍 گروپ کا نام" value="' + esc(S.gq) + '"><button class="pmChip' + (S.gn ? ' on' : '') + '" data-pm="gnew">🆕 صرف وہ جہاں نہیں بھیجا</button></div>';
    if (sel.length) h += '<div class="pmM">' + sel.slice(0, 5).map(function (a) {
      var n = gSentN(a.id); return '📊 ' + esc(a.title) + ': <b>' + n + '</b> گروپس میں گیا · <b>' + (D.r.length - n) + '</b> میں نہیں';
    }).join('<br>') + '</div>';
    else h += '<div class="pmM">ℹ️ اوپر سے اشتہار (میسج / پوسٹر / ویڈیو) ٹک کریں — پھر ہر گروپ کے سامنے نظر آئے گا کہ یہ پہلے گیا یا نہیں۔</div>';
    h += '<div class="pmRow"><button class="pmB blue" data-pm="gnewf">➕ نیا گروپ شامل کریں</button></div>';
    h += '<details><summary>ℹ️ گروپ کھولنے کا طریقہ</summary><div class="pmM">«📂 کھولیں اور بھیجیں» دبائیں ← میسج کاپی ہو کر گروپ کھلے گا ← وہاں پوسٹ میں پیسٹ کریں ← واپس آ کر «✅ ہاں، بھیج دی» دبائیں۔ گروپ کا اصل لنک (✏️ میں) ایک بار پیسٹ کر دیں تو وہ سیدھا اسی گروپ میں پہنچائے گا؛ نہ ہو تو فیس بک میں اسی نام کی سرچ کھلتی ہے۔ واٹس ایپ گروپ کے لیے لنک نہ ہو تو واٹس ایپ کھلے گا اور میسج لکھا ہوا آئے گا، آپ گروپ چن لیں۔</div></details></div>';
    if (S.ge !== null) h += gForm();
    h += '<div id="pmGl"></div>';
    b.innerHTML = h; listG(); b.scrollTop = top;
  }
  function gForm() {
    var g = S.ge ? gById(S.ge) : null, d = g || { pf: S.gf !== 'all' ? S.gf : 'fb', n: '', u: '', cat: S.gc || '' };
    return '<div class="pmCard"><h3>' + (g ? '✏️ گروپ بدلیں' : '➕ نیا گروپ') + '</h3>' +
      '<label>👥 گروپ کا نام (جیسا فیس بک / واٹس ایپ میں لکھا ہے)</label><input class="pmIn" id="pmGn" maxlength="100" value="' + esc(d.n) + '">' +
      '<label>📱 کس پلیٹ فارم کا گروپ ہے</label><select class="pmIn" id="pmGp">' + PF.map(function (x) { return '<option value="' + x[0] + '"' + (d.pf === x[0] ? ' selected' : '') + '>' + x[1] + ' ' + x[2] + '</option>'; }).join('') + '</select>' +
      '<label>🏷️ کیٹیگری (مثلاً کاروبار، فری لانسنگ)</label><input class="pmIn" id="pmGc" maxlength="60" list="pmGcl" value="' + esc(d.cat) + '"><datalist id="pmGcl">' + gCats().map(function (c) { return '<option value="' + esc(c) + '"></option>'; }).join('') + '</datalist>' +
      '<label>🔗 گروپ کا اصل لنک (اختیاری — پیسٹ کریں تو «کھولیں» سیدھا اسی گروپ میں پہنچائے)</label><input class="pmIn ltr" id="pmGu" inputmode="url" maxlength="400" value="' + esc(d.u) + '" placeholder="https://www.facebook.com/groups/…">' +
      '<div class="pmRow"><button class="pmB grn" data-pm="gsave">✅ محفوظ</button><button class="pmB gry" data-pm="gcancel">رد</button></div></div>';
  }
  function listG() {
    var el = $('#pmGl'); if (!el) return;
    var sel = selAds(), q = S.gq.trim().toLowerCase();
    var L = D.r.filter(function (g) {
      if (S.gf !== 'all' && g.pf !== S.gf) return false;
      if (S.gc && g.cat !== S.gc) return false;
      if (q && g.n.toLowerCase().indexOf(q) < 0) return false;
      if (S.gn && sel.length && sel.every(function (a) { return gStat(g.id, a.id).n > 0; })) return false;
      return true;
    }).sort(function (a, b) { return pfIdx(a.pf) - pfIdx(b.pf) || a.cat.localeCompare(b.cat) || a.n.localeCompare(b.n); });
    el.innerHTML = L.length ? L.map(gRow).join('') : '<div class="pmCard pmEmpty">' + (D.r.length ? 'کوئی گروپ نہیں ملا۔' : 'ابھی کوئی گروپ نہیں — «➕ نیا گروپ شامل کریں» دبائیں۔') + '</div>';
  }
  function gRow(g) {
    var sel = selAds(), st = '', anyToday = false, allNew = sel.length > 0, tot = (QX.g[g.id] || []).length;
    sel.forEach(function (a) {
      var s = gStat(g.id, a.id); if (s.n) allNew = false; if (s.today) anyToday = true;
      st += '<div class="pmM">' + (KINDS[a.kind] || '').split(' ')[0] + ' ' + esc(a.title) + ': ' + (s.n ? (s.today ? '🚫 <b>آج ہی جا چکا</b> · ' : '✅ ') + s.n + ' بار · آخری: ' + when(s.t) : '🆕 ابھی نہیں گیا') + '</div>';
    });
    var id = esc(g.id);
    return '<div class="pmC' + (anyToday ? ' sent' : (allNew ? ' ok' : '')) + '"><div class="pmLn"><div class="pmNm"><b>' + pfIc(g.pf) + ' ' + esc(g.n) + '</b>' + (g.cat ? ' <span class="pmTg">' + esc(g.cat) + '</span>' : '') + '</div></div>' +
      st + '<div class="pmM">' + (tot ? '<button class="pmB gry sm" data-pm="ghist" data-id="' + id + '">📜 اس گروپ میں کل ' + tot + ' — تفصیل</button>' : '📤 اس گروپ میں ابھی کچھ نہیں') + (g.u ? ' · 🔗 اصل لنک محفوظ' : '') + '</div>' +
      '<div class="pmAc"><button class="pmB grn sm" data-pm="gopen" data-id="' + id + '">📂 کھولیں اور بھیجیں</button><button class="pmB gry sm" data-pm="ghist" data-id="' + id + '">📜 ریکارڈ</button><button class="pmB gry sm" data-pm="ged" data-id="' + id + '">✏️</button><button class="pmB gry sm" data-pm="gdel" data-id="' + id + '">🗑️</button></div>' +
      (S.gh === g.id ? gHist(g) : '') + '</div>';
  }
  function gHist(g) { return hList(QX.g[g.id] || [], 'اس گروپ میں ابھی کچھ نہیں بھیجا گیا۔', g.id); }   /* HD#463: ایپ وار گنتی کے ساتھ */


  /* میسج + گروپ کھولنے کی شیٹ */
  function gsText() {
    var en = GS.src === 'en', c = { n: en ? 'friends' : 'دوستو', s: GS.me };
    if (GS.src === 'ad' && S.one) return ownText(GS.ads[0], 'دوستو');
    if (GS.src === 'ad') {
      var parts = GS.ads.filter(function (a) { return adTexts(a).length || absLink(a.link); }).map(function (a) { return adMsg(a, c, pickVariant(a)); });
      return dlAdd((parts.length ? parts : [fill('السلام علیکم {نام}', c, GS.ads, false)]).join('\n\n━━━━━━\n\n'), GS.ads, false);
    }
    var pool = libPool(GS.src); return dlAdd(fill(pool[GS.idx % pool.length], c, GS.ads, en), GS.ads, en);
  }
  function gsShow() { var t = $('#pmGt'); if (t) t.value = GS.text; var i = $('#pmGi'); if (i && GS.src !== 'ad') i.textContent = (GS.idx % libPool(GS.src).length + 1) + ' / ' + libPool(GS.src).length; }
  function gsOpenSheet(id) {
    var g = gById(id); if (!g) return;
    var ads = selAds(); if (!ads.length) { toast('⚠️ پہلے اوپر سے اشتہار چنیں'); return; }
    var src = S.one ? 'ad' : D.g.src || 'ur';
    GS = { id: g.id, ads: ads, src: src, idx: src === 'ad' ? 0 : ((D.g.ri[libKey(src)] || 0) % libPool(src).length), me: (src === 'en' ? D.g.meE : D.g.me) || '', edited: false, opened: false };
    CS = null; GS.text = gsText(); gsDraw();
  }
  function gsDraw() {
    var old = $('#pmSheet'), g = gById(GS.id); if (!g) { closeSheet(); return; }
    var lib = GS.src !== 'ad', n = lib ? libPool(GS.src).length : 0, pf = PFM[g.pf] || PFM.ot, wa = g.pf === 'wa' || g.pf === 'wb';
    if (old) old.remove();
    var att = GS.ads.map(function (a) { return '<div style="flex:none;text-align:center;max-width:70px">' + thumb(a) + '<div class="pmM" style="font-size:11px;line-height:1.4;overflow:hidden;max-height:32px">' + esc(a.title) + '</div></div>'; }).join('');
    var hist = GS.ads.map(function (a) {
      var s = gStat(g.id, a.id);
      return '<div class="pmM">' + (KINDS[a.kind] || '').split(' ')[0] + ' ' + esc(a.title) + ': ' + (s.n ? (s.today ? '🚫 <b>آج ہی اسی گروپ میں جا چکا</b> · ' : '⚠️ پہلے جا چکا · ') + s.n + ' بار · آخری: ' + when(s.t) : '🆕 اس گروپ میں ابھی نہیں گیا') + '</div>';
    }).join('');
    var hasFile = !(S.one && S.tx1) && GS.ads.some(hasF);
    if (hasFile && S.one) prep(GS.ads[0]).catch(function () {});
    var hint = g.u ? 'میسج کاپی ہو جائے گا اور اصل گروپ کھلے گا — وہاں پوسٹ میں پیسٹ کریں۔'
      : (g.pf === 'fb' ? 'فیس بک میں اسی نام کی گروپ سرچ کھلے گی — گروپ پر دبائیں، پھر پوسٹ میں پیسٹ کریں۔ نیچے اصل لنک ایک بار پیسٹ کر دیں تو آئندہ سیدھا گروپ کھلے گا۔'
        : (wa ? 'واٹس ایپ کھلے گا اور میسج لکھا ہوا آئے گا — گروپ چن کر Send دبائیں۔ (گروپ کا invite لنک نیچے پیسٹ کر دیں تو سیدھا گروپ کھلے گا۔)' : 'میسج کاپی ہو کر ' + pf[2] + ' کھلے گا — وہاں گروپ میں جا کر پیسٹ کریں۔'));
    var d = document.createElement('div'); d.id = 'pmSheet'; d.className = 'pmSheet';
    d.innerHTML = '<div class="pmSh">' +
      '<div class="pmLn"><h3 style="flex:1;margin:0">' + pf[1] + ' ' + esc(g.n) + '</h3><button class="pmB gry sm" data-pm="csx">✖ بند</button></div>' +
      '<div class="pmM">' + pf[2] + (g.cat ? ' · 🏷️ ' + esc(g.cat) : '') + '</div>' +
      '<div class="pmAtt">' + att + '</div>' + hist +
      '<label>💬 میسج کی قسم</label><select class="pmIn" data-pmc="gsrc">' + (S.one ? [['ad', '📌 اسی چیز کا اپنا متن']] : []).concat(srcl()).map(function (x) { return '<option value="' + x[0] + '"' + (GS.src === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
      (lib ? '<div class="pmRow"><button class="pmB gry sm" data-pm="gsprev">پچھلا میسج</button><div class="pmStat" style="text-align:center;flex:0 0 70px"><b id="pmGi" class="ltr">' + (GS.idx % n + 1) + ' / ' + n + '</b></div><button class="pmB gry sm" data-pm="gsnext">اگلا میسج</button></div>' : '') +
      '<label>📝 میسج — یہیں لکھ کر بدل بھی سکتے ہیں</label><textarea class="pmIn" id="pmGt" data-pmc="gt" rows="9">' + esc(GS.text) + '</textarea>' +
      tpBar(GS.src) + '<div class="pmRow"><button class="pmB gry sm" data-pm="gsreset">↺ اصل میسج واپس</button></div>' +
      '<label>✍️ میرا نام</label><input class="pmIn" data-pmc="gsm" maxlength="40" value="' + esc(GS.me) + '">' +
      '<label>🔗 گروپ کا اصل لنک (ایک بار پیسٹ کر دیں)</label><input class="pmIn ltr" data-pmc="gsu" inputmode="url" maxlength="400" value="' + esc(g.u) + '" placeholder="https://…">' +
      '<div class="pmStick">' +
      (GS.opened ? '<div class="pmConf"><b>❓ کیا آپ نے گروپ میں پوسٹ کر دی؟</b><div class="pmRow"><button class="pmB grn pmBig" data-pm="gsdone">✅ ہاں، بھیج دی — ریکارڈ کریں</button></div><div class="pmRow"><button class="pmB gry sm" data-pm="gsopen">🔁 گروپ دوبارہ کھولیں</button><button class="pmB gry sm" data-pm="gsno">ابھی نہیں</button></div></div>'
        : '<div class="pmRow"><button class="pmB grn pmBig" data-pm="gsopen">' + (g.u ? '📋 میسج کاپی کر کے گروپ کھولیں' : '📋 میسج کاپی کر کے ' + pf[2] + ' کھولیں') + '</button></div><div class="pmM">' + hint + '</div>' +
          (hasFile ? '<div class="pmRow"><button class="pmB blue pmBig" data-pm="gsfile">📎 پوسٹر / ویڈیو فائل کے ساتھ شیئر</button></div><div class="pmM">فون کی شیئر ونڈو کھلے گی — اس میں ' + pf[2] + ' چن کر گروپ منتخب کریں۔</div>' : '') +
          '<div class="pmRow"><button class="pmB gry sm" data-pm="gsdone">✅ پہلے ہی بھیج چکا — صرف ریکارڈ کریں</button></div>') +
      '</div></div>';
    root.appendChild(d); thumbs();
    if (GS.opened) { var sh = d.querySelector('.pmSh'); if (sh) sh.scrollTop = sh.scrollHeight; }
  }
  function gsGetText() { var t = $('#pmGt'); return String(GS.edited ? GS.text : (t ? t.value : GS.text)).trim(); }
  function gsDupOk(g) {
    var today = GS.ads.filter(function (a) { return gStat(g.id, a.id).today; });
    if (today.length) return confirm('«' + g.n + '» میں آج ہی یہ اشتہار جا چکا:\n' + today.map(function (a) { return a.title; }).join('، ') + '\nایک ہی دن میں دوبارہ بھیجنا سپیم لگ سکتا ہے۔ پھر بھی؟');
    var was = GS.ads.filter(function (a) { return gStat(g.id, a.id).n; });
    if (was.length) return confirm('«' + g.n + '» میں یہ اشتہار پہلے جا چکا:\n' + was.map(function (a) { return a.title; }).join('، ') + '\nپھر بھی بھیجیں؟');
    return true;
  }
  function gsOpen() {
    var g = gById(GS.id); if (!g) return;
    var text = gsGetText(); if (!text) { toast('⚠️ میسج خالی ہے'); return; }
    if (!GS.opened && !gsDupOk(g)) return;
    GS.text = text;
    var wa = g.pf === 'wa' || g.pf === 'wb', url = gUrl(g);
    if (wa && !g.u) openWa('', text);
    else { copyText(text); if (url) openUrl(url); else toast('📋 کاپی ہو گیا — اب خود ایپ کھول کر گروپ میں پیسٹ کریں'); }
    GS.opened = true; gsDraw();
  }
  function gsFile() {
    var g = gById(GS.id); if (!g) return;
    var text = gsGetText(); if (!text) { toast('⚠️ میسج خالی ہے'); return; }
    if (!GS.opened && !gsDupOk(g)) return;
    GS.text = text;
    shareFiles(GS.ads, text, '').then(function (ok) { if (ok && GS) { GS.opened = true; gsDraw(); } });
  }
  function gsDone() {
    var g = gById(GS.id); if (!g) return;
    if (!GS.opened && !gsDupOk(g)) return;
    var now = Date.now();
    GS.ads.forEach(function (a) {
      D.q.push({ g: g.id, gn: g.n, pf: g.pf, a: a.app, d: a.id, dt: a.title, k: a.kind, t: now });
      if (GS.src === 'ad') a.rot = (a.rot || 0) + 1;
    });
    if (GS.src !== 'ad') { D.g.ri[libKey(GS.src)] = GS.idx + 1; muBump(GS.src, GS.idx); } else saveA();
    if (GS.src !== 'ad') D.g.src = GS.src; saveG(); saveQ();
    var nm = g.n; closeSheet(); renderG(); toast('✅ ریکارڈ ہو گیا — ' + nm);
  }
  function gsNav(d) {
    if (!GS || GS.src === 'ad') return;
    if (GS.edited && !confirm('آپ نے میسج بدلا ہے — دوسرا میسج کھولنے سے وہ تبدیلی ختم ہو جائے گی۔ جاری رکھیں؟')) return;
    var n = libPool(GS.src).length; GS.idx = ((GS.idx + d) % n + n) % n; GS.edited = false; GS.text = gsText(); gsShow();
  }

  /* 🎬 ویڈیوز کا ٹیب (ہوم کے «ویڈیوز» خانے کی ساری ویڈیوز) */
  function vidAll() { var V = []; try { V = (typeof VIDEOS !== 'undefined' && VIDEOS) || []; } catch (e) {} return V.filter(function (v) { return v && v.file; }); }
  function vidApps(v) { var VA = {}; try { VA = (typeof VAPP !== 'undefined' && VAPP) || {}; } catch (e) {} return [].concat(v.app || VA[v.id] || 'HD'); }
  function vidTabs() { var T = []; try { T = (typeof VTABS !== 'undefined' && VTABS) || []; } catch (e) {} return T; }
  function vidById(id) { var r = null; vidAll().forEach(function (v) { if (v.id === id) r = v; }); return r; }
  function vidName(v) { try { if (typeof vName === 'function') return vName(v); } catch (e) {} return (v.dl || v.id) + '.mp4'; }
  function renderV() {
    var b = $('#pmBody'); if (!b) return; var top = b.scrollTop, all = vNewest(vidAll());
    var tabs = vidTabs().filter(function (t) { return all.some(function (v) { return vidApps(v).indexOf(t[0]) > -1; }); });
    if (S.vt && !tabs.some(function (t) { return t[0] === S.vt; })) S.vt = '';
    var L = S.vt ? all.filter(function (v) { return vidApps(v).indexOf(S.vt) > -1; }) : all;
    b.innerHTML = nvBtn() + '<div class="pmCard"><h3>🎬 ویڈیوز</h3><div class="pmM">چلائیں، ڈاؤن لوڈ کریں، شیئر کریں — یا «👥 گروپس میں» دبا کر اسی ویڈیو کو گروپس میں بھیجیں۔</div>' +
      '<div class="pmChips"><button class="pmChip sm' + (S.vt === '' ? ' on' : '') + '" data-pm="vch" data-id="">سب (' + all.length + ')</button>' + tabs.map(function (t) {
        var n = all.filter(function (v) { return vidApps(v).indexOf(t[0]) > -1; }).length;
        return '<button class="pmChip sm' + (S.vt === t[0] ? ' on' : '') + '" data-pm="vch" data-id="' + esc(t[0]) + '">' + esc(t[1]) + ' (' + n + ')</button>';
      }).join('') + '</div>' +
      '<div class="pmRow"><button class="pmB blue sm" data-pm="anewk" data-id="' + esc(S.vt || '') + '" data-k="poster">➕ نیا پوسٹر</button><button class="pmB blue sm" data-pm="anewk" data-id="' + esc(S.vt || '') + '" data-k="msg">➕ نیا میسج</button></div></div>' +
      (L.length ? L.map(function (v) {
        var ready = !!VF2[v.id], id = esc(v.id);
        return '<div class="pmC"><div class="pmLn"><img class="pmTh" src="' + esc(v.poster || '') + '" alt="" loading="lazy"><div class="pmNm"><b>' + (v.own ? '🔒 ' : '') + esc(v.ur || v.en || v.id) + '</b><div class="pmM">⏱️ ' + esc(v.dur || '') + '</div></div></div>' +
          '<div class="pmAc"><button class="pmB blue sm" data-pm="vplay" data-id="' + id + '">▶️ چلائیں</button><a class="pmB gry sm" href="' + esc(v.file) + '" download="' + esc(vidName(v)) + '">⬇️ ڈاؤن لوڈ</a>' +
          '<button class="pmB ' + (ready ? 'grn' : 'gry') + ' sm" data-pm="vshare" data-id="' + id + '">' + (ready ? '📤 ابھی شیئر کریں' : '📤 شیئر') + '</button><button class="pmB grn sm" data-pm="vgrp" data-id="' + id + '">👥 گروپس میں</button></div></div>';
      }).join('') : '<div class="pmCard pmEmpty">ابھی کوئی ویڈیو نہیں۔</div>');
    b.scrollTop = top;
  }
  function vPlay(id) {
    var v = vidById(id); if (!v) return;
    var old = $('#pmSheet'); if (old) old.remove(); CS = null; GS = null;
    var d = document.createElement('div'); d.id = 'pmSheet'; d.className = 'pmSheet';
    d.innerHTML = '<div class="pmSh"><div class="pmLn"><h3 style="flex:1;margin:0">🎬 ' + esc(v.ur || v.en || v.id) + '</h3><button class="pmB gry sm" data-pm="csx">✖ بند</button></div>' +
      '<video class="pmPrev" style="max-height:62vh;width:100%;background:#000" src="' + esc(v.file) + '" poster="' + esc(v.poster || '') + '" controls autoplay playsinline></video></div>';
    root.appendChild(d);
  }
  function vShare(t, id) {
    var v = vidById(id); if (!v) return;
    var text = ''; try { text = (typeof vShareText === 'function') ? vShareText(v) : (v.share || v.ur || ''); } catch (e) { text = v.share || v.ur || ''; }
    var f = VF2[id];
    if (f) {
      if (!(navigator.canShare && navigator.canShare({ files: [f] }))) { saveBlob(f.name, f); toast('📥 یہاں سیدھا شیئر نہیں ہو سکتا — ویڈیو ڈاؤن لوڈ ہو گئی'); return; }
      navigator.share({ files: [f], text: text }).catch(function (e) { if (!(e && e.name === 'AbortError')) toast('⚠️ شیئر نہیں ہو سکا — دوبارہ دبائیں'); });
      return;
    }
    t.disabled = true; t.textContent = '⏳ ویڈیو تیار ہو رہی ہے…';
    fetch(v.file).then(function (r) { return r.blob(); }).then(function (bl) {
      VF2[id] = new File([bl], vidName(v), { type: 'video/mp4' });
      t.disabled = false; t.textContent = '📤 ابھی شیئر کریں'; t.className = 'pmB grn sm'; toast('✅ ویڈیو تیار — اب «📤 ابھی شیئر کریں» دبائیں');
    }).catch(function () { t.disabled = false; t.textContent = '📤 شیئر'; toast('⚠️ ویڈیو نہیں کھلی'); });
  }
  function vGrp(id) {
    var v = vidById(id); if (!v) return;
    var pre = 'hv_' + v.id + '_';
    function mine() { return D.a.filter(function (a) { return a.id.indexOf(pre) === 0; }); }
    var ads = mine();
    if (!ads.length) { try { hvSync(true); } catch (e) {} ads = mine(); }
    if (!ads.length) {
      D.a.push({ id: pre + 'HD', app: 'HD', kind: 'video', title: String(v.ur || v.en || v.id).slice(0, 80), link: v.file, tx: [v.share ? 'السلام علیکم {نام}!\n' + v.share : 'السلام علیکم {نام}! یہ ویڈیو دیکھیں۔ {لنک}', '', ''], rot: 0, m: null, pu: v.poster || '' });
      saveA(); ads = mine();
    }
    S.sel = {}; ads.forEach(function (a) { S.sel[a.id] = 1; }); D.g.sel = Object.keys(S.sel); saveG();
    S.ap = ads[0].app; S.ak = 'video'; S.who = ''; S.gpo = null;
    tab('g'); toast('✅ ویڈیو چن لی — اب نیچے سے گروپ چنیں');
  }

  /* 📜 ریکارڈ — گروپس والا حصہ */
  function rvChips() { return '<div class="pmChips"><button class="pmChip' + (S.rv !== 'g' ? ' on' : '') + '" data-pm="rv" data-v="">👤 افراد (' + D.l.length + ')</button><button class="pmChip' + (S.rv === 'g' ? ' on' : '') + '" data-pm="rv" data-v="g">👥 گروپس (' + D.q.length + ')</button></div>'; }
  function renderRG() {
    var b = $('#pmBody'), apps = uniq(D.q.map(function (q) { return q.a; })), tk = dayKey(Date.now()), t = 0, o = {};
    D.q.forEach(function (q) { if (dayKey(q.t) === tk && !o[q.t]) { o[q.t] = 1; t++; } });
    b.innerHTML = rvChips() + '<div class="pmCard"><div class="pmStat">📜 گروپس میں کل <b>' + D.q.length + '</b> پوسٹ · آج <b>' + t + '</b> بار</div>' +
      '<input class="pmIn" data-pmc="rgq" placeholder="🔍 گروپ کا نام ڈھونڈیں" value="' + esc(S.rgq) + '">' +
      '<select class="pmIn" data-pmc="rga"><option value="">📱 سب ایپس</option>' + apps.map(function (id) { return '<option value="' + esc(id) + '"' + (S.rga === id ? ' selected' : '') + '>' + esc(appName(id)) + '</option>'; }).join('') + '</select></div><div id="pmRl"></div>';
    listRG();
  }
  function listRG() {
    var el = $('#pmRl'); if (!el) return;
    var q = S.rgq.trim().toLowerCase();
    var res = D.q.filter(function (x) { return (!S.rga || x.a === S.rga) && (!q || x.gn.toLowerCase().indexOf(q) > -1); }).sort(function (a, b) { return b.t - a.t; });
    el.innerHTML = res.length ? res.slice(0, S.rgn).map(function (x) {
      return '<div class="pmC"><div><b>' + pfIc(x.pf) + ' ' + esc(x.gn) + '</b></div><div class="pmM">📱 ' + esc(appName(x.a)) + ' — ' + (KINDS[x.k] || '').split(' ')[0] + ' ' + esc(x.dt) + '<br>🕒 ' + when(x.t) + '</div></div>';
    }).join('') + (res.length > S.rgn ? '<button class="pmB gry pmBig" data-pm="rgmore">⬇️ مزید دکھائیں (باقی ' + (res.length - S.rgn) + ')</button>' : '') : '<div class="pmCard pmEmpty">ابھی گروپس کا کوئی ریکارڈ نہیں۔</div>';
  }

  /* گروپس / ویڈیوز کے بٹن */
  var H2 = {
    gpk: function (t) { S.gpo = t.getAttribute('data-v') === '1'; renderG(); },
    gf: function (t) { S.gf = t.getAttribute('data-v'); renderG(); },
    gnew: function () { if (!selAds().length) { toast('⚠️ پہلے اوپر سے اشتہار چنیں'); return; } S.gn = !S.gn; renderG(); },
    gnewf: function () { S.ge = ''; renderG(); var b = $('#pmBody'); if (b) b.scrollTop = 0; },
    ged: function (t) { S.ge = t.getAttribute('data-id'); renderG(); var b = $('#pmBody'); if (b) b.scrollTop = 0; },
    gcancel: function () { S.ge = null; renderG(); },
    gsave: function () {
      var n = $('#pmGn'), p = $('#pmGp'), c = $('#pmGc'), u = $('#pmGu'); if (!n) return;
      var name = n.value.trim(); if (!name) { toast('⚠️ گروپ کا نام لکھیں'); return; }
      var pf = p ? p.value : 'fb', cat = c ? c.value.trim() : '', url = u ? u.value.trim() : '', g = S.ge ? gById(S.ge) : null, dup = false;
      D.r.forEach(function (x) { if (x !== g && x.pf === pf && x.n.toLowerCase() === name.toLowerCase()) dup = true; });
      if (dup) { toast('⚠️ یہ گروپ پہلے سے موجود ہے'); return; }
      if (g) { g.n = name; g.pf = pf; g.cat = cat; g.u = url; }
      else D.r.push(normGroup({ id: uid(), pf: pf, n: name, u: url, cat: cat, t: Date.now() }));
      S.ge = null; saveR(); renderG(); toast('✅ گروپ محفوظ');
    },
    gdel: function (t) {
      var g = gById(t.getAttribute('data-id')); if (!g) return;
      if (!confirm('گروپ «' + g.n + '» ہٹائیں؟ (بھیجنے کا ریکارڈ رہے گا)')) return;
      D.r = D.r.filter(function (x) { return x.id !== g.id; }); saveR(); renderG();
    },
    chist: function (t) { var p = t.getAttribute('data-p'); S.ch = S.ch === p ? '' : p; refList(); },   /* HD#463 */
    ghist: function (t) { var id = t.getAttribute('data-id'); S.gh = S.gh === id ? '' : id; renderG(); },
    gundo: function (t) {
      var g = t.getAttribute('data-g'), d = t.getAttribute('data-d'), bi = -1, bt = 0;
      D.q.forEach(function (q, i) { if (q.g === g && q.d === d && q.t >= bt) { bt = q.t; bi = i; } });
      if (bi < 0) return; D.q.splice(bi, 1); saveQ(); renderG(); toast('↩️ آخری ریکارڈ ہٹا دیا');
    },
    gopen: function (t) { gsOpenSheet(t.getAttribute('data-id')); },
    gsprev: function () { gsNav(-1); },
    gsnext: function () { gsNav(1); },
    gsreset: function () { if (!GS) return; GS.edited = false; GS.text = gsText(); gsShow(); },
    gsopen: function () { if (GS) gsOpen(); },
    gsfile: function () { if (GS) gsFile(); },
    gsdone: function () { if (GS) gsDone(); },
    gsno: function () { if (GS) { GS.opened = false; gsDraw(); } },
    vch: function (t) { S.vt = t.getAttribute('data-id') || ''; renderV(); },
    vplay: function (t) { vPlay(t.getAttribute('data-id')); },
    vshare: function (t) { vShare(t, t.getAttribute('data-id')); },
    /* HD#495 (#848): ہر چیز کے نیچے پانچ بٹن */
    sh5: function (t) {
      var a = adById(t), v = t.getAttribute('data-v'), tx = t.getAttribute('data-tx') ? 1 : 0; if (!a) return;
      if (!ownText(a).trim() && (tx || !hasF(a))) { toast('⚠️ متن خالی ہے'); return; }
      if (v === 's' || v === 'a') { shOut(a, t, tx, v === 's'); return; }
      if (v === 'd') { shSave(a, t, tx); return; }
      S.oy = $('#pmBody').scrollTop; S.one = a.id; S.tx1 = tx; S.sel = {}; S.sel[a.id] = 1; D.g.sel = [a.id]; saveG(); S.gpo = null; S.pko = null; S.nsel = '';
      tab(v === 'g' ? 'g' : 's');
    },
    onex: oneBack,
    otsave: function (t) {
      var a = adById(t); if (!a || S.txe[a.id] == null) return; var v = S.txe[a.id].trim(); if (!v) { toast('⚠️ متن خالی ہے'); return; }
      if (!a.own) a.tx0 = (a.tx || []).slice(); a.own = 1; a.tx = [v, '', '']; delete S.txe[a.id]; saveA(); reDraw(); toast('✅ آئندہ ہمیشہ یہی متن جائے گا');
    },
    otreset: function (t) {
      var a = adById(t); if (!a) return;
      if (S.txe[a.id] != null) delete S.txe[a.id];
      else if (a.own) { if (!confirm('اپنا محفوظ کیا ہوا متن ہٹا کر اصل متن واپس لائیں؟')) return; a.tx = a.tx0 || ['', '', '']; delete a.own; delete a.tx0; saveA(); }
      reDraw(); toast('↺ متن واپس آ گیا');
    },
    acopy: function (t) {
      var a = adById(t); if (!a) return;
      try { navigator.clipboard.writeText(ownText(a).trim()).then(function () { toast('📋 متن کاپی ہو گیا'); }, function () { toast('⚠️ کاپی نہیں ہوا'); }); } catch (e) { toast('⚠️ کاپی نہیں ہوا'); }
    },
    av: function (t) { var id = t.getAttribute('data-id'); S.av = S.av === id ? '' : id; S.avk = ''; S.aw = ''; renderA(); $('#pmBody').scrollTop = 0; },
    avk: function (t) { S.avk = t.getAttribute('data-id') || ''; S.aw = ''; renderA(); $('#pmBody').scrollTop = 0; },
    aview: function (t) {
      var a = adById(t); if (!a) return; closeSheet();
      var d = document.createElement('div'), pg = rmeds(a), vid = a.kind === 'video' || (a.m && /^video/.test(a.m.t)), st = 'style="width:100%;height:auto;max-height:none;margin:0 0 8px"'; d.id = 'pmSheet'; d.className = 'pmSheet';
      d.innerHTML = '<div class="pmSh"><div class="pmLn" style="position:sticky;top:-8px;background:#fff;z-index:1"><h3 style="flex:1;margin:0">' + esc(a.title) + '</h3><button class="pmB gry sm" data-pm="csx">✖ بند</button></div>' +
        (vid ? '<video class="pmPrev" style="max-height:70vh;width:100%;background:#000" ' + (a.m ? 'data-mid="' + esc(a.id) + '"' : 'src="' + esc(absLink(a.link)) + '" poster="' + esc(absLink(a.pu)) + '" autoplay') + ' controls playsinline></video>'
          : a.m ? '<img class="pmPrev" ' + st + ' data-mid="' + esc(a.id) + '" alt="">' : (pg.length ? pg : [a.pu]).map(function (l) { return '<img class="pmPrev" ' + st + ' src="' + esc(absLink(l)) + '" alt="">'; }).join('')) + '</div>';
      root.appendChild(d); thumbs();
    },
    vgrp: function (t) { vGrp(t.getAttribute('data-id')); },
    rv: function (t) { S.rv = t.getAttribute('data-v') || ''; S.rn = 40; S.rgn = 40; renderR(); },
    rgmore: function () { S.rgn += 40; listRG(); }
  };
  function reDraw() { var b = $('#pmBody'), y = b.scrollTop; if (S.tab === 's') renderS(); else if (S.tab === 'g') renderG(); else renderA(); b.scrollTop = y; }
  Object.keys(H2).forEach(function (k) { H[k] = H2[k]; });
  document.addEventListener('input', function (e) {
    if (!root || !e.target || !e.target.getAttribute) return;
    var k = e.target.getAttribute('data-pmc'); if (!k) return;
    try {
      if (k === 'otx') {
        S.txe[e.target.getAttribute('data-id')] = e.target.value;
        Array.prototype.forEach.call(e.target.parentNode.querySelectorAll('[data-pm="otsave"],[data-pm="otreset"]'), function (x) { x.disabled = false; });
      }
      else if (k === 'gq') { S.gq = e.target.value; listG(); }
      else if (k === 'rgq') { S.rgq = e.target.value; S.rgn = 40; listRG(); }
      else if (GS) {
        if (k === 'gt') { GS.edited = true; GS.text = e.target.value; }
        else if (k === 'gsm') { GS.me = e.target.value; if (!GS.edited) { GS.text = gsText(); gsShow(); } }
        else if (k === 'gsu') { var g = gById(GS.id); if (g) { g.u = e.target.value.trim(); saveR(); } }
      }
    } catch (x) { console.warn('[promo]', x); }
  });
  document.addEventListener('change', function (e) {
    if (!root || !e.target || !e.target.getAttribute) return;
    var el = e.target, k = el.getAttribute('data-pmc'); if (!k) return;
    try {
      if (k === 'gcat') { S.gc = el.value; listG(); }
      else if (k === 'rga') { S.rga = el.value; S.rgn = 40; renderRG(); }
      else if (k === 'gsrc' && GS) {
        if (GS.edited && !confirm('آپ نے میسج بدلا ہے — قسم بدلنے سے وہ تبدیلی ختم ہو جائے گی۔ جاری رکھیں؟')) { el.value = GS.src; return; }
        GS.src = el.value; GS.idx = GS.src === 'ad' ? 0 : ((D.g.ri[libKey(GS.src)] || 0) % libPool(GS.src).length); GS.me = (GS.src === 'en' ? D.g.meE : D.g.me) || ''; GS.edited = false; GS.text = gsText(); gsDraw();
      }
    } catch (x) { console.warn('[promo]', x); }
  });

  window.PBTNorm = norm;   /* HD#506: numfind.js */
  window.promoOpen = open;
})();
