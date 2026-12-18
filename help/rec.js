/* 📼 HD#412 (مالک کا حکم، 16 دسمبر 2026 — ہیلپ ڈیسک #704): «ریکارڈر» — فروٹ منڈی (اور بعد میں سبزی منڈی) کی ہر حرکت لائیو۔
   ریکارڈ ایپ کے اپنے مالک کی فائربیس میں ہے (FM: fm-saddam-mandi → shopData/rec_<YYYYMMDD>_<HH>، خانہ L = JSON لائنیں) — ہمارے سرور پر نہیں۔
   یہاں صرف پڑھنا: اسی فائربیس کے ڈویلپر اکاؤنٹ سے ایک بار لاگ اِن (ای میل / پاس ورڈ کہیں محفوظ نہیں — صرف refresh token اسی فون میں `pbthd_rec_<ایپ>`)۔
   چھانٹی: دن، وقت (سے / تک)، چیز / گاہک / بل، بندہ، قسم، صرف مشکوک؛ ہر 20 سیکنڈ تازہ۔ لائن کے خانے: FM کی CLAUDE.md «📼 ریکارڈر»۔ */
(function () {
  'use strict';
  var RA = {
    FM: { name: 'فروٹ منڈی', project: 'fm-saddam-mandi', key: 'AIzaSyAMmL3RfVrS6ff95rz18WKxRU265lKv3gE' },
    SM: { name: 'سبزی منڈی', project: 'sabzi-mandi-143e6', key: 'AIzaSyAfvu0JOHGgNzp9HEcRpCnE40jSN2X2n7w' },   /* HD#413: SM#367 سے */
    AIO: { name: 'AIO POS', srv: 1 }   /* 📼 HD#432 / AIO#313: ہمارے سرور /bbox سے — ہیلپ ڈیسک کا مالک والا لاگ اِن، الگ پاس ورڈ نہیں */
  };
  var KN = { st: '📦 سٹاک', ch: '📥 چالان', bk: '📋 بکنگ', bl: '🧾 بل', py: '💵 وصولی / ادائیگی', cu: '👥 گاہک', sp: '🚚 بیوپاری', cp: '🛒 نقد خریداری', ex: '💸 خرچہ', pb: '📝 منظوری والا بل', rc: '📒 ریکوری', pr: '🥬 سبزی / ریٹ', us: '🔑 ملازم / لاگ اِن', bb: '⛔ بل رکا', al: '⚠️ گڑبڑ', dy: '🌙 دن کا ملاپ' };   /* HD#415: FM#622 / SM#368 کی نئی قسمیں */
  var RL = { admin: 'ایڈمن', salesman: 'سیلزمین', munshi: 'منشی' };
  var SK = { sync: '☁️ دوسرا فون', heal: '🛠️ ایپ کی درستی', auto: '⚙️ پس منظر' };
  var F = { app: 'FM', day: 0, q: '', who: '', k: '', from: '', to: '', o: '', on: '' }, DATA = [], timer = 0, busy = false;
  function $(s, r) { return (r || document).querySelector(s); }
  function E(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(t) { var d = new Date(t); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function hm(t) { var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }
  function tk(a) { try { return JSON.parse(localStorage.getItem('pbthd_rec_' + a) || 'null'); } catch (e) { return null; } }
  function tkSet(a, v) { try { if (v) localStorage.setItem('pbthd_rec_' + a, JSON.stringify(v)); else localStorage.removeItem('pbthd_rec_' + a); } catch (e) {} }
  async function token(a) {
    var c = RA[a], t = tk(a); if (!t || !t.r) return null;
    if (t.i && t.x > Date.now() + 60000) return t.i;
    var r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + c.key, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(t.r) });
    if (!r.ok) { if (r.status === 400) tkSet(a, null); return null; }
    var j = await r.json(); t = { r: j.refresh_token, i: j.id_token, x: Date.now() + (+j.expires_in || 3600) * 1000 }; tkSet(a, t); return t.i;
  }
  async function login(a, em, pw) {
    var c = RA[a];
    var r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + c.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: String(em || '').trim(), password: String(pw || ''), returnSecureToken: true }) });
    var j = {}; try { j = await r.json(); } catch (e) {}
    if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
    tkSet(a, { r: j.refreshToken, i: j.idToken, x: Date.now() + (+j.expiresIn || 3600) * 1000 });
  }
  /* 📼 HD#417 (مالک کا حکم — سبزی منڈی میں HTTP 403): سبزی منڈی کی فائربیس میں shopData/ کی اجازت نہیں — SM#370 سے ہر دکان کا ریکارڈ
     shops/<موبائل>-<کوڈ>/data/rec_… میں؛ دکان registry/<موبائل> کے recPath سے چنی جاتی ہے (اسی فون میں pbthd_rec_SMshop) */
  function shopGet() { try { return JSON.parse(localStorage.getItem('pbthd_rec_SMshop') || 'null'); } catch (e) { return null; } }
  function shopSet(v) { try { if (v) localStorage.setItem('pbthd_rec_SMshop', JSON.stringify(v)); else localStorage.removeItem('pbthd_rec_SMshop'); } catch (e) {} }
  /* ================= 📼 HD#432 (مالک کا حکم، 18 دسمبر 2026): AIO POS کا بلیک باکس =================
     AIO کی حرکتیں عام حالت میں صرف دکاندار کے فون میں (آخری 1000)؛ AWC ٹکٹ بنتے ہی آخری 300–600 اسی ٹکٹ کے ساتھ سرور پر (14 دن)،
     پھر اسی دکان کا لائیو بلیک باکس 3 دن (کلاؤڈ میں صرف آج / کل / پرسوں)۔ یہاں: 🏪 دکانیں + 🧾 ٹکٹ، لائیو چالو / بند، 🆓 مفت پلان کی گنتی۔ */
  var BB_API = 'https://aio-pos-verify.pbtcodelabs.workers.dev/bbox';
  function aShop() { try { return JSON.parse(localStorage.getItem('pbthd_rec_AIOshop') || 'null'); } catch (e) { return null; } }
  function aShopSet(v) { try { if (v) localStorage.setItem('pbthd_rec_AIOshop', JSON.stringify(v)); else localStorage.removeItem('pbthd_rec_AIOshop'); } catch (e) {} }
  async function srv(b) {
    var t = ''; try { t = (typeof Store !== 'undefined' && Store.idToken) ? await Store.idToken() : ''; } catch (e) {}
    if (!t) return null;
    var r = await fetch(BB_API, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify(b) });
    var j = {}; try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j.ok) throw new Error(j.reason === 'owner_only' ? 'صرف مالک' : j.reason === 'none' ? 'اس ٹکٹ کا بلیک باکس نہیں ملا (14 دن سے پرانا؟)' : (j.reason || ('HTTP ' + r.status)));
    return j;
  }
  function pj(a) { var out = []; (a || []).forEach(function (x) { try { var e = typeof x === 'string' ? JSON.parse(x) : x; if (e && e.i) out.push(e); } catch (y) {} }); return out.sort(function (a, b) { return b.t - a.t; }); }
  function dt(t) { var d = new Date(t); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function noLogin() { return '<div class="rclg"><b>🔐 AIO POS کا بلیک باکس</b><div style="font-size:14px;color:#475569;line-height:1.9">یہ ہمارے سرور سے آتا ہے — ہیلپ ڈیسک میں <b>مالک کے طور پر لاگ اِن</b> ہوں (الگ پاس ورڈ نہیں)۔</div></div>'; }
  async function aioLoad() {
    if (F.snap) { var j = await srv({ act: 'snap', no: F.snap }); if (j === null) return null; F.aio = { snap: j }; return pj(j.L); }
    var sh = aShop(); if (!sh) return 'shop';
    var g = await srv({ act: 'get', shop: sh.s, day: F.day }); if (g === null) return null; F.aio = { live: g.live }; return pj(g.L);
  }
  async function aioPick() {
    var o = shell(), ls = $('[data-r="ls"]', o); $('[data-r="st"]', o).textContent = ''; $('[data-r="er"]', o).innerHTML = ''; o.classList.remove('rcbadH');
    ls.innerHTML = '<div class="rcem">⏳ دکانیں آ رہی ہیں…</div>';
    var j = null, er = '';
    try { j = await srv({ act: 'list' }); } catch (e) { er = e.message; }
    if (j === null && !er) { ls.innerHTML = noLogin(); return; }
    var now = (j && j.now) || Date.now(), cn = {}; ((j && j.cnt) || []).forEach(function (x) { cn[x.shop] = x; });
    var h = '<div class="rclg rcsp"><b>📼 AIO POS — بلیک باکس</b><div style="font-size:13px;color:#475569;line-height:1.9">عام حالت میں ہر دکان کی آخری 1000 حرکتیں صرف اسی کے فون میں۔ خرابی (AWC) آتے ہی آخری حرکتیں ٹکٹ کے ساتھ یہاں، اور وہ دکان 3 دن لائیو۔</div>'
      + '<button data-r="aiofree" style="margin:8px 0;background:#7c3aed">🆓 مفت پلان — کتنے دکاندار روز 10 بل پورے کرتے ہیں</button>';
    if (er) h += '<div style="color:#b91c1c;font-size:14px">❌ ' + E(er) + '</div>';
    var L = (j && j.live) || [];
    h += '<div style="margin-top:8px;font-weight:800">🏪 دکانیں (' + L.length + ')</div>';
    h += L.length ? L.map(function (x) { var on = +x.until > now, c = cn[x.shop];
      return '<button data-r="aios" data-s="' + E(x.shop) + '" data-n="' + E(x.name || x.aid || x.shop) + '" style="margin:6px 0;text-align:right;background:' + (on ? '#b91c1c' : '#166534') + '">' + (on ? '🔴 لائیو ' : '⚪ ') + E(x.name || '—') + (x.aid ? ' · ' + E(x.aid) : '') + '<br><small style="font-weight:400">' + (on ? 'لائیو ' + dt(+x.until) + ' تک' : 'لائیو ختم') + ' · ' + E(x.why || '') + (c ? ' · ' + c.c + ' لائنیں' : '') + '</small></button>'; }).join('')
      : '<div class="rcem" style="padding:10px">ابھی کسی دکان کا بلیک باکس سرور پر نہیں — کوئی خرابی (AWC) آئے گی تو خود آئے گا۔</div>';
    var T = (j && j.snaps) || [];
    if (T.length) h += '<div style="margin-top:10px;font-weight:800">🧾 AWC ٹکٹ کے ساتھ آیا ریکارڈ (14 دن)</div>' + T.map(function (x) { var sh = L.filter(function (y) { return y.shop === x.shop; })[0] || {};
      return '<button data-r="aiot" data-no="' + (+x.no) + '" style="margin:6px 0;text-align:right;background:#0f766e">🧾 ٹکٹ #' + (+x.no) + ' · ' + E(sh.name || x.shop) + ' · ' + (+x.n) + ' حرکتیں · ' + dt(+x.ts) + '</button>'; }).join('');
    ls.innerHTML = h + '</div>';
  }
  async function freeOpen() {
    modal('<div class="rcem">⏳</div>');
    var j = null, er = ''; try { j = await srv({ act: 'free', day: F.fday || '' }); } catch (e) { er = e.message; }
    var h = '<h3>🆓 AIO POS — مفت پلان</h3><div class="rcsub">ٹرائل ختم ہونے کے بعد مفت پلان: روزانہ 10 بل + 3 پرنٹ / شیئر</div>';
    if (!j) h += '<div class="rcbad">' + (er ? '❌ ' + E(er) : 'مالک کے طور پر لاگ اِن کریں') + '</div>';
    else {
      h += '<table><tr><th>دن</th><th>مفت دکانیں</th><th>10 پورے</th><th>10 کے بعد رکے</th><th>کل بل</th></tr>' + (j.days || []).map(function (d) {
        return '<tr' + (d.day === j.day ? ' class="gr"' : '') + ' data-r="fday" data-d="' + E(d.day) + '" style="cursor:pointer"><td class="n">' + E(d.day.slice(5)) + '</td><td class="n">' + (+d.shops) + '</td><td class="n"><b>' + (+d.full) + '</b></td><td class="n">' + (+d.hit) + (d.xs ? ' (' + (+d.xs) + ' بار)' : '') + '</td><td class="n">' + (+d.bills || 0) + '</td></tr>'; }).join('') + '</table>';
      h += '<div style="font-weight:800;margin-top:6px">' + E(j.day) + ' کی دکانیں</div><table><tr><th>دکان</th><th>بل</th><th>رکے</th></tr>' + (j.shops || []).map(function (x) {
        return '<tr' + (+x.n >= +x.lim ? ' class="rd"' : '') + '><td>' + E(x.name || '—') + (x.aid ? ' <small>' + E(x.aid) + '</small>' : '') + '</td><td class="n">' + (+x.n) + '/' + (+x.lim) + '</td><td class="n">' + (+x.x || '') + '</td></tr>'; }).join('') + '</table>'
        + '<details><summary>یہ گنتی کیسے؟</summary>مفت پلان والی ہر دکان کا فون ہر بل کے بعد صرف آج کی گنتی بھیجتا ہے (کتنے بل، 10 کے بعد کتنی بار رکا) — بل کی تفصیل نہیں۔ لال = آج 10 پورے۔ دن پر دبائیں تو اس دن کی دکانیں۔</details>';
    }
    var m = $('#recSh .rcpp'); if (m) m.innerHTML = h;
  }
  function fv(f, k) { var v = f && f[k]; return v ? (v.stringValue != null ? v.stringValue : v.integerValue != null ? v.integerValue : v.booleanValue) : ''; }
  async function shops() {
    var c = RA.SM, tok = await token('SM'); if (!tok) return null;
    var r = await fetch('https://firestore.googleapis.com/v1/projects/' + c.project + '/databases/(default)/documents:runQuery?key=' + c.key, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'registry' }], limit: 500 } }) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    var j = await r.json(), out = [];
    (j || []).forEach(function (x) { var f = x && x.document && x.document.fields; if (!f) return; out.push({ p: fv(f, 'recPath'), n: fv(f, 'shop'), w: fv(f, 'owner'), m: fv(f, 'mobile'), pl: fv(f, 'plan'), ls: +fv(f, 'lastSeen') || 0 }); });
    return out.sort(function (a, b) { return (b.p ? 1 : 0) - (a.p ? 1 : 0) || b.ls - a.ls; });
  }
  async function load(a, dk) {
    var c = RA[a], tok = await token(a); if (!tok) return null;
    var root = 'projects/' + c.project + '/databases/(default)/documents', sp = a === 'SM' ? (shopGet() || {}).p : '';
    if (a === 'SM' && !sp) return 'shop';
    var par = sp ? root + '/' + sp.replace(/\/data\/?$/, '') : root, base = (sp ? root + '/' + sp.replace(/\/?$/, '/') : root + '/shopData/') + 'rec_' + dk;
    var r = await fetch('https://firestore.googleapis.com/v1/' + par + ':runQuery?key=' + c.key, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: sp ? 'data' : 'shopData' }], where: { compositeFilter: { op: 'AND', filters: [
        { fieldFilter: { field: { fieldPath: '__name__' }, op: 'GREATER_THAN_OR_EQUAL', value: { referenceValue: base + '_00' } } },
        { fieldFilter: { field: { fieldPath: '__name__' }, op: 'LESS_THAN_OR_EQUAL', value: { referenceValue: base + '_99' } } }] } } } }) });
    if (!r.ok) throw new Error('HTTP ' + r.status + (r.status === 403 ? ' — اس اکاؤنٹ کو اجازت نہیں' : ''));
    var j = await r.json(), out = [], seen = {};
    (j || []).forEach(function (x) { var L = x && x.document && x.document.fields && x.document.fields.L; ((L && L.arrayValue && L.arrayValue.values) || []).forEach(function (v) { try { var e = JSON.parse(v.stringValue); if (e && e.i && !seen[e.i]) { seen[e.i] = 1; out.push(e); } } catch (y) {} }); });
    return out.sort(function (a, b) { return b.t - a.t; });
  }
  /* 📦 HD#433 (مالک کا حکم، 18 دسمبر 2026 — ہیلپ ڈیسک #726): کلاؤڈ کے ڈبے کتنے بھرے؟ فائربیس کی ہر دستاویز کی حد 1MB (1,048,576 بائٹ)۔
     فروٹ منڈی: shopData/* — سبزی منڈی: چنی ہوئی دکان کا shops/<موبائل>-<کوڈ>/data/*۔ سائز فائربیس کے اپنے فارمولے سے (نام + خانے + 32)۔
     صرف پڑھنا؛ «خالی کریں» (مالک کا حکم: 30٪ سے اوپر ہر ڈبہ) — پہلے اسی فون میں JSON نقل اترتی ہے، پھر دو بار تصدیق؛ چالو ڈبے پر لال انتباہ۔ */
  var BXL = 1048576, BX = {};
  function bvs(v) {
    if (!v) return 0;
    if (v.stringValue != null) return unescape(encodeURIComponent(v.stringValue)).length + 1;
    if (v.integerValue != null || v.doubleValue != null || v.timestampValue != null) return 8;
    if (v.booleanValue != null || 'nullValue' in v) return 1;
    if (v.bytesValue != null) return Math.floor(String(v.bytesValue).length * 3 / 4);
    if (v.referenceValue != null) return bns(String(v.referenceValue).split('/documents/')[1] || '');
    if (v.geoPointValue) return 16;
    if (v.mapValue) return bfs(v.mapValue.fields || {});
    if (v.arrayValue) return (v.arrayValue.values || []).reduce(function (s, x) { return s + bvs(x); }, 0);
    return 0;
  }
  function bfs(f) { var s = 0; for (var k in f) s += unescape(encodeURIComponent(k)).length + 1 + bvs(f[k]); return s; }
  function bns(rel) { return rel.split('/').reduce(function (s, x) { return s + unescape(encodeURIComponent(x)).length + 1; }, 0) + 16; }
  function bxKey() { var sp = F.app === 'SM' ? (shopGet() || {}).p : 'shopData/'; return sp ? F.app + '|' + sp : ''; }
  function bxOld(r) {
    var m = /^rec_(\d{4})(\d{2})(\d{2})/.exec(r.id);
    if (m) return Date.now() - new Date(+m[1], +m[2] - 1, +m[3]).getTime() > 3 * 864e5;
    return Date.now() - r.u > 30 * 864e5;
  }
  async function bxMeasure(a) {
    var c = RA[a], tok = await token(a); if (!tok) return null;
    var sp = a === 'SM' ? (shopGet() || {}).p : 'shopData/'; if (!sp) return null;
    var col = sp.replace(/\/+$/, ''), out = [], pt = '', n = 0;
    do {
      var r = await fetch('https://firestore.googleapis.com/v1/projects/' + c.project + '/databases/(default)/documents/' + col + '?pageSize=40' + (pt ? '&pageToken=' + encodeURIComponent(pt) : '') + '&key=' + c.key, { headers: { Authorization: 'Bearer ' + tok }, cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status + (r.status === 403 ? ' — اس اکاؤنٹ کو اجازت نہیں' : ''));
      var j = await r.json();
      (j.documents || []).forEach(function (d) { var rel = d.name.split('/documents/')[1], b = bns(rel) + bfs(d.fields || {}) + 32;
        out.push({ id: rel.split('/').pop(), name: d.name, b: b, p: b * 100 / BXL, u: Date.parse(d.updateTime) || 0, rec: /^rec_/.test(rel.split('/').pop()) }); });
      pt = j.nextPageToken || ''; n++;
    } while (pt && n < 200);
    /* 📦 HD#434 (مالک: «دیکھ کر فیصلہ کرو»): قسمیں — rec = بلیک باکس (مٹ سکتا)، frz = پرانا بند ڈبہ (invoices / payments، ٹکڑے بننے کے بعد اس پر لکھا نہیں جاتا — بھرے گا نہیں؛
       FM کا fmRecover اسے پڑھتا ہے)، bak = حفاظتی نقل / ٹکڑا (vaultDay ہر حصہ < 780KB، 60 دن بعد ایپ خود صاف کرتی ہے؛ invMirror / invoices_<ٹکڑا> 10 دن کے بند ٹکڑے)،
       live = اصل چالو ڈبہ۔ «خالی کریں» صرف بلیک باکس پر — باقی مٹانے سے ایپ کی واپسی / بحالی ٹوٹتی ہے اور جگہ کا کوئی مسئلہ حل نہیں ہوتا۔ */
    var idx = {}; out.forEach(function (x) { idx[x.id] = 1; });
    out.forEach(function (x) { x.old = bxOld(x);
      x.kind = x.rec ? 'rec' : ((x.id === 'invoices' && idx.invoicesIndex) || (x.id === 'payments' && idx.paymentsIndex)) ? 'frz'
        : /^(vaultDay|invMirror_|payMirror_|sv_|invoices_|payments_|chalanArchive|invArch|payArch)/.test(x.id) ? 'bak' : 'live';
      x.live = x.kind === 'live'; x.del = x.kind === 'rec' && x.p >= 30; });
    return out.sort(function (x, y) { return y.b - x.b; });
  }
  function bxCol(p) { return p >= 90 ? '#dc2626' : p >= 75 ? '#ea580c' : p >= 60 ? '#ca8a04' : '#16a34a'; }
  function bxPct(p) { return (p >= 10 ? Math.round(p) : p.toFixed(1)) + '٪'; }
  function bxStrip() {
    var o = $('#recSh'), s = o && $('[data-r="bx"]', o); if (!s) return;
    if (RA[F.app].srv || !tk(F.app)) { s.style.display = 'none'; return; }
    var k = bxKey(); if (!k) { s.style.display = 'none'; return; }
    var B = BX[k]; s.style.display = '';
    if (!B || B.busy && !B.rows) { s.classList.remove('bxm'); s.innerHTML = '<span class="bxin">📦 ' + E(RA[F.app].name) + ' کے کلاؤڈ ڈبے ناپے جا رہے ہیں…</span>'; return; }
    if (B.err && !B.rows) { s.classList.remove('bxm'); s.innerHTML = '<span class="bxin" style="color:#b91c1c">📦 ڈبے نہیں ناپے جا سکے: ' + E(B.err) + ' — دوبارہ کے لیے دبائیں</span>'; return; }
    var R = B.rows, LV = R.filter(function (x) { return x.live; }), mx = LV[0] ? LV[0].p : 0, nd = R.filter(function (x) { return x.del; }).length, hi = LV.filter(function (x) { return x.p >= 60; }).length;
    var FZ = R.filter(function (x) { return x.kind === 'frz'; }), BK = R.filter(function (x) { return x.kind === 'bak'; }), bm = BK.reduce(function (t, x) { return Math.max(t, x.p); }, 0);
    var rec = R.filter(function (x) { return x.rec; }), rb = rec.reduce(function (t, x) { return t + x.b; }, 0), rm = rec.reduce(function (t, x) { return Math.max(t, x.p); }, 0);
    var txt = '📦 ' + E(RA[F.app].name) + (F.app === 'SM' ? ' (' + E((shopGet() || {}).n || '') + ')' : '') + ' — ' + R.length + ' ڈبے · چالو ڈبوں میں سب سے بھرا <b style="color:' + bxCol(mx) + '">' + (LV[0] ? E(LV[0].id) + ' ' : '') + bxPct(mx) + '</b>'
      + (hi ? ' · ⚠️ چالو ڈبے 60٪ سے اوپر: ' + hi + ' — ڈویلپر کو بتائیں (ٹکڑوں کا کام)' : ' · ✅ کوئی چالو ڈبہ 60٪ سے اوپر نہیں')
      + (FZ.length ? ' · 🧊 ' + FZ.map(function (x) { return E(x.id) + ' ' + bxPct(x.p); }).join('، ') + ' (پرانا بند ڈبہ — اب بھرتا نہیں، خطرہ نہیں)' : '')
      + (BK.length ? ' · 🛡️ حفاظتی نقلیں ' + BK.length + ' (سب سے بڑی ' + bxPct(bm) + ' — اپنی حد میں خود رہتی ہیں)' : '') + (nd ? ' · 🗑️ بلیک باکس خالی ہو سکتے: ' + nd : '')
      + ' · 📼 بلیک باکس ' + rec.length + ' خانے (سب سے بھرا ' + bxPct(rm) + '، کل ' + Math.round(rb / 1024) + ' KB) · '
      + LV.slice(0, 8).map(function (x) { return '<span style="color:' + bxCol(x.p) + '">' + E(x.id) + ' ' + bxPct(x.p) + '</span>'; }).join(' · ') + ' · 👆 پوری فہرست کے لیے دبائیں';
    s.classList.add('bxm'); s.innerHTML = '<span class="bxrun' + (hi ? ' bxhot' : '') + '">' + txt + '</span>';
  }
  async function bxRun(force) {
    var k = bxKey(), a = F.app; if (!k || RA[a].srv || !tk(a)) { bxStrip(); return; }
    var B = BX[k] || (BX[k] = {}); if (B.busy || (!force && B.rows && Date.now() - B.at < 15 * 6e4)) { bxStrip(); return; }
    B.busy = true; bxStrip();
    try { var R = await bxMeasure(a); if (R) { B.rows = R; B.at = Date.now(); B.err = ''; } } catch (e) { B.err = e.message; }
    B.busy = false; if (F.app === a) bxStrip();
    var m = $('#recSh .rcpp[data-bx]'); if (m) m.innerHTML = bxHTML();
  }
  /* 📦 HD#435 (مالک کا حکم): جو ڈبہ خالی نہیں کرنا (🧊 پرانا بند، 🛡️ حفاظتی نقل) وہ نہ لال / نارنجی ہو، نہ اس پر 🗑️ — الگ حصے میں، تسلی کے ساتھ۔
     🗑️ صرف اسی پر جسے خالی کرنا ضروری ہو (📼 بلیک باکس 30٪+)۔ ترتیب: چالو → بلیک باکس → حفاظتی نقلیں → پرانا بند۔ */
  function bxRow(x, calm) {
    var cl = calm ? '#64748b' : bxCol(x.p);
    return '<tr' + (x.live && x.p >= 60 ? ' class="rd"' : '') + '><td dir="ltr" style="text-align:left;word-break:break-all;font-size:12px">' + (x.rec ? '📼 ' : '') + E(x.id) + '<div style="height:6px;background:#e2e8f0;border-radius:3px;margin-top:3px"><div style="height:6px;border-radius:3px;width:' + Math.min(100, x.p).toFixed(1) + '%;background:' + (calm ? '#94a3b8' : cl) + '"></div></div></td>'
      + '<td class="n"><b style="color:' + cl + '">' + bxPct(x.p) + '</b><br><small>' + Math.round(x.b / 1024) + ' KB</small></td><td class="n">' + (x.u ? dt(x.u) : '—') + (x.live && x.p >= 60 ? '<br><small style="color:#b91c1c">⚠️ ٹکڑوں کا کام</small>' : '') + '</td>'
      + (x.del ? '<td><button data-r="bxdel" data-n="' + E(x.name) + '" data-i="' + E(x.id) + '" data-lv="0" style="background:#b91c1c;color:#fff;border:0;border-radius:8px;padding:3px 5px;font:inherit;font-size:13px!important;cursor:pointer">🗑️ خالی کریں</button></td>' : '') + '</tr>';
  }
  function bxSec(t, sub, R, calm, bg) {
    if (!R.length) return '';
    var hd = R.some(function (x) { return x.del; });
    return '<div style="margin-top:10px;border-radius:12px;padding:8px;background:' + bg + '"><div style="font-weight:800;font-size:15px">' + t + ' (' + R.length + ')</div>' + (sub ? '<div style="font-size:12.5px;color:#334155;line-height:1.8">' + sub + '</div>' : '')
      + '<table><tr><th>ڈبہ</th><th>بھرا</th><th>آخری تبدیلی</th>' + (hd ? '<th></th>' : '') + '</tr>' + R.map(function (x) { return bxRow(x, calm); }).join('') + '</table></div>';
  }
  function bxHTML() {
    var B = BX[bxKey()] || {}, R = B.rows || [], f = function (k) { return R.filter(function (x) { return x.kind === k; }); };
    var LV = f('live'), RC = f('rec'), BK = f('bak'), FZ = f('frz'), nd = R.filter(function (x) { return x.del; }).length, hi = LV.filter(function (x) { return x.p >= 60; }).length;
    var h = '<h3>📦 ' + E(RA[F.app].name) + ' — کلاؤڈ کے ڈبے</h3><div class="rcsub">ہر ڈبے (دستاویز) کی حد 1MB · ' + (B.at ? 'ناپا: ' + hm(B.at) : '⏳ ناپا جا رہا ہے…') + ' · <span class="rco" data-r="bxre">🔄 دوبارہ ناپیں</span></div>';
    if (B.err) h += '<div class="rcbad">❌ ' + E(B.err) + '</div>';
    if (B.rows) h += nd ? '<div class="rcbad">🗑️ ' + nd + ' بلیک باکس خانے خالی کرنے لائق — نیچے «📼 بلیک باکس» میں</div>'
      : hi ? '<div class="rcbad">⚠️ ' + hi + ' چالو ڈبے 60٪ سے اوپر — مٹانا نہیں، ڈویلپر کو بتائیں (ٹکڑوں کا کام)</div>'
      : '<div class="rcok">✅ سب ٹھیک — ابھی کسی ڈبے کو خالی کرنے کی ضرورت نہیں۔ سب کام خودکار ہے۔</div>';
    h += bxSec('🟢 چالو ڈبے', 'ایپ کا روز کا ڈیٹا۔ 60٪ سے اوپر جائے تو لال — تب بھی مٹانا نہیں، ڈویلپر سے ٹکڑوں کا کام۔', LV, false, '#f8fafc');
    h += bxSec('📼 بلیک باکس', 'ایپ 3 دن بعد خود صاف کرتی ہے۔ کوئی خانہ 30٪ سے اوپر ہو تو صرف اسی پر 🗑️۔', RC, false, '#f8fafc');
    h += bxSec('🛡️ حفاظتی نقلیں — خالی نہیں کرنی', 'روز کی پوری نقل اور 10 دن کے بند ٹکڑے۔ یہ نہیں بڑھتے، ایپ خود حد میں رکھتی اور 60 دن بعد صاف کرتی ہے۔ ان سے گم شدہ ڈیٹا واپس آتا ہے۔', BK, true, '#eff6ff');
    h += bxSec('🧊 پرانا بند ڈبہ — تسلی رکھیں', 'یہ زیادہ فیصد دکھاتا ہے مگر <b>ڈرنے کی بات نہیں</b>: ٹکڑوں والا نظام آنے کے بعد اس پر کچھ نہیں لکھا جاتا، اس لیے یہ اب کبھی نہیں بھرے گا۔ ایپ پرانے بل واپس لانے کے لیے اسے پڑھتی ہے — <b>خالی نہیں کرنا</b>۔', FZ, true, '#ecfdf5');
    return h;
  }
  async function bxDel(name, id, lv) {
    var a = F.app, c = RA[a], tok = await token(a); if (!tok) { alert('دوبارہ لاگ اِن کریں'); return; }
    var r = await fetch('https://firestore.googleapis.com/v1/' + name + '?key=' + c.key, { headers: { Authorization: 'Bearer ' + tok }, cache: 'no-store' });
    if (!r.ok) { alert('❌ نقل نہیں اتری (HTTP ' + r.status + ') — کچھ نہیں مٹا'); return; }
    var txt = await r.text();
    try { var u = URL.createObjectURL(new Blob([txt], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = a + '_' + id + '_backup_' + dayKey(Date.now()) + '.json'; document.body.appendChild(l); l.click(); setTimeout(function () { URL.revokeObjectURL(u); l.remove(); }, 2000); } catch (e) { alert('❌ نقل نہیں اتری — کچھ نہیں مٹا'); return; }
    if (!confirm('📥 «' + id + '» کی نقل فون میں اتر گئی (' + Math.round(txt.length / 1024) + ' KB)۔' + (lv ? '\n\n🔴 دھیان: یہ چالو ڈبہ ہے (روز بدلتا ہے) — نیا فون یا دوسرا فون اس کا ڈیٹا کلاؤڈ سے نہیں لے سکے گا جب تک کوئی چالو فون اسے دوبارہ نہ بھرے۔' : '') + '\n\nکیا یہ ڈبہ کلاؤڈ سے خالی (حذف) کریں؟')) return;
    var w = prompt('پکا؟ یہ واپس نہیں ہو گا (صرف فون والی نقل رہے گی)۔ تصدیق کے لیے «ہاں» لکھیں:');
    if (!w || w.trim() !== 'ہاں') { alert('رک گیا — کچھ نہیں مٹا'); return; }
    var d = await fetch('https://firestore.googleapis.com/v1/' + name + '?key=' + c.key, { method: 'DELETE', headers: { Authorization: 'Bearer ' + tok } });
    if (!d.ok) { alert('❌ نہیں مٹا (HTTP ' + d.status + (d.status === 403 ? ' — فائربیس کے اصول اجازت نہیں دیتے' : '') + ')'); return; }
    alert('✅ «' + id + '» خالی ہو گیا'); bxRun(true);
  }
  function css() {
    if ($('#recCss')) return;
    var s = document.createElement('style'); s.id = 'recCss';
    s.textContent = '.ldbtn{border:2px solid #0f766e;background:#ccfbf1;color:#134e4a;border-radius:10px;padding:4px 10px;font:inherit;font-weight:800;cursor:pointer}'
      + '.ldtop{background:#ecfdf5;border:2px solid #10b981;border-radius:14px;padding:8px 12px;margin:6px 0}.ldn{font-size:20px;font-weight:900}.ldn small{font-size:13px;color:#475569}.ldbig{font-size:22px;font-weight:800}.ldbig b{font-size:30px;color:#065f46}'
      + '.ldt{width:100%;border-collapse:collapse;font-size:15px;margin-top:4px}.ldt th{border:1.5px solid #0b4f49;background:#0f766e!important;color:#fff!important;padding:6px 4px;font-weight:800}.ldt td{border:1.5px solid #94a3b8;padding:6px 4px;vertical-align:top}.ldt td.n{text-align:center;font-weight:900;font-size:17px;direction:ltr}.ldt small{display:block;color:#64748b;font-size:11px;direction:ltr;text-align:right}'
      + '.lds td{background:#f0fdf4;color:#166534;font-size:14px}.ldlink{cursor:pointer;text-decoration:underline;text-underline-offset:4px}.rchi td{background:#fde047!important;font-weight:900;outline:3px solid #ca8a04}.rchit{color:#9a3412;font-size:13px}.rchib{background:#fef9c3;border:2px solid #ca8a04;border-radius:10px;padding:6px 10px;margin:6px 0;font-weight:800}'
      + '.ldok{color:#15803d;font-weight:800}.ldno{color:#dc2626!important;font-weight:900}.ldx td{color:#94a3b8}.ldd td{background:#f8fafc}.ldsum{margin-top:10px;background:#f1f5f9;border-radius:12px;padding:8px 12px;font-size:16px;line-height:2}.ldsum b{font-size:19px}'
      + '#recSh{position:fixed;left:0;right:0;bottom:0;top:var(--tkH,0px);z-index:9000;background:#f8fafc;display:flex;flex-direction:column;direction:rtl;font-family:inherit}'
      + '#recSh .rchd{display:flex;align-items:center;gap:8px;padding:10px 12px;background:linear-gradient(135deg,#166534,#14532d);color:#fff}'
      + '#recSh .rchd b{flex:1;font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#recSh button{width:auto;min-width:0;min-height:0;margin:0;box-shadow:none;flex:0 0 auto}#recSh .rchd button{border:0;border-radius:10px;padding:6px 12px;font-size:16px!important;background:rgba(255,255,255,.18);color:#fff;font:inherit;cursor:pointer}'
      + '#recSh .rcap{display:flex;gap:6px;padding:8px 10px 0;flex-wrap:wrap}#recSh .rcap button{border:1px solid #cbd5e1;background:#fff;color:#14532d;border-radius:999px;padding:4px 14px;font:inherit;font-size:14px!important;cursor:pointer}'
      + '#recSh .rcap button.on{background:#166534;color:#fff;border-color:#166534}'
      + '#recSh .rcfl{display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:6px;padding:8px 10px;border-bottom:1px solid #e2e8f0}'
      + '#recSh .rcfl input,#recSh .rcfl select{font:inherit;font-size:14px;border:1px solid #cbd5e1;border-radius:10px;padding:7px 8px;min-width:0;width:100%;box-sizing:border-box;background:#fff}'
      + '#recSh .rcst{padding:6px 12px;font-size:13px;color:#475569;display:flex;gap:10px;flex-wrap:wrap;align-items:center}#recSh .rcst .rclv{color:#16a34a;font-weight:700}'
      + '#recSh .rcob{margin:0 10px;padding:6px 10px;background:#fefce8;color:#854d0e;border-radius:10px;font-size:14px;cursor:pointer}'
      + '#recSh .rcls{flex:1;overflow-y:auto;padding:6px 10px 30px}'
      + '#recSh .rcln{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:8px 10px;margin:6px 0;font-size:14px;line-height:1.9;word-break:break-word}'
      + '#recSh .rcln.rcw{background:#fef2f2;border-color:#fecaca;color:#7f1d1d}#recSh .rcln .rcm{font-size:12px;color:#64748b}'
      + '#recSh .rcln .rco{display:inline-block;border:1px solid #bbf7d0;background:#f0fdf4;color:#166534;border-radius:8px;padding:0 6px;margin-inline-start:4px;cursor:pointer;font-size:12px}'
      + '#recSh .rcem{text-align:center;color:#64748b;padding:30px 10px}#recSh .rclg{max-width:360px;margin:20px auto;background:#fff;border-radius:16px;padding:16px;border:1px solid #e2e8f0}'
      + '#recSh .rclg input{display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:16px}'
      + '#recSh .rclg button{width:100%;padding:11px;border:0;border-radius:10px;background:#166534;color:#fff;font:inherit;font-weight:700;cursor:pointer}'
      /* 📄 HD#418: پورا دیکھیں / ملائیں / بقایا کا سفر */
      + '#recSh .rcmd{position:absolute;inset:0;z-index:5;background:rgba(15,23,42,.55);display:flex;flex-direction:column;align-items:center;padding:10px;overflow-y:auto}'
      + '#recSh .rcmt{display:flex;gap:8px;width:100%;max-width:520px;margin-bottom:8px}#recSh .rcmt button{flex:1 1 0;border:0;border-radius:10px;padding:10px;font:inherit;font-weight:700;cursor:pointer;background:#fff;color:#14532d}'
      + '#recSh .rcpp{background:#fff;color:#0f172a;width:100%;max-width:520px;border-radius:14px;padding:14px;box-sizing:border-box;font-size:14px;line-height:1.8}'
      + '#recSh .rcpp h3{margin:0 0 4px;font-size:19px;text-align:center}#recSh .rcpp .rcsub{text-align:center;color:#475569;font-size:13px;margin-bottom:8px}'
      + '#recSh .rcpp table{width:100%;border-collapse:collapse;margin:8px 0}#recSh .rcpp th,#recSh .rcpp td{border:1px solid #cbd5e1;padding:4px 6px;text-align:right;font-size:13.5px}'
      + '#recSh .rcpp th{background:#f1f5f9}#recSh .rcpp td.n{direction:ltr;text-align:left;white-space:nowrap}#recSh .rcpp tr.rd td{background:#fee2e2;color:#991b1b;font-weight:700}#recSh .rcpp tr.gr td{background:#dcfce7}'
      + '#recSh .rcpp .rckv{display:flex;justify-content:space-between;gap:8px;border-bottom:1px dashed #e2e8f0;padding:2px 0}#recSh .rcpp .rckv b{white-space:nowrap}'
      + '#recSh .rcpp .rctot{font-size:16px;font-weight:800}#recSh .rcpp details{margin-top:8px;font-size:12px;color:#475569}#recSh .rcpp .rcok{background:#dcfce7;color:#166534;border-radius:10px;padding:8px;text-align:center;font-weight:700}'
      + '#recSh .rcpp .rcbad{background:#fee2e2;color:#991b1b;border-radius:10px;padding:8px;text-align:center;font-weight:700}'
      /* 🚨 HD#425: گڑبڑ لال + اوپر پاپ اپ */
      + '#recSh.rcbadH .rchd{background:linear-gradient(135deg,#b91c1c,#7f1d1d)}#recSh .rcerr{position:sticky;top:0;z-index:4;background:#dc2626;color:#fff;border-radius:12px;padding:8px 12px;margin:6px 10px;font-weight:900;font-size:15px;line-height:1.9;cursor:pointer;box-shadow:0 4px 14px rgba(220,38,38,.45);animation:rcPulse 1.6s infinite}'
      + '#recSh .rcpp .rcerr{margin:6px 0}#recSh .rcerr.ok{background:#16a34a;animation:none;box-shadow:none}#recSh .rcerr .ec{display:inline-block;background:rgba(255,255,255,.22);border-radius:999px;padding:1px 10px;margin:3px 3px 0;font-size:13px;font-weight:800}'
      + '@keyframes rcPulse{0%,100%{box-shadow:0 4px 14px rgba(220,38,38,.45)}50%{box-shadow:0 4px 22px rgba(220,38,38,.9)}}.rcflash{animation:rcFl .7s 4}@keyframes rcFl{0%,100%{outline:3px solid transparent}50%{outline:4px solid #dc2626}}'
      + '.ldt tr.lderr td{background:#fee2e2!important;color:#7f1d1d}.ldt .lderw,.lderw{display:block;color:#b91c1c!important;font-weight:900;font-size:12.5px!important;direction:rtl!important;text-align:right}#recSh .rcln.rcw .lderw{margin-top:2px}'
      /* 📦 HD#433: ڈبوں کی چلتی پٹی */
      + '#recSh .rcbx{margin:6px 10px 0;background:#0f172a;color:#e2e8f0;border-radius:10px;padding:6px 0;overflow:hidden;white-space:nowrap;cursor:pointer;font-size:14px;line-height:1.6}#recSh .rcbx .bxin{padding:0 10px}#recSh .rcbx.bxm{direction:ltr}#recSh .rcbx .bxrun{display:inline-block;direction:rtl;animation:bxRun 45s linear infinite}#recSh .rcbx:active .bxrun{animation-play-state:paused}#recSh .rcbx b{font-weight:900}#recSh .rcbx .bxhot{color:#fde68a}@keyframes bxRun{from{transform:translateX(-100%)}to{transform:translateX(100vw)}}'
      + '@media print{body.rcPrint>*{display:none!important}body.rcPrint>#recSh{display:block!important;position:static}body.rcPrint #recSh>*{display:none!important}body.rcPrint #recSh>.rcmd{display:block!important;position:static;background:#fff;padding:0}body.rcPrint #recSh .rcmt{display:none!important}body.rcPrint #recSh .rcpp{max-width:none;border-radius:0}}';
    document.head.appendChild(s);
  }
  function shell() {
    css();
    var o = $('#recSh'); if (o) return o;
    o = document.createElement('div'); o.id = 'recSh';
    o.innerHTML = '<div class="rchd"><button data-r="bk" title="واپس">→ واپس</button><span style="font-size:22px">📼</span><b>بلیک باکس</b><button data-r="out" title="لاگ آؤٹ">🔓</button><button data-r="hm" title="ہیلپ ڈیسک ہوم">🏠 ہوم</button></div>'
      + '<div class="rcap">' + Object.keys(RA).map(function (a) { return '<button data-r="app" data-a="' + a + '">' + E(RA[a].name) + (RA[a].soon ? ' (جلد)' : '') + '</button>'; }).join('') + '</div><div class="rcbx" data-r="bx" style="display:none" title="کلاؤڈ کے ڈبے"></div>'
      + '<div class="rcfl"><select data-f="day"><option value="0">آج</option><option value="1">کل</option><option value="2">پرسوں</option></select>'   /* 🗑️ HD#426 (مالک کا حکم): بلیک باکس صرف آج، کل، پرسوں (FM#630 / SM#377 پرانا خود صاف کرتے ہیں) */
      + '<input data-f="from" type="time" title="سے"><input data-f="to" type="time" title="تک">'
      + '<input data-f="q" type="search" placeholder="🔍 چیز / گاہک / بل نمبر"><input data-f="who" type="search" placeholder="👤 بندہ / فون">'
      + '<select data-f="k"><option value="">سب قسمیں</option>' + Object.keys(KN).map(function (k) { return '<option value="' + k + '">' + KN[k] + '</option>'; }).join('') + '<option value="!">⚠️ صرف مشکوک</option><option value="~">☁️ / ⚙️ ایپ خود</option></select><button data-r="led" class="ldbtn">📊 چیز وار کھاتہ</button></div>'
      + '<div class="rcst" data-r="st"></div><div data-r="er"></div><div class="rcob" data-r="ob" style="display:none"></div><div class="rcls" data-r="ls"></div>';
    o.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r]'); if (!b) return;
      var r = b.dataset.r;
      if (r === 'x' || r === 'bk') close();
      else if (r === 'hm') { pushed = false; close(true); try { location.replace('#/'); } catch (y) {} }
      else if (r === 'app') { F.app = b.dataset.a; F.o = ''; refresh(true); }
      else if (r === 'out') { tkSet(F.app, null); if (F.app === 'SM') shopSet(null); if (F.app === 'AIO') { aShopSet(null); F.snap = 0; } refresh(true); }
      else if (r === 'ob') { F.o = ''; draw(); }
      else if (r === 'obj') { F.o = b.dataset.o; F.on = b.dataset.n; draw(); $('[data-r="ls"]', o).scrollTop = 0; }
      else if (r === 'go') doLogin();
      else if (r === 'full') { var e1 = byI(b.dataset.i); if (e1) modal(fullHTML(e1)); }
      else if (r === 'cmp') { var e2 = byI(b.dataset.i); if (e2) modal(cmpHTML(e2)); }
      else if (r === 'bal') modal(balHTML(b.dataset.n));
      else if (r === 'mx') { var m0 = $('.rcmd', o); if (m0 && m0.dataset.back === 'led') { modal(ldHTML()); $('.rcmd', o).scrollTop = LG.sc || 0; } else if (m0) m0.remove(); }
      else if (r === 'ldb') { var e3 = null; LG.D.forEach(function (x) { if (x.i === b.dataset.i) e3 = x; }); var m1 = $('.rcmd', o); LG.sc = m1 ? m1.scrollTop : 0;
        if (e3) { modal(fullHTML(e3, LG.item)); var m2 = $('.rcmd', o); m2.dataset.back = 'led'; var hr = $('.rchi', m2); if (hr) setTimeout(function () { try { hr.scrollIntoView({ block: 'center' }); } catch (y) {} }, 60); } }
      else if (r === 'mp') { document.body.classList.add('rcPrint'); setTimeout(function () { try { window.print(); } catch (y) {} setTimeout(function () { document.body.classList.remove('rcPrint'); }, 800); }, 50); }
      else if (r === 'shop') { shopSet({ p: b.dataset.p, n: b.dataset.n }); refresh(true); }
      else if (r === 'spgo') { var v = String(($('[data-l="sp"]', o) || {}).value || '').replace(/[^0-9A-Za-z-]/g, '').toUpperCase(); if (/^\d{10,13}-[A-Z0-9]{8}$/.test(v)) { shopSet({ p: 'shops/' + v + '/data/', n: v }); refresh(true); } }
      else if (r === 'shc') { shopSet(null); refresh(true); }
      else if (r === 'led') ledOpen();
      else if (r === 'aios') { aShopSet({ s: b.dataset.s, n: b.dataset.n }); F.snap = 0; refresh(true); }   /* 📼 HD#432 */
      else if (r === 'aiot') { F.snap = +b.dataset.no; refresh(true); }
      else if (r === 'aioch') { if (F.snap) F.snap = 0; else aShopSet(null); refresh(true); }
      else if (r === 'aiolv') { var sh = aShop(); if (sh && confirm(b.dataset.on === '1' ? '«' + sh.n + '» کا لائیو بلیک باکس 3 دن چالو کریں؟ (اس دکان کے فون ہر منٹ حرکتیں سرور پر بھیجیں گے)' : 'لائیو بلیک باکس بند کریں؟')) srv({ act: 'live', shop: sh.s, on: b.dataset.on === '1' }).then(function () { refresh(true); }).catch(function (e) { alert('❌ ' + e.message); }); }
      else if (r === 'aiofree') freeOpen();
      else if (r === 'bx') { var B0 = BX[bxKey()]; if (B0 && B0.err && !B0.rows) { bxRun(true); return; } modal(bxHTML()); var m6 = $('#recSh .rcpp'); if (m6) m6.dataset.bx = '1'; }   /* 📦 HD#433 */
      else if (r === 'bxre') bxRun(true);
      else if (r === 'bxdel') bxDel(b.dataset.n, b.dataset.i, b.dataset.lv === '1').catch(function (e) { alert('❌ ' + e.message); });
      else if (r === 'fday') { F.fday = b.dataset.d; freeOpen(); }
      else if (r === 'ejl') jumpLine();
      else if (r === 'eji') { LG.rng = String(F.day); LG.item = b.dataset.k; ledOpen(true); }
      else if (r === 'lgo') ldJump(1);
      else if (r === 'lit') { LG.item = b.dataset.k; LG.ei = -1; var m5 = $('.rcpp', o); if (m5) { m5.innerHTML = ldHTML(); ldJump(1); } }
    });
    o.addEventListener('input', function (e) { var f = e.target.dataset.f; if (!f || f === 'day') return; F[f] = e.target.value; draw(); });
    o.addEventListener('change', function (e) { var lg = e.target.dataset.lg; if (lg) { LG[lg] = e.target.value; if (lg === 'rng') ledOpen(); else { var m1 = $('.rcpp', o); if (m1) m1.innerHTML = ldHTML(); } return; } var f = e.target.dataset.f; if (f === 'day') { F.day = +e.target.value; refresh(true); } else if (f === 'k') { F.k = e.target.value; draw(); } });
    document.body.appendChild(o); return o;
  }
  /* HD#414 (مالک: «کوئی پاس ورڈ نہیں مانتا»): ای میل کا خانہ ختم — دونوں ایپس کا فائربیس ڈویلپر اکاؤنٹ وہی ہے جو ایپ کے اپنے کوڈ میں FB_DEV_EMAIL
     (ایپ کا ڈویلپر پینل اسی پاس ورڈ سے fbDevSignIn کرتا ہے)؛ مالک صرف «ڈویلپر پینل والا پاس ورڈ» ڈالے — ایک بار میں FM اور SM دونوں */
  var DEV_ID = ['piarybhai', 'gmail.com'].join('@');
  async function doLogin() {
    var o = shell(), pw = $('[data-l="pw"]', o), er = $('[data-l="er"]', o), b = $('[data-r="go"]', o);
    b.disabled = true; b.textContent = '⏳'; er.textContent = '';
    try {
      await login(F.app, DEV_ID, pw.value);
      Object.keys(RA).forEach(function (a) { if (a !== F.app && !RA[a].soon && !tk(a)) login(a, DEV_ID, pw.value).catch(function () {}); });
      pw.value = ''; refresh(true);
    }
    catch (e) { er.textContent = '❌ ' + (/INVALID|PASSWORD|CREDENTIAL/.test(e.message) ? 'پاس ورڈ غلط — وہی ڈالیں جو ایپ کے ڈویلپر پینل (ورژن پر 7 ٹیپ) میں ڈالتے ہیں' : /EMAIL_NOT_FOUND|USER_NOT_FOUND/.test(e.message) ? 'اس فائربیس میں ڈویلپر اکاؤنٹ نہیں ملا' : /TOO_MANY/.test(e.message) ? 'بہت کوششیں ہو گئیں — چند منٹ بعد' : e.message); b.disabled = false; b.textContent = 'کھولیں'; }
  }
  function loginBox() {
    var c = RA[F.app];
    return '<div class="rclg"><b>🔐 ' + E(c.name) + ' کا بلیک باکس کھولیں</b><div style="font-size:14px;color:#475569;line-height:1.9">صرف وہی <b>ڈویلپر پینل والا پاس ورڈ</b> ڈالیں جو ایپ میں ورژن پر 7 ٹیپ کر کے ڈالتے ہیں — ای میل نہیں چاہیے۔ ایک بار میں فروٹ منڈی اور سبزی منڈی دونوں کھل جائیں گی؛ پاس ورڈ کہیں محفوظ نہیں ہوتا۔</div>'
      + '<input data-l="pw" type="password" dir="ltr" placeholder="ڈویلپر پینل والا پاس ورڈ" autocomplete="current-password" onkeydown="if(event.key===\'Enter\'){var b=this.parentNode.querySelector(\'[data-r=go]\');b&&b.click();}">'
      + '<div data-l="er" style="color:#b91c1c;min-height:20px;font-size:14px;line-height:1.8"></div><button data-r="go">کھولیں</button></div>';
  }
  async function refresh(full) {
    var o = shell(), ls = $('[data-r="ls"]', o);
    o.querySelectorAll('[data-r="app"]').forEach(function (b) { b.classList.toggle('on', b.dataset.a === F.app); });
    var c = RA[F.app];
    if (c.soon) { DATA = []; ls.innerHTML = '<div class="rcem">🛠️ ' + E(c.name) + ' کا بلیک باکس جلد — فروٹ منڈی کے بعد اسی طرح لگے گا۔</div>'; $('[data-r="st"]', o).textContent = ''; return; }
    var lb = $('[data-r="led"]', o); if (lb) lb.style.display = c.srv ? 'none' : '';
    bxStrip();   /* 📦 HD#433 */
    if (c.srv) {   /* 📼 HD#432: AIO */
      if (!full && $('.rcsp', o)) return; if (busy) return; busy = true;
      if (full) ls.innerHTML = '<div class="rcem">⏳ بلیک باکس سے ریکارڈ آ رہا ہے…</div>';
      try { var a = await aioLoad(); if (a === null) { busy = false; DATA = []; ls.innerHTML = noLogin(); return; } if (a === 'shop') { busy = false; DATA = []; return aioPick(); } DATA = a; F.at = Date.now(); F.err = ''; scan(); }
      catch (e) { F.err = e.message; }
      busy = false; draw(); return;
    }
    bxRun(false);   /* 📦 HD#433 */
    if (!tk(F.app)) { DATA = []; ls.innerHTML = loginBox(); $('[data-r="st"]', o).textContent = ''; return; }
    if (!full && $('.rcsp', o)) return;
    if (busy) return; busy = true;
    if (full) ls.innerHTML = '<div class="rcem">⏳ بلیک باکس سے ریکارڈ آ رہا ہے…</div>';
    try { var d = await load(F.app, dayKey(Date.now() - F.day * 864e5)); if (d === null) { ls.innerHTML = loginBox(); busy = false; return; } if (d === 'shop') { busy = false; DATA = []; return shopPick(); } DATA = d; F.at = Date.now(); F.err = ''; scan(); }
    catch (e) { F.err = e.message; }
    busy = false; draw();
  }
  async function shopPick() {
    var o = shell(), ls = $('[data-r="ls"]', o); $('[data-r="st"]', o).textContent = '';
    ls.innerHTML = '<div class="rcem">⏳ دکانیں آ رہی ہیں…</div>';
    var L = null, er = '';
    try { L = await shops(); } catch (e) { er = e.message; }
    if (L === null && !er) { ls.innerHTML = loginBox(); return; }
    var h = '<div class="rclg rcsp"><b>🏪 سبزی منڈی — کس دکان کا ریکارڈ؟</b>';
    if (L && L.length) h += L.map(function (x) { return '<button data-r="shop" data-p="' + E(x.p) + '" data-n="' + E(x.n || x.m) + '"' + (x.p ? '' : ' disabled') + ' style="margin:6px 0;text-align:right;background:' + (x.p ? '#166534' : '#94a3b8') + '">' + E(x.n || '—') + ' · ' + E(x.w || '') + ' · 📞' + E(x.m) + (x.pl ? ' · ' + E(x.pl) : '') + (x.p ? '' : ' (پرانا ورژن)') + '</button>'; }).join('');
    else h += '<div style="color:#b91c1c;font-size:14px;line-height:1.9">' + (er ? '❌ دکانوں کی فہرست نہیں کھلی (' + E(er) + ')' : 'کوئی دکان نہیں ملی') + '</div>';
    h += '<div style="font-size:13px;color:#475569;line-height:1.9;margin-top:8px">یا دکان کا موبائل اور 🔐 کوڈ لکھیں (ایپ کی ملازمین والی سکرین پر):</div><input data-l="sp" dir="ltr" placeholder="03001234567-ABCD2345"><button data-r="spgo">کھولیں</button>'
      + '<div style="font-size:12px;color:#64748b;line-height:1.8;margin-top:8px">بلیک باکس صرف آن لائن پیکج (مالک + ملازم) والی دکان کا کلاؤڈ پر آتا ہے — SM#370 سے۔</div></div>';
    ls.innerHTML = h;
  }
  function mins(t) { var d = new Date(t); return d.getHours() * 60 + d.getMinutes(); }
  function tm(s) { if (!s) return -1; var p = s.split(':'); return (+p[0]) * 60 + (+p[1]); }
  function draw() {
    var o = $('#recSh'); if (!o || $('.rclg', o)) return;
    var q = F.q.trim().toLowerCase(), w = F.who.trim().toLowerCase(), a = tm(F.from), b = tm(F.to);
    var L = DATA.filter(function (e) {
      if (F.o && e.o !== F.o) return false;
      if (F.k === '!' ? !(e.w || (F.badSet || {})[e.i]) : F.k === '~' ? !(e.sk && e.sk !== 'user') : (F.k && e.k !== F.k)) return false;
      var m = mins(e.t); if (a >= 0 && m < a) return false; if (b >= 0 && m > b) return false;
      if (q && ((e.n || '') + ' ' + (e.x || '') + ' ' + (e.o || '')).toLowerCase().indexOf(q) < 0) return false;
      if (w && ((e.u || '') + ' ' + (e.p || '') + ' ' + (e.r || '') + ' ' + (RL[e.r] || '') + ' ' + (e.d || '')).toLowerCase().indexOf(w) < 0) return false;
      return true;
    });
    var nw = DATA.filter(function (e) { return e.w; }).length;
    $('[data-r="st"]', o).innerHTML = '<span class="rclv">● لائیو</span><span>کل ' + DATA.length + ' لائنیں · دکھ رہیں ' + L.length + '</span>' + (nw ? '<span style="color:#b91c1c;font-weight:700">⚠️ مشکوک ' + nw + '</span>' : '')
      + (RA[F.app].srv ? (F.snap ? '<span class="rco" data-r="aioch">🧾 ٹکٹ #' + F.snap + ((F.aio && F.aio.snap && F.aio.snap.name) ? ' · ' + E(F.aio.snap.name) : '') + ' — واپس</span>' : (aShop() ? '<span class="rco" data-r="aioch">🏪 ' + E(aShop().n) + ' — بدلیں</span>' + (F.aio && F.aio.live ? '<span class="rco" data-r="aiolv" data-on="0" style="background:#fee2e2;color:#991b1b">🔴 لائیو ' + dt(F.aio.live) + ' تک — بند کریں</span>' : '<span class="rco" data-r="aiolv" data-on="1">⚪ لائیو بند — 3 دن چالو کریں</span>') : '')) : '')
      + (F.app === 'SM' && shopGet() ? '<span class="rco" data-r="shc">🏪 ' + E(shopGet().n) + ' — بدلیں</span>' : '') + (F.at ? '<span>تازہ: ' + hm(F.at) + '</span>' : '') + (F.err ? '<span style="color:#b91c1c">❌ ' + E(F.err) + '</span>' : '');
    drawErr(o);
    var ob = $('[data-r="ob"]', o); ob.style.display = F.o ? 'block' : 'none'; ob.textContent = F.o ? '📜 صرف «' + (F.on || F.o) + '» کی کہانی — یہاں دبائیں تو سب' : '';
    $('[data-r="ls"]', o).innerHTML = L.length ? L.slice(0, 1000).map(function (e) {
      var bb = e.k === 'bl' ? billBad(e) : '';
      return '<div class="rcln' + (e.w || bb ? ' rcw' : '') + '" data-i="' + E(e.i) + '"><div class="rcm">' + hm(e.t) + ' · 👤 ' + E(e.u || '—') + (e.r ? ' (' + E(RL[e.r] || e.r) + ')' : '') + (e.p ? ' 📞' + E(e.p) : '') + ' · 📱' + E(e.d) + (e.sk && SK[e.sk] ? ' · ' + SK[e.sk] : '') + '</div>'
        + '<b>' + (KN[e.k] || E(e.k)) + '</b>' + (e.n ? ' <span class="rco" data-r="obj" data-o="' + E(e.o) + '" data-n="' + E(e.n) + '">📜 ' + E(e.n) + '</span>' : '') + '<br>' + E(e.x) + (bb ? '<span class="lderw">🚨 جمع تفریق نہیں ملی: ' + E(bb) + '</span>' : '')
        + (e.f || (e.n && /^(cu|sp|bl|py|rc|bk|pb)$/.test(e.k)) ? '<div style="margin-top:4px">' + (e.f ? '<span class="rco" data-r="full" data-i="' + E(e.i) + '">📄 پورا دیکھیں</span>' : '') + (e.f && e.k === 'bl' ? '<span class="rco" data-r="cmp" data-i="' + E(e.i) + '">🔍 ملائیں</span>' : '') + (e.n && /^(cu|sp|bl|py|rc|bk|pb)$/.test(e.k) ? '<span class="rco" data-r="bal" data-n="' + E(e.n) + '">📒 بقایا کا سفر</span>' : '') + '</div>' : '')
        + (e.s ? '<div class="rcm" dir="ltr" style="text-align:right">⚙️ ' + E(e.s) + '</div>' : '') + '</div>';
    }).join('') : '<div class="rcem">' + (DATA.length ? 'اس چھانٹی میں کوئی لائن نہیں' : 'اس دن کا کوئی ریکارڈ نہیں — بلیک باکس صرف آج، کل اور پرسوں رکھتا ہے') + '</div>';
  }
  /* 🚨 HD#425 (مالک کا حکم، 17 دسمبر 2026 — «جہاں ایرر ہو وہ جگہ لال، اوپر پاپ اپ کہ ایرر آیا کھڑا ہے، دبائیں تو سیدھا اس ایرر پر»):
     ہر بار ریکارڈ آنے پر جانچ — ① ⚠️ مشکوک / 🚨 گڑبڑ والی لائنیں (بلیک باکس کا اپنا نشان w) ② بل کی رقم چیزوں کے جوڑ (+ مزدوری، ٹیکس، اضافی) سے زیادہ
     ③ چیز وار کھاتے میں: بکنگ سٹاک سے زیادہ (بچا ہوا سٹاک منفی)، بل کی مقدار ≠ بکنگ، سٹاک بغیر بل / چالان بدلا، پرانے دن کا بچا سٹاک چوکیدارے کو نہیں گیا۔
     صرف دیکھنا — کچھ نہیں بدلتا۔ واپسی / منتقلی سے بل کی رقم کم ہونا گڑبڑ نہیں (اس لیے صرف «زیادہ» پکڑا جاتا ہے)۔ */
  function billBad(e) {
    var f = e && e.f; if (!f || !f.it || !f.it.length || f.grand_total == null || f.grand_total === '') return '';
    var lab = f.it.some(function (r) { return +r[4]; }), s = 0;
    f.it.forEach(function (r) { s += (+r[1] || 0) * (+r[2] || 0) + (lab ? (+r[1] || 0) * (+r[4] || 0) : 0); });
    var d = Math.abs(+f.discount || 0), mx = s + Math.abs(+f.tax_amount || 0) + (/%/.test(f.discount_type || '') ? s * d / 100 : d);
    return +f.grand_total > mx + 1 ? 'بل کی رقم ' + nf(f.grand_total) + ' مگر چیزوں کا جوڑ ' + nf(s) + (mx - s > 0.5 ? ' (+ ٹیکس / اضافی ' + nf(mx - s) + ')' : '') + ' — فرق ' + nf(+f.grand_total - mx) : '';
  }
  function scan() {
    var S = { lines: [], items: [] }, set = {};
    DATA.forEach(function (e) { if (e.w || e.k === 'al' || (e.k === 'bl' && billBad(e))) { S.lines.push(e.i); set[e.i] = 1; } });
    var sv = { D: LG.D, rng: LG.rng };
    if (!RA[F.app].srv) try { LG.D = DATA.slice().sort(function (a, b) { return a.t - b.t; }); LG.rng = String(F.day);
      ldItems().forEach(function (x) { var q = ldRun(x.k).errs.filter(function (z) { return !z.bm; }); if (q.length) S.items.push({ k: x.k, n: x.n, c: q.length, why: q[0].why }); });   /* بل کی جمع تفریق اوپر «لال لائنیں» میں پہلے سے — ہر چیز میں دوبارہ نہیں */ }
    catch (y) {} finally { LG.D = sv.D; LG.rng = sv.rng; }
    F.bad = S; F.badSet = set; F.ej = -1;
  }
  function drawErr(o) {
    var B = F.bad || { lines: [], items: [] }, n = B.lines.length + B.items.length, w = $('[data-r="er"]', o);
    o.classList.toggle('rcbadH', !!n); if (!w) return;
    w.innerHTML = n ? '<div class="rcerr"' + (B.lines.length ? ' data-r="ejl"' : '') + '>🚨 ' + n + ' گڑبڑ ملی — جس پر دبائیں، سیدھا وہاں لے چلوں<br>'
      + (B.lines.length ? '<span class="ec" data-r="ejl">⚠️ لال لائنیں: ' + B.lines.length + ' ⬇️</span>' : '')
      + B.items.slice(0, 12).map(function (x) { return '<span class="ec" data-r="eji" data-k="' + E(x.k) + '">📊 ' + E(x.n) + (x.c > 1 ? ' (' + x.c + ')' : '') + ': ' + E(x.why) + '</span>'; }).join('') + '</div>' : '';
  }
  function flash(el) { if (!el) return; el.classList.remove('rcflash'); void el.offsetWidth; el.classList.add('rcflash'); try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (y) { el.scrollIntoView(); } }
  function jumpLine() {
    var o = $('#recSh'), set = F.badSet || {};
    function els() { return [].filter.call(o.querySelectorAll('.rcln[data-i]'), function (x) { return set[x.dataset.i]; }); }
    var L = els();
    if (!L.length) { F.k = '!'; var sk = $('[data-f="k"]', o); if (sk) sk.value = '!'; F.o = ''; draw(); L = els(); }
    if (!L.length) return;
    F.ej = (F.ej + 1) % L.length; flash(L[F.ej]);
  }
  function ldJump(st) {
    var m = $('#recSh .rcmd'); if (!m) return;
    var L = m.querySelectorAll('.lderr, #lde-end'); if (!L.length) return;
    LG.ei = ((LG.ei == null ? -1 : LG.ei) + st) % L.length; flash(L[LG.ei]);
  }
  /* ================= 📄 HD#418 (مالک کا حکم): «📄 پورا دیکھیں» / «🔍 ملائیں» / «📒 بقایا کا سفر» =================
     FM#624 / SM#371 سے ہر بل / بکنگ / منشی کا صفحہ / وصولی / ادائیگی / ریکوری / نقد خریداری / چالان کی لائن میں خانہ f = اصل ریکارڈ کی پوری شکل۔ */
  var TT = { bl: '🧾 بل', bk: '📋 بکنگ (آرڈر)', pb: '📝 منظوری کے لیے بھیجا بل (منشی / سیلزمین)', py: '💵 وصولی / ادائیگی', rc: '📒 ریکوری', cp: '🛒 نقد خریداری', ch: '📥 چالان (سٹاک آیا)' };
  var FL = { customer_name: 'گاہک', customerName: 'گاہک', party_name: 'فریق', supplier_name: 'بیوپاری', customer_phone: 'فون', customerPhone: 'فون', cust_bill_no: 'بل نمبر', bill_no: 'بل نمبر', invoice_no: 'بل نمبر',
    sold_by: 'بنانے والا', employeeName: 'لکھنے والا', salesman_name: 'بھیجنے والا', by: 'کرنے والا', submitted_by: 'بھیجنے والا', payment_method: 'ادائیگی کا طریقہ', method: 'طریقہ', sale_mode: 'فروخت کی قسم',
    status: 'حالت', note: 'نوٹ', admin_note: 'ایڈمن کا نوٹ', created_at: 'وقت', createdAt: 'وقت', submitted_at: 'بھیجنے کا وقت', fulfilledAt: 'بل کا وقت', confirmedAt: 'منظوری کا وقت', date: 'تاریخ', biz_date: 'کاروباری تاریخ', bizDate: 'کاروباری تاریخ',
    discount: 'اضافی / رعایت', discount_type: 'اضافی کی قسم', tax_amount: 'ٹیکس', grand_total: 'کل بل', total: 'کل', amount: 'رقم', previous_balance: 'پچھلا بقایا', totalReceivableAtTime: 'اس وقت بقایا',
    direction: 'سمت', party_type: 'فریق کی قسم', type: 'قسم', chalanNo: 'چالان نمبر', variant: 'چیز', qty: 'مقدار (باقی)', origQty: 'اصل مقدار', rate: 'ریٹ', source: 'ذریعہ', supplier: 'بیوپاری', linked_invoice_id: 'بنا ہوا بل', source_order_id: 'آرڈر نمبر' };
  var ST = { pending: '⏳ رکا ہوا', approved: '✅ منظور', rejected: '❌ رد', fulfilled: '✅ پورا (بل بن گیا)', completed: '✅ مکمل', confirmed: '✅ تصدیق شدہ', deleted: '🗑️ حذف' };
  function nf(n) { n = Math.round((+n || 0) * 100) / 100; return n.toLocaleString('en-US'); }
  function when(v) { if (!v) return ''; var d = new Date(typeof v === 'number' && v < 1e11 ? v * 1000 : v); return isNaN(d) ? String(v) : d.toLocaleDateString('en-GB') + ' ' + hm(d.getTime()); }
  function fv1(f, ks) { for (var i = 0; i < ks.length; i++) if (f[ks[i]] != null && f[ks[i]] !== '') return f[ks[i]]; return ''; }
  function byI(i) { for (var j = 0; j < DATA.length; j++) if (DATA[j].i === i) return DATA[j]; return null; }
  function balNear(e) {   /* اسی نام کا بقایا اسی لمحے (±20 سیکنڈ) کہاں سے کہاں گیا */
    var best = null; DATA.forEach(function (x) { if ((x.k === 'cu' || x.k === 'sp') && x.n === e.n && x.b != null && Math.abs(x.t - e.t) <= 20000 && (!best || Math.abs(x.t - e.t) < Math.abs(best.t - e.t))) best = x; }); return best;
  }
  function itemsTable(it, cap, hi) {   /* HD#423: hi = اس چیز کی قطار پیلی (چیز وار کھاتے سے بل کھولا) */
    if (!it || !it.length) return '';
    var lab = it.some(function (r) { return +r[4]; }), sum = 0;
    var h = (cap ? '<div style="font-weight:700;margin-top:6px">' + cap + '</div>' : '') + '<table><tr><th>#</th><th>چیز</th><th>مقدار</th><th>ریٹ</th>' + (lab ? '<th>مزدوری</th>' : '') + '<th>رقم</th></tr>';
    it.forEach(function (r, k) { var am = (+r[1] || 0) * (+r[2] || 0) + (lab ? (+r[1] || 0) * (+r[4] || 0) : 0); sum += am;
      var on = hi && N(r[0]) === hi;
      h += '<tr' + (on ? ' class="rchi"' : '') + '><td>' + (on ? '👉 ' : '') + (k + 1) + '</td><td>' + E(r[0]) + (on ? ' <b class="rchit">⬅️ یہ ' + E(r[0]) + '</b>' : '') + '</td><td class="n">' + nf(r[1]) + (r[3] ? ' ' + E(r[3]) : '') + '</td><td class="n">' + nf(r[2]) + '</td>' + (lab ? '<td class="n">' + nf(r[4]) + '</td>' : '') + '<td class="n">' + nf(am) + '</td></tr>'; });
    return h + '<tr class="gr"><td colspan="' + (lab ? 5 : 4) + '"><b>چیزوں کا جوڑ</b></td><td class="n"><b>' + nf(sum) + '</b></td></tr></table>';
  }
  function kv(k, v, cls) { return v === '' || v == null ? '' : '<div class="rckv' + (cls ? ' ' + cls : '') + '"><b>' + k + '</b><span>' + v + '</span></div>'; }
  function fullHTML(e, hi) {
    var f = e.f || {}, k = e.k, used = { it: 1 };
    function g(ks) { ks.forEach(function (x) { used[x] = 1; }); return fv1(f, ks); }
    var party = g(['customer_name', 'customerName', 'party_name', 'supplier_name', 'name']) || e.n, ph = g(['customer_phone', 'customerPhone']);
    var no = g(['cust_bill_no', 'bill_no', 'invoice_no', 'chalanNo']), by = g(['sold_by', 'employeeName', 'salesman_name', 'submitted_by', 'by']), tm = g(['created_at', 'createdAt', 'submitted_at']);
    var st = g(['status']), t = TT[k] || (KN[k] || k);
    if (k === 'py') t = (f.party_type === 'supplier' || f.direction === 'out') ? '💸 بیوپاری کو ادائیگی' : '💵 گاہک سے وصولی';
    var h = '<h3>' + t + (no ? ' — نمبر ' + E(no) : '') + '</h3><div class="rcsub">' + E(RA[F.app].name) + ' · بلیک باکس: ' + hm(e.t) + ' · 👤 ' + E(e.u || '—') + (e.r ? ' (' + E(RL[e.r] || e.r) + ')' : '') + ' · 📱' + E(e.d) + '</div>';
    h += '<div style="margin:4px 0 6px;font-weight:700">' + E(e.x) + '</div>';
    h += kv('👥 ' + (k === 'cp' || k === 'ch' ? 'نام' : 'گاہک / فریق'), E(party)) + kv('📞 فون', E(ph)) + kv('✍️ ' + (FL[k === 'bk' ? 'employeeName' : k === 'pb' ? 'salesman_name' : 'sold_by']), E(by)) + kv('🕒 وقت', E(when(tm))) + kv('حالت', E(ST[st] || st));
    if (k === 'ch') h += kv('چیز', E(g(['variant']))) + kv('اصل مقدار', nf(g(['origQty']))) + kv('باقی مقدار', nf(g(['qty']))) + kv('ریٹ', nf(g(['rate']))) + kv('ذریعہ', E(g(['source']))) + kv('بیوپاری', E(g(['supplier', 'supplierName'])));
    if (hi) h += '<div class="rchib">👉 «' + E(LG.hiN || hi) + '» اس بل میں پیلی قطار میں ہے: ' + nf(qOf(e, hi)) + '</div>';
    h += itemsTable(f.it, k === 'rc' ? 'طریقے' : '', hi);
    var bm = k === 'bl' ? billBad(e) : ''; if (bm) h += '<div class="rcerr">🚨 جمع تفریق نہیں ملی — ' + E(bm) + '</div>';   /* HD#425 */
    var gt = g(['grand_total', 'total']), dc = g(['discount']), pbv = g(['previous_balance', 'totalReceivableAtTime']), am = g(['amount']);
    g(['discount_type', 'tax_amount', 'payment_method', 'method', 'note', 'admin_note']);
    if (dc) h += kv('اضافی / رعایت' + (f.discount_type ? ' (' + E(f.discount_type) + ')' : ''), nf(dc));
    if (f.tax_amount) h += kv('ٹیکس', nf(f.tax_amount));
    if (gt !== '') h += kv('کل', 'Rs ' + nf(gt), 'rctot');
    if (am !== '') h += kv('رقم', 'Rs ' + nf(am), 'rctot');
    if (pbv !== '') h += kv(k === 'rc' ? 'اس وقت بقایا' : 'پچھلا بقایا', 'Rs ' + nf(pbv));
    if (k === 'bl' && pbv !== '' && gt !== '') h += kv('کل واجب (پچھلا + یہ بل)', 'Rs ' + nf((+pbv || 0) + (+gt || 0)), 'rctot');
    h += kv('طریقہ', E(f.payment_method || f.method || '')) + kv('نوٹ', E(f.note || '')) + kv('ایڈمن کا نوٹ', E(f.admin_note || ''));
    var bn = balNear(e); if (bn) h += '<div class="rcok" style="margin-top:8px">📒 «' + E(bn.n) + '» کا بقایا اسی وقت: Rs ' + nf(bn.b) + ' → Rs ' + nf(bn.a) + ' (' + (bn.a - bn.b >= 0 ? '+' : '') + nf(bn.a - bn.b) + ')</div>';
    if (e.w) h += '<div class="rcbad" style="margin-top:8px">⚠️ اس لائن پر گڑبڑ کا نشان ہے' + (e.s ? ' — ⚙️ ' + E(e.s) : '') + '</div>';
    var rest = Object.keys(f).filter(function (x) { return !used[x]; });
    if (rest.length) h += '<details><summary>🔧 باقی تفصیل (' + rest.length + ')</summary>' + rest.map(function (x) { var v = f[x]; return kv(E(FL[x] || x), E(typeof v === 'object' ? JSON.stringify(v) : (/_at$|At$/.test(x) ? when(v) : v))); }).join('') + '</details>';
    return h;
  }
  function agg(it) { var m = {}; (it || []).forEach(function (r) { var n = String(r[0] || '').trim(); if (!m[n]) m[n] = { q: 0, r: r[2] }; m[n].q += +r[1] || 0; }); return m; }
  function srcOf2(e) {   /* اس بل کی اصل: بکنگ (آرڈر نمبر) → منظوری والا صفحہ (linked_invoice_id) → اسی گاہک کی آخری بکنگ / صفحہ */
    var f = e.f || {}, src = f.source_order_id || f.advance_order_id || f.sourceAdvanceOrderId, bid = String(e.o || '').replace(/^b/, ''), c = null;
    function pick(fn) { var r = null; DATA.forEach(function (x) { if (x.f && x.t <= e.t + 60000 && fn(x) && (!r || x.t > r.t)) r = x; }); return r; }
    if (src) c = pick(function (x) { return x.k === 'bk' && x.o === 'o' + src; });
    if (!c && bid) c = pick(function (x) { return x.k === 'pb' && String(x.f.linked_invoice_id || '') === bid; });
    if (!c) c = pick(function (x) { return (x.k === 'bk' || x.k === 'pb') && x.n === e.n && x.t >= e.t - 864e5; });
    return c;
  }
  function cmpHTML(e) {
    var c = srcOf2(e);
    var h = '<h3>🔍 ملائیں — «' + E(e.n) + '»</h3>';
    if (!c) return h + '<div class="rcbad">اس بل کی بکنگ / منشی کا صفحہ اس دن کے ریکارڈ میں نہیں ملا (بکنگ پچھلے دن کی ہو تو دن بدل کر دیکھیں، یا بل سیدھا بنا تھا)</div>';
    var A = agg(c.f.it), B = agg((e.f || {}).it), ks = {}, bad = 0;
    Object.keys(A).concat(Object.keys(B)).forEach(function (k) { ks[k] = 1; });
    h += '<div class="rcsub">بائیں: ' + (c.k === 'bk' ? '📋 بکنگ' : '📝 منشی کا صفحہ') + ' — ' + E(c.u || '') + ' · ' + hm(c.t) + ' ‖ دائیں: 🧾 بل — ' + E(e.u || '') + ' · ' + hm(e.t) + '</div>';
    h += '<table><tr><th>چیز</th><th>' + (c.k === 'bk' ? 'بکنگ' : 'منشی') + '</th><th>بل</th><th>فرق</th><th>ریٹ (منشی / بل)</th></tr>';
    Object.keys(ks).forEach(function (k) { var a = A[k] ? A[k].q : 0, b = B[k] ? B[k].q : 0, d = Math.round((b - a) * 100) / 100, ra = A[k] ? A[k].r : '', rb = B[k] ? B[k].r : '', rdf = A[k] && B[k] && +ra && +rb && +ra !== +rb;
      if (d || rdf) bad++;
      h += '<tr class="' + (d || rdf ? 'rd' : '') + '"><td>' + E(k) + (!A[k] ? ' (بکنگ میں نہیں)' : !B[k] ? ' (بل میں نہیں)' : '') + '</td><td class="n">' + nf(a) + '</td><td class="n">' + nf(b) + '</td><td class="n">' + (d ? (d > 0 ? '+' : '') + nf(d) : '✓') + '</td><td class="n">' + (ra !== '' ? nf(ra) : '—') + ' / ' + (rb !== '' ? nf(rb) : '—') + '</td></tr>'; });
    h += '</table>' + (bad ? '<div class="rcbad">⚠️ ' + bad + ' چیزوں میں فرق — لال لائنیں دیکھیں</div>' : '<div class="rcok">✅ بکنگ اور بل بالکل برابر</div>');
    return h + '<div style="margin-top:10px;display:flex;gap:6px"><button data-r="full" data-i="' + E(c.i) + '" style="flex:1;border:1px solid #cbd5e1;border-radius:10px;padding:8px;background:#f8fafc;font:inherit;cursor:pointer">📄 ' + (c.k === 'bk' ? 'بکنگ' : 'منشی کا صفحہ') + ' پورا</button><button data-r="full" data-i="' + E(e.i) + '" style="flex:1;border:1px solid #cbd5e1;border-radius:10px;padding:8px;background:#f8fafc;font:inherit;cursor:pointer">📄 بل پورا</button></div>';
  }
  function balHTML(n) {
    var L = DATA.filter(function (x) { return x.n === n; }).slice().sort(function (a, b) { return a.t - b.t; });
    var h = '<h3>📒 بقایا کا سفر — «' + E(n) + '»</h3><div class="rcsub">' + E(RA[F.app].name) + ' · اس دن کی ہر حرکت، پرانی سے نئی</div><table><tr><th>وقت</th><th>کیا ہوا</th><th>بقایا</th></tr>';
    L.forEach(function (x) { var isB = (x.k === 'cu' || x.k === 'sp') && x.b != null;
      h += '<tr class="' + (x.w ? 'rd' : isB ? 'gr' : '') + '"><td class="n">' + hm(x.t) + '</td><td>' + (KN[x.k] || E(x.k)) + ' — ' + E(x.x) + ' <span style="color:#64748b;font-size:12px">👤' + E(x.u || '—') + '</span>' + (x.f ? ' <a data-r="full" data-i="' + E(x.i) + '" style="cursor:pointer;color:#166534">📄</a>' : '') + '</td><td class="n">' + (isB ? nf(x.b) + ' → <b>' + nf(x.a) + '</b>' : '') + '</td></tr>'; });
    return h + '</table>' + (L.length ? '' : '<div class="rcem">کوئی لائن نہیں</div>');
  }
  /* 📊 HD#419 (مالک کا حکم، 17 دسمبر 2026 — «کہانی کا پیرا سمجھ نہیں آتا، کالم بنائیں»): چیز وار کھاتہ — تاریخ / مہینہ + چیز چنیں:
     اوپر موٹا کل سٹاک (شروع + آمد)، نیچے ہر بکنگ ایک لائن: گاہک | بک | باقی (چلتا) | بل (✅ بن گیا / ❓ سرخ ابھی نہیں)؛ بغیر بکنگ سیدھا بل بھی؛
     مہینہ ہو تو اوپر گاہک وار خلاصہ (بک / بل / باقی)۔ صرف ہیلپ ڈیسک میں — دکان کی ایپ میں کبھی نہیں (FM#625 / SM#372)۔ */
  var LG = { item: '', rng: '0', D: [], cache: {} };
  function N(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase(); }
  function qOf(e, it) { var q = 0; ((e.f && e.f.it) || []).forEach(function (r) { if (r && N(r[0]) === it) q += +r[1] || 0; }); return Math.round(q * 100) / 100; }
  function ldKeys(r) {
    var now = Date.now(), ks = [], i;
    if (r === '7') for (i = 6; i >= 0; i--) ks.push(dayKey(now - i * 864e5));
    else if (r === 'm') { var d = new Date(); for (i = d.getDate() - 1; i >= 0; i--) ks.push(dayKey(now - i * 864e5)); }
    else ks.push(dayKey(now - (+r || 0) * 864e5));
    return ks;
  }
  async function ldLoad() {
    var ks = ldKeys(LG.rng), out = [], today = dayKey(Date.now()), sp = F.app === 'SM' ? ((shopGet() || {}).p || '') : '';
    for (var i = 0; i < ks.length; i++) {
      var ck = F.app + '|' + sp + '|' + ks[i], d = ks[i] !== today && LG.cache[ck];
      if (!d) { d = await load(F.app, ks[i]); if (!Array.isArray(d)) d = []; if (ks[i] !== today) LG.cache[ck] = d; }
      out = out.concat(d);
    }
    LG.D = out.slice().sort(function (a, b) { return a.t - b.t; });
  }
  function ldItems() {
    var m = {};
    LG.D.forEach(function (e) { if ((e.k === 'bk' || e.k === 'bl') && e.f && e.f.it) e.f.it.forEach(function (r) { var n = String(r && r[0] || '').trim(); if (n) m[N(n)] = n; }); });
    return Object.keys(m).sort(function (a, b) { return m[a].localeCompare(m[b]); }).map(function (k) { return { k: k, n: m[k] }; });
  }
  function bizDay(t) { return dayKey(t - 4 * 36e5); }   /* HD#420: منڈی کا دن صبح 4 بجے بدلتا ہے (FM#626) */
  function dmy(t) { var d = new Date(t); return d.getDate() + '/' + (d.getMonth() + 1); }
  function ldCalc(it) {
    var D = LG.D, multi = LG.rng === '7' || LG.rng === 'm';
    var st = D.filter(function (e) { return e.k === 'st' && N(e.n) === it && e.f; });
    var open = st.length && st[0].f.b != null ? +st[0].f.b : null, close = st.length && st[st.length - 1].f.a != null ? +st[st.length - 1].f.a : null;
    var inq = 0; D.forEach(function (e) { if (e.k === 'ch' && N(e.n) === it && /📥 نیا چالان/.test(e.x || '')) { var m = String(e.x).match(/—\s*([\d.]+)/); if (m) inq += +m[1] || 0; } });
    function grp(k) { var g = {}; D.forEach(function (e) { if (e.k === k && e.o) { (g[e.o] = g[e.o] || []).push(e); } }); return g; }
    var BK = grp('bk'), BL = grp('bl'), bills = [], books = [];
    Object.keys(BL).forEach(function (o) { var L = BL[o], last = L[L.length - 1], wf = null; L.forEach(function (x) { if (x.f && x.f.it) wf = x; }); if (!wf) return;
      var q = qOf(wf, it); if (!(q > 0)) return; var f = wf.f || {};
      bills.push({ o: o, t: L[0].t, n: last.n || wf.n, q: q, del: /^🗑️/.test(last.x || ''), no: f.cust_bill_no || f.bill_no || f.invoice_no || '', src: String(f.source_order_id || f.advance_order_id || f.sourceAdvanceOrderId || ''), i: wf.i, used: 0 }); });
    Object.keys(BK).forEach(function (o) { var L = BK[o], last = L[L.length - 1], wf = null; L.forEach(function (x) { if (x.f && x.f.it) wf = x; }); if (!wf) return;
      var q = qOf(wf, it); if (!(q > 0)) return;
      /* 📅 HD#420 (مالک کا حکم — «سٹاک ختم تھا تو بکنگ کیسے ہو گئی؟»): بکنگ کا اصل وقت آرڈر کا createdAt (ریکارڈر کی آج کی پہلی لائن نہیں) —
         پچھلے دن (صبح 4 بجے سے پہلے) کی بغیر بل بکنگ آج کا مال نہیں روکتی (FM#626 / SM#373)، اور «مال بک نہیں / مال چھوڑا / بکنگ ختم» والی بھی؛ ان کا مال «باقی» سے نہیں کٹتا */
      var ct = Date.parse((wf.f && wf.f.createdAt) || '') || L[0].t, hold = true;
      L.forEach(function (x) { var tx = x.x || ''; if (/مال بک نہیں|مال چھوڑا|بکنگ ختم/.test(tx)) hold = false; else if (/مال پھر روکا/.test(tx)) hold = true; });
      books.push({ o: o, id: o.replace(/^o/, ''), t: Math.min(ct, L[0].t), ct: ct, old: bizDay(ct) !== bizDay(L[0].t), hold: hold, n: last.n || wf.n, q: q, del: /حذف/.test(last.x || '') && !/بل/.test(last.x || ''), by: (wf.f && (wf.f.employeeName || wf.f.by)) || wf.u || '', i: wf.i }); });
    /* 🧾 HD#421 (مالک کا حکم — «کل والے بغیر بل آرڈر لسٹ میں کہیں نظر نہ آئیں، وہ صرف ایپ کے نیلے ڈبے میں؛ آج کا سٹاک کا سفر صاف»):
       پچھلے دن کی بکنگ کھاتے سے مکمل باہر (اس کا بل آج بنا ہو تو صرف بل کی لائن، کیونکہ آج کا مال وہی کاٹتا ہے)۔ */
    books = books.filter(function (b) { return !b.old; });
    books.sort(function (a, b) { return a.t - b.t; });
    books.forEach(function (b) { if (b.del) return;
      var m = bills.filter(function (x) { return !x.used && !x.del && x.src && x.src === b.id; })[0]
        || bills.filter(function (x) { return !x.used && !x.del && N(x.n) === N(b.n) && x.t >= b.t - 3e5; }).sort(function (x, y) { return x.t - y.t; })[0];
      if (m) { m.used = 1; b.bill = m; } });
    /* 🧾 HD#421: «باقی» اب اندازے کا حساب نہیں — ریکارڈر کی اپنی سٹاک لائنیں (اصل سٹاک، پہلے → بعد) — HD#422: لفظ «ایپ» نہیں، «آزاد مال» کی جگہ «بچا ہوا سٹاک»، ہر خانے کی لکیریں قطار میں؛ آزاد مال = ایپ کا سٹاک − آج کی کھلی بکنگ */
    var rows = books.map(function (b) { return { t: b.t, b: b }; }).concat(bills.filter(function (x) { return !x.used && !x.del; }).map(function (x) { return { t: x.t, s: x }; }))
      .concat(st.map(function (e) { return { t: e.t, st: e }; }))
      .sort(function (a, c) { return a.t - c.t || (a.st ? 1 : 0) - (c.st ? 1 : 0); });
    return { open: open, close: close, inq: inq, pool: open != null ? Math.round((open + inq) * 100) / 100 : null, rows: rows, books: books, bills: bills, multi: multi };
  }
  /* 🚨 HD#425: کھاتے کی قطاریں + ہر گڑبڑ کی جگہ (id = lde<n>) — ldHTML بھی اور scan (اوپر والا پاپ اپ) بھی یہی */
  function billBadI(i) { var e = null; LG.D.forEach(function (x) { if (x.i === i) e = x; }); return e ? billBad(e) : ''; }
  function ldRun(it) {
    var c = ldCalc(it), R = { c: c, h: '', errs: [], tb: 0, tbl: 0, tpend: 0, tdir: 0 };
    var stk = c.open, pend = 0, rel = [], neg = false;
    function relTo(t) { rel = rel.filter(function (x) { if (x.t <= t) { pend = Math.round((pend - x.q) * 100) / 100; return false; } return true; }); }
    function fv() { return stk == null ? null : Math.round((stk - pend) * 100) / 100; }
    function freeTxt() { var f = fv(); if (f == null) return '—'; return '<span class="' + (f < 0 ? 'ldno' : '') + '">' + nf(f) + '</span>'; }
    function negWhy() { var f = fv(); if (f == null) return ''; if (f < -0.001) { if (!neg) { neg = true; return 'بکنگ سٹاک سے زیادہ — بچا ہوا سٹاک ' + nf(f) + ' (منفی)'; } } else neg = false; return ''; }
    function row(cls, html, why, bm) { var id = ''; if (why) { id = 'lde' + R.errs.length; R.errs.push({ id: id, why: why, bm: bm }); }
      R.h += '<tr' + (id ? ' id="' + id + '"' : '') + ' class="' + cls + (why ? ' lderr' : '') + '">' + html.replace('<!--W-->', why ? '<span class="lderw">🚨 ' + E(why) + '</span>' : '') + '</tr>'; }
    c.rows.forEach(function (r) {
      relTo(r.t);
      var tm = (c.multi ? dmy(r.t) + ' ' : '') + hm(r.t).slice(0, 5);
      if (r.st) { var e = r.st, a = +e.f.a, bb = +e.f.b, why = String(e.x || '').split(' · بکنگ')[0].split(' — ').slice(1).join(' — ');
        stk = a; var w1 = negWhy();
        row('lds', '<td>📦 سٹاک ' + nf(bb) + ' → <b>' + nf(a) + '</b><small>' + tm + (why ? ' · ' + E(why) : '') + (e.sk === 'sync' ? ' · ☁️ دوسرا فون' : '') + '</small><!--W--></td><td class="n">—</td><td class="n">' + freeTxt() + '</td><td>' + (a <= 0 ? '<span class="ldok">✅ سٹاک صفر</span>' : '') + '</td>',
          e.w ? 'سٹاک بغیر بل / چالان بدلا (' + nf(a - bb) + ')' : w1);
        return; }
      if (r.b) { var b = r.b;
        if (b.del || !b.hold) { row('ldx', '<td>' + E(b.n) + '<small>' + tm + '</small></td><td class="n"><s>' + nf(b.q) + '</s></td><td class="n">' + freeTxt() + '</td><td>' + (b.del ? '🗑️ بکنگ حذف' : '🧹 بکنگ ختم') + '</td>', ''); return; }
        R.tb += b.q; pend = Math.round((pend + b.q) * 100) / 100;
        var bs, w2 = negWhy();
        if (b.bill) { rel.push({ t: b.bill.t, q: b.q }); R.tbl += b.bill.q; bs = '<span class="ldok ldlink" data-r="ldb" data-i="' + E(b.bill.i) + '">✅ بل بن گیا' + (b.bill.no ? ' #' + E(b.bill.no) : '') + ' 👆</span>' + (b.bill.q !== b.q ? '<small>بل میں ' + nf(b.bill.q) + '</small>' : '') + '<small>' + (c.multi ? dmy(b.bill.t) + ' ' : '') + hm(b.bill.t).slice(0, 5) + '</small>';
          if (!w2 && Math.abs(b.bill.q - b.q) > 0.001) w2 = 'بل میں ' + nf(b.bill.q) + ' مگر بکنگ ' + nf(b.q) + ' — فرق ' + nf(b.bill.q - b.q);
          if (!w2) { var m1 = billBadI(b.bill.i); if (m1) { w2 = 'بل کی جمع تفریق: ' + m1; var bm2 = 1; } } }
        else { R.tpend += b.q; bs = '<span class="ldno">❓ ابھی بل نہیں بنا</span>'; }
        row('', '<td>' + E(b.n) + '<small>' + tm + (b.by ? ' · ' + E(b.by) : '') + '</small><!--W--></td><td class="n">' + nf(b.q) + '</td><td class="n">' + freeTxt() + '</td><td>' + bs + '</td>', w2, bm2);
      } else { var s = r.s; R.tdir += s.q; R.tbl += s.q; var m2 = billBadI(s.i);
        row('ldd', '<td>' + E(s.n) + '<small>' + tm + ' · بغیر بکنگ</small><!--W--></td><td class="n">—</td><td class="n">' + freeTxt() + '</td><td><span class="ldok ldlink" data-r="ldb" data-i="' + E(s.i) + '">🧾 سیدھا بل ' + nf(s.q) + (s.no ? ' #' + E(s.no) : '') + ' 👆</span></td>', m2 ? 'بل کی جمع تفریق: ' + m2 : '', 1); }
    });
    relTo(Infinity); R.stk = stk;
    if (!c.multi && LG.rng !== '0' && stk != null && stk > 0.001 && !R.tpend) R.errs.push({ id: 'lde-end', why: 'بچا ہوا سٹاک ' + nf(stk) + ' چوکیدارے کو نہیں گیا' });
    return R;
  }
  function ldHTML() {
    var its = ldItems(), it = LG.item && its.some(function (x) { return x.k === LG.item; }) ? LG.item : (its[0] ? its[0].k : '');
    LG.item = it;
    var RN = { '0': 'آج', '1': 'کل', '2': 'پرسوں' };   /* 🗑️ HD#426: 7 دن / مہینہ ختم — کلاؤڈ میں صرف 3 دن */
    if (!RN[LG.rng]) LG.rng = '0';
    var h = '<h3>📊 چیز وار کھاتہ</h3><div class="rcsub">' + E(RA[F.app].name) + ' · ہر بکنگ کتنی، کتنا مال باقی، اور بل بنا یا نہیں</div>'
      + '<div class="rcfl" style="margin:6px 0"><select data-lg="rng">' + Object.keys(RN).map(function (k) { return '<option value="' + k + '"' + (k === LG.rng ? ' selected' : '') + '>' + RN[k] + '</option>'; }).join('') + '</select>'
      + '<select data-lg="item">' + (its.length ? its.map(function (x) { return '<option value="' + E(x.k) + '"' + (x.k === it ? ' selected' : '') + '>' + E(x.n) + '</option>'; }).join('') : '<option value="">— کوئی چیز نہیں —</option>') + '</select></div>';
    if (!it) return h + '<div class="rcem">اس دن / مدت میں کوئی بکنگ یا بل ریکارڈ میں نہیں۔</div>';
    var nm = (its.filter(function (x) { return x.k === it; })[0] || {}).n || it; LG.hiN = nm;
    var R = ldRun(it), c = R.c;
    /* 🚨 HD#425: اوپر لال پاپ اپ — دبائیں تو اگلی لال قطار؛ دوسری چیزیں جن میں گڑبڑ ہے، ان پر دبائیں تو وہی چیز کھلے */
    var oth = []; its.forEach(function (x) { if (x.k === it) return; var q = ldRun(x.k); if (q.errs.length) oth.push({ k: x.k, n: x.n, c: q.errs.length }); });
    if (R.errs.length || oth.length) h += '<div class="rcerr' + (R.errs.length ? '' : ' ok') + '"' + (R.errs.length ? ' data-r="lgo"' : '') + '>' + (R.errs.length ? '🚨 «' + E(nm) + '» میں ' + R.errs.length + ' گڑبڑ — دبائیں، سیدھا وہاں ⬇️<br><span class="ec" data-r="lgo">' + E(R.errs[0].why) + '</span>' : '✅ «' + E(nm) + '» ٹھیک')
      + (oth.length ? '<br><small>دوسری چیزیں جن میں گڑبڑ:</small> ' + oth.slice(0, 15).map(function (x) { return '<span class="ec" data-r="lit" data-k="' + E(x.k) + '">' + E(x.n) + ' (' + x.c + ')</span>'; }).join('') : '') + '</div>';
    h += '<div class="ldtop"><div class="ldn">🥬 ' + E(nm) + ' <small>(' + RN[LG.rng] + ')</small></div>'
      + '<div class="ldbig">📦 کل سٹاک: <b>' + (c.pool != null ? nf(c.pool) : '—') + '</b></div>'
      + '<div class="rcsub">' + (c.open != null ? 'شروع میں ' + nf(c.open) : 'شروع کا سٹاک ریکارڈ میں نہیں') + (c.inq ? ' + آمد (چالان) ' + nf(c.inq) : '') + (c.close != null ? ' · آخر میں سٹاک ' + nf(c.close) : '') + '</div></div>';
    if (c.multi) {
      var S = {}; c.rows.forEach(function (r) { if (r.st) return; var x = r.b || r.s, k = N(x.n); S[k] = S[k] || { n: x.n, bk: 0, bl: 0, pd: 0 };
        if (r.b) { if (r.b.del) return; S[k].bk += r.b.q; if (r.b.bill) S[k].bl += r.b.bill.q; else S[k].pd += r.b.q; } else S[k].bl += r.s.q; });
      h += '<h4 style="margin:10px 0 4px">👥 گاہک وار خلاصہ</h4><table class="ldt"><tr><th>گاہک</th><th>بکنگ</th><th>بل بنا</th><th>بل باقی</th></tr>'
        + Object.keys(S).sort(function (a, b) { return (S[b].bk + S[b].bl) - (S[a].bk + S[a].bl); }).map(function (k) { var s = S[k]; return '<tr><td>' + E(s.n) + '</td><td class="n">' + nf(s.bk) + '</td><td class="n">' + nf(s.bl) + '</td><td class="n' + (s.pd ? ' ldno' : '') + '">' + (s.pd ? nf(s.pd) : '✓') + '</td></tr>'; }).join('') + '</table>';
      h += '<h4 style="margin:12px 0 4px">📋 دن وار تفصیل</h4>';
    }
    h += '<table class="ldt"><tr><th>گاہک / سٹاک</th><th>بک</th><th>بچا ہوا سٹاک</th><th>بل</th></tr>' + R.h + '</table>';
    var stk = R.stk, endBad = R.errs.some(function (x) { return x.id === 'lde-end'; });
    h += '<div class="ldsum"' + (endBad ? ' id="lde-end" style="background:#fee2e2;border:2px solid #dc2626"' : '') + '><div>📋 آج کی بکنگ: <b>' + nf(R.tb) + '</b></div><div>🧾 بل بنے: <b>' + nf(R.tbl) + '</b>' + (R.tdir ? ' (بغیر بکنگ ' + nf(R.tdir) + ')' : '') + '</div>'
      + '<div class="' + (R.tpend ? 'ldno' : 'ldok') + '">' + (R.tpend ? '❓ بل باقی: <b>' + nf(R.tpend) + '</b>' : '✅ سب بکنگ کے بل بن گئے') + '</div>'
      + (stk != null ? '<div>📦 بچا ہوا سٹاک: <b class="' + (stk > 0 && !R.tpend ? 'ldno' : '') + '">' + nf(stk) + '</b>' + (stk > 0 && !R.tpend ? ' — 🧹 ابھی چوکیدارے کو نہیں گیا' : stk <= 0 ? ' ✅' : '') + '</div>' : '') + (endBad ? '<span class="lderw">🚨 پرانا دن — بچا ہوا سٹاک چوکیدارے کو جانا چاہیے تھا</span>' : '') + '</div>';
    if (!c.rows.length) h += '<div class="rcem">اس مدت میں اس چیز کی کوئی بکنگ یا بل نہیں۔</div>';
    return h;
  }
  async function ledOpen(jump) {
    modal('<div class="rcem">⏳ بلیک باکس سے ریکارڈ آ رہا ہے…</div>');
    try { await ldLoad(); LG.ei = -1; modal(ldHTML()); if (jump) setTimeout(function () { ldJump(1); }, 80); } catch (e) { modal('<div class="rcbad">' + E(e.message) + '</div>'); }
  }
  function modal(html) {
    var o = $('#recSh'), m = $('.rcmd', o); if (!m) { m = document.createElement('div'); m.className = 'rcmd'; o.appendChild(m); }
    m.innerHTML = '<div class="rcmt"><button data-r="mx">→ واپس</button><button data-r="mp">🖨️ پرنٹ / PDF</button></div><div class="rcpp">' + html + '</div>'; m.scrollTop = 0;
  }
  /* HD#416 (مالک کا حکم): فون کا «پیچھے» بٹن بھی ریکارڈر بند کر کے ہیلپ ڈیسک پر لائے */
  var pushed = false;
  function close(fromPop) { clearInterval(timer); var o = $('#recSh'); if (o) o.remove(); if (pushed && fromPop !== true) { pushed = false; try { history.back(); } catch (e) {} } pushed = false; }
  window.addEventListener('popstate', function () { if ($('#recSh')) close(true); });
  window.recOpen = function (app, opt) { F.app = app && RA[app] ? app : F.app; if (F.app === 'AIO') F.snap = (opt && +opt.no) || 0; var m0 = $('#recSh .rcmd'); if (m0) m0.remove(); if (!$('#recSh') && !pushed) { try { history.pushState({ pbtrec: 1 }, ''); pushed = true; } catch (e) {} } shell(); refresh(true); clearInterval(timer); timer = setInterval(function () { if ($('#recSh') && !document.hidden && F.day === 0) refresh(false); }, 20000); };
})();
