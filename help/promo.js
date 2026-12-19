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

  var K_C = 'pbthd_promo_contacts', K_A = 'pbthd_promo_ads', K_L = 'pbthd_promo_log', K_G = 'pbthd_promo_cfg', K_P = 'pbthd_promo_prevbackup';
  var GAP = 20;                       // ہر بھیجنے کے بعد وقفہ (سیکنڈ)
  function defG() { return { lim: 25, last: 0, app: '', ad: '', me: 'عبدالحفیظ', meE: 'Abdul Hafeez', src: 'ur', ri: { u: 0, m: 0, e: 0 }, sel: [], hv: 0 }; }
  var D = { c: [], a: [], l: [], g: defG() };
  var LX = { byPhone: {}, byAd: {} }, CM = null;
  var S = { ap: '', ak: '', who: '', aw: '', sel: {}, sq: '', sn: 40, fl: false, tab: 's', q: '', f: 'all', g: '', n: 40, edit: '', adEdit: null, aq: '', app: '', ad: '', sg: '', so: 'imp', skip: {}, sl: 40, ra: '', rq: '', rn: 40, imp: '', hist: false, np: null, md: null, back: '' };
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
    return A.filter(function (a) { return a && !a.gone && !a.hide && a.id !== 'HD'; });
  }
  function appName(id) {
    var A = []; try { A = (typeof APPS !== 'undefined' && APPS) || []; } catch (e) {}
    for (var i = 0; i < A.length; i++) if (A[i].id === id) return A[i].ur || A[i].en || id;
    return id || '';
  }
  function uniq(a) { var o = {}, r = []; a.forEach(function (x) { if (x && !o[x]) { o[x] = 1; r.push(x); } }); return r; }

  /* ───── 📎 HD#441 (#748): گیلری کی فائلیں (پوسٹر / ویڈیو) — IndexedDB میں، صرف اسی فون میں ───── */
  var MU = {}, CS = null;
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
    if (a.m) return /^video/.test(a.m.t) ? '<span class="pmTh">🎬</span>' : '<img class="pmTh" data-mid="' + esc(a.id) + '" alt="">';
    if (a.pu) return '<img class="pmTh" src="' + esc(absLink(a.pu)) + '" alt="" loading="lazy">';
    return '<span class="pmTh">' + ((KINDS[a.kind] || '').split(' ')[0]) + '</span>';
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

  /* ───── 🎬 ہیلپ ڈیسک کی اپنی ویڈیوز (VIDEOS، app.js) — مشہوری میں ایپ وار ───── */
  function hdVids() {
    var V = [], VA = {}, MAP = { MCS: 'MCS', AIO: 'AIO', DR: 'AIO-POS-DIRECT', MA: 'MA', MD: 'Hifz-progress' }, out = [];
    try { V = (typeof VIDEOS !== 'undefined' && VIDEOS) || []; } catch (e) {}
    try { VA = (typeof VAPP !== 'undefined' && VAPP) || {}; } catch (e) {}
    V.forEach(function (v) {
      if (!v || !v.file) return;
      [].concat(v.app || VA[v.id] || 'HD').forEach(function (cd) { var app = MAP[cd]; if (app) out.push({ id: 'hv_' + v.id + '_' + app, app: app, v: v }); });
    });
    return out;
  }
  function hvNew() { var have = {}; D.a.forEach(function (a) { have[a.id] = 1; }); return hdVids().filter(function (x) { return !have[x.id]; }); }
  function hvSync(force) {
    if (!force && D.g.hv) return 0;
    var all = hdVids(), n = 0;
    hvNew().forEach(function (x) {
      var v = x.v;
      D.a.push({ id: x.id, app: x.app, kind: 'video', title: String(v.ur || v.en || v.id).slice(0, 80), link: v.file,
        tx: [v.share ? 'السلام علیکم {نام}!\n' + v.share : 'السلام علیکم {نام}! «{ایپ}» کی یہ ویڈیو دیکھیں۔ {لنک}', '', ''], rot: 0, m: null, pu: v.poster || '' });
      n++;
    });
    if (n) saveA();
    if (all.length) { D.g.hv = 1; saveG(); }
    return n;
  }

  /* ───── 📲 بھیجنے سے پہلے میسج والی شیٹ: نام، میرا نام، میسج سامنے اور بدلنے کے قابل ───── */
  var SRCL = [['ur', '🇵🇰 اردو (20)'], ['um', '🕌 اردو مدرسہ (6)'], ['en', '🇬🇧 English (10)'], ['ad', '✍️ اشتہار کا اپنا متن']];
  function csDefMe(c, src) { return c.s || (src === 'en' ? D.g.meE : D.g.me) || ''; }
  function csText() {
    var c = { n: CS.name, s: CS.me }, en = CS.src === 'en';
    if (CS.src === 'ad') {
      var parts = CS.ads.filter(function (a) { return adTexts(a).length || absLink(a.link); }).map(function (a) { return adMsg(a, c, pickVariant(a)); });
      return (parts.length ? parts : [fill('السلام علیکم {نام}', c, CS.ads, false)]).join('\n\n━━━━━━\n\n');
    }
    var pool = libPool(CS.src); return fill(pool[CS.idx % pool.length], c, CS.ads, en);
  }
  function csSync() {
    var n = $('#pmCn'), m = $('#pmCm'), t = $('#pmCt');
    if (n) CS.name = n.value; if (m) CS.me = m.value; if (t && CS.edited) CS.text = t.value;
  }
  function csShowText() { var t = $('#pmCt'); if (t) t.value = CS.text; var i = $('#pmCi'); if (i && CS.src !== 'ad') i.textContent = (CS.idx % libPool(CS.src).length + 1) + ' / ' + libPool(CS.src).length; }
  function closeSheet() { CS = null; var s = $('#pmSheet'); if (s) s.remove(); }
  function openSheet(c, ads) {
    var src = D.g.src || 'ur';
    CS = { p: c.p, ads: ads, src: src, idx: src === 'ad' ? 0 : ((D.g.ri[libKey(src)] || 0) % libPool(src).length), name: c.n || '', me: csDefMe(c, src), edited: false };
    CS.text = csText(); drawSheet();
  }
  function drawSheet() {
    var old = $('#pmSheet'), c = cmap()[CS.p] || {}, lib = CS.src !== 'ad', n = lib ? libPool(CS.src).length : 0;
    if (old) old.remove();
    var att = CS.ads.map(function (a) { return '<div style="flex:none;text-align:center;max-width:70px">' + thumb(a) + '<div class="pmM" style="font-size:11px;line-height:1.4;overflow:hidden;max-height:32px">' + esc(a.title) + '</div></div>'; }).join('');
    var L = (LX.byPhone[CS.p] || []).slice().sort(function (a, b) { return b.t - a.t; }), seen = {}, past = '';
    L.forEach(function (l) { if (seen[l.d]) return; seen[l.d] = 1; past += '<span class="pmTg">' + ((KINDS[l.k] || '').split(' ')[0]) + ' ' + esc(appName(l.a)) + ' · ' + when(l.t) + '</span>'; });
    var hasFile = CS.ads.some(function (a) { return a.m; });
    var d = document.createElement('div'); d.id = 'pmSheet'; d.className = 'pmSheet';
    d.innerHTML = '<div class="pmSh">' +
      '<div class="pmLn"><h3 style="flex:1;margin:0">📲 میسج بھیجیں</h3><button class="pmB gry sm" data-pm="csx">✖ بند</button></div>' +
      '<div class="pmAtt">' + att + '</div>' +
      '<label>👤 کس کو — نام (بدل سکتے ہیں)</label><input class="pmIn" id="pmCn" data-pmc="cn" maxlength="60" value="' + esc(CS.name) + '">' +
      '<div class="pmM"><span class="ltr">' + showNum(CS.p) + '</span>' + (c.g ? ' · 🏷️ ' + esc(c.g) : '') + '</div>' +
      '<label>✍️ میرا نام</label><input class="pmIn" id="pmCm" data-pmc="cm" maxlength="40" value="' + esc(CS.me) + '">' +
      '<label>💬 میسج کی قسم</label><select class="pmIn" data-pmc="csrc">' + SRCL.map(function (x) { return '<option value="' + x[0] + '"' + (CS.src === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
      (lib ? '<div class="pmRow"><button class="pmB gry sm" data-pm="csprev">پچھلا میسج</button><div class="pmStat" style="text-align:center;flex:0 0 70px"><b id="pmCi">' + (CS.idx % n + 1) + ' / ' + n + '</b></div><button class="pmB gry sm" data-pm="csnext">اگلا میسج</button></div>' : '') +
      '<label>📝 میسج — یہیں لکھ کر بدل بھی سکتے ہیں</label><textarea class="pmIn" id="pmCt" data-pmc="ct" rows="9">' + esc(CS.text) + '</textarea>' +
      '<div class="pmRow"><button class="pmB gry sm" data-pm="csreset">↺ اصل میسج واپس</button></div>' +
      (past ? '<div class="pmM">📤 اسے پہلے جا چکا:</div><div>' + past + '</div>' : '<div class="pmM">🆕 اسے ابھی کچھ نہیں بھیجا۔</div>') +
      '<label><input type="checkbox" id="pmCsv"> اس کنٹیکٹ کا نام بھی یہی محفوظ کریں</label>' +
      '<div class="pmStick"><div class="pmRow"><button class="pmB grn pmBig" data-pm="cssend">📲 واٹس ایپ پر بھیجیں</button></div>' +
      (hasFile ? '<div class="pmRow"><button class="pmB blue pmBig" data-pm="csfile">📎 پوسٹر / ویڈیو فائل کے ساتھ بھیجیں</button></div><div class="pmM">فائل کے لیے فون کی شیئر ونڈو کھلے گی — اس میں واٹس ایپ ← اسی بندے کا نام چنیں؛ میسج ساتھ لگا ہوگا۔</div>' : '') + '</div>' +
      '</div>';
    root.appendChild(d); thumbs();
  }
  function openWa(phone, text) {
    var a = document.createElement('a'); a.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(text); a.target = '_blank'; a.rel = 'noopener'; a.style.display = 'none';
    document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 800);
  }
  function saveBlob(name, blob) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function shareFiles(ads, text, phone) {
    return Promise.all(ads.filter(function (a) { return a.m; }).map(function (a) {
      return mGet(a.id).then(function (b) { return b ? new File([b], a.m.n || (a.id + (/^video/.test(a.m.t) ? '.mp4' : '.jpg')), { type: a.m.t || b.type }) : null; });
    })).then(function (fs) {
      fs = fs.filter(Boolean);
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
    function done() {
      if (sv && nm && nm !== c.n) { c.n = nm; saveC(); }
      ads.forEach(function (ad) {
        D.l.push({ p: c.p, n: c.n, a: ad.app, d: ad.id, dt: ad.title, k: ad.kind, v: vs[ad.id] || 0, t: now });
        if (src === 'ad') ad.rot = (ad.rot || 0) + 1;
      });
      if (src !== 'ad') D.g.ri[libKey(src)] = idx + 1;
      D.g.last = now; D.g.src = src;
      saveL(); if (src === 'ad') saveA(); saveG(); closeSheet(); renderS();
    }
    if (!withFile) { openWa(c.p, text); done(); return; }
    shareFiles(ads, text, c.p).then(function (ok) { if (ok) done(); });
  }

  /* ───── ڈیٹا ───── */
  function load() {
    var c = ld(K_C, []), a = ld(K_A, []), l = ld(K_L, []), g = ld(K_G, {});
    D.c = Array.isArray(c) ? c : []; D.a = Array.isArray(a) ? a : []; D.l = Array.isArray(l) ? l : [];
    D.g = defG();
    if (g && typeof g === 'object') for (var k in g) D.g[k] = g[k];
    D.g.lim = Math.max(1, Math.min(500, parseInt(D.g.lim, 10) || 25));
    normG();
  }
  function normG() {
    var g = D.g, r = g.ri && typeof g.ri === 'object' ? g.ri : {};
    g.ri = { u: +r.u || 0, m: +r.m || 0, e: +r.e || 0 };
    g.me = String(g.me == null ? 'عبدالحفیظ' : g.me); g.meE = String(g.meE == null ? 'Abdul Hafeez' : g.meE);
    g.src = /^(ur|um|en|ad)$/.test(g.src) ? g.src : 'ur';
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
  function norm(raw) {
    var s = String(raw == null ? '' : raw).replace(/^\s*tel:/i, '').trim(), plus = /^\+/.test(s), d = s.replace(/\D/g, ''), intl = plus;
    if (!d) return { skip: 'bad' };
    if (d.indexOf('00') === 0) { d = d.slice(2); intl = true; }
    if (!intl) {
      if (/^03\d{9}$/.test(d)) return '92' + d.slice(1);
      if (/^3\d{9}$/.test(d)) return '92' + d;
      if (d.charAt(0) === '0') return { skip: 'land' };           // لینڈ لائن / نامکمل
    }
    if (d.indexOf('920') === 0) d = '92' + d.slice(3);            // +92 (0)300…
    if (d.indexOf('92') === 0) return /^923\d{9}$/.test(d) ? d : { skip: 'land' };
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
    var map = cmap(), r = { cards: list.length, add: 0, dup: 0, land: 0, bad: 0 }, now = Date.now();
    list.forEach(function (it) {
      (it.tels || []).forEach(function (t) {
        var p = norm(t);
        if (p && p.skip) { if (p.skip === 'land') r.land++; else r.bad++; return; }
        if (!p) { r.bad++; return; }
        if (map[p]) { r.dup++; if (!map[p].o && it.n) { map[p].o = it.n; if (!map[p].n || map[p].n === showNum(p)) map[p].n = it.n; } return; }
        var c = { p: p, n: it.n || showNum(p), o: it.n || '', g: it.g || '', x: 0, t: now };
        D.c.push(c); map[p] = c; r.add++;
      });
    });
    saveC(); return r;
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
      ((r.land || r.bad) ? ' · چھوڑے گئے (لینڈ لائن / غلط) <b>' + (r.land + r.bad) + '</b>' : '') + (extra ? '<br>' + extra : '') + '</div>';
  }
  function readFile(f) {
    return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result || '')); }; r.onerror = function () { rej(r.error); }; r.readAsText(f, 'utf-8'); });
  }
  function importFiles(files) {
    if (!files || !files.length) return;
    var all = [], notV = 0, p = Promise.resolve();
    Array.prototype.forEach.call(files, function (f) {
      p = p.then(function () { return readFile(f); }).then(function (t) { if (/BEGIN:VCARD/i.test(t)) all = all.concat(parseVcf(t)); else if (/<call\s/i.test(t)) all = all.concat(parseCalls(t)); else { var pn = parseNums(t, 'کال لاگ'); if (pn.length) all = all.concat(pn); else notV++; } }).catch(function () { notV++; });
    });
    p.then(function () {
      if (!all.length) { S.imp = '<div class="pmNote bad">⚠️ اس فائل میں کوئی کنٹیکٹ یا نمبر نہیں ملا — .vcf فائل یا کال لاگ فائل (XML / CSV) چنیں۔</div>'; }
      else S.imp = impMsg(addContacts(all), notV ? '⚠️ ' + notV + ' فائل .vcf نہیں تھی' : '');
      if (root && S.tab === 'c') renderC();
    });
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
  function backup() {
    download('PBT-Mashhori-Backup-' + dayKey(Date.now()) + '.json', JSON.stringify({ app: 'pbthd-promo', v: 1, at: Date.now(), contacts: D.c, ads: D.a, log: D.l, cfg: D.g }));
    toast('⬇️ بیک اپ فائل محفوظ ہو گئی');
  }
  function restore(f) {
    if (!f) return;
    readFile(f).then(function (t) {
      var o; try { o = JSON.parse(t); } catch (e) { o = null; }
      if (!o || o.app !== 'pbthd-promo' || !Array.isArray(o.contacts)) { toast('⚠️ یہ مشہوری کی بیک اپ فائل نہیں'); return; }
      if (!confirm('موجودہ ڈیٹا (' + D.c.length + ' کنٹیکٹ، ' + D.l.length + ' ریکارڈ) کی جگہ بیک اپ (' + o.contacts.length + ' کنٹیکٹ، ' + (o.log || []).length + ' ریکارڈ) لگے؟\nپرانا ڈیٹا ایک نقل کے طور پر فون میں رہے گا۔')) return;
      if (!sv(K_P, { at: Date.now(), contacts: D.c, ads: D.a, log: D.l, cfg: D.g })) return;
      var cs = [], seen = {};
      o.contacts.forEach(function (c) {
        if (!c || !/^\d{8,15}$/.test(String(c.p || '')) || seen[c.p]) return; seen[c.p] = 1;
        cs.push({ p: String(c.p), n: String(c.n || ''), o: String(c.o || ''), g: String(c.g || ''), s: String(c.s || ''), x: c.x ? 1 : 0, t: +c.t || Date.now() });
      });
      var as = (Array.isArray(o.ads) ? o.ads : []).filter(function (a) { return a && a.id; }).map(function (a) {
        return { id: String(a.id), app: String(a.app || ''), kind: KINDS[a.kind] ? a.kind : 'msg', title: String(a.title || ''), link: String(a.link || ''), tx: [0, 1, 2].map(function (i) { return String((a.tx || [])[i] || ''); }), rot: +a.rot || 0, m: (a.m && a.m.n) ? { n: String(a.m.n), t: String(a.m.t || ''), s: +a.m.s || 0 } : null, pu: String(a.pu || '') };
      });
      var ls = (Array.isArray(o.log) ? o.log : []).filter(function (l) { return l && l.p && l.t; }).map(function (l) {
        return { p: String(l.p), n: String(l.n || ''), a: String(l.a || ''), d: String(l.d || ''), dt: String(l.dt || ''), k: String(l.k || ''), v: +l.v || 0, t: +l.t };
      });
      D.c = cs; D.a = as; D.l = ls;
      var g = o.cfg || {}; D.g.lim = Math.max(1, Math.min(500, parseInt(g.lim, 10) || 25)); D.g.last = +g.last || 0; D.g.app = String(g.app || ''); D.g.ad = String(g.ad || '');
      D.g.me = g.me; D.g.meE = g.meE; D.g.src = g.src; D.g.ri = g.ri; D.g.sel = g.sel; normG();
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
    try { return /^help\//i.test(l) ? new URL('/' + l, location.origin).href : new URL(l, location.href).href; } catch (e) { return l; }
  }
  function selAds() { return D.a.filter(function (a) { return S.sel[a.id]; }); }
  function libPool(s) { return s === 'en' ? LIB.e : (s === 'um' ? LIB.u.slice(14) : LIB.u); }
  function libKey(s) { return s === 'en' ? 'e' : (s === 'um' ? 'm' : 'u'); }
  function adNames(ads, en) { return uniq(ads.map(function (a) { return appName(a.app); })).join(en ? ' + ' : ' اور '); }
  function linkBlock(ads) {
    var L = ads.map(function (a) { return { n: appName(a.app), l: absLink(a.link) }; }).filter(function (x) { return x.l; });
    if (!L.length) return '';
    if (L.length === 1 && ads.length === 1) return L[0].l;
    return '\n' + L.map(function (x) { return '• ' + x.n + ': ' + x.l; }).join('\n') + '\n';
  }
  function fill(t, c, ads, en) {
    var me = c.s || (en ? D.g.meE : D.g.me) || '';
    return String(t).replace(/\{\s*(نام|name)\s*\}/gi, function () { return c.n || ''; })
      .replace(/\{\s*(ایپ|app)\s*\}/gi, function () { return adNames(ads, en); })
      .replace(/\{\s*(لنک|link)\s*\}/gi, function () { return linkBlock(ads); })
      .replace(/\{\s*(میرا|me)\s*\}/gi, function () { return me; })
      .replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  function adMsg(ad, c, v) {
    var has = /\{\s*(لنک|link)\s*\}/i.test(v.t), body = fill(v.t, c, [ad], false), lk = absLink(ad.link);
    return (!has && lk) ? body + '\n' + lk : body;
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
    var c = cmap()[phone]; if (!c || c.x) return;
    var ads = selAds(); if (!ads.length) { toast('⚠️ پہلے اوپر سے اشتہار چنیں'); return; }
    var st = sendState(); if (st.off) { toast(st.t); refreshBtn(); return; }
    var have = {}; (LX.byPhone[c.p] || []).forEach(function (l) { have[l.d] = 1; });
    var dup = ads.filter(function (a) { return have[a.id]; });
    if (dup.length && !confirm('«' + c.n + '» کو یہ اشتہار پہلے جا چکا:\n' + dup.map(function (a) { return a.title; }).join('، ') + '\nپھر بھی بھیجیں؟')) return;
    openSheet(c, ads);
  }
  function doSendDirect(phone) {
    var c = cmap()[phone]; if (!c || c.x) return;
    var ads = selAds(); if (!ads.length) { toast('⚠️ پہلے اوپر سے اشتہار چنیں'); return; }
    var st = sendState(); if (st.off) { toast(st.t); refreshBtn(); return; }
    var have = {}; (LX.byPhone[c.p] || []).forEach(function (l) { have[l.d] = 1; });
    var dup = ads.filter(function (a) { return have[a.id]; });
    if (dup.length && !confirm('«' + c.n + '» کو یہ اشتہار پہلے جا چکا:\n' + dup.map(function (a) { return a.title; }).join('، ') + '\nپھر بھی بھیجیں؟')) return;
    var src = D.g.src || 'ur', text = '', vs = {}, now = Date.now();
    if (src === 'ad') {
      text = ads.map(function (a) { var v = pickVariant(a); vs[a.id] = v.i; return adMsg(a, c, v); }).join('\n\n━━━━━━\n\n');
    } else {
      var pool = libPool(src), k = libKey(src), i = (D.g.ri[k] || 0) % pool.length;
      text = fill(pool[i], c, ads, src === 'en');
      ads.forEach(function (a) { vs[a.id] = i; });
      D.g.ri[k] = (D.g.ri[k] || 0) + 1;
    }
    var url = 'https://wa.me/' + c.p + '?text=' + encodeURIComponent(text);
    var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.style.display = 'none';
    document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 800);
    ads.forEach(function (ad) {
      D.l.push({ p: c.p, n: c.n, a: ad.app, d: ad.id, dt: ad.title, k: ad.kind, v: vs[ad.id] || 0, t: now });
      if (src === 'ad') ad.rot = (ad.rot || 0) + 1;
    });
    D.g.last = now;
    saveL(); if (src === 'ad') saveA(); saveG(); renderS();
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
      '#pmRoot .pmC small,#pmRoot .pmM{color:#66728f;font-size:13px;line-height:1.8}',
      '#pmRoot .pmAc{display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 4px}',
      '#pmRoot .pmNote{border-radius:12px;padding:4px 10px;margin:6px 0;font-size:14px;line-height:1.9}',
      '#pmRoot .pmNote.ok{background:#f0fdf4;color:#166534}#pmRoot .pmNote.bad{background:#fef2f2;color:#991b1b}#pmRoot .pmNote.warn{background:#fffbeb;color:#92400e}',
      '#pmRoot .pmEmpty{text-align:center;color:#66728f;padding:14px 8px}',
      '#pmRoot .pmMsg{background:#f8fafc;border:1.5px dashed #cbd5e1;border-radius:12px;padding:4px 10px;margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14.5px;line-height:2}',
      '#pmRoot .pmNext{font-size:22px;line-height:1.8;margin:0}',
      '#pmRoot h3{margin:8px 0 4px;font-size:16.5px;font-weight:normal;line-height:1.9;color:#1e3a8a}',
      '#pmRoot details{margin:6px 0;font-size:14px;line-height:2}#pmRoot summary{color:#1e3a8a;min-height:38px}',
      '#pmRoot .pmChip.sm{min-height:30px;font-size:12.5px;line-height:1.5;padding:0 9px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '#pmRoot .pmSel{max-height:104px;overflow-y:auto;margin:0 0 4px}',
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
      '#pmRoot label input[type=checkbox]{width:20px;height:20px;vertical-align:middle;margin:0 0 0 6px}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function shell() {
    return '<div class="pmHd"><button class="pmX" data-pm="close">→ واپس</button><b>📣 مشہوری</b></div>' +
      '<div class="pmTabs">' +
      '<button data-pm="tab" data-v="c"><i>📇</i>کنٹیکٹس</button>' +
      '<button data-pm="tab" data-v="a"><i>🗂️</i>اشتہار</button>' +
      '<button data-pm="tab" data-v="m"><i>💬</i>متن</button>' +
      '<button data-pm="tab" data-v="s"><i>📤</i>بھیجنا</button>' +
      '<button data-pm="tab" data-v="r"><i>📜</i>ریکارڈ</button></div>' +
      '<div class="pmBody" id="pmBody"></div><div class="pmToast" id="pmToast"></div>' +
      '<input type="file" id="pmVcf" multiple hidden><input type="file" id="pmBkIn" hidden><input type="file" id="pmMed" accept="image/*,video/*" hidden>';
  }
  function open() {
    try { if (!(typeof Store !== 'undefined' && Store.isOwner && Store.isOwner())) return; } catch (e) { return; }
    if (root) return;
    css(); load(); reindex(); try { hvSync(false); } catch (e) { console.warn('[promo]', e); }
    root = document.createElement('div'); root.id = 'pmRoot'; root.setAttribute('dir', 'rtl'); root.innerHTML = shell();
    document.body.appendChild(root);
    try { history.pushState({ pm: 1 }, '', location.href); S.hist = true; } catch (e) { S.hist = false; }
    S.skip = {}; S.edit = ''; S.adEdit = null; S.imp = ''; S.np = null; S.back = ''; mdClear(); CS = null;
    S.sel = {}; (D.g.sel || []).forEach(function (id) { S.sel[id] = 1; });
    tab(D.c.length ? (D.a.length ? 's' : 'a') : 'c');
  }
  function close(fromPop) {
    stopTick(); if (root) { root.remove(); root = null; }
    if (!fromPop && S.hist) { S.hist = false; try { history.back(); } catch (e) {} }
    S.hist = false;
  }
  window.addEventListener('popstate', function () { if (root) { S.hist = false; close(true); } });

  function tab(v) {
    S.tab = v; stopTick();
    Array.prototype.forEach.call(root.querySelectorAll('.pmTabs button'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); });
    if (v === 'c') renderC(); else if (v === 'a') renderA(); else if (v === 's') renderS(); else if (v === 'm') renderM(); else renderR();
    var b = $('#pmBody'); if (b) b.scrollTop = 0;
  }

  /* ───── 📇 کنٹیکٹس ───── */
  function renderC() {
    var b = $('#pmBody'), tot = D.c.length, sent = 0, no = 0, gl = grpList();
    D.c.forEach(function (c) { if (LX.byPhone[c.p]) sent++; if (c.x) no++; });
    var chips = [['all', 'سب'], ['todo', 'باقی'], ['sent', '📤 بھیجے گئے'], ['no', '🚫 نہ بھیجیں']].map(function (x) {
      return '<button class="pmChip' + (S.f === x[0] ? ' on' : '') + '" data-pm="f" data-v="' + x[0] + '">' + x[1] + '</button>';
    }).join('');
    b.innerHTML =
      '<div class="pmCard"><div class="pmStat">📇 کل <b>' + tot + '</b> · 📤 بھیجے گئے <b>' + sent + '</b> · 🚫 نہ بھیجیں <b>' + no + '</b></div>' +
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
      '<div class="pmM"><span class="ltr">' + showNum(c.p) + '</span>' + (c.g ? ' · 🏷️ ' + esc(c.g) : '') + (c.s ? ' · ✍️ ' + esc(c.s) : '') + (n ? ' · 📤 ' + n + ' بار، آخری ' + when(last) : '') + (c.x ? ' · 🚫 دوبارہ نہ بھیجیں' : '') + '</div>' +
      '<div class="pmAc"><button class="pmB gry sm" data-pm="ed" data-p="' + c.p + '">✏️ نام بدلیں</button>' +
      '<button class="pmB gry sm" data-pm="nx" data-p="' + c.p + '">' + (c.x ? '↩️ بھیجنا کھولیں' : '🚫 دوبارہ نہ بھیجیں') + '</button>' +
      '<button class="pmB gry sm" data-pm="cdel" data-p="' + c.p + '">🗑️</button></div></div>';
  }

  /* ───── 🗂️ اشتہار ───── */
  function renderA() { renderA0(); thumbs(); }
  function renderA0() {
    var b = $('#pmBody'), apps = appList(), shown = D.a.filter(function (a) { return !S.aq || a.app === S.aq; });
    var html = '<div class="pmCard"><div class="pmRow"><button class="pmB blue" data-pm="anew">➕ نیا اشتہار (گیلری سے بھی)</button><button class="pmB gry" data-pm="hvimp">📥 ہیلپ ڈیسک کی ویڈیوز' + (hvNew().length ? ' (' + hvNew().length + ' نئی)' : '') + '</button></div>' +
      '<select class="pmIn" data-pmc="aq"><option value="">📱 سب ایپس</option>' + apps.map(function (a) { return '<option value="' + esc(a.id) + '"' + (S.aq === a.id ? ' selected' : '') + '>' + esc(a.ur || a.en) + '</option>'; }).join('') + '</select>' +
      '<div class="pmM">ہر اشتہار میں 3 متبادل متن رکھ سکتے ہیں — باری باری استعمال ہوں گے؛ متن میں <span class="ltr">{نام}</span> کی جگہ بندے کا نام آئے گا۔</div></div>';
    if (S.adEdit !== null) html += adForm();
    if (!shown.length && S.adEdit === null) html += '<div class="pmCard pmEmpty">ابھی کوئی اشتہار نہیں — «➕ نیا اشتہار» دبائیں۔</div>';
    var byApp = {}; shown.forEach(function (a) { (byApp[a.app] = byApp[a.app] || []).push(a); });
    Object.keys(byApp).forEach(function (k) {
      html += '<h3>📱 ' + esc(appName(k)) + ' <button class="pmB blue sm" data-pm="anew" data-id="' + esc(k) + '">➕</button></h3>' + byApp[k].map(function (a) {
        var n = Object.keys(LX.byAd[a.id] || {}).length;
        return '<div class="pmC"><div class="pmLn">' + thumb(a) + '<div class="pmNm"><b>' + esc(a.title || '(بغیر عنوان)') + '</b> · ' + (KINDS[a.kind] || '') + (a.m ? ' · 📎' : '') + '</div></div>' +
          (a.link ? '<div class="pmM"><span class="ltr">' + esc(a.link) + '</span></div>' : '') +
          '<div class="pmM">متن: ' + adTexts(a).length + ' · 📤 بھیجا گیا: ' + n + ' کنٹیکٹ</div>' +
          '<div class="pmAc"><button class="pmB gry sm" data-pm="aw" data-id="' + esc(a.id) + '">👥 ' + n + '</button><button class="pmB gry sm" data-pm="aed" data-id="' + esc(a.id) + '">✏️ بدلیں</button><button class="pmB gry sm" data-pm="adel" data-id="' + esc(a.id) + '">🗑️</button></div>' + (S.aw === a.id ? whoHtml(a) : '') + '</div>';
      }).join('');
    });
    b.innerHTML = html;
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
      saveA();
      var back = S.back; S.adEdit = null; S.np = null; S.back = ''; mdClear();
      S.aq = S.aq && S.aq !== app ? '' : S.aq;
      if (back) { S.ap = app; S.ak = kind; S.sel[id] = 1; D.g.sel = Object.keys(S.sel); saveG(); tab('s'); } else renderA();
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
  function lastT(c) { var m = 0; (LX.byPhone[c.p] || []).forEach(function (l) { if (l.t > m) m = l.t; }); return m; }
  function sRow(c) {
    if (S.edit === c.p) return editBox(c);
    var L = (LX.byPhone[c.p] || []).slice().sort(function (a, b) { return b.t - a.t; }), seen = {}, tg = '';
    L.forEach(function (l) {
      if (seen[l.d]) return; seen[l.d] = 1;
      tg += '<span class="pmTg">' + ((KINDS[l.k] || '').split(' ')[0]) + ' ' + esc(appName(l.a)) + ' · ' + when(l.t) +
        '<button class="pmTx" data-pm="undo" data-p="' + c.p + '" data-d="' + esc(l.d) + '" data-t="' + l.t + '">×</button></span>';
    });
    return '<div class="pmC' + (L.length ? ' ok' : '') + '"><div class="pmLn"><div class="pmNm"><b>' + esc(c.n) + '</b> <span class="pmM ltr">' + showNum(c.p) + '</span>' +
      (c.g ? ' <span class="pmM">· 🏷️ ' + esc(c.g) + '</span>' : '') + '</div>' +
      '<button class="pmB grn sm pmSb" data-pm="send" data-p="' + c.p + '">📲 بھیجیں</button>' +
      '<button class="pmB gry sm" data-pm="ed" data-p="' + c.p + '">✏️</button></div>' + (tg ? '<div>' + tg + '</div>' : '') + '</div>';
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
    base.forEach(function (c) { if ((LX.byPhone[c.p] || []).length) sent.push(c); else fresh.push(c); });
    sent.sort(function (a, b) { return lastT(b) - lastT(a); });
    var sentAll = sent.length;
    if (S.fl && sel.length) sent = sent.filter(function (c) { return sel.some(function (a) { return !(LX.byAd[a.id] || {})[c.p]; }); });
    el.innerHTML =
      '<h3>🆕 نئے — کچھ نہیں بھیجا (' + fresh.length + ')</h3>' +
      (fresh.length ? fresh.slice(0, S.sn).map(sRow).join('') + (fresh.length > S.sn ? '<button class="pmB gry pmBig" data-pm="nmore">⬇️ مزید (باقی ' + (fresh.length - S.sn) + ')</button>' : '') : '<div class="pmM">سب کو کچھ نہ کچھ بھیجا جا چکا۔</div>') +
      '<h3>📤 بھیجے گئے (' + sent.length + ')</h3>' +
      (sentAll ? '<div class="pmChips"><button class="pmChip sm' + (S.fl ? ' on' : '') + '" data-pm="fl">🎯 منتخب اشتہار جنہیں نہیں گیا</button></div>' : '') +
      (sent.length ? sent.slice(0, S.sl).map(sRow).join('') + (sent.length > S.sl ? '<button class="pmB gry pmBig" data-pm="smore">⬇️ مزید (باقی ' + (sent.length - S.sl) + ')</button>' : '') : '<div class="pmM">ابھی کوئی نہیں۔</div>');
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
  function pickerHtml() {
    var apps = uniq(D.a.map(function (a) { return a.app; })), h = '';
    h += '<div class="pmRow"><button class="pmB blue sm" data-pm="aplus" data-id="" data-k="">➕ نیا میسج / پوسٹر / ویڈیو (گیلری سے بھی)</button></div>';
    h += '<div class="pmChips pmSel">' + apps.map(function (id) {
      var n = D.a.filter(function (a) { return a.app === id; }).length, k = D.a.filter(function (a) { return a.app === id && S.sel[a.id]; }).length;
      return '<button class="pmChip sm' + (S.ap === id ? ' on' : '') + '" data-pm="ap" data-id="' + esc(id) + '">' + esc(appName(id)) + ' (' + n + ')' + (k ? ' ✔' + k : '') + '</button>';
    }).join('') + '</div>';
    if (S.ap) {
      var mine = D.a.filter(function (a) { return a.app === S.ap; });
      h += '<div class="pmChips">' + ['msg', 'poster', 'video'].map(function (k) {
        var n = mine.filter(function (a) { return a.kind === k; }).length;
        return '<button class="pmChip sm' + (S.ak === k ? ' on' : '') + '" data-pm="ak" data-id="' + k + '">' + KN[k] + ' (' + n + ')</button>';
      }).join('') + '</div>';
      if (S.ak) {
        var its = mine.filter(function (a) { return a.kind === S.ak; });
        h += its.length ? its.map(function (a) {
          var n = Object.keys(LX.byAd[a.id] || {}).length, on = !!S.sel[a.id];
          return '<div class="pmLn" style="margin:2px 0"><button class="pmChip sm' + (on ? ' on' : '') + '" style="flex:1;text-align:right" data-pm="tg" data-id="' + esc(a.id) + '">' + (on ? '✔ ' : '☐ ') + esc(a.title) + '</button>' +
            '<button class="pmB gry sm" data-pm="who" data-id="' + esc(a.id) + '">👥 ' + n + '</button></div>' + (S.who === a.id ? whoHtml(a) : '');
        }).join('') : '<div class="pmM">اس میں ابھی کچھ نہیں۔</div>';
        h += '<div class="pmRow"><button class="pmB blue sm" data-pm="aplus" data-id="' + esc(S.ap) + '" data-k="' + S.ak + '">➕ ' + KN[S.ak] + ' میں نیا شامل کریں</button></div>';
      }
    }
    var sel = selAds();
    if (sel.length) h += '<div class="pmChips">' + sel.map(function (a) {
      return '<button class="pmChip sm on" data-pm="tg" data-id="' + esc(a.id) + '">' + (KINDS[a.kind] || '').split(' ')[0] + ' ' + esc(adLbl(a)) + ' ×</button>';
    }).join('') + '</div>';
    return h;
  }
  function renderS() {
    var b = $('#pmBody'), top = b.scrollTop;
    if (!D.a.length) { b.innerHTML = '<div class="pmCard pmEmpty">پہلے «🗂️ اشتہار» میں ایک اشتہار بنائیں۔</div>'; return; }
    if (!D.c.length) { b.innerHTML = '<div class="pmCard pmEmpty">پہلے «📇 کنٹیکٹس» میں VCF فائل اپ لوڈ کریں۔</div>'; return; }
    var ids = {}; D.a.forEach(function (a) { ids[a.id] = 1; }); Object.keys(S.sel).forEach(function (k) { if (!ids[k]) delete S.sel[k]; });
    var gl = grpList(), src = D.g.src || 'ur';
    var SRC = [['ur', '🇵🇰 اردو (20)'], ['um', '🕌 اردو مدرسہ (6)'], ['en', '🇬🇧 English (10)'], ['ad', '✍️ اشتہار کا اپنا متن']];
    b.innerHTML =
      '<div class="pmCard">' + pickerHtml() +
      '<div class="pmRow"><select class="pmIn" data-pmc="src">' + SRC.map(function (x) { return '<option value="' + x[0] + '"' + (src === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
      '<select class="pmIn" data-pmc="sgrp"><option value="">🏷️ سب گروپ</option>' + gl.map(function (g) { return '<option value="' + esc(g) + '"' + (S.sg === g ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select></div>' +
      '<div class="pmRow"><input class="pmIn" data-pmc="sq" placeholder="🔍 نام یا نمبر" value="' + esc(S.sq) + '">' +
      '<div class="pmStat" style="flex:0 0 auto">آج <b id="pmCnt">' + todayN() + ' / ' + lim() + '</b></div>' +
      '<input class="pmIn" type="number" min="1" max="500" inputmode="numeric" data-pmc="lim" value="' + lim() + '" style="flex:0 0 66px"></div></div>' +
      '<div id="pmSl"></div>';
    listS(); b.scrollTop = top; startTick();
  }

  /* ───── 💬 متن ───── */
  function renderM() {
    var b = $('#pmBody');
    function box(title, arr, off, sk) {
      return '<details><summary>' + title + ' (' + arr.length + ')</summary>' + arr.map(function (m, i) { return '<div class="pmMsg"><b>' + (i + 1 + off) + '.</b> ' + esc(m) + '</div><div class="pmAc"><button class="pmB gry sm" data-pm="usemsg" data-s="' + sk + '" data-i="' + i + '">✔ اگلی بار یہی کھولیں</button></div>'; }).join('') + '</details>';
    }
    b.innerHTML = '<div class="pmCard"><label>میرا نام (اردو میسج)</label><input class="pmIn" data-pmc="me" maxlength="40" value="' + esc(D.g.me) + '">' +
      '<label>My name (English)</label><input class="pmIn ltr" data-pmc="meE" maxlength="40" value="' + esc(D.g.meE) + '"></div>' +
      '<div class="pmCard"><div class="pmM">بھیجتے وقت یہ میسج، بندے کا نام اور «میرا نام» سامنے کھلتے ہیں — وہیں بدل بھی سکتے ہیں۔</div>' + box('🇵🇰 اردو — عام', LIB.u.slice(0, 14), 0, 'ur') + box('🕌 اردو — مدرسہ', LIB.u.slice(14), 14, 'um') + box('🇬🇧 English', LIB.e, 0, 'en') + '</div>';
  }

/* ───── 📜 ریکارڈ ───── */
  function renderR() {
    var b = $('#pmBody'), apps = uniq(D.l.map(function (l) { return l.a; })), now = Date.now(), tk = dayKey(now), yk = dayKey(now - 864e5), t = 0, y = 0;
    D.l.forEach(function (l) { var k = dayKey(l.t); if (k === tk) t++; else if (k === yk) y++; });
    var q = S.rq.trim().toLowerCase(), qd = q.replace(/\D/g, '');
    var res = D.l.filter(function (l) {
      if (S.ra && l.a !== S.ra) return false;
      if (q && !(String(l.n || '').toLowerCase().indexOf(q) > -1 || (qd && (l.p.indexOf(qd) > -1 || ('0' + l.p.slice(2)).indexOf(qd) > -1)))) return false;
      return true;
    }).sort(function (a, b2) { return b2.t - a.t; });
    b.innerHTML = '<div class="pmCard"><div class="pmStat">📜 کل <b>' + D.l.length + '</b> · آج <b>' + t + '</b> · کل <b>' + y + '</b></div>' +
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
    close: function () { close(false); },
    tab: function (t) { S.back = ''; S.np = null; tab(t.getAttribute('data-v')); },
    vcf: function () { var i = $('#pmVcf'); if (i) { i.value = ''; i.click(); } },
    pick: pickPhone,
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
      if (!confirm('«' + c.n + '» کو کنٹیکٹس سے ہٹائیں؟ (بھیجنے کا ریکارڈ رہے گا)')) return;
      D.c = D.c.filter(function (x) { return x.p !== c.p; }); saveC(); renderC();
    },
    anew: function (t) { S.back = ''; mdClear(); S.np = { app: (t && t.getAttribute('data-id')) || '', kind: '' }; S.adEdit = ''; renderA(); var b = $('#pmBody'); if (b) b.scrollTop = 0; },
    aed: function (t) { S.back = ''; S.np = null; mdClear(); S.adEdit = t.getAttribute('data-id'); renderA(); var b = $('#pmBody'); if (b) b.scrollTop = 0; },
    acancel: function () { var back = S.back; S.adEdit = null; S.np = null; S.back = ''; mdClear(); if (back) tab('s'); else renderA(); },
    asave: saveAd,
    adel: function (t) {
      var id = t.getAttribute('data-id'), a = null; D.a.forEach(function (x) { if (x.id === id) a = x; }); if (!a) return;
      if (!confirm('اشتہار «' + a.title + '» ہٹائیں؟ (بھیجنے کا ریکارڈ رہے گا)')) return;
      D.a = D.a.filter(function (x) { return x.id !== id; }); if (a.m) { mDel(a.id).catch(function () {}); } saveA(); renderA();
    },
    send: function (t) { doSend(t.getAttribute('data-p')); },
    tg: function (t) { var id = t.getAttribute('data-id'); if (S.sel[id]) delete S.sel[id]; else S.sel[id] = 1; D.g.sel = Object.keys(S.sel); saveG(); renderS(); },
    fl: function () { S.fl = !S.fl; S.sl = 40; listS(); },
    undo: function (t) {
      var p = t.getAttribute('data-p'), d = t.getAttribute('data-d'), tm = +t.getAttribute('data-t');
      for (var i = D.l.length - 1; i >= 0; i--) if (D.l[i].p === p && D.l[i].d === d && D.l[i].t === tm) { D.l.splice(i, 1); break; }
      saveL(); if (S.tab === 's') renderS(); toast('↩️ واپس — بھیجا نہیں مانا');
    },
    ap: function (t) { var id = t.getAttribute('data-id'); S.ap = S.ap === id ? '' : id; S.ak = ''; S.who = ''; renderS(); },
    ak: function (t) { var k = t.getAttribute('data-id'); S.ak = S.ak === k ? '' : k; S.who = ''; renderS(); },
    who: function (t) { var id = t.getAttribute('data-id'); S.who = S.who === id ? '' : id; renderS(); },
    aw: function (t) { var id = t.getAttribute('data-id'); S.aw = S.aw === id ? '' : id; renderA(); },
    nmore: function () { S.sn += 40; listS(); },
    smore: function () { S.sl += 40; listS(); },
    rmore: function () { S.rn += 40; renderR(); },
    aplus: function (t) {
      var app = t.getAttribute('data-id') || S.ap || '', kind = t.getAttribute('data-k') || S.ak || '';
      mdClear(); S.np = { app: app, kind: kind }; S.adEdit = ''; tab('a'); S.back = 's';
    },
    amedia: function () { var i = $('#pmMed'); if (i) { i.value = ''; i.click(); } },
    amedrm: function () { mdClear(); S.md = { rm: 1 }; var b = $('#pmMedBox'); if (b) b.innerHTML = medBox(); },
    hvimp: function () { var n = hvSync(true); renderA(); toast(n ? '✅ ' + n + ' ویڈیو شامل ہوئیں' : 'ساری ویڈیوز پہلے سے شامل ہیں'); },
    usemsg: function (t) {
      var s = t.getAttribute('data-s'), i = parseInt(t.getAttribute('data-i'), 10) || 0;
      D.g.src = s; D.g.ri[libKey(s)] = i; saveG(); toast('✅ اگلی بار بھیجتے وقت پہلے یہی میسج کھلے گا');
    },
    csx: closeSheet,
    csprev: function () { csNav(-1); },
    csnext: function () { csNav(1); },
    csreset: function () { csSync(); CS.edited = false; CS.text = csText(); csShowText(); },
    cssend: function () { sheetSend(false); },
    csfile: function () { sheetSend(true); }
  };
  var C = {
    q: function (el) { S.q = el.value; S.n = 40; listC(); },
    g: function (el) { S.g = el.value; S.n = 40; listC(); },
    aq: function (el) { S.aq = el.value; renderA(); },
    src: function (el) { D.g.src = el.value; saveG(); },
    sgrp: function (el) { S.sg = el.value; S.sn = 40; S.sl = 40; listS(); },
    sq: function (el) { S.sq = el.value; S.sn = 40; S.sl = 40; listS(); },
    me: function (el) { D.g.me = el.value.trim(); saveG(); },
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
    cn: function (el) { CS.name = el.value; if (!CS.edited) { CS.text = csText(); csShowText(); } },
    cm: function (el) { CS.me = el.value; if (!CS.edited) { CS.text = csText(); csShowText(); } },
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
    if (el.id === 'pmMed') { mdSet(el.files && el.files[0]); return; }
    if (CS && el.getAttribute && el.getAttribute('data-pmc') === 'csrc') { try { CSH.csrc(el); } catch (x) { console.warn('[promo]', x); } }
  });
  document.addEventListener('paste', function (e) {
    if (!root || S.tab !== 'a' || S.adEdit === null || !$('#pmMedBox')) return;
    var fs = e.clipboardData && e.clipboardData.files; if (!fs || !fs.length) return;
    var f = fs[0]; if (!/^(image|video)\//.test(f.type || '')) return;
    e.preventDefault(); mdSet(f);
  });

  window.promoOpen = open;
})();
