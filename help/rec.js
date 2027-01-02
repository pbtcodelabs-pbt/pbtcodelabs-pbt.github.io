/* 📼 HD#412 (مالک کا حکم، 16 دسمبر 2026 — ہیلپ ڈیسک #704): «ریکارڈر» — فروٹ منڈی (اور بعد میں سبزی منڈی) کی ہر حرکت لائیو۔
   ریکارڈ ایپ کے اپنے مالک کی فائربیس میں ہے (FM: fm-saddam-mandi → shopData/rec_<YYYYMMDD>_<HH>، خانہ L = JSON لائنیں) — ہمارے سرور پر نہیں۔
   یہاں صرف پڑھنا: اسی فائربیس کے ڈویلپر اکاؤنٹ سے ایک بار لاگ اِن (ای میل / پاس ورڈ کہیں محفوظ نہیں — صرف refresh token اسی فون میں `pbthd_rec_<ایپ>`)۔
   چھانٹی: دن، وقت (سے / تک)، چیز / گاہک / بل، بندہ، قسم، صرف مشکوک؛ ہر 20 سیکنڈ تازہ۔ لائن کے خانے: FM کی CLAUDE.md «📼 ریکارڈر»۔ */
(function () {
  'use strict';
  var RA = {
    FM: { name: 'فروٹ منڈی', project: 'fm-saddam-mandi', key: 'AIzaSyAMmL3RfVrS6ff95rz18WKxRU265lKv3gE', spd: { v: 'FM#709', t: 1798858153000 } },   /* ⏱️ HD#595: spd = رفتار کا نگران کس ورژن سے، کب لائیو ہوا؛ کسی اور ایپ میں نگران لگے تو اسی طرح spd جوڑیں، سپیڈ میٹر خود آ جائے گا */
    SM: { name: 'سبزی منڈی', project: 'sabzi-mandi-143e6', key: 'AIzaSyAfvu0JOHGgNzp9HEcRpCnE40jSN2X2n7w' },   /* HD#413: SM#367 سے */
    AIO: { name: 'AIO POS', srv: 1 }   /* 📼 HD#432 / AIO#313: ہمارے سرور /bbox سے — ہیلپ ڈیسک کا مالک والا لاگ اِن، الگ پاس ورڈ نہیں */
  };
  var KN = { st: '📦 سٹاک', ch: '📥 چالان', bk: '📋 بکنگ', bl: '🧾 بل', py: '💵 وصولی / ادائیگی', cu: '👥 گاہک', sp: '🚚 بیوپاری', cp: '🛒 نقد خریداری', ex: '💸 خرچہ', pb: '📝 منظوری والا بل', rc: '📒 ریکوری', pr: '🥬 سبزی / ریٹ', us: '🔑 ملازم / لاگ اِن', bb: '⛔ بل رکا', al: '⚠️ گڑبڑ', dy: '🌙 دن کا ملاپ', 'رفتار': '⏱️ سست صفحہ' };   /* HD#415: FM#622 / SM#368 کی نئی قسمیں */
  var RL = { admin: 'ایڈمن', salesman: 'سیلزمین', munshi: 'منشی' };
  /* 👤 HD#484 (مالک کا حکم، FM#649): کس نے کیا — فروٹ منڈی میں سیلزمین = «منشی»؛ دوسرے فون سے آئی لائن پر اصل کرنے والا (by) + کس کے فون پر پہنچا */
  function rl(r) { try { if (F && F.app === 'FM' && (r === 'salesman' || r === 'employee')) return 'منشی'; } catch (x) {} return RL[r] || r; }
  function whr(e) {
    var me = (e.r ? rl(e.r) + ' ' : '') + (e.u || '—');
    if (e.sk !== 'sync') return '👤 ' + me + ' نے کیا';
    var f = e.f || {}, by = e.by || f.by || f.sold_by || f.employeeName || f.salesman_name || f.submitted_by || f.rateBy || '';
    return (by ? '👤 ' + (e.br ? rl(e.br) + ' ' : '') + by + ' نے کیا — ' : '') + '☁️ دوسرے فون سے آیا (' + me + ' کے فون پر)';
  }
  var SK = { sync: '☁️ دوسرا فون', heal: '🛠️ ایپ کی درستی', auto: '⚙️ پس منظر' };
  /* 👥 HD#470 (مالک کا حکم، 20 دسمبر 2026 — ہیلپ ڈیسک #819، PBT-PLAN 5ذ): بلیک باکس نئے سرے سے — گاہک کی بنیاد پر، ایپ جیسا صاف۔
     F.k = '@' گاہکوں کی فہرست (F.cu = چنا ہوا گاہک، F.ct = اس کا ٹیب)؛ باقی F.k قسم کے بٹن۔ F.day = 9 → آج + کل + پرسوں اکٹھے۔
     SEQ: ہر لوڈ کا نمبر — ایپ / دن بدلنے پر پرانا جواب پھینکا جاتا ہے (پرانا busy والا طریقہ نیا لوڈ چھوڑ دیتا تھا اور دوسری ایپ کا ڈیٹا آ جاتا تھا)۔ */
  var F = { app: 'FM', day: 0, q: '', who: '', k: '@', from: '', to: '', o: '', on: '', cu: '', ct: '' }, DATA = [], timer = 0, SEQ = 0, LIVE = 0;
  function $(s, r) { return (r || document).querySelector(s); }
  function E(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(t) { var d = new Date(t); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function hm(t) { var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }
  function tk(a) { try { return JSON.parse(localStorage.getItem('pbthd_rec_' + a) || 'null'); } catch (e) { return null; } }
  function tkSet(a, v) { try { if (v) localStorage.setItem('pbthd_rec_' + a, JSON.stringify(v)); else localStorage.removeItem('pbthd_rec_' + a); } catch (e) {} }
  /* 🗜️ HD#561 (28 دسمبر 2026): FM / SM 150KB سے بڑی گاہکوں / بیوپاریوں کی فہرست دبا کر رکھتی ہیں (\u0002Y، ایپ کا _czPack)۔ یہاں کھولنے والا روپ وہی _czUnpack؛ عام JSON ویسے ہی گزرتا ہے۔ */
  var CZA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function lzUnpack(z){
    let pos = 0, buf = 0, blen = 0;
    const get = w => { let v = 0; while(w > 0){ if(blen === 0){ if(pos >= z.length) throw new Error('lz eof'); buf = z.charCodeAt(pos++) - 32; blen = 15; } const n = w < blen ? w : blen; blen -= n; w -= n; v = v * Math.pow(2, n) + ((buf >>> blen) & ((1 << n) - 1)); } return v; };
    const d = [null, null], out = []; let prev = null;
    for(;;){
      const nx = d.length + (prev !== null ? 1 : 0); let b = 1; while((1 << b) <= nx) b++;
      const k = get(b);
      if(k === 1) break;
      if(k === 0){ const c = String.fromCharCode(get(16)); if(prev !== null) d.push(prev + c); d.push(c); out.push(c); prev = null; continue; }
      let e;
      if(k < d.length) e = d[k]; else if(k === d.length && prev !== null) e = prev + prev[0]; else throw new Error('lz bad');
      if(prev !== null) d.push(prev + e[0]);
      out.push(e); prev = e;
    }
    return out.join('');
  }
  function cz64to15(t, n) {
    var out = [], buf = 0, bl = 0;
    for (var i = 0; i < t.length && out.length < n; i++) { buf = (buf << 6) | CZA.indexOf(t[i]); bl += 6; if (bl >= 15) { bl -= 15; out.push(String.fromCharCode(((buf >>> bl) & 0x7fff) + 32)); } buf &= (1 << bl) - 1; }
    return out.join('');
  }
  function czText(v) { return v && v.charCodeAt(0) === 2 && v[1] === 'Y' ? v.slice(2).split('.').map(function (c) { var i = c.indexOf(':'); return lzUnpack(cz64to15(c.slice(i + 1), +c.slice(0, i))); }).join('') : v; }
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
  function shopSet(v) { try { if (v) { localStorage.setItem('pbthd_rec_SMshop', JSON.stringify(v)); shopsRem(v); } else localStorage.removeItem('pbthd_rec_SMshop'); } catch (e) {} }
  /* 🏪 HD#473 (مالک کا حکم، 21 دسمبر 2026 — «کوڈ ایک دفعہ لگانا پڑے گا یا ہر دفعہ؟»): ایک بار کھولی ہر دکان اسی فون میں یاد (pbthd_rec_SMshops) —
     اگلی بار بس اس کا بٹن دبائیں، کوڈ دوبارہ نہیں۔ «بدلیں» سے صرف چنی ہوئی دکان ہٹتی ہے، یاد والی فہرست نہیں۔ */
  function shopsAll() { try { var a = JSON.parse(localStorage.getItem('pbthd_rec_SMshops') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function shopsRem(v) { var a = shopsAll().filter(function (x) { return x && x.p !== v.p; }); a.unshift({ p: v.p, n: v.n, at: Date.now() }); try { localStorage.setItem('pbthd_rec_SMshops', JSON.stringify(a.slice(0, 40))); } catch (e) {} }
  function shopsDel(pth) { try { localStorage.setItem('pbthd_rec_SMshops', JSON.stringify(shopsAll().filter(function (x) { return x.p !== pth; }))); } catch (e) {} }
  /* HD#473: ایپ کوڈ «ABCD-EFGH» دکھاتی ہے — پہلے بیچ کی لکیر والا کوڈ رد ہو جاتا تھا (بغیر بتائے)۔ اب موبائل + کوڈ کسی بھی شکل میں، یا ایپ کا پورا «شیئر» والا پیغام چسپاں */
  function spParse(t) {
    t = String(t || '').replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x660; }).replace(/[\u06F0-\u06F9]/g, function (d) { return d.charCodeAt(0) - 0x6F0; });
    var u = t.replace(/(\d)[\s-](?=\d)/g, '$1'), mm = /موبائل[^0-9+]*\+?(\d{10,13})/.exec(u) || /\+?(\d{10,13})/.exec(u); if (!mm) return null;
    var mob = mm[1];   /* ایپ کا رجسٹر نمبر جیسا لکھا ہے ویسا (registry/<موبائل>) — بدلنا نہیں */
    var rest = u.replace(mm[0], ' '), cm = /کوڈ[^A-Za-z0-9]*([A-Za-z0-9]{4})\s*-?\s*([A-Za-z0-9]{4})/.exec(rest) || /\b([A-Za-z2-9]{4})\s*-\s*([A-Za-z2-9]{4})\b/.exec(rest) || /\b([A-Za-z2-9]{4})([A-Za-z2-9]{4})\b/.exec(rest);
    if (!cm) return null;
    return { mob: mob, code: (cm[1] + cm[2]).toUpperCase() };
  }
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
    var ds = F.day === 9 ? [0, 1, 2] : [F.day], all = [], live = 0;
    for (var i = 0; i < ds.length; i++) { var g = await srv({ act: 'get', shop: sh.s, day: ds[i] }); if (g === null) return null; live = live || g.live; all = all.concat(g.L || []); }
    F.aio = { live: live }; return uniq(pj(all));
  }
  function uniq(L) { var s = {}; return L.filter(function (e) { if (s[e.i]) return false; s[e.i] = 1; return true; }); }
  async function aioPick(my) {
    var o = shell(), ls = $('[data-r="ls"]', o); $('[data-r="st"]', o).textContent = ''; $('[data-r="er"]', o).innerHTML = ''; o.classList.remove('rcbadH');
    ls.innerHTML = '<div class="rcem">⏳ دکانیں آ رہی ہیں…</div>';
    var j = null, er = '';
    try { j = await srv({ act: 'list' }); } catch (e) { er = e.message; }
    if (my && my !== SEQ) return;   /* HD#470: اس دوران ایپ بدل گئی */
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
  /* 📦 HD#476 (کالی پٹی پر «ڈبے ناپے جا رہے ہیں…» رکا رہتا تھا): (1) لاگ اِن / دکان نہ ملنے پر bxMeasure خالی لوٹتا — نہ ڈبے نہ غلطی →
     bxStrip میں R.filter ٹوٹتا اور پرانا «ناپے جا رہے» لکھا رہ جاتا؛ اب صاف غلطی۔ (2) fetch کا کوئی وقت نہیں تھا — اب ہر صفحہ 90 سیکنڈ،
     4 منٹ سے پرانا busy خود چھوٹتا ہے۔ (3) فروٹ منڈی کے بڑے ڈبے 40 کے صفحے میں دسیوں MB ایک ساتھ — اب 8 کا صفحہ اور پٹی پر گنتی «… 24 ڈبے · 9.3 MB»۔ */
  async function bxMeasure(a, prog) {
    var c = RA[a], tok = await token(a); if (!tok) throw new Error('لاگ اِن پرانا ہو گیا — اوپر دوبارہ لاگ اِن کریں');
    var sp = a === 'SM' ? (shopGet() || {}).p : 'shopData/'; if (!sp) throw new Error('پہلے دکان چنیں');
    var col = sp.replace(/\/+$/, ''), out = [], pt = '', n = 0, tb = 0;
    do {
      var ac = typeof AbortController === 'function' ? new AbortController() : null, tm = ac && setTimeout(function () { ac.abort(); }, 9e4), r, j;
      try {
        r = await fetch('https://firestore.googleapis.com/v1/projects/' + c.project + '/databases/(default)/documents/' + col + '?pageSize=8' + (pt ? '&pageToken=' + encodeURIComponent(pt) : '') + '&key=' + c.key, { headers: { Authorization: 'Bearer ' + tok }, cache: 'no-store', signal: ac ? ac.signal : undefined });
        if (!r.ok) throw new Error('HTTP ' + r.status + (r.status === 403 ? ' — اس اکاؤنٹ کو اجازت نہیں' : ''));
        j = await r.json();
      } catch (e) { throw e && e.name === 'AbortError' ? new Error('نیٹ بہت آہستہ — 90 سیکنڈ میں جواب نہیں آیا') : e; } finally { if (tm) clearTimeout(tm); }
      (j.documents || []).forEach(function (d) { var rel = d.name.split('/documents/')[1], b = bns(rel) + bfs(d.fields || {}) + 32;
        tb += b; out.push({ id: rel.split('/').pop(), name: d.name, b: b, p: b * 100 / BXL, u: Date.parse(d.updateTime) || 0, rec: /^rec_/.test(rel.split('/').pop()) }); });
      pt = j.nextPageToken || ''; n++; if (prog) prog(out.length, tb);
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
    if (!B || B.busy && !B.rows) { s.classList.remove('bxm'); s.innerHTML = '<span class="bxin">📦 ' + E(RA[F.app].name) + ' کے کلاؤڈ ڈبے ناپے جا رہے ہیں…' + (B && B.pn ? ' ' + B.pn + ' ڈبے · ' + (B.pb / 1048576).toFixed(1) + ' MB' : '') + '</span>'; return; }
    if (!B.rows) { s.classList.remove('bxm'); s.innerHTML = '<span class="bxin" style="color:#b91c1c">📦 ڈبے نہیں ناپے جا سکے' + (B.err ? ': ' + E(B.err) : '') + ' — دوبارہ کے لیے دبائیں</span>'; return; }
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
    var B = BX[k] || (BX[k] = {}); if (B.busy && Date.now() - B.t0 > 24e4) B.busy = false;
    if (B.busy || (!force && B.rows && Date.now() - B.at < 15 * 6e4)) { bxStrip(); return; }
    var my = B.t0 = Date.now(); B.busy = true; B.pn = 0; B.pb = 0; bxStrip();
    try { var R = await bxMeasure(a, function (n, b) { if (B.t0 !== my) return; B.pn = n; B.pb = b; if (F.app === a && bxKey() === k) bxStrip(); }); if (B.t0 !== my) return; B.rows = R; B.at = Date.now(); B.err = ''; }
    catch (e) { if (B.t0 !== my) return; B.err = (e && e.message) || 'نامعلوم غلطی'; }
    B.busy = false; if (F.app === a && bxKey() === k) bxStrip();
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
      /* 🔍 HD#475: فلٹر لگ گیا تو اوپر کے سب بٹن چھپ کر پورا صفحہ لائنوں کا */
      + '#recSh .rcfb{display:flex;gap:6px;padding:4px 10px 0}#recSh .rcfb:empty{display:none}#recSh .rcfb button{flex:1;border:0;border-radius:10px;padding:7px 6px;font:inherit;font-size:14px;font-weight:800;cursor:pointer}#recSh .rcfb .fo{background:#e0e7ff;color:#1e3a8a}#recSh .rcfb .ai{background:#7c3aed;color:#fff}'
      + '#recSh.rcfoc .rcap,#recSh.rcfoc .rcbx,#recSh.rcfoc .rckt,#recSh.rcfoc .rcfl,#recSh.rcfoc .rcst,#recSh.rcfoc [data-r=er],#recSh.rcfoc .rcob,#recSh.rcfoc .rcgb{display:none!important}#recSh.rcfoc .rchd{padding-top:4px;padding-bottom:4px}'
      + '#recSh .rcln{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:8px 10px;margin:6px 0;font-size:14px;line-height:1.9;word-break:break-word}'
      + '#recSh .rcln.rcw{background:#fecaca;border:2px solid #dc2626;border-right:8px solid #b91c1c;color:#7f1d1d}#recSh .rcln.rcw b{color:#991b1b}#recSh .rcln .rcm{font-size:12px;color:#64748b}'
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
      /* 👥 HD#470: گاہک بنیاد — قسم کے بٹن، گاہکوں کی فہرست، تھرمل بل، کھاتہ، 🗑️ مٹا / ↩️ واپس */
      + '#recSh .rckt{display:flex;gap:6px;padding:8px 10px 0;overflow-x:auto;scrollbar-width:thin}#recSh .rckt button{flex:0 0 auto;border:1.5px solid #cbd5e1;background:#fff;color:#334155;border-radius:999px;padding:4px 12px;font:inherit;font-size:14px!important;font-weight:700;cursor:pointer;white-space:nowrap}#recSh .rckt button.on{background:#1e3a8a;border-color:#1e3a8a;color:#fff}'
      + '#recSh.rccu .rcnc{display:none}#recSh .rcfl{grid-template-columns:repeat(auto-fit,minmax(100px,1fr))}#recSh .rcfl .rccs{grid-column:1/-1;order:-1}#recSh.rccu .rcfl{grid-template-columns:92px 1fr auto}'
      /* ⏱️ HD#595 */
      + '#recSh.rcspd .rcfl,#recSh.rcspd .rcfb,#recSh.rcspd .rcgb,#recSh.rcspd .rcfc,#recSh.rcspd .rcob,#recSh.rcspd [data-r="er"]{display:none!important}'
      + '#recSh .spf{font-size:13px;line-height:1.9;background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:4px 10px;margin:2px 0 6px}#recSh .spf .n{color:#b91c1c;font-weight:800}#recSh .spf .y{color:#15803d;font-weight:800}'
      + '#recSh .spt{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 6px}#recSh .spt button{border:1.5px solid #cbd5e1;background:#fff;color:#334155;border-radius:999px;padding:2px 11px;font:inherit;font-size:14px!important;font-weight:700;cursor:pointer}#recSh .spt button.on{background:#1e3a8a;border-color:#1e3a8a;color:#fff}#recSh .spt .go{background:#166534;border-color:#166534;color:#fff}'
      + '#recSh .spr{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid #e2e8f0;border-right:6px solid #f59e0b;border-radius:10px;padding:5px 10px;margin:5px 0;line-height:1.8}#recSh .spr.hi{border-right-color:#dc2626}#recSh .spr .s{flex:0 0 58px;text-align:center;font:900 20px/1.2 Arial,sans-serif;color:#b45309}#recSh .spr.hi .s{color:#b91c1c}#recSh .spr .s small{display:block;font-size:11.5px;font-weight:700;line-height:1.7;font-family:"Noori","Jameel Noori Nastaleeq","Noto Nastaliq Urdu",serif;color:#64748b}#recSh .spr .t{flex:1;min-width:0;overflow-wrap:anywhere}#recSh .spr .t small{display:block;color:#475569;font-size:12.5px}'
      + '#recSh .sph{font-weight:900;color:#1e3a8a;margin:8px 0 2px}'
      /* 🎨 HD#474 */
      + '#recSh .rccsb{display:flex;align-items:center;gap:8px;width:100%;border:2px solid #1e3a8a;background:linear-gradient(135deg,#eff6ff,#e0e7ff);color:#1e3a8a;border-radius:12px;padding:8px 12px;font:inherit;font-size:15px!important;font-weight:800;cursor:pointer;text-align:right}#recSh .rccsb .t{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#recSh .rccsb.on{background:linear-gradient(135deg,#1e3a8a,#312e81);color:#fff}'
      + '#recSh .rcx{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;border-radius:50%;background:#dc2626;color:#fff;font-size:12px;font-weight:900;cursor:pointer;margin-inline-start:4px}'
      + '#recSh .rccsp{position:absolute;inset:0;z-index:7;background:rgba(15,23,42,.55);display:flex;justify-content:center;align-items:flex-start;padding:10px}#recSh .rccsi{background:#fff;width:100%;max-width:480px;max-height:calc(100% - 20px);border-radius:16px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.3)}'
      + '#recSh .rccsi .hd{display:flex;align-items:center;gap:8px;background:linear-gradient(135deg,#1e3a8a,#0f766e);color:#fff;padding:8px 12px}#recSh .rccsi .hd b{flex:1;font-size:16px}#recSh .rccsi .hd button{border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:50%;width:32px;height:32px;cursor:pointer}'
      + '#recSh .rccsi input{margin:6px 8px;padding:7px 10px;border:1px solid #cbd5e1;border-radius:10px;font:inherit;font-size:14px}#recSh .rccsi .ls{overflow-y:auto;padding:0 6px 8px}#recSh .rccsi .gh{position:sticky;top:0;z-index:1;background:#0f766e;color:#fff;font-weight:900;font-size:13px;padding:3px 10px;border-radius:8px;margin:6px 0 2px}#recSh .rccsi .gh.s{background:#c2410c}#recSh .rccsi .gh small{font-weight:400;opacity:.85}'
      + '#recSh button.rccso{display:flex;align-items:center;gap:6px;width:100%;border:0;border-bottom:1px solid #eef2f7;background:#fff;padding:5px 8px;font:inherit;font-size:13.5px!important;cursor:pointer;text-align:right;line-height:1.6}#recSh button.rccso.alt{background:#f8fafc}#recSh button.rccso.sp{background:#fff7ed}#recSh button.rccso.on{background:#dbeafe;outline:2px solid #1e3a8a}#recSh button.rccso.clr{color:#b91c1c;font-weight:800;justify-content:center}'
      + '#recSh .rccso .sr{flex:0 0 auto;min-width:24px;text-align:center;font:700 11px Arial,sans-serif;color:#64748b;background:#e2e8f0;border-radius:6px;padding:1px 4px}#recSh .rccso .nm{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;color:#0f172a}#recSh .rccso .bl{flex:0 0 auto;font:800 12.5px Arial,sans-serif;direction:ltr;border-radius:999px;padding:1px 8px}#recSh .rccso .bl.r{background:#fee2e2;color:#b91c1c}#recSh .rccso .bl.g{background:#dcfce7;color:#15803d}#recSh .rccso .bl.z{background:#f1f5f9;color:#64748b}'
      + '#recSh .rcgb{display:flex;gap:6px;padding:6px 10px 0}#recSh .rcgb:empty{display:none}#recSh .rcgb button{flex:1;border-radius:10px;padding:6px 8px;font:inherit;font-size:14px!important;font-weight:800;cursor:pointer;border:2px solid}#recSh .rcgb .bad{background:#fff1f2;color:#b91c1c;border-color:#fca5a5}#recSh .rcgb .bad.on{background:#dc2626;color:#fff;border-color:#991b1b}#recSh .rcgb .ok{background:#f0fdf4;color:#15803d;border-color:#86efac}#recSh .rcgb .ok.on{background:#16a34a;color:#fff;border-color:#166534}'
      + '#recSh .rcfc{display:flex;flex-wrap:wrap;gap:5px;padding:5px 10px 0;align-items:center}#recSh .rcfc:empty{display:none}#recSh .rcfc .l{font-size:12px;color:#64748b}#recSh .fcc{display:inline-flex;align-items:center;background:#1e3a8a;color:#fff;border-radius:999px;padding:1px 4px 1px 10px;font-size:13px;font-weight:700}'
      + '#recSh .rcerb{margin:4px 10px 0;background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;border-radius:8px;padding:2px 10px;font-size:13px;font-weight:800;line-height:1.8;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#recSh .rcerb .ar{float:left;font-weight:700}'
      + '#recSh .rcerd{margin:4px 10px 0;background:#fff1f2;border:1px solid #fecaca;border-radius:8px;padding:4px 6px;max-height:30vh;overflow-y:auto}#recSh .rcerd .ec{display:inline-block;background:#dc2626;color:#fff;border-radius:999px;padding:1px 10px;margin:3px;font-size:12.5px;font-weight:800;cursor:pointer}'
      + '#recSh.rcbadH .rchd{background:linear-gradient(135deg,#166534,#14532d)}'
      + '#recSh .rcln.rcok{background:#f0fdf4;border:2px solid #16a34a;border-right-width:7px}#recSh .rcln.rcdel{background:#faf5ff;border:2px solid #9333ea;border-right-width:7px}#recSh .rcln.rcres{background:#ecfeff;border:2px solid #0891b2;border-right-width:7px}#recSh .rctag{float:left;border-radius:999px;padding:0 10px;font-size:12.5px;font-weight:900;color:#fff;background:#9333ea}#recSh .rcres .rctag{background:#0891b2}'
      + '#recSh .cdl{color:#7e22ce}#recSh .crs{color:#0e7490}'
      + '#recSh .rccuh{font-weight:800;font-size:15px;padding:4px 2px}#recSh .rccuh small{font-weight:400;color:#64748b;font-size:12px}'
      + '#recSh button.rccu{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;width:100%;text-align:right;background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-radius:12px;padding:8px 12px;margin:5px 0;font:inherit;cursor:pointer}#recSh button.rccu:active{background:#eff6ff}#recSh button.rccu.w{background:#fee2e2;border-color:#f87171;border-right:7px solid #b91c1c}'
      + '#recSh .rccu .cn{flex:1;font-size:17px;font-weight:800;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#recSh .rccu .cb{direction:ltr;font-weight:900;font-size:15px;color:#166534;background:#dcfce7;border-radius:999px;padding:0 10px}#recSh .rccu .cb.r{color:#991b1b;background:#fee2e2}#recSh .rccu .cm{flex-basis:100%;font-size:12.5px;color:#64748b}'
      + '#recSh .rccp{display:flex;gap:6px;justify-content:space-between;position:sticky;top:-6px;z-index:3;background:#f8fafc;padding:4px 0}#recSh .rccx{border:1.5px solid #1e3a8a;background:#eff6ff;color:#1e3a8a;border-radius:10px;padding:5px 12px;font:inherit;font-weight:800;cursor:pointer}'
      + '.rccn{background:linear-gradient(135deg,#1e3a8a,#0f172a);color:#fff;border-radius:14px;padding:8px 12px;margin:4px 0}.rccn .nm{font-size:21px;font-weight:900;line-height:1.7}.rccn .bl{display:inline-block;border-radius:999px;padding:1px 12px;background:#bbf7d0;color:#14532d;font-weight:900;font-size:14px}.rccn .bl.r{background:#fecaca;color:#7f1d1d}.rccn .sb{font-size:12.5px;color:#cbd5e1;margin-top:2px}.rccn .cdl{color:#e9d5ff}.rccn .crs{color:#a5f3fc}'
      + '.rctb{display:flex;gap:5px;overflow-x:auto;padding:6px 0}.rctb button{flex:0 0 auto;border:1.5px solid #cbd5e1;background:#fff;color:#334155;border-radius:10px;padding:5px 10px;font:inherit;font-size:14px!important;font-weight:800;cursor:pointer;white-space:nowrap}.rctb button.on{background:#0f766e;border-color:#0f766e;color:#fff}.rctb small{opacity:.75}'
      + '.rcbill{position:relative;max-width:380px;margin:10px auto;background:#fff;border:1px dashed #475569;border-radius:4px;padding:10px 12px;box-shadow:0 2px 8px rgba(15,23,42,.08);font-size:14px;line-height:1.8}.rcbill.bad{border:2px solid #dc2626}.rcbill.del{background:#faf5ff;border:2px solid #9333ea}.rcbill.res{background:#ecfeff;border:2px solid #0891b2}'
      + '.rcband{margin:-4px -6px 6px;border-radius:8px;padding:3px 10px;font-weight:900;color:#fff;font-size:14px}.rcband.del{background:#9333ea}.rcband.res{background:#0891b2}.rcbill.del .tbt,.rcbill.del .tbs{opacity:.7}'
      + '.rcbill .tbh{text-align:center;border-bottom:1px dashed #94a3b8;padding-bottom:4px;margin-bottom:4px}.rcbill .tbh b{font-size:17px}.rcbill .tbk{display:flex;flex-wrap:wrap;gap:0 12px;font-size:13px;color:#334155;border-bottom:1px dashed #94a3b8;padding-bottom:4px}'
      + '.rcbill .tbt{width:100%;border-collapse:collapse;margin:4px 0}.rcbill .tbt th{border-bottom:1.5px solid #0f172a;font-size:13px;padding:2px 3px;text-align:right}.rcbill .tbt td{border-bottom:1px dotted #cbd5e1;padding:2px 3px;font-size:14px}.rcbill .tbt td.n,.rcbill .tbt th:not(:first-child){text-align:left;direction:ltr;white-space:nowrap;font-family:Arial,sans-serif}.rcbill .tbt small{color:#64748b;font-size:11px}'
      + '.rcbill .tbs>div{display:flex;justify-content:space-between;gap:8px;font-size:14px}.rcbill .tbs b{direction:ltr;font-family:Arial,sans-serif}.rcbill .tbs .gt{border-top:1.5px solid #0f172a;font-size:16px;font-weight:900;margin-top:2px}.rcbill .tbx{padding:4px 0}'
      + '.rcbill .rchs{margin-top:6px;border-top:1px dashed #94a3b8;padding-top:4px;font-size:12px;color:#475569;line-height:1.7}.rcbill .tbb{margin-top:4px}.rcbill .bks{font-weight:900}.rcbill .bks.ok{color:#15803d}.rcbill .bks.op{color:#b45309}.rcbill .bks.del{color:#7e22ce}.rcbill .bks.x{color:#64748b}.rcbill.bk.del{background:#faf5ff}'
      + '.rcck{float:left;display:inline-flex;align-items:center;gap:3px;font-size:12px;color:#64748b;border:1px solid #cbd5e1;border-radius:999px;padding:0 8px;background:#fff;cursor:pointer;position:relative;z-index:1}.rcck input{width:16px;height:16px;margin:0;accent-color:#16a34a}.rcck.on{background:#dcfce7;color:#166534;border-color:#86efac;font-weight:800}.rcpt .rcck{float:none;padding:0 4px}'
      + '.rckh{overflow-x:auto}.rckh table,.rcpt{width:100%;border-collapse:collapse;background:#fff;margin:6px 0}.rckh th{color:#fff;font-size:12.5px;font-weight:800;line-height:1.5;padding:4px 3px;border:1px solid rgba(255,255,255,.4)}.rckh td,.rcpt td{border:1px solid #e2e8f0;padding:4px;font-size:13.5px;line-height:1.7;vertical-align:top}.rckh td small,.rcpt td small{display:block;color:#64748b;font-size:11px}'
      + '.rckh td.n,.rcpt td.n{text-align:center;direction:ltr;font:800 13.5px/1.5 Arial,sans-serif;white-space:nowrap}.rckh td.rd{background:#fee2e2;color:#991b1b}.rckh td.gr{background:#dcfce7;color:#166534}.rckh td.bl{background:#f8fafc;color:#166534}.rckh td.bl.p{color:#991b1b}'
      + '.rckh tr.now td,.rckh tr.op td{background:#fef9c3;font-weight:800}.rckh tr.tot td{background:#f1f5f9;font-weight:900}.rckh tr.tot td:last-child{background:#1e3a8a;color:#fff}.rckh tr.del td:nth-child(2){background:#faf5ff;border-right:5px solid #9333ea}.rckh tr.res td:nth-child(2){background:#ecfeff;border-right:5px solid #0891b2}.rckh tr.bad td:nth-child(2){outline:2px solid #dc2626}'
      + '.rcfull{margin-top:4px}.rcfh{font-weight:900;font-size:16px;color:#1e3a8a}.rcfh small{font-weight:400;color:#64748b;font-size:12px}.rcfs{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;margin:6px 0}.rcfs>div{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:4px 8px;display:flex;flex-direction:column}.rcfs span{font-size:12.5px;color:#475569}.rcfs b{font:900 16px/1.5 Arial,sans-serif;direction:ltr;text-align:right}.rcfs .v{background:#faf5ff;border-color:#d8b4fe}.rcfs .bb{background:#eff6ff;border-color:#93c5fd}'
      + '.rctb .rcsep{flex:0 0 auto;align-self:center;font-size:12px;color:#64748b;padding:0 2px}.rctb button.big{border-color:#1e3a8a;color:#1e3a8a}.rctb button.big.on{background:#1e3a8a;color:#fff}'
      + '.rcpt th{background:#334155;color:#fff;font-size:13px;padding:4px}.rcpt td.g{color:#166534;background:#dcfce7}.rcpt td.r{color:#991b1b;background:#fee2e2}.rcpt tr.del td{background:#faf5ff;color:#7e22ce}'
      + '@media print{body.rcPrint>*{display:none!important}body.rcPrint>#recSh{display:block!important;position:static}body.rcPrint #recSh>*{display:none!important}body.rcPrint #recSh>.rcmd{display:block!important;position:static;background:#fff;padding:0}body.rcPrint #recSh .rcmt{display:none!important}body.rcPrint #recSh .rcpp{max-width:none;border-radius:0}}';
    document.head.appendChild(s);
  }
  function shell() {
    css();
    var o = $('#recSh'); if (o) return o;
    o = document.createElement('div'); o.id = 'recSh';
    o.innerHTML = '<div class="rchd"><button data-r="bk" title="واپس">→ واپس</button><span style="font-size:22px">📼</span><b>بلیک باکس</b><button data-r="out" title="لاگ آؤٹ">🔓</button><button data-r="hm" title="ہیلپ ڈیسک ہوم">🏠 ہوم</button></div>'
      + '<div class="rcap">' + Object.keys(RA).map(function (a) { return '<button data-r="app" data-a="' + a + '">' + E(RA[a].name) + (RA[a].soon ? ' (جلد)' : '') + '</button>'; }).join('') + '</div><div class="rcbx" data-r="bx" style="display:none" title="کلاؤڈ کے ڈبے"></div>'
      /* 👥 HD#470 (مالک کا حکم): قسم کے الگ بٹن — گاہک (پہلا)، سب، بل، بکنگ، وصولی، سبزی، سٹاک، چالان… */
      + '<div class="rckt">' + KT.map(function (x) { return '<button data-r="kt" data-k="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'
      + '<div class="rcfl"><select data-f="day"><option value="0">آج</option><option value="1">کل</option><option value="2">پرسوں</option><option value="9">تینوں دن</option></select>'   /* 🗑️ HD#426 (مالک کا حکم): بلیک باکس صرف آج، کل، پرسوں (FM#630 / SM#377 پرانا خود صاف کرتے ہیں) — HD#470: «تینوں دن» اکٹھے */
      + '<div class="rccs"><button data-r="csb" class="rccsb"></button></div>'   /* 🎨 HD#474: رنگ دار ڈراپ ڈاؤن (اپنا، فون کا سادہ select نہیں) */   /* 👥 HD#471 (مالک کا حکم): اصل نام ڈراپ ڈاؤن میں — لکھنا نہ پڑے */
      + '<input data-f="q" type="search" placeholder="🔍 گاہک / چیز / بل نمبر"><input data-f="from" class="rcnc" type="time" title="سے"><input data-f="to" class="rcnc" type="time" title="تک">'
      + '<input data-f="who" class="rcnc" type="search" placeholder="👤 بندہ / فون"><button data-r="led" class="ldbtn">📊 چیز وار کھاتہ</button></div>'
      + '<div class="rcfb" data-r="fb"></div><div class="rcgb" data-r="gb"></div><div class="rcfc" data-r="fc"></div><div class="rcst" data-r="st"></div><div data-r="er"></div><div class="rcob" data-r="ob" style="display:none"></div><div class="rcls" data-r="ls"></div>';
    o.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r]'); if (!b) return;
      var r = b.dataset.r;
      if (r === 'x' || r === 'bk') close();
      else if (r === 'hm') { pushed = false; close(true); try { location.replace('#/'); } catch (y) {} }
      else if (r === 'app') { if (F.app !== b.dataset.a) { spdDay(''); F.app = b.dataset.a; F.o = ''; F.cu = ''; F.ct = ''; F.k = RA[F.app].srv ? '' : '@'; } refresh(true); }
      else if (r === 'kt') { var sd9 = spdDay(b.dataset.k); F.k = b.dataset.k; if (sd9) { F.o = ''; F.ct = ''; refresh(true); return; } F.o = ''; F.ct = ''; draw(); $('[data-r="ls"]', o).scrollTop = 0; }   /* 👥 HD#470 */
      else if (r === 'cu') { F.cu = b.dataset.c; F.ct = ''; draw(); $('[data-r="ls"]', o).scrollTop = 0; }
      else if (r === 'cux') { F.cu = ''; draw(); }
      /* 🎨 HD#474 (مالک کا حکم، 21 دسمبر 2026): ڈراپ ڈاؤن، گڑبڑ / صاف بٹن، ہر فلٹر پر ✖ */
      else if (r === 'csb') csOpen();
      else if (r === 'csx') { var cp0 = $('.rccsp', o); if (cp0) cp0.remove(); }
      else if (r === 'csp') { var cp1 = $('.rccsp', o); if (cp1) cp1.remove(); F.cu = b.dataset.c; F.ct = ''; F.q = ''; var qi0 = $('[data-f="q"]', o); if (qi0) qi0.value = ''; draw(); $('[data-r="ls"]', o).scrollTop = 0; }
      else if (r === 'g') { F.g = F.g === b.dataset.g ? '' : b.dataset.g; F.foc = !!F.g; if (F.k === '!') F.k = ''; draw(); $('[data-r="ls"]', o).scrollTop = 0; }
      else if (r === 'fx') { var fx = b.dataset.f; e.stopPropagation();
        if (fx === 'day') { F.day = 0; refresh(true); return; }
        if (fx === 'cu') F.cu = ''; else if (fx === 'g') { F.g = ''; F.foc = false; } else if (fx === 'k') F.k = '@'; else if (fx === 'o') F.o = '';
        else if (fx === 'tm') { F.from = F.to = ''; ['from', 'to'].forEach(function (z) { var el = $('[data-f="' + z + '"]', o); if (el) el.value = ''; }); }
        else { F[fx] = ''; var el2 = $('[data-f="' + fx + '"]', o); if (el2) el2.value = ''; }
        F.ct = ''; draw(); }
      else if (r === 'spd') { SPD.d = b.dataset.d; draw(); $('[data-r="ls"]', o).scrollTop = 0; }   /* ⏱️ HD#595 */
      else if (r === 'spgz') spdSend();
      else if (r === 'foc') { F.foc = !F.foc; draw(); }   /* 🔍 HD#475 */
      else if (r === 'ai') aiOpen(); else if (r === 'aid') aiQuick();
      else if (r === 'aio') { AI[b.dataset.g2] = b.dataset.v; aiPaint(); }   /* 🤖 HD#491 */
      else if (r === 'aigo') aiGo();
      else if (r === 'ct') { F.ct = b.dataset.t; draw(); }
      else if (r === 'fs') { F.fs = b.dataset.t; draw(); }   /* 📚 HD#472 */
      else if (r === 'cupr') { var cp = $('[data-r="cuv"]', o); if (cp) { modal(cp.innerHTML); var mm = $('.rcmd [data-r="mp"]', o); if (mm) mm.click(); } }
      else if (r === 'ert') { F.erOpen = !F.erOpen; drawErr(o); }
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
      else if (r === 'spgo') { var pv = spParse(($('[data-l="sp"]', o) || {}).value), se = $('[data-l="spe"]', o);
        if (!pv) { if (se) se.textContent = '❌ موبائل نمبر اور 8 حرفی کوڈ نہیں ملے — ایپ کا شیئر والا پورا پیغام یہاں چسپاں کریں، یا مثلاً: 03001234567 ABCD-EFGH'; return; }
        var nm0 = String(($('[data-l="spn"]', o) || {}).value || '').trim(); shopSet({ p: 'shops/' + pv.mob + '-' + pv.code + '/data/', n: (nm0 || ('دکان ' + pv.mob)) }); refresh(true); }
      else if (r === 'shdel') { if (confirm('یہ دکان یاد والی فہرست سے ہٹائیں؟ (دکان کا ڈیٹا نہیں مٹے گا)')) { shopsDel(b.dataset.p); shopPick(); } }
      else if (r === 'shc') { shopSet(null); refresh(true); }
      else if (r === 'led') { LG.rng = F.day === 9 ? '0' : String(F.day); ledOpen(); }
      else if (r === 'aios') { aShopSet({ s: b.dataset.s, n: b.dataset.n }); F.snap = 0; refresh(true); }   /* 📼 HD#432 */
      else if (r === 'aiot') { F.snap = +b.dataset.no; refresh(true); }
      else if (r === 'aioch') { if (F.snap) F.snap = 0; else aShopSet(null); refresh(true); }
      else if (r === 'aiolv') { var sh = aShop(); if (sh && confirm(b.dataset.on === '1' ? '«' + sh.n + '» کا لائیو بلیک باکس 3 دن چالو کریں؟ (اس دکان کے فون ہر منٹ حرکتیں سرور پر بھیجیں گے)' : 'لائیو بلیک باکس بند کریں؟')) srv({ act: 'live', shop: sh.s, on: b.dataset.on === '1' }).then(function () { refresh(true); }).catch(function (e) { alert('❌ ' + e.message); }); }
      else if (r === 'aiofree') freeOpen();
      else if (r === 'bx') { var B0 = BX[bxKey()]; if (B0 && !B0.rows) { bxRun(true); return; } modal(bxHTML()); var m6 = $('#recSh .rcpp'); if (m6) m6.dataset.bx = '1'; }   /* 📦 HD#433 */
      else if (r === 'bxre') bxRun(true);
      else if (r === 'bxdel') bxDel(b.dataset.n, b.dataset.i, b.dataset.lv === '1').catch(function (e) { alert('❌ ' + e.message); });
      else if (r === 'fday') { F.fday = b.dataset.d; freeOpen(); }
      else if (r === 'ejl') jumpLine();
      else if (r === 'eji') { LG.rng = F.day === 9 ? '0' : String(F.day); LG.item = b.dataset.k; ledOpen(true); }
      else if (r === 'lgo') ldJump(1);
      else if (r === 'lit') { LG.item = b.dataset.k; LG.ei = -1; var m5 = $('.rcpp', o); if (m5) { m5.innerHTML = ldHTML(); ldJump(1); } }
    });
    o.addEventListener('input', function (e) { if (e.target.dataset.csq != null) { var qq = N(e.target.value); o.querySelectorAll('.rccso').forEach(function (x) { x.style.display = !qq || N(x.dataset.n).indexOf(qq) >= 0 ? '' : 'none'; }); return; } var f = e.target.dataset.f; if (!f || f === 'day') return; F[f] = e.target.value; if (f === 'q' && F.k === '@') F.cu = ''; draw(); });
    o.addEventListener('change', function (e) { var lg = e.target.dataset.lg; if (lg) { LG[lg] = e.target.value; if (lg === 'rng') ledOpen(); else { var m1 = $('.rcpp', o); if (m1) m1.innerHTML = ldHTML(); } return; } var ck = e.target.dataset.ck; if (ck) { ckSet(ck, e.target.checked); var cb = e.target.closest('.rcck'); if (cb) cb.classList.toggle('on', e.target.checked); return; }
      var f = e.target.dataset.f; if (f === 'day') { F.day = +e.target.value; refresh(true); }
    });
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
  /* HD#470: ایک دن یا تینوں دن (9) — ہر دن کا لوڈ، ایک ہی لائن دو بار نہیں، نئی سے پرانی */
  async function loadDays(a) {
    if (F.day !== 9) return load(a, dayKey(Date.now() - F.day * 864e5));
    var out = [];
    for (var i = 0; i < 3; i++) { var d = await load(a, dayKey(Date.now() - i * 864e5)); if (!Array.isArray(d)) return d; out = out.concat(d); }
    return uniq(out.sort(function (x, y) { return y.t - x.t; }));
  }
  function wipe(o, msg) {   /* HD#470: ایپ / دن بدلتے ہی پرانی فہرست اور گڑبڑ کی پٹی فوراً صاف */
    DATA = []; F.bad = { lines: [], items: [] }; F.badSet = {}; F.at = 0; F.err = '';
    $('[data-r="er"]', o).innerHTML = ''; o.classList.remove('rcbadH'); $('[data-r="st"]', o).textContent = '';
    $('[data-r="ls"]', o).innerHTML = '<div class="rcem">⏳ ' + (msg || 'بلیک باکس سے ریکارڈ آ رہا ہے…') + '</div>';
    csFill();
  }
  async function refresh(full) {
    var o = shell(), ls = $('[data-r="ls"]', o);
    if (!full && LIVE) return;   /* 20 سیکنڈ والی خود تازگی: لوڈ پہلے سے چل رہا ہو تو بس */
    var my = ++SEQ; LIVE = my;
    function stale() { if (my !== SEQ) return true; LIVE = 0; return false; }
    o.querySelectorAll('[data-r="app"]').forEach(function (b) { b.classList.toggle('on', b.dataset.a === F.app); });
    var sd = $('[data-f="day"]', o); if (sd) sd.value = String(F.day);
    var c = RA[F.app]; spdCls(o);
    if (c.soon) { LIVE = 0; DATA = []; ls.innerHTML = '<div class="rcem">🛠️ ' + E(c.name) + ' کا بلیک باکس جلد — فروٹ منڈی کے بعد اسی طرح لگے گا۔</div>'; $('[data-r="st"]', o).textContent = ''; return; }
    var lb = $('[data-r="led"]', o); if (lb) lb.style.display = c.srv ? 'none' : '';
    bxStrip();   /* 📦 HD#433 */
    if (!c.srv) bxRun(false);
    if (!c.srv && !tk(F.app)) { LIVE = 0; DATA = []; ls.innerHTML = loginBox(); $('[data-r="st"]', o).textContent = ''; $('[data-r="er"]', o).innerHTML = ''; return; }
    if (!full && $('.rcsp', o)) { LIVE = 0; return; }
    if (full) wipe(o);
    var d, er = '';
    try { d = c.srv ? await aioLoad() : await loadDays(F.app); } catch (e) { er = e.message; }
    if (stale()) return;   /* 🧭 HD#470: اس دوران ایپ / دن بدل گیا — یہ پرانا جواب پھینک دو */
    if (er) { F.err = er; draw(); return; }
    if (d === null) { DATA = []; ls.innerHTML = c.srv ? noLogin() : loginBox(); return; }
    if (d === 'shop') { DATA = []; return c.srv ? aioPick(my) : shopPick(my); }
    DATA = d; F.at = Date.now(); F.err = ''; scan(); draw();
    if (!c.srv) cmLoad(F.app).then(function () { if (my === SEQ) { csFill(); if (F.k === '@') draw(); } });   /* 👥 HD#471 */
  }
  async function shopPick(my) {
    var o = shell(), ls = $('[data-r="ls"]', o); $('[data-r="st"]', o).textContent = '';
    ls.innerHTML = '<div class="rcem">⏳ دکانیں آ رہی ہیں…</div>';
    var L = null, er = '';
    try { L = await shops(); } catch (e) { er = e.message; }
    if (my && my !== SEQ) return;   /* HD#470 */
    if (L === null && !er) { ls.innerHTML = loginBox(); return; }
    var h = '<div class="rclg rcsp"><b>🏪 سبزی منڈی — کس دکان کا ریکارڈ؟</b>', SV = shopsAll(), inL = {};
    (L || []).forEach(function (x) { if (x.p) inL[x.p] = 1; });
    if (SV.length) h += '<div style="font-weight:800;margin-top:6px">⭐ پہلے کھولی ہوئی دکانیں (کوڈ دوبارہ نہیں)</div>' + SV.map(function (x) { return '<div style="display:flex;gap:6px;align-items:center"><button data-r="shop" data-p="' + E(x.p) + '" data-n="' + E(x.n) + '" style="flex:1;margin:5px 0;text-align:right;background:#1e3a8a">⭐ ' + E(x.n) + '</button><button data-r="shdel" data-p="' + E(x.p) + '" title="فہرست سے ہٹائیں" style="width:auto;padding:8px 10px;background:#e2e8f0;color:#334155">✖</button></div>'; }).join('');
    if (L && L.length) h += '<div style="font-weight:800;margin-top:8px">📋 رجسٹر دکانیں (خود آتی ہیں)</div>';
    if (L && L.length) h += L.map(function (x) { return '<button data-r="shop" data-p="' + E(x.p) + '" data-n="' + E(x.n || x.m) + '"' + (x.p ? '' : ' disabled') + ' style="margin:6px 0;text-align:right;background:' + (x.p ? '#166534' : '#94a3b8') + '">' + E(x.n || '—') + ' · ' + E(x.w || '') + ' · 📞' + E(x.m) + (x.pl ? ' · ' + E(x.pl) : '') + (x.p ? '' : ' (پرانا ورژن)') + '</button>'; }).join('');
    else h += '<div style="color:#b91c1c;font-size:13px;line-height:1.9;margin-top:6px">' + (er ? '❌ رجسٹر دکانوں کی فہرست نہیں کھلی (' + E(er) + ') — نیچے کوڈ سے کھولیں' : 'رجسٹر فہرست میں کوئی دکان نہیں — نیچے کوڈ سے کھولیں') + '</div>';
    h += '<div style="font-weight:800;margin-top:10px">➕ نئی دکان کوڈ سے (صرف ایک بار)</div><div style="font-size:13px;color:#475569;line-height:1.9">دکان کے مالک کے فون میں: سبزی منڈی ایپ ← <b>ملازمین (Users)</b> ← سبز پٹی <b>«🔐 دکان کا کوڈ»</b> ← <b>شیئر</b> — وہ پورا پیغام واٹس ایپ پر آپ کو بھیج دیں، آپ یہاں چسپاں کر دیں۔</div>'
      + '<textarea data-l="sp" dir="auto" rows="3" placeholder="پورا پیغام چسپاں کریں — یا: 03001234567 ABCD-EFGH" style="display:block;width:100%;box-sizing:border-box;margin:6px 0;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:15px"></textarea>'
      + '<input data-l="spn" placeholder="دکان کا نام (مثلاً بلال سبزی) — اختیاری"><div data-l="spe" style="color:#b91c1c;font-size:13px;line-height:1.8"></div><button data-r="spgo">کھولیں اور یاد رکھیں</button>'
      + '<div style="font-size:12px;color:#64748b;line-height:1.8;margin-top:8px">بلیک باکس صرف آن لائن پیکج (مالک + ملازم) والی دکان کا کلاؤڈ پر آتا ہے — SM#370 سے۔</div></div>';
    ls.innerHTML = h;
  }
  function mins(t) { var d = new Date(t); return d.getHours() * 60 + d.getMinutes(); }
  function tm(s) { if (!s) return -1; var p = s.split(':'); return (+p[0]) * 60 + (+p[1]); }
  function tt(t) { return (F.day === 9 ? dmy(t) + ' ' : '') + hm(t); }   /* HD#470: تینوں دن میں تاریخ بھی */
  function isDel(e) { return e.k === 'bl' && /^🗑️/.test(e.x || ''); }   /* 🗑️ بل مٹایا / حذف شدہ بل آیا / فون سے ہٹ گیا */
  function isRes(e) { return e.k === 'bl' && /^↩️/.test(e.x || ''); }   /* ↩️ حذف شدہ بل واپس (FM#644 «بل بحال کریں») */
  function lineHTML(e) {
    var bb = e.k === 'bl' ? billBad(e) : '', dl = isDel(e), rs = isRes(e), ok = okOf(e);
    return '<div class="rcln' + (ok ? ' rcok' : (e.w || bb ? ' rcw' : '')) + (dl ? ' rcdel' : rs ? ' rcres' : '') + '" data-i="' + E(e.i) + '">' + (ok ? '<span class="rctag" style="background:#15803d">✅ منظور شدہ درستی</span>' : dl ? '<span class="rctag">🗑️ بل مٹایا</span>' : rs ? '<span class="rctag">↩️ بل واپس</span>' : '')
      + '<div class="rcm">' + tt(e.t) + ' · ' + E(whr(e)) + (e.p && e.sk !== 'sync' ? ' 📞' + E(e.p) : '') + ' · 📱' + E(e.d) + (e.sk && SK[e.sk] ? ' · ' + SK[e.sk] : '') + '</div>'
      + '<b>' + (KN[e.k] || E(e.k)) + '</b>' + (e.n ? ' <span class="rco" data-r="obj" data-o="' + E(e.o) + '" data-n="' + E(e.n) + '">📜 ' + E(e.n) + '</span>' : '') + '<br>' + E(e.x) + (bb ? '<span class="lderw">🚨 جمع تفریق نہیں ملی: ' + E(bb) + '</span>' : '') + (ok ? '<div class="rcm" style="color:#15803d;font-weight:800">✅ ' + E(ok) + '</div>' : '')
      + (e.f || (e.n && /^(cu|sp|bl|py|rc|bk|pb)$/.test(e.k)) ? '<div style="margin-top:4px">' + (e.f ? '<span class="rco" data-r="full" data-i="' + E(e.i) + '">📄 پورا دیکھیں</span>' : '') + (e.f && e.k === 'bl' ? '<span class="rco" data-r="cmp" data-i="' + E(e.i) + '">🔍 ملائیں</span>' : '') + (e.n && /^(cu|sp|bl|py|rc|bk|pb)$/.test(e.k) ? '<span class="rco" data-r="bal" data-n="' + E(e.n) + '">📒 بقایا کا سفر</span>' : '') + '</div>' : '')
      + (e.s ? '<div class="rcm" dir="ltr" style="text-align:right">⚙️ ' + E(e.s) + '</div>' : '') + '</div>';
  }
  function draw() {
    var o = $('#recSh'); if (!o || $('.rclg', o)) return;
    var q = F.q.trim().toLowerCase(), w = F.who.trim().toLowerCase(), a = tm(F.from), b = tm(F.to), CU = F.k === '@';
    o.classList.toggle('rccu', CU); spdCls(o);
    o.querySelectorAll('[data-r="kt"]').forEach(function (x) { x.classList.toggle('on', x.dataset.k === F.k); });
    if (F.k === '⏱') return spdDraw(o);
    var L = CU && !(F.cu && F.g) ? [] : DATA.filter(function (e) {
      if (F.o && e.o !== F.o) return false;
      if (F.cu && ptyKey(e) !== F.cu) return false;   /* 👤 HD#474: چنا گاہک ہر منظر میں */
      if (F.g === 'bad' && !isBad(e)) return false; if (F.g === 'ok' && isBad(e)) return false;
      if (F.k === '!' ? !isBad(e) : F.k === '~' ? !(e.sk && e.sk !== 'user') : F.k === 'py' ? !/^(py|rc)$/.test(e.k) : F.k === 'bl' ? !/^(bl|pb|bb)$/.test(e.k) : (F.k && F.k !== '@' && e.k !== F.k)) return false;
      var m = mins(e.t); if (a >= 0 && m < a) return false; if (b >= 0 && m > b) return false;
      if (q && ((e.n || '') + ' ' + (e.x || '') + ' ' + (e.o || '')).toLowerCase().indexOf(q) < 0) return false;
      if (w && ((e.u || '') + ' ' + (e.p || '') + ' ' + (e.r || '') + ' ' + (RL[e.r] || '') + ' ' + (e.d || '')).toLowerCase().indexOf(w) < 0) return false;
      return true;
    });
    var nw = DATA.filter(function (e) { return e.w && !okOf(e); }).length, nok = DATA.filter(function (e) { return rawBad(e) && okOf(e); }).length;
    $('[data-r="st"]', o).innerHTML = '<span class="rclv">● لائیو</span><span>کل ' + DATA.length + ' لائنیں' + (CU ? '' : ' · دکھ رہیں ' + L.length) + '</span>' + (nw ? '<span style="color:#b91c1c;font-weight:700">⚠️ مشکوک ' + nw + '</span>' : '') + (nok ? '<span style="color:#15803d;font-weight:700">✅ منظور شدہ ' + nok + '</span>' : '')
      + (RA[F.app].srv ? (F.snap ? '<span class="rco" data-r="aioch">🧾 ٹکٹ #' + F.snap + ((F.aio && F.aio.snap && F.aio.snap.name) ? ' · ' + E(F.aio.snap.name) : '') + ' — واپس</span>' : (aShop() ? '<span class="rco" data-r="aioch">🏪 ' + E(aShop().n) + ' — بدلیں</span>' + (F.aio && F.aio.live ? '<span class="rco" data-r="aiolv" data-on="0" style="background:#fee2e2;color:#991b1b">🔴 لائیو ' + dt(F.aio.live) + ' تک — بند کریں</span>' : '<span class="rco" data-r="aiolv" data-on="1">⚪ لائیو بند — 3 دن چالو کریں</span>') : '')) : '')
      + (F.app === 'SM' && shopGet() ? '<span class="rco" data-r="shc">🏪 ' + E(shopGet().n) + ' — بدلیں</span>' : '') + (F.at ? '<span>تازہ: ' + hm(F.at) + '</span>' : '') + (F.err ? '<span style="color:#b91c1c">❌ ' + E(F.err) + '</span>' : '');
    drawErr(o);
    var ob = $('[data-r="ob"]', o); ob.style.display = F.o && !CU ? 'block' : 'none'; ob.textContent = F.o ? '📜 صرف «' + (F.on || F.o) + '» کی کہانی — یہاں دبائیں تو سب' : '';
    var ls = $('[data-r="ls"]', o), vk = F.app + F.day + F.k + F.cu + F.ct + F.o + (F.g || '') + F.q, sc = ls.dataset.vk === vk ? ls.scrollTop : 0;
    if (CU && F.cu && F.g) ls.innerHTML = cuHead(F.cu) + (L.length ? L.slice(0, 1000).map(lineHTML).join('') : '<div class="rcem">' + (F.g === 'bad' ? '✅ اس گاہک کی اس دن کوئی گڑبڑ والی لائن نہیں' : 'اس گاہک کی اس دن کوئی صاف لائن نہیں') + '</div>');
    else if (CU) ls.innerHTML = F.cu ? cuPage(F.cu) : cuList(q);
    else ls.innerHTML = L.length ? L.slice(0, 1000).map(lineHTML).join('') : '<div class="rcem">' + (DATA.length ? 'اس چھانٹی میں کوئی لائن نہیں' : F.err ? '❌ ریکارڈ نہیں آیا — اوپر وجہ دیکھیں' : 'اس دن کا کوئی ریکارڈ نہیں — بلیک باکس صرف آج، کل اور پرسوں رکھتا ہے') + '</div>';
    ls.dataset.vk = vk; ls.scrollTop = sc; csFill(); fcDraw(o);
    F.L = CU && !(F.cu && F.g) ? [] : L;
    var fo = !!F.foc && F.L.length > 0; o.classList.toggle('rcfoc', fo);
    var fb = $('[data-r="fb"]', o); if (fb) fb.innerHTML = DATA.length ? (F.L.length ? '<button data-r="foc" class="fo">' + (fo ? '⚙️ فلٹر / بٹن دکھائیں' : '⤢ پورا صفحہ — صرف لائنیں') + '</button>' : '') + '<button data-r="ai" class="ai">🤖 Claude کو بھیجیں</button>' + (F.L.length ? '<button data-r="aid" class="fo" title="جو لائنیں ابھی سامنے ہیں">🎒 یہی ' + F.L.length + '</button>' : '') : '';
  }
  /* 🤖 HD#475 (مالک کا حکم، 21 دسمبر 2026): «جو فلٹر لگا کر کھولا وہ پورا ریکارڈ Claude کو — اندر کی ہر سیٹنگ، اگلا پچھلا ریکارڈ، کس چیز کی گڑبڑ» —
     کسی سرور / کسی اور کو کچھ نہیں جاتا؛ HD#491 سے صرف فائل ڈاؤن لوڈ۔ */
  function aiWhy(e) {
    var w = [];
    if (e.w) w.push('مشکوک نشان (w): ' + (typeof e.w === 'string' ? e.w : JSON.stringify(e.w)));
    if (e.k === 'bl' && billBad(e)) w.push('بل: ' + billBad(e));
    if (e.k === 'al') w.push('الرٹ لائن');
    if (!w.length && (F.badSet || {})[e.i]) w.push('گڑبڑ کی فہرست میں');
    return w.join(' | ');
  }
  function aiLine(e, tag) {
    var c = {}; Object.keys(e).forEach(function (k) { if (k !== 'L') c[k] = e[k]; });
    return (tag || '') + '[' + dmy(e.t) + ' ' + hm(e.t) + '] ' + (KN[e.k] || e.k).replace(/<[^>]*>/g, '') + ' · ' + (e.n || '') + ' · ' + whr(e) + ' · فون ' + (e.d || '') + (e.sk ? ' · ذریعہ ' + e.sk : '') + (e.s ? ' · ⚙️ ' + e.s : '')
      + '\n   ' + (e.x || '') + (isBad(e) || (rawBad(e) && !okOf(e)) ? '\n   🚨 گڑبڑ کیوں: ' + (aiWhy(e) || '—') : okOf(e) ? '\n   ✅ منظور شدہ درستی: ' + okOf(e) : '') + '\n   RAW: ' + JSON.stringify(c);
  }
  function ctxBlock(e, A, pos) {   /* ایک لائن + اسی گاہک / چیز کی 3 پہلے اور 3 بعد کی حرکتیں */
    var p = pos[e.i], k = ptyKey(e), nb2 = [];
    if (p != null) { for (var j = p - 1, m = 0; j >= 0 && m < 3; j--) if ((k && ptyKey(A[j]) === k) || (e.o && A[j].o === e.o)) { nb2.unshift(aiLine(A[j], '   ⬆️ پہلے: ')); m++; }
      nb2.push(aiLine(e, '▶️ ')); for (var j2 = p + 1, m2 = 0; j2 < A.length && m2 < 3; j2++) if ((k && ptyKey(A[j2]) === k) || (e.o && A[j2].o === e.o)) { nb2.push(aiLine(A[j2], '   ⬇️ بعد: ')); m2++; } }
    else nb2.push(aiLine(e, '▶️ '));
    return nb2.join('\n');
  }
  /* 🤖 HD#491 (مالک کا حکم، 22 دسمبر 2026 — #844): بٹن رپورٹ کو متن بنا کر navigator.share میں دیتا تھا؛ بڑی رپورٹ فون نہیں اٹھاتا اور غلطی چپ چاپ دب جاتی تھی۔
     اب ہمیشہ فائل ڈاؤن لوڈ (شیئر نہیں)۔ بٹن پہلے پوچھتا ہے: کون سا دن + کون سی لائنیں (پورا ریکارڈ / صرف گڑبڑ / جو سامنے ہے)۔
     پورا ریکارڈ = ہر لائن ایک بار، ترتیب سے، کوئی حد نہیں (پرانی 600 کی حد ختم)؛ صرف گڑبڑ = پہلے جیسا، ہر لائن کے آگے پیچھے کی 3-3 حرکتیں۔ */
  var AI = { day: '9', kind: 'all', url: '', busy: false }, AID = { 0: 'آج', 1: 'کل', 2: 'پرسوں', 9: 'تینوں دن' };
  function aiText(L, kind) {
    var A = DATA.slice().sort(function (a, b) { return a.t - b.t; }), c = [], bad = L.filter(isBad);
    c.push('دن=' + (F.snap ? 'ٹکٹ #' + F.snap : AID[F.day]));
    if (kind === 'cur') {
      if (F.cu) c.push('گاہک=' + cuName(F.cu)); if (F.g) c.push(F.g === 'bad' ? 'صرف گڑبڑ والی' : 'صرف صاف'); if (F.k && F.k !== '@') c.push('قسم=' + F.k);
      if (F.q) c.push('تلاش=' + F.q); if (F.who) c.push('بندہ=' + F.who); if (F.from || F.to) c.push('وقت=' + (F.from || '…') + '-' + (F.to || '…')); if (F.o) c.push('چیز=' + (F.on || F.o));
    } else c.push(kind === 'bad' ? 'صرف گڑبڑ والی' : 'پورا ریکارڈ (ٹھیک + گڑبڑ)');
    var out = ['📼 PBT بلیک باکس — Claude کے لیے رپورٹ (HD#491)', 'ایپ: ' + RA[F.app].name + (F.app === 'SM' && shopGet() ? ' · دکان ' + shopGet().n : F.app === 'AIO' && aShop() ? ' · دکان ' + aShop().n : ''), 'بنی: ' + new Date().toLocaleString('en-GB'),
      'فلٹر: ' + c.join(' · '), 'کل لائنیں ' + DATA.length + ' · گڑبڑ ' + DATA.filter(isBad).length + ' · اس رپورٹ میں ' + L.length + ' (گڑبڑ ' + bad.length + ')'];
    if (A.length) out.push('پہلی لائن: ' + dmy(A[0].t) + ' ' + hm(A[0].t) + ' · آخری لائن: ' + dmy(A[A.length - 1].t) + ' ' + hm(A[A.length - 1].t));
    out.push('');
    var sum = {}; bad.forEach(function (e) { var k = (e.k || '?') + ' / ' + (e.s || e.sk || '—'); sum[k] = (sum[k] || 0) + 1; });
    if (bad.length) { out.push('== گڑبڑ کی قسمیں (قسم / ذریعہ: گنتی) =='); Object.keys(sum).sort(function (a, b) { return sum[b] - sum[a]; }).forEach(function (k) { out.push('  ' + k + ': ' + sum[k]); }); out.push(''); }
    if (L.length === bad.length) {
      var pos = {}; A.forEach(function (e, i) { pos[e.i] = i; });
      L.forEach(function (e, n) { out.push('==================== #' + (n + 1) + ' ===================='); out.push(ctxBlock(e, A, pos)); });
    } else {
      out.push('== لائنیں (پرانی سے نئی) — 🚨 گڑبڑ · ✅ منظور شدہ درستی · ▫️ ٹھیک ==');
      L.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (e) { var ok = okOf(e), b = isBad(e); out.push(aiLine(e, b ? '🚨 ' : ok ? '✅ ' : '▫️ ')); });
    }
    return out.join('\n');
  }
  /* 💰 HD#558 (مالک کا حکم، 28 دسمبر 2026 — #985): فروٹ منڈی کی زپ میں سرور والا بقایا (FM#663) بھی — نظام چالو ہے یا نہیں، ہر کھاتے کی سرور والی رقم،
     کھاتوں کی کلاؤڈ فہرست سے فرق، اور تین دن کا ہر فرق (balLog_)۔ صرف پڑھنا (GET)، کچھ نہیں بدلتا۔ نہ پڑھا جائے تو زپ پھر بھی بنتی ہے مگر صاف لکھا آتا ہے۔ */
  async function fmBalText() {
    var c = RA.FM, tok = await token('FM'); if (!tok) throw new Error('لاگ اِن نہیں');
    async function doc(id) {
      var r = await fetch('https://firestore.googleapis.com/v1/projects/' + c.project + '/databases/(default)/documents/shopData/' + id + '?key=' + c.key, { headers: { Authorization: 'Bearer ' + tok }, cache: 'no-store' });
      if (r.status === 404) return null; if (!r.ok) throw new Error(id + ': HTTP ' + r.status);
      return (await r.json()).fields || {};
    }
    function r2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
    function nv(v) { return v ? r2(v.doubleValue != null ? v.doubleValue : v.integerValue) : 0; }
    function sv(v) { return (v && v.stringValue) || '—'; }
    function mp(v) { var m = (v && v.mapValue && v.mapValue.fields) || {}, o = {}; Object.keys(m).forEach(function (k) { o[k] = nv(m[k]); }); return o; }
    function box(f) { var A = f && f.json && f.json.stringValue ? JSON.parse(czText(f.json.stringValue)) : []; return Array.isArray(A) ? A : []; }
    function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
    function at(t) { return t ? dmy(t) + ' ' + hm(t) : '—'; }
    var days = [2, 1, 0].map(function (d) { var x = new Date(); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - d); return '' + x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate()); });
    var R = await Promise.all(['balLive', 'customers', 'suppliers'].concat(days.map(function (k) { return 'balLog_' + k; })).map(doc));
    var out = ['', '', '==================== 💰 سرور کا بقایا (shopData/balLive، FM#663) — صرف پڑھا گیا ====================', 'پڑھا گیا: ' + at(Date.now())], B = R[0];
    if (!B) { out.push('حالت: ⏸️ ابھی چالو نہیں ہوا (سرور پر balLive موجود نہیں)'); return { t: out.join('\n'), s: '⏸️ ابھی چالو نہیں ہوا' }; }
    var on = !!(B.on && B.on.booleanValue), s = mp(B.s), x = mp(B.x), nm = {}, rows = [], dif = 0, neg = 0, miss = 0, old = 0;
    out.push('حالت: ' + (on ? '🟢 چالو' : '⏸️ بند') + ' · چالو ہوا: ' + at(nv(B.ep)) + ' · چالو کرنے والا ورژن: ' + sv(B.ver) + ' · آخری تبدیلی: ' + at(nv(B.at)) + ' (فون ' + sv(B.by) + ')');
    [['c', R[1], 'customer_id', 'total_receivable', 'گاہک'], ['s', R[2], 'supplier_id', 'total_payable', 'بیوپاری']].forEach(function (q) {
      box(q[1]).forEach(function (y) {
        if (!y || y[q[2]] == null) return; var id = q[0] + String(y[q[2]]).replace(/[^A-Za-z0-9]/g, ''); nm[id] = String(y.name || '').trim();
        [['t', q[3], '_bm', 'بقایا'], ['w', 'wallet_balance', '_bw', 'ایڈوانس']].forEach(function (f) {
          var k = id + f[0], b = r2(y[f[1]]), h = has(s, k), v = r2(s[k]), w = [];
          if (!h) { if (!b) return; miss++; w.push('سرور پر خانہ نہیں'); } else if (Math.abs(v - b) >= 0.01) { dif++; w.push('فہرست ≠ سرور، فرق ' + r2(b - v)); }
          if (h && v < 0) { neg++; w.push('سرور پر منفی'); }
          if (y[f[2]] != null && Math.abs(r2(b - r2(y[f[2]])) - r2(x[k])) >= 0.01) { old++; w.push('پرانے ورژن والے فون کا کام ابھی نہیں جڑا'); }
          if (w.length || v || b) rows.push([w.length ? 0 : 1, (w.length ? '🚨 ' : '▫️ ') + q[4] + ' · ' + nm[id] + ' · ' + f[3] + ' · سرور ' + (h ? v : '—') + ' · فہرست ' + b + ' · ' + k + (w.length ? ' · ' + w.join('، ') : '')]);
        });
      });
    });
    var gone = Object.keys(s).filter(function (k) { return s[k] && !has(nm, k.slice(0, -1)); }), log = [], bad = 0, dev = {}, seen = {}, dup = 0;
    R.slice(3).forEach(function (f) { ((f && f.L && f.L.arrayValue && f.L.arrayValue.values) || []).forEach(function (v) { try { var e = JSON.parse(v.stringValue); if (!e || typeof e !== 'object') { bad++; return; } log.push(e); if (e.d) dev[e.d] = (dev[e.d] || 0) + 1; if (e.i) { if (has(seen, e.i)) dup++; seen[e.i] = 1; } } catch (y) { bad++; } }); });
    log.sort(function (a, b) { return a.t - b.t; }); rows.sort(function (a, b) { return a[0] - b[0]; });
    out.push('خلاصہ: سرور کے خانے ' + Object.keys(s).length + ' · فہرست ≠ سرور ' + dif + ' · سرور پر خانہ نہیں ' + miss + ' · منفی ' + neg + ' · پرانے فون کا کام باقی ' + old + ' · فہرست میں نام نہیں ' + gone.length + ' · ایک ہی فرق دو بار ' + dup + (bad ? ' · نہ پڑھی گئی لائنیں ' + bad : ''),
      'فرق بھیجنے والے فون: ' + (Object.keys(dev).map(function (d) { return d + ' (' + dev[d] + ')'; }).join('، ') || 'ابھی کوئی نہیں'),
      'نوٹ: فہرست = customers / suppliers کا کلاؤڈ ڈبہ، جو سرور سے چند لمحے پیچھے رہ سکتا ہے؛ «فہرست ≠ سرور» اکیلا غلطی کا ثبوت نہیں۔ کسی فون کی سکرین کی اپنی رقم یہاں نہیں ہوتی، وہ اوپر بلیک باکس کی لائنوں (فون کا نشان) سے ملائیں۔', '', '== ہر کھاتہ (صفر والے چھوڑ کر) ==');
    rows.forEach(function (r) { out.push(r[1]); });
    gone.forEach(function (k) { out.push('⚠️ فہرست میں نام نہیں · ' + k + ' · سرور ' + s[k]); });
    out.push('', '== ہر فرق، پرانا سے نیا (balLog، ' + days[0] + ' تا ' + days[2] + ') — کل ' + log.length + ' ==');
    log.forEach(function (e) { out.push('[' + at(e.t) + '] ' + Object.keys(e.x || {}).map(function (k) { return (nm[k.slice(0, -1)] || k) + (k.slice(-1) === 'w' ? ' ایڈوانس ' : ' بقایا ') + (e.x[k] > 0 ? '+' : '') + e.x[k]; }).join('، ') + ' · ' + (e.u || '—') + ' · فون ' + (e.d || '—') + ' · ⚙️ ' + (e.f || e.k || '') + '\n   RAW: ' + JSON.stringify(e)); });
    return { t: out.join('\n'), s: (on ? '🟢 چالو' : '⏸️ بند') + ' · ' + log.length + ' تبدیلیاں' };
  }
  /* 🎒 HD#492 (مالک کا حکم، 22 دسمبر 2026 — #845): ٹیکسٹ فائل نہیں، ایک مکمل زپ — ریکارڈ + ایپ کی تازہ فائلیں + ہدایت (bbBundle، help/app.js)؛ فری اور پیڈ دونوں Claude کے لیے یہی ایک۔ پتا (url) زندہ رہتا ہے تاکہ «دوبارہ ڈاؤن لوڈ» چلے */
  function zipSave(blob, nm) {
    if (AI.url) { try { URL.revokeObjectURL(AI.url); } catch (y) {} }
    AI.url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = AI.url; a.download = nm; document.body.appendChild(a); a.click(); a.remove();
  }
  async function aiFile(L, kind) {
    var txt = aiText(L, kind), bad = L.filter(isBad).length, d = new Date(), h = d.getHours();
    var nm = 'BLACKBOX-' + F.app + '-' + (F.snap ? 't' + F.snap : ({ 0: 'aaj', 1: 'kal', 2: 'parson', 9: '3din' })[F.day]) + '-' + (kind === 'cur' ? 'filter' : kind) + '-' + pad(h % 12 || 12) + pad(d.getMinutes()) + (h < 12 ? 'AM' : 'PM') + '.zip';
    if (typeof window.bbBundle !== 'function') throw new Error('ہیلپ ڈیسک پورا نہیں کھلا — صفحہ تازہ کر کے دوبارہ دبائیں');
    var bal = null;
    if (F.app === 'FM') {
      aiMsg('<div class="rcem">💰 سرور کا بقایا آ رہا ہے…</div>');
      try { bal = await fmBalText(); } catch (e) { var m = (e && e.message) || 'نیٹ'; bal = { err: 1, s: m, t: '\n\n== 💰 سرور کا بقایا: نہیں پڑھا گیا — ' + m + ' ==' }; }
      txt += bal.t;
    }
    var r = await window.bbBundle(F.app, { text: txt, n: L.length, bad: bad, kind: kind }, function (t) { aiMsg('<div class="rcem">🎒 ایپ کی تازہ فائلیں جڑ رہی ہیں… ' + E(t || '') + '</div>'); });
    zipSave(r.blob, nm);
    return { nm: nm, n: L.length, bad: bad, kb: r.blob.size / 1024, files: r.count, ver: r.ver, miss: r.miss, bal: bal };
  }
  function aiDone(r) {
    return '<div style="background:#dcfce7;border:1.5px solid #86efac;border-radius:12px;padding:10px 12px;line-height:2;color:#14532d"><b>✅ مکمل زپ ڈاؤن لوڈ ہو گئی</b>' + (r.slow ? '<div>⏱️ سست صفحوں کی رپورٹ: ' + r.n + ' بار</div>' : '<div>📼 ریکارڈ: ' + r.n + ' لائنیں (گڑبڑ ' + r.bad + ')</div>') + (r.bal && !r.bal.err ? '<div>💰 سرور کا بقایا: ' + E(r.bal.s) + '</div>' : '') + '<div>📦 ایپ کی تازہ فائلیں: ' + r.files + ' · ورژن <bdi>' + E(r.ver) + '</bdi></div><div>سائز: <bdi>' + (r.kb > 1024 ? (r.kb / 1024).toFixed(1) + ' MB' : Math.ceil(r.kb) + ' KB') + '</bdi></div>'
      + (r.bal && r.bal.err ? '<div style="background:#fee2e2;color:#991b1b;border-radius:10px;padding:4px 10px">⚠️ سرور کا بقایا نہیں آیا (<bdi>' + E(r.bal.s) + '</bdi>) — زپ دوبارہ بنائیں</div>' : '')
      + (r.miss.length ? '<div style="background:#fee2e2;color:#991b1b;border-radius:10px;padding:4px 10px">⚠️ یہ فائلیں نیٹ کی وجہ سے نہیں آئیں: <bdi>' + E(r.miss.join(', ')) + '</bdi> — زپ دوبارہ بنائیں</div>' : '') + '<div dir="ltr" style="font:700 12px Arial,sans-serif;overflow-wrap:anywhere;text-align:right">' + E(r.nm) + '</div>'
      + '<div style="color:#334155">یہی ایک زپ Claude کی چیٹ میں 📎 سے لگا دیں، ساتھ کچھ اور نہیں لگانا۔</div>'
      + '<a href="' + AI.url + '" download="' + E(r.nm) + '" style="display:block;text-align:center;background:#166534;color:#fff;border-radius:10px;padding:8px;margin-top:6px;font-weight:800;text-decoration:none">⬇️ فائل نہیں آئی؟ دوبارہ ڈاؤن لوڈ کریں</a></div>';
  }
  function aiMsg(h) { var m = $('#recSh [data-l="aim"]'); if (m) m.innerHTML = h; }
  function aiErr(t) { return '<div style="background:#fee2e2;color:#991b1b;border-radius:12px;padding:10px 12px;line-height:1.9">❌ ' + E(t) + '</div>'; }
  function aiWait() { modal('<h3>🎒 زپ بن رہی ہے</h3><div data-l="aim"><div class="rcem">⏳ پہلے والی زپ بن رہی ہے…</div></div>'); }
  function aiOpen() { if (AI.busy) return aiWait(); AI.day = String(F.day); AI.kind = 'all'; modal('<div data-l="aib"></div>'); aiPaint(); }
  function aiPaint() {
    var m = $('#recSh [data-l="aib"]'); if (!m || AI.busy) return;
    function bt(g, v, t, s) { var on = AI[g] === v; return '<button data-r="aio" data-g2="' + g + '" data-v="' + v + '" aria-pressed="' + on + '" style="border:2px solid ' + (on ? '#7c3aed' : '#cbd5e1') + ';background:' + (on ? '#7c3aed' : '#fff') + ';color:' + (on ? '#fff' : '#1e293b') + ';border-radius:12px;padding:8px 6px;font:inherit;font-size:15px;font-weight:800;line-height:1.7;cursor:pointer">' + t + (s ? '<small style="display:block;font-weight:400;font-size:12.5px;opacity:.9">' + s + '</small>' : '') + '</button>'; }
    if (AI.kind === 'cur' && !(F.L.length && AI.day === String(F.day))) AI.kind = 'all';
    m.innerHTML = '<h3>🤖 Claude کو بھیجیں</h3>'
      + (F.snap ? '' : '<div style="font-weight:800;margin:6px 0 4px">📅 کون سا دن؟</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">' + bt('day', '0', 'آج') + bt('day', '1', 'کل') + bt('day', '2', 'پرسوں') + bt('day', '9', 'تینوں دن') + '</div>')
      + '<div style="font-weight:800;margin:12px 0 4px">📜 کون سی لائنیں؟</div><div style="display:grid;gap:6px">' + bt('kind', 'all', '📚 پورا ریکارڈ', 'ٹھیک + گڑبڑ، سب لائنیں') + bt('kind', 'bad', '🚨 صرف گڑبڑ والی', 'ہر ایک کے آگے پیچھے کی حرکتیں ساتھ')
      + (F.L.length && AI.day === String(F.day) ? bt('kind', 'cur', '🔍 جو ابھی سامنے ہیں (' + F.L.length + ')', 'لگے ہوئے فلٹر کے مطابق') : '') + '</div>'
      + '<div style="font-size:13px;color:#475569;line-height:1.9;margin-top:10px">زپ میں: 📼 یہ ریکارڈ + 📦 ایپ کی تازہ فائلیں + 📝 Claude کے لیے ہدایت</div>'
      + '<button data-r="aigo" style="display:block;width:100%;margin:6px 0 8px;border:0;border-radius:12px;background:#166534;color:#fff;font:inherit;font-size:18px;font-weight:900;padding:11px;cursor:pointer">🎒 مکمل زپ بنائیں</button><div data-l="aim"></div>';
  }
  async function aiGo() {
    if (AI.busy) return; var d = +AI.day, k = AI.kind, app = F.app, go = $('#recSh [data-r="aigo"]');
    AI.busy = true; if (go) go.disabled = true; aiMsg('<div class="rcem">⏳ ریکارڈ آ رہا ہے…</div>');
    try {
      if (k !== 'cur') { if (!F.snap) F.day = d; await refresh(true); }   /* تازہ ترین ریکارڈ */
      if (F.app !== app || (!F.snap && F.day !== d)) throw new Error('دن یا ایپ بدل گئی — دوبارہ دبائیں');
      if (F.err) throw new Error('ریکارڈ نہیں آیا: ' + F.err);
      if (!DATA.length) throw new Error('اس دن کا کوئی ریکارڈ نہیں ملا');
      var L = k === 'cur' ? F.L : k === 'bad' ? DATA.filter(isBad) : DATA;
      if (!L.length) { aiMsg('<div style="background:#dcfce7;color:#14532d;border-radius:12px;padding:10px 12px;line-height:1.9">✅ اس دن کوئی گڑبڑ والی لائن نہیں — بھیجنا ہو تو «📚 پورا ریکارڈ» چنیں۔</div>'); return; }
      aiMsg(aiDone(await aiFile(L, k)));
    } catch (e) { aiMsg(aiErr(e.message || 'زپ نہیں بنی')); }
    finally { AI.busy = false; if (go) go.disabled = false; }
  }
  async function aiQuick() {
    if (AI.busy) return aiWait(); if (!F.L.length) return;
    AI.busy = true; modal('<h3>🎒 مکمل زپ</h3><div data-l="aim"><div class="rcem">⏳</div></div>');
    try { aiMsg(aiDone(await aiFile(F.L, 'cur'))); } catch (e) { aiMsg(aiErr(e.message || 'زپ نہیں بنی')); } finally { AI.busy = false; }
  }
  /* ⏱️ HD#595 (عبدالحفیظ صاحب کا حکم، 2 جنوری 2027): سپیڈ میٹر — جو صفحہ 2 سیکنڈ سے دیر میں کھلا (ایپ کا رفتار کا نگران، لائن کا خانہ sl)۔
     ہمیشہ تینوں دن کا ریکارڈ (F.pd = پہلے والا دن، واپسی پر وہی)؛ صرف پڑھنا۔ فون کا ورژن صرف سست لائن پر آتا ہے: نہ ہو تو صاف «معلوم نہیں» / «ناپا نہیں گیا»، اندازہ نہیں۔
     رپورٹ (پیڈ Claude): اسی bbBundle سے؛ گاہک / ملازم کے نام، رقم اور نمبر نکال کر۔ */
  var SPD = { d: '9' }, SPW = { net: 'نیٹ / سرور کا انتظار', busy: 'فون پہلے سے کسی کام میں پھنسا تھا', work: 'فون پر بھاری کام', ui: 'سکرین نے دیر کی', open: 'ایپ کھلنے میں دیر' };
  function spdDay(k) {   /* سپیڈ میٹر میں جاتے / نکلتے دن بدلا؟ */
    if (k === '⏱') { if (F.k === '⏱') return false; F.pd = F.day; F.day = 9; return F.pd !== 9; }
    if (F.k !== '⏱') return false; var was = F.day; F.day = F.pd || 0; return F.day !== was;
  }
  function spdCls(o) { var on = !!RA[F.app].spd, b = $('[data-r="kt"][data-k="⏱"]', o); if (b) b.style.display = on ? '' : 'none'; o.classList.toggle('rcspd', F.k === '⏱'); }
  function sec1(ms) { return (ms / 1000).toFixed(1); }
  function spdL(d) { var k = d === '9' ? '' : dayKey(Date.now() - d * 864e5); return DATA.filter(function (e) { return e.sl && (!k || dayKey(e.t) === k); }); }
  function spdG(L, key) {   /* ایک جیسے اکٹھے، سب سے سست اوپر */
    var g = {}, A = [];
    L.forEach(function (e) { var z = e.sl, k = key(z), x = g[k]; if (!x) { x = g[k] = { z: z, L: [], m: 0, s: 0, d: {} }; A.push(x); } x.L.push(e); x.s += z.ms; x.m = Math.max(x.m, z.ms); x.d[e.d] = z.ph || x.d[e.d] || ''; });
    return A.sort(function (a, b) { return b.m - a.m || b.L.length - a.L.length; });
  }
  function spdK(z) { return [z.pg, z.b, z.y].join('|'); }
  function spdFons() {   /* DATA نئی سے پرانی: پہلی لائن = آخری ریکارڈ */
    var g = {}, A = [], S = RA[F.app].spd;
    DATA.forEach(function (e) { if (!e.d) return; var x = g[e.d]; if (!x) { x = g[e.d] = { d: e.d, t: e.t, u: e.u || '', v: '', ph: '' }; A.push(x); } if (e.sl && !x.v) { x.v = e.sl.v || ''; x.ph = e.sl.ph || ''; } });
    A.forEach(function (x) { x.old = !x.v && x.t < S.t; }); return A;
  }
  function spdDraw(o) {
    var P = spdFons(), all = spdL('9'), L = spdL(SPD.d === 's' ? '9' : SPD.d), nm = {}, h, S = RA[F.app].spd;
    P.forEach(function (x) { nm[x.d] = x.u; });
    function fon(d, ph) { return '📱' + E(d) + (nm[d] ? ' (' + E(nm[d]) + ')' : '') + (ph ? ' <bdi>' + E(ph) + '</bdi>' : ''); }
    function row(x, sum) { return '<div class="spr' + (x.m >= 5000 ? ' hi' : '') + '"><div class="s">' + sec1(x.m) + '<small>سیکنڈ</small></div><div class="t"><b>' + E(x.z.pg || '—') + '</b>' + (!sum && x.z.b ? ' ← بٹن «' + E(x.z.b) + '»' : '') + '<small>' + x.L.length + ' بار' + (x.L.length > 1 ? ' · اوسط ' + sec1(x.s / x.L.length) + ' سیکنڈ' : '') + (sum ? '' : ' · ' + E(SPW[x.z.y] || x.z.y || '')) + '</small>' + (sum ? '' : '<small>' + Object.keys(x.d).map(function (d) { return fon(d, x.d[d]); }).join('، ') + '</small>') + '</div></div>'; }
    $('[data-r="st"]', o).innerHTML = '<span class="rclv">● لائیو</span>' + (F.at ? '<span>تازہ: ' + hm(F.at) + '</span>' : '') + (F.err ? '<span style="color:#b91c1c">❌ ' + E(F.err) + '</span>' : '');
    F.L = []; o.classList.remove('rcfoc', 'rcbadH');
    h = '<div class="spf">' + (P.length ? P.map(function (x) { return '<div>' + fon(x.d, x.ph) + ' · ' + (x.v ? '<span class="y"><bdi>' + E(x.v) + '</bdi></span>' : x.old ? '<span class="n">پرانا ورژن، ابھی ناپا نہیں گیا</span>' : 'ورژن معلوم نہیں، سست صفحہ نہیں آیا') + ' · آخری ریکارڈ <bdi>' + dmy(x.t) + '</bdi>، <bdi>' + hm(x.t).slice(0, 5) + '</bdi></div>'; }).join('') : 'تین دن میں کسی فون کا ریکارڈ نہیں آیا') + '</div>'
      + '<div class="spt">' + [['9', 'تینوں دن'], ['0', 'آج'], ['1', 'کل'], ['2', 'پرسوں'], ['s', '📊 سمری']].map(function (x) { return '<button data-r="spd" data-d="' + x[0] + '"' + (SPD.d === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + (L.length ? '<button data-r="spgz" class="go">🤖 کلاڈ کو رپورٹ بھیجیں</button>' : '') + '</div>';
    if (SPD.d === 's') h += [['0', 'آج'], ['1', 'کل'], ['2', 'پرسوں'], ['9', 'تینوں دن']].map(function (x) { var G = spdG(spdL(x[0]), function (z) { return z.pg; }); return '<div class="sph">📅 ' + x[1] + '</div>' + (G.length ? G.map(function (y) { return row(y, 1); }).join('') : '<div class="rcem" style="padding:4px">کوئی سست صفحہ نہیں لکھا گیا</div>'); }).join('');
    else h += L.length ? spdG(L, spdK).map(function (x) { return row(x); }).join('') : '<div class="rcem">' + (F.err ? '❌ ریکارڈ نہیں آیا — اوپر وجہ دیکھیں' : all.length ? 'اس دن کوئی سست صفحہ نہیں لکھا گیا' : P.some(function (x) { return !x.old; }) ? 'ابھی تک کوئی سست صفحہ نہیں لکھا گیا' : '⏳ ابھی ناپا نہیں گیا: کسی فون نے <bdi>' + E(S.v) + '</bdi> یا اس کے بعد کا ورژن چلا کر ریکارڈ نہیں بھیجا۔ اس کا مطلب «سب تیز» نہیں۔') + '</div>';
    var ls = $('[data-r="ls"]', o), vk = '⏱' + F.app + SPD.d, sc = ls.dataset.vk === vk ? ls.scrollTop : 0; ls.innerHTML = h; ls.dataset.vk = vk; ls.scrollTop = sc;
  }
  function spdMask() {   /* نام اور نمبر نکالنے والا */
    var C = CM[cmKey(F.app)] || { L: [] }, m = {}, W = '[A-Za-z0-9\\u0600-\\u06ff]';
    function add(n) { n = String(n || '').replace(/\s+/g, ' ').trim(); if (n.length > 1) m[n] = 1; }
    C.L.forEach(function (x) { add(x.n); }); DATA.forEach(function (e) { add(e.u); add(e.by); if (ptyKey(e)) add(e.n); });
    var A = Object.keys(m).sort(function (a, b) { return b.length - a.length; });
    var R = A.map(function (n) { return new RegExp('(^|(?!' + W + ').)' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?!' + W + ')', 'g'); });
    return function (t, num) {
      t = String(t || '').replace(/\s+/g, ' ');
      R.forEach(function (x) { t = t.replace(x, '$1[نام]'); });
      if (t.length >= 20) A.forEach(function (n) { for (var k = n.length - 1; k > 2; k--) if (t.slice(-k) === n.slice(0, k)) { t = t.slice(0, -k) + '[نام]'; break; } });   /* کٹا ہوا عنوان */
      return num ? t.replace(/[\d۰-۹٠-٩][\d۰-۹٠-٩,.\-\/]*/g, '#') : t;
    };
  }
  function spdText(L) {
    var M = spdMask(), A = DATA.slice().sort(function (a, b) { return a.t - b.t; }), G = spdG(L, spdK), day = SPD.d === 's' ? '9' : SPD.d;
    var out = ['⏱️ سپیڈ میٹر — سست صفحوں کی رپورٹ', 'ایپ: ' + RA[F.app].name + ' · دن: ' + AID[day] + ' · بنی: ' + new Date().toLocaleString('en-GB'), 'حد: 2 سیکنڈ۔ گاہک / ملازم کے نام اور نمبر جان بوجھ کر نکالے گئے ہیں ([نام]، #)۔', '', '== فون =='];
    spdFons().forEach(function (x) { out.push('  ' + x.d + (x.ph ? ' · ' + x.ph : '') + ' · ورژن ' + (x.v || (x.old ? 'نگران سے پرانا، ناپا نہیں گیا' : 'معلوم نہیں')) + ' · آخری ریکارڈ ' + dmy(x.t) + ' ' + hm(x.t)); });
    out.push('', '== سست صفحے (سب سے سست اوپر) ==');
    G.forEach(function (x, i) { out.push('#' + (i + 1) + ' ' + M(x.z.pg, 1) + (x.z.b ? ' ← ' + M(x.z.b, 1) : '') + ' · زیادہ سے زیادہ ' + sec1(x.m) + 's · اوسط ' + sec1(x.s / x.L.length) + 's · ' + x.L.length + ' بار · وجہ ' + x.z.y + ' (' + (SPW[x.z.y] || '') + ') · فون ' + Object.keys(x.d).join(', ')); });
    out.push('', '== ہر بار، اسی فون کی آگے پیچھے 60 سیکنڈ کی حرکتیں ساتھ (صرف قسم اور فنکشن) ==');
    G.forEach(function (x, i) {
      out.push('', '---- #' + (i + 1) + ' ----');
      x.L.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (e) {
        var z = e.sl; out.push('▶️ [' + dmy(e.t) + ' ' + hm(e.t) + '] ' + z.ms + 'ms · ' + z.y + (z.fn ? ' · fn ' + M(z.fn) : '') + ' · ایپ کھلے ' + z.up + 's · نیٹ ' + z.nt + ' · فون ' + e.d + ' ' + (z.ph || '') + ' · ' + (z.v || ''));
        var n = A.filter(function (y) { return y.d === e.d && !y.sl && Math.abs(y.t - e.t) <= 60000; });
        n.slice(0, 30).forEach(function (y) { out.push('     ' + hm(y.t) + ' · ' + (KN[y.k] || y.k) + (y.sk ? ' · ' + y.sk : '') + (y.s ? ' · ⚙️ ' + M(y.s) : '')); });
        if (n.length > 30) out.push('     … اور ' + (n.length - 30));
      });
    });
    return out.join('\n');
  }
  async function spdSend() {
    if (AI.busy) return aiWait(); var L = spdL(SPD.d === 's' ? '9' : SPD.d), app = F.app; if (!L.length) return;
    AI.busy = true; modal('<h3>⏱️ سپیڈ رپورٹ</h3><div data-l="aim"><div class="rcem">⏳</div></div>');
    try {
      if (typeof window.bbBundle !== 'function') throw new Error('ہیلپ ڈیسک پورا نہیں کھلا — صفحہ تازہ کر کے دوبارہ دبائیں');
      var C = CM[cmKey(app)]; if (C && C.bad) C.at = 0; await cmLoad(app); C = CM[cmKey(app)];
      if (!C || C.bad || !C.L.length) { throw new Error('گاہکوں کی فہرست نہیں آئی، اس کے بغیر رپورٹ سے نام نہیں نکل سکتے — دوبارہ دبائیں'); }
      if (F.app !== app) throw new Error('ایپ بدل گئی — دوبارہ دبائیں');
      var d = new Date(), h = d.getHours(), nm = 'PAID-SPEED-' + app + '-' + ({ 0: 'aaj', 1: 'kal', 2: 'parson' }[SPD.d] || '3din') + '-' + pad(h % 12 || 12) + pad(d.getMinutes()) + (h < 12 ? 'AM' : 'PM') + '.zip';
      var r = await window.bbBundle(app, { text: spdText(L), n: L.length, kind: 'slow' }, function (t) { aiMsg('<div class="rcem">🎒 ایپ کی تازہ فائلیں جڑ رہی ہیں… ' + E(t || '') + '</div>'); });
      zipSave(r.blob, nm);
      aiMsg(aiDone({ slow: 1, nm: nm, n: L.length, kb: r.blob.size / 1024, files: r.count, ver: r.ver, miss: r.miss }));
    } catch (e) { aiMsg(aiErr(e.message || 'زپ نہیں بنی')); } finally { AI.busy = false; }
  }
  /* 👥 HD#471 (مالک کا حکم، 20 دسمبر 2026): «تمام گاہک اصل ناموں کے ساتھ ڈراپ ڈاؤن میں — نام خود ٹائپ نہ کرنا پڑے»۔
     ایپ کی اپنی کلاؤڈ فہرست صرف پڑھنا (FM: shopData/customers + shopData/suppliers، خانہ json؛ SM: چنی دکان کا data/customers + data/suppliers) — کچھ نہیں بدلتا۔
     ساتھ بلیک باکس میں آئے وہ نام بھی جو فہرست میں نہ ہوں۔ 10 منٹ بعد دوبارہ۔ */
  var CM = {};
  function cmKey(a) { return a + '|' + (a === 'SM' ? ((shopGet() || {}).p || '') : 'shopData/'); }
  async function cmLoad(a) {
    var k = cmKey(a), C = CM[k]; if (C && (C.busy || Date.now() - C.at < 6e5)) return C.busy || null;
    C = CM[k] = CM[k] || { L: [] };
    C.busy = (async function () {
      var c = RA[a], tok = await token(a), sp = a === 'SM' ? (shopGet() || {}).p : 'shopData/'; if (!tok || !sp) return;
      var out = []; C.bad = 0;
      for (var x of [['customers', 0], ['suppliers', 1]]) {
        try {
          var r = await fetch('https://firestore.googleapis.com/v1/projects/' + c.project + '/databases/(default)/documents/' + sp.replace(/\/?$/, '/') + x[0] + '?key=' + c.key, { headers: { Authorization: 'Bearer ' + tok }, cache: 'no-store' });
          if (!r.ok) { if (r.status !== 404) C.bad = 1; continue; }
          var j = await r.json(), st = czText(j.fields && j.fields.json && j.fields.json.stringValue), A = st ? JSON.parse(st) : [];
          (Array.isArray(A) ? A : []).forEach(function (y) { if (!y || !y.name || y.deleted || y.isDeleted) return;
            out.push({ k: (x[1] ? 's|' : 'c|') + N(y.name), n: String(y.name).trim(), sup: !!x[1], ph: y.phone || '', id: x[1] ? y.supplier_id : y.customer_id, ob: +(y.openingBalance || y.opening_balance || 0) || 0, sr: +(y.serial_no || (x[1] ? y.supplier_id : y.customer_id)) || 0, bal: x[1] ? (y.total_payable != null ? +y.total_payable : y.balance != null ? +y.balance : null) : (y.total_receivable != null ? +y.total_receivable : null) }); });
        } catch (e) { C.bad = 1; }
      }
      C.L = out; C.at = Date.now();
    })();
    try { await C.busy; } finally { C.busy = null; }
  }
  function cmGet(k) { var C = CM[cmKey(F.app)]; return C ? C.L.filter(function (x) { return x.k === k; })[0] || null : null; }
  /* ✅ HD#478 (مالک کا حکم، 21 دسمبر 2026 — ہیلپ ڈیسک #821): مالک کی منظوری سے کی گئی ایک بار والی درستی لال نہیں — «✅ منظور شدہ درستی»، گڑبڑ میں نہیں گنی جاتی۔
     آئندہ FM#645 سے ایپ خود لائن پر ok لکھتی ہے؛ پرانی لائنیں (بلیک باکس کبھی بدلا نہیں جاتا) یہاں کی فہرست OKFIX سے پہچانی جاتی ہیں۔ */
  var OKFIX = [
    { a: 'FM', s: /(^|← )fix808\b/, t: 'FM#640 (#808) — مالک کی منظوری سے کینسل بلوں کا فالتو سٹاک ہٹایا' },
    { a: 'FM', s: /adminVoidBill/, t0: 1797759900000, t1: 1797760800000, t: '20/12 دوپہر 2:47 کے کینسل بلوں کا فالتو سٹاک — FM#640 (#808) سے درست ہو چکا' },
    { a: 'FM', k: 'al', s: /_syncSetBase/, t0: 1797759900000, t1: 1797760800000, t: 'دوسرے فون کا وقتی ملاپ — FM#640 (#808) سے درست ہو چکا' }
  ];
  function okOf(e, a) {
    if (!e) return ''; if (e.ok) return typeof e.ok === 'string' ? e.ok : 'منظور شدہ درستی'; a = a || F.app;
    for (var i = 0; i < OKFIX.length; i++) { var x = OKFIX[i]; if (x.a !== a || (x.k && e.k !== x.k) || (x.t0 && !(e.t >= x.t0 && e.t <= x.t1)) || !x.s.test(e.s || '')) continue; return x.t; }
    return '';
  }
  function rawBad(e) { return !!(e.w || e.k === 'al' || (e.k === 'bl' && billBad(e))); }
  function isBad(e) { return !!(e.w || (F.badSet || {})[e.i]) && !okOf(e); }
  function csList() {
    var C = CM[cmKey(F.app)], M = (C && C.L) || [], seen = {}, cu = [], su = [];
    M.forEach(function (x) { if (seen[x.k]) return; seen[x.k] = 1; (x.sup ? su : cu).push(x); });
    (RA[F.app].srv ? [] : parties()).forEach(function (p) { if (seen[p.k]) return; seen[p.k] = 1; (p.sup ? su : cu).push({ k: p.k, n: p.n, sup: p.sup, sr: 0, bal: p.bal }); });
    var srt = function (a, b) { return (a.sr || 1e9) - (b.sr || 1e9) || a.n.localeCompare(b.n); }; cu.sort(srt); su.sort(srt);
    return { cu: cu, su: su, ready: !!(C && C.at) };
  }
  function cuName(k) { if (!k) return ''; var m = cmGet(k); if (m) return m.n; var p = parties().filter(function (x) { return x.k === k; })[0]; return p ? p.n : k.slice(2); }
  function csFill() {   /* 🎨 HD#474: اوپر کا بٹن — چنا گاہک یا «گاہک چنیں» */
    var o = $('#recSh'), b0 = o && $('[data-r="csb"]', o); if (!b0) return;
    var X = csList(), t = F.cu ? (F.cu[0] === 's' ? '🚚 ' : '👤 ') + E(cuName(F.cu)) : '👥 گاہک / بیوپاری چنیں — ' + X.cu.length + ' گاہک' + (X.su.length ? '، ' + X.su.length + ' بیوپاری' : '') + (X.ready ? '' : ' …');
    var h = '<span class="t">' + t + '</span>' + (F.cu ? '<span class="rcx" data-r="fx" data-f="cu" title="گاہک کا فلٹر ہٹائیں">✖</span>' : '<span class="ar">▾</span>');
    if (b0.dataset.h !== h) { b0.dataset.h = h; b0.innerHTML = h; }
    b0.classList.toggle('on', !!F.cu); b0.parentNode.style.display = RA[F.app].srv ? 'none' : '';
  }
  function csOpen() {
    var o = $('#recSh'), X = csList(), old = $('.rccsp', o); if (old) old.remove();
    var row = function (x, i) { var b = x.bal, bc = b == null ? '' : b > 0.5 ? ' r' : b < -0.5 ? ' g' : ' z';
      return '<button data-r="csp" data-c="' + E(x.k) + '" data-n="' + E(x.n) + '" class="rccso' + (i % 2 ? ' alt' : '') + (x.k === F.cu ? ' on' : '') + (x.sup ? ' sp' : '') + '"><span class="sr">' + (x.sr || '·') + '</span><span class="nm">' + E(x.n) + '</span>' + (b != null ? '<span class="bl' + bc + '">' + nf(b) + '</span>' : '') + '</button>'; };
    var d = document.createElement('div'); d.className = 'rccsp';
    d.innerHTML = '<div class="rccsi"><div class="hd"><b>👥 گاہک / بیوپاری چنیں</b><button data-r="csx">✖</button></div><input data-csq="1" type="search" placeholder="🔍 نام سے ڈھونڈیں (اختیاری)">'
      + '<div class="ls">' + (F.cu ? '<button data-r="fx" data-f="cu" class="rccso clr">✖ کوئی گاہک نہیں (فلٹر ہٹائیں)</button>' : '')
      + (X.cu.length ? '<div class="gh">👤 گاہک (' + X.cu.length + ') <small>بقایا: لال = لینا ہے</small></div>' + X.cu.map(row).join('') : '')
      + (X.su.length ? '<div class="gh s">🚚 بیوپاری (' + X.su.length + ') <small>بقایا: دینا ہے</small></div>' + X.su.map(row).join('') : '')
      + (X.cu.length + X.su.length ? '' : '<div class="rcem">⏳ فہرست آ رہی ہے…</div>') + '</div></div>';
    d.addEventListener('click', function (e) { if (e.target === d) d.remove(); });
    o.appendChild(d); var on = $('.rccso.on', d); if (on) try { on.scrollIntoView({ block: 'center' }); } catch (y) {}
  }
  function cuHead(k) { var p = parties().filter(function (x) { return x.k === k; })[0], M = cmGet(k), bal = p && p.bal != null ? p.bal : M ? M.bal : null;
    return '<div class="rccn"><div class="nm">' + (k[0] === 's' ? '🚚 ' : '👤 ') + E(cuName(k)) + '</div>' + (bal != null ? '<div class="bl' + (bal > 0.5 ? ' r' : '') + '">بقایا: <b dir="ltr">' + rs(bal) + '</b></div>' : '') + '<div class="sb">' + (F.g === 'bad' ? '🚨 صرف گڑبڑ والی لائنیں' : '✅ صرف صاف لائنیں') + ' · ' + ({ 0: 'آج', 1: 'کل', 2: 'پرسوں', 9: 'تینوں دن' })[F.day] + '</div></div>'; }
  /* 🏷️ HD#474: گڑبڑ / صاف کے دو بٹن (گنتی چنے گاہک اور دن کے حساب سے) + جو فلٹر لگے ہیں ان کی پٹی، ہر ایک کے ساتھ ✖ */
  function fcDraw(o) {
    var gb = $('[data-r="gb"]', o), fc = $('[data-r="fc"]', o); if (!gb || !fc) return;
    var B = DATA.filter(function (e) { return !F.cu || ptyKey(e) === F.cu; }), nb = B.filter(isBad).length;
    gb.innerHTML = DATA.length ? '<button data-r="g" data-g="bad" class="bad' + (F.g === 'bad' ? ' on' : '') + '">🚨 گڑبڑ والی لائنیں <b>' + nb + '</b></button><button data-r="g" data-g="ok" class="ok' + (F.g === 'ok' ? ' on' : '') + '">✅ صاف لائنیں <b>' + (B.length - nb) + '</b></button>' : '';
    var K = {}, c = []; KT.forEach(function (x) { K[x[0]] = x[1]; });
    if (F.day) c.push(['day', '📅 ' + ({ 1: 'کل', 2: 'پرسوں', 9: 'تینوں دن' })[F.day]]);
    if (F.cu) c.push(['cu', (F.cu[0] === 's' ? '🚚 ' : '👤 ') + cuName(F.cu)]);
    if (F.g) c.push(['g', F.g === 'bad' ? '🚨 گڑبڑ والی' : '✅ صاف']);
    if (F.k !== '@' && F.k !== '') c.push(['k', K[F.k] || F.k]);
    if (F.k === '') c.push(['k', '📜 سب']);
    if (F.q) c.push(['q', '🔍 ' + F.q]); if (F.who) c.push(['who', '👤 ' + F.who]); if (F.from || F.to) c.push(['tm', '🕒 ' + (F.from || '…') + ' – ' + (F.to || '…')]); if (F.o) c.push(['o', '📜 ' + (F.on || F.o)]);
    fc.innerHTML = c.length ? '<span class="l">لگے فلٹر:</span>' + c.map(function (x) { return '<span class="fcc">' + E(x[1]) + '<span class="rcx" data-r="fx" data-f="' + x[0] + '">✖</span></span>'; }).join('') : '';
  }
  /* ================= 👥 HD#470: گاہک کی بنیاد پر — فہرست، پھر اسی کے بل / بکنگ / وصولی / کھاتہ ایپ والی شکل میں ================= */
  var KT = [['@', '👥 گاہک'], ['', '📜 سب'], ['⏱', '⏱️ سپیڈ میٹر'], ['bl', '🧾 بل'], ['bk', '📋 بکنگ'], ['py', '💵 وصولی'], ['pr', '🥬 سبزی'], ['st', '📦 سٹاک'], ['ch', '📥 چالان'], ['sp', '🚚 بیوپاری'], ['cp', '🛒 خریداری'], ['ex', '💸 خرچہ'], ['us', '🔑 ملازم'], ['~', '⚙️ ایپ خود']];
  function ckAll() { try { return JSON.parse(localStorage.getItem('pbthd_rec_ck') || '{}') || {}; } catch (e) { return {}; } }
  function ckSet(id, on) { var m = ckAll(); if (on) m[id] = Date.now(); else delete m[id]; var ks = Object.keys(m); if (ks.length > 3000) ks.sort(function (x, y) { return m[x] - m[y]; }).slice(0, ks.length - 3000).forEach(function (k) { delete m[k]; }); try { localStorage.setItem('pbthd_rec_ck', JSON.stringify(m)); } catch (e) {} }
  function ckBox(id, CK) { var on = !!CK[F.app + '|' + id]; return '<label class="rcck' + (on ? ' on' : '') + '"><input type="checkbox" data-ck="' + E(F.app + '|' + id) + '"' + (on ? ' checked' : '') + '> دیکھ لیا</label>'; }
  function isSup(e) { return e.k === 'sp' || (e.k === 'py' && ((e.f && (e.f.party_type === 'supplier' || e.f.direction === 'out')) || /بیوپاری/.test(e.x || ''))); }
  function ptyKey(e) { if (!e.n || !/^(bl|bk|py|cu|rc|pb|sp|bb)$/.test(e.k)) return ''; return (isSup(e) ? 's|' : 'c|') + N(e.n); }
  function rs(n) { return 'Rs ' + nf(n); }
  function balOf(e) {   /* گاہک / بیوپاری کا بقایا: پہلے → بعد */
    if (e.k !== 'cu' && e.k !== 'sp') return null;
    if (e.b != null && e.a != null && /بقایا/.test(e.x || '')) return { b: +e.b, a: +e.a };
    var m = /بقایا Rs\s*(-?[\d.,]+)\s*→\s*(-?[\d.,]+)/.exec(e.x || ''); return m ? { b: +m[1].replace(/,/g, ''), a: +m[2].replace(/,/g, '') } : null;
  }
  function parties() {
    var P = {};
    DATA.forEach(function (e) { var k = ptyKey(e); if (!k) return;   /* DATA نئی سے پرانی — پہلی لائن ہی آخری حرکت */
      var p = P[k] || (P[k] = { k: k, n: e.n, sup: k[0] === 's', t: e.t, L: [], bl: {}, bk: {}, py: 0, w: 0, del: 0, res: 0, bal: null });
      p.L.push(e); if (e.k === 'bl' || e.k === 'pb') p.bl[e.o || e.i] = 1; if (e.k === 'bk') p.bk[e.o || e.i] = 1; if (e.k === 'py' || e.k === 'rc') p.py++;
      if (e.w || (F.badSet || {})[e.i]) p.w++; if (isDel(e)) p.del++; if (isRes(e)) p.res++;
      if (p.bal == null) { var B = balOf(e); if (B) p.bal = B.a; } });
    return Object.keys(P).map(function (k) { return P[k]; }).sort(function (a, b) { return b.t - a.t; });
  }
  function cuList(q) {
    var P = parties(), A = P.filter(function (p) { return (!q || N(p.n).indexOf(N(q)) >= 0) && (F.g !== 'bad' || p.w) && (F.g !== 'ok' || !p.w); });
    if (!DATA.length) return '<div class="rcem">' + (F.err ? '❌ ریکارڈ نہیں آیا — اوپر وجہ دیکھیں' : 'اس دن کا کوئی ریکارڈ نہیں — بلیک باکس صرف آج، کل اور پرسوں رکھتا ہے') + '</div>';
    var h = '<div class="rccuh">👥 ' + (q ? '«' + E(q) + '» — ' + A.length + ' ملے' : P.length + ' گاہک / بیوپاری') + ' <small>(آخری حرکت والا سب سے اوپر · ہر گاہک اوپر ڈراپ ڈاؤن «👥 گاہک چنیں» میں — لکھنا نہیں پڑتا)</small></div>';
    if (!A.length) return h + '<div class="rcem">اس نام کا کوئی گاہک اس دن کے ریکارڈ میں نہیں — دن «تینوں دن» کر کے دیکھیں</div>';
    return h + A.map(function (p) { var nb = Object.keys(p.bl).length, nk = Object.keys(p.bk).length;
      return '<button class="rccu' + (p.w ? ' w' : '') + '" data-r="cu" data-c="' + E(p.k) + '"><span class="cn">' + (p.sup ? '🚚 ' : '👤 ') + E(p.n) + '</span>'
        + (p.bal != null ? '<span class="cb' + (p.bal > 0.5 ? ' r' : '') + '">' + rs(p.bal) + '</span>' : '')
        + '<span class="cm">🕒 ' + tt(p.t) + (nb ? ' · 🧾 ' + nb + ' بل' : '') + (nk ? ' · 📋 ' + nk + ' بکنگ' : '') + (p.py ? ' · 💵 ' + p.py : '') + (p.del ? ' · <b class="cdl">🗑️ ' + p.del + ' مٹا</b>' : '') + (p.res ? ' · <b class="crs">↩️ ' + p.res + ' واپس</b>' : '') + (p.w ? ' · <b style="color:#b91c1c">🚨 ' + p.w + '</b>' : '') + '</span></button>'; }).join('');
  }
  function grpBy(L, fn) {   /* ایک ہی بل / بکنگ کی سب لائنیں اکٹھی؛ L نئی سے پرانی */
    var G = {}, O = []; L.forEach(function (e) { if (!fn(e)) return; var k = e.o || e.i; if (!G[k]) { G[k] = []; O.push(k); } G[k].push(e); });
    return O.map(function (k) { var A = G[k], wf = null; A.forEach(function (x) { if (!wf && x.f && x.f.it) wf = x; }); if (!wf) A.forEach(function (x) { if (!wf && x.f) wf = x; }); return { k: k, L: A, last: A[0], first: A[A.length - 1], wf: wf }; });
  }
  function bdt(t) { var d = new Date(t); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function hist(G) { return G.L.length > 1 || G.wf !== G.last ? '<div class="rchs">' + G.L.map(function (x) { return '<div class="' + (isDel(x) ? 'cdl' : isRes(x) ? 'crs' : '') + '">' + tt(x.t) + ' · 👤' + E(x.u || '—') + ' — ' + E(x.x) + '</div>'; }).join('') + '</div>' : ''; }
  function billCard(G, CK, p) {   /* 🧾 بالکل تھرمل بل کی شکل */
    var e = G.wf || G.last, f = (G.wf && G.wf.f) || {}, dl = isDel(G.last), re = isRes(G.last), bb = G.wf && G.wf.k === 'bl' ? billBad(G.wf) : '';
    var no = f.cust_bill_no || f.bill_no || f.invoice_no || '', it = f.it || [], lab = it.some(function (r) { return +r[4]; }), sum = 0;
    var h = '<div class="rcbill' + (dl ? ' del' : re ? ' res' : '') + (bb || G.L.some(function (x) { return x.w; }) ? ' bad' : '') + '">';
    if (dl) h += '<div class="rcband del">🗑️ بل مٹایا — ' + tt(G.last.t) + ' · 👤 ' + E(G.last.u || '—') + '</div>';
    else if (re) h += '<div class="rcband res">↩️ بل واپس (بحال) — ' + tt(G.last.t) + ' · 👤 ' + E(G.last.u || '—') + '</div>';
    h += ckBox(G.k, CK) + '<div class="tbh"><b>' + E(RA[F.app].name) + '</b><div>' + (G.first.k === 'pb' ? '📝 منظوری کے لیے بھیجا بل' : '🧾 بل') + (no ? ' نمبر <b dir="ltr">' + E(no) + '</b>' : '') + '</div></div>'
      + '<div class="tbk"><span>📅 <bdi dir="ltr">' + bdt(Date.parse(f.created_at || f.createdAt || '') || G.first.t) + '</bdi></span><span>👤 ' + E(f.customer_name || f.customerName || p.n) + '</span>' + (f.customer_phone ? '<span dir="ltr">📞 ' + E(f.customer_phone) + '</span>' : '') + (f.sold_by || f.salesman_name || e.u ? '<span>✍️ ' + E(f.sold_by || f.salesman_name || e.u) + '</span>' : '') + '</div>';
    if (it.length) {
      h += '<table class="tbt"><tr><th>چیز</th><th>مقدار</th><th>ریٹ</th>' + (lab ? '<th>مزدوری</th>' : '') + '<th>رقم</th></tr>';
      it.forEach(function (r) { var am = (+r[1] || 0) * (+r[2] || 0) + (lab ? (+r[1] || 0) * (+r[4] || 0) : 0); sum += am;
        h += '<tr><td>' + E(r[0]) + '</td><td class="n">' + nf(r[1]) + (r[3] ? ' <small>' + E(r[3]) + '</small>' : '') + '</td><td class="n">' + nf(r[2]) + '</td>' + (lab ? '<td class="n">' + nf(r[4]) + '</td>' : '') + '<td class="n">' + nf(am) + '</td></tr>'; });
      h += '</table><div class="tbs"><div><span>جوڑ</span><b>' + nf(sum) + '</b></div>';
      if (+f.discount) h += '<div><span>اضافی / رعایت' + (f.discount_type ? ' (' + E(f.discount_type) + ')' : '') + '</span><b>' + nf(f.discount) + '</b></div>';
      if (+f.tax_amount) h += '<div><span>ٹیکس</span><b>' + nf(f.tax_amount) + '</b></div>';
      var gt = f.grand_total != null && f.grand_total !== '' ? +f.grand_total : f.total != null ? +f.total : null;
      if (gt != null) h += '<div class="gt"><span>کل بل</span><b>' + rs(gt) + '</b></div>';
      if (f.previous_balance != null && f.previous_balance !== '') { h += '<div><span>پچھلا بقایا</span><b>' + rs(f.previous_balance) + '</b></div>'; if (gt != null) h += '<div class="gt"><span>کل واجب</span><b>' + rs(+f.previous_balance + gt) + '</b></div>'; }
      if (f.payment_method) h += '<div><span>طریقہ</span><b>' + E(f.payment_method) + '</b></div>';
      h += '</div>';
    } else h += '<div class="tbx">' + E(G.last.x) + '</div>';
    if (bb) h += '<span class="lderw">🚨 جمع تفریق نہیں ملی: ' + E(bb) + '</span>';
    h += hist(G) + '<div class="tbb">' + (G.wf ? '<span class="rco" data-r="full" data-i="' + E(G.wf.i) + '">📄 پورا</span>' + (G.wf.k === 'bl' ? '<span class="rco" data-r="cmp" data-i="' + E(G.wf.i) + '">🔍 بکنگ سے ملائیں</span>' : '') : '') + '</div>';
    return h + '</div>';
  }
  var BKS = function (x) { return /بکنگ پوری|بل بن گیا/.test(x) ? ['✅ پوری (بل بن گیا)', 'ok'] : /بکنگ حذف/.test(x) ? ['🗑️ بکنگ حذف', 'del'] : /بکنگ ختم/.test(x) ? ['🧹 بکنگ ختم', 'x'] : /مال چھوڑا|مال بک نہیں/.test(x) ? ['⏸️ مال نہیں روکا', 'x'] : ['⏳ کھلی (ابھی بل نہیں)', 'op']; };
  function bookCard(G, CK) {
    var f = (G.wf && G.wf.f) || {}, it = f.it || [], s = BKS(G.last.x || '');
    var h = '<div class="rcbill bk ' + s[1] + '">' + ckBox(G.k, CK) + '<div class="tbh"><b>📋 بکنگ (آرڈر)</b><div class="bks ' + s[1] + '">' + s[0] + '</div></div>'
      + '<div class="tbk"><span>📅 <bdi dir="ltr">' + bdt(Date.parse(f.createdAt || f.created_at || '') || G.first.t) + '</bdi></span>' + (f.employeeName || f.by || G.first.u ? '<span>✍️ ' + E(f.employeeName || f.by || G.first.u) + '</span>' : '') + '</div>';
    if (it.length) h += '<table class="tbt"><tr><th>چیز</th><th>مقدار</th>' + (it.some(function (r) { return +r[2]; }) ? '<th>ریٹ</th>' : '') + '</tr>' + it.map(function (r) { return '<tr><td>' + E(r[0]) + '</td><td class="n">' + nf(r[1]) + (r[3] ? ' <small>' + E(r[3]) + '</small>' : '') + '</td>' + (it.some(function (x) { return +x[2]; }) ? '<td class="n">' + nf(r[2]) + '</td>' : '') + '</tr>'; }).join('') + '</table>';
    else h += '<div class="tbx">' + E(G.last.x) + '</div>';
    return h + hist(G) + '<div class="tbb">' + (G.wf ? '<span class="rco" data-r="full" data-i="' + E(G.wf.i) + '">📄 پورا</span>' : '') + '</div></div>';
  }
  function amtOf(e) { var f = e.f || {}; if (f.amount != null && f.amount !== '') return +f.amount; var m = /Rs\s*(-?[\d.,]+)(?!.*→)/.exec(e.x || '') || /→\s*(-?[\d.,]+)/.exec(e.x || ''); return m ? +m[1].replace(/,/g, '') : null; }
  function payTable(L, CK) {
    return '<table class="rcpt"><tr><th></th><th>تاریخ / وقت</th><th>تفصیل</th><th>رقم</th></tr>' + L.map(function (e) { var f = e.f || {}, dl = /حذف|ہٹ گئی|ہٹی/.test(e.x || ''), am = amtOf(e), out = isSup(e);
      return '<tr class="' + (dl ? 'del' : '') + '"><td>' + ckBox(e.o || e.i, CK).replace(' دیکھ لیا', '') + '</td><td class="n">' + tt(e.t) + '</td><td>' + (e.k === 'rc' ? '📒 ریکوری' : out ? '💸 ادائیگی' : '💵 وصولی') + ' — ' + E(e.x) + (f.payment_method || f.method ? ' <small>(' + E(f.payment_method || f.method) + ')</small>' : '') + '<small>👤 ' + E(e.u || '—') + '</small>' + (e.f ? ' <span class="rco" data-r="full" data-i="' + E(e.i) + '">📄</span>' : '') + '</td><td class="n ' + (dl ? '' : out ? 'r' : 'g') + '">' + (am != null ? (dl ? '<s>' + nf(am) + '</s>' : nf(am)) : '—') + '</td></tr>'; }).join('') + '</table>';
  }
  function khata(p) {   /* 📒 بالکل ایپ کے «لین دین» جیسا: تاریخ | تفصیل | 🟥 گیا | 🟩 آیا | بقایا — نئی سے پرانی */
    var B = p.L.filter(function (e) { return balOf(e); }).slice().reverse(), sup = p.sup;
    if (!B.length) return '<div class="rcem">اس مدت میں «' + E(p.n) + '» کا بقایا نہیں بدلا — بل / وصولی کے ٹیب دیکھیں</div>';
    var ev = p.L.filter(function (e) { return /^(bl|py|rc|pb|bk)$/.test(e.k); }), tr = 0, tg = 0, used = {};
    var R = B.map(function (e) { var x = balOf(e), d = Math.round((x.a - x.b) * 100) / 100, best = null;
      ev.forEach(function (y) { if (used[y.i] || Math.abs(y.t - e.t) > 20000) return; if (!best || (y.k !== 'bk' && best.k === 'bk') || ((y.k === 'bk') === (best.k === 'bk') && Math.abs(y.t - e.t) < Math.abs(best.t - e.t))) best = y; });
      if (best) used[best.i] = 1;
      var red = sup ? (d < 0 ? -d : 0) : (d > 0 ? d : 0), grn = sup ? (d > 0 ? d : 0) : (d < 0 ? -d : 0); tr += red; tg += grn;
      return { e: e, by: best, red: red, grn: grn, bal: x.a, b0: x.b }; });
    var op = R[0].b0, now = R[R.length - 1].bal;
    var h = '<div class="rckh"><table><thead><tr><th style="background:#334155;width:68px">تاریخ</th><th style="background:#334155">تفصیل</th><th style="background:#dc2626">🟥 ' + (sup ? 'ادائیگی' : 'مال / رقم دی') + '<br><small>(گیا)</small></th><th style="background:#16a34a">🟩 ' + (sup ? 'مال / رقم آئی' : 'وصولی / واپسی') + '<br><small>(آیا)</small></th><th style="background:#1e3a8a">بقایا</th></tr></thead><tbody>'
      + '<tr class="now"><td colspan="4">💼 اس وقت بقایا</td><td class="n">' + nf(now) + '</td></tr>';
    R.slice().reverse().forEach(function (r) { var y = r.by, dl = y && isDel(y), re = y && isRes(y);
      h += '<tr class="' + (dl ? 'del' : re ? 'res' : '') + (r.e.w ? ' bad' : '') + '"><td class="n">' + dmy(r.e.t) + '<small>' + hm(r.e.t).slice(0, 5) + '</small></td><td>' + (dl ? '<b class="cdl">🗑️ بل مٹایا</b> ' : re ? '<b class="crs">↩️ بل واپس</b> ' : '') + E(y ? (KN[y.k] || '') + ' — ' + y.x : r.e.x) + (y && y.f ? ' <span class="rco" data-r="full" data-i="' + E(y.i) + '">📄</span>' : '') + '<small>👤 ' + E((y || r.e).u || '—') + '</small></td>'
        + '<td class="n rd">' + (r.red ? nf(r.red) : '') + '</td><td class="n gr">' + (r.grn ? nf(r.grn) : '') + '</td><td class="n bl' + (r.bal > 0.5 ? ' p' : '') + '">' + nf(r.bal) + '</td></tr>'; });
    h += '<tr class="op"><td colspan="4">💼 سابقہ بقایا (' + (F.day === 9 ? 'پرسوں' : 'اس دن') + ' کی پہلی حرکت سے پہلے)</td><td class="n">' + nf(op) + '</td></tr>'
      + '<tr class="tot"><td colspan="2">کل جوڑ (' + R.length + ' اندراج)</td><td class="n">' + nf(tr) + '</td><td class="n">' + nf(tg) + '</td><td class="n">' + nf(now) + '</td></tr></tbody></table></div>';
    return h;
  }

  /* 📚 HD#472 (مالک کا حکم، 20 دسمبر 2026 — «گاہک دبائیں تو آج تک کا پورا ریکارڈ: کتنے بل، کتنا سامان، بل، وصولی، کھاتے کی تبدیلیاں — سارے کے سارے»):
     بلیک باکس صرف 3 دن رکھتا ہے، اس لیے یہ حصہ ایپ کے اپنے کلاؤڈ ڈبوں سے صرف پڑھتا ہے (کچھ نہیں بدلتا):
     بل = پرانا ڈبہ invoices + invoicesIndex کے سب ٹکڑے invoices_<YYYYMMn>؛ وصولی / ادائیگی = payments + paymentsIndex کے سب payments_<…>؛ بکنگ = advanceOrders۔
     فون سے پرانے بل ہٹ جائیں (invArchived) تب بھی کلاؤڈ کے ٹکڑے رہتے ہیں — یہاں سب۔ 10 منٹ کا عارضی ذخیرہ (صرف اسی کھلے صفحے میں)۔ */
  var FULL = {};
  async function jdoc(a, name) {
    var c = RA[a], tok = await token(a), sp = a === 'SM' ? (shopGet() || {}).p : 'shopData/'; if (!tok || !sp) return null;
    var r = await fetch('https://firestore.googleapis.com/v1/projects/' + c.project + '/databases/(default)/documents/' + sp.replace(/\/?$/, '/') + name + '?key=' + c.key, { headers: { Authorization: 'Bearer ' + tok }, cache: 'no-store' });
    if (r.status === 404) return null; if (!r.ok) throw new Error(name + ': HTTP ' + r.status);
    var j = await r.json(), st = czText(j.fields && j.fields.json && j.fields.json.stringValue); if (!st) return null;
    try { return JSON.parse(st); } catch (e) { return null; }
  }
  async function jmany(a, names) { var out = [], i = 0; async function w() { while (i < names.length) { var n = names[i++]; var d = await jdoc(a, n); if (Array.isArray(d)) out.push(d); } } await Promise.all([w(), w(), w(), w()]); return out; }
  function mergeBy(lists, id) { var m = {}; lists.forEach(function (L) { L.forEach(function (x) { if (x && x[id] != null) m[x[id]] = x; }); }); return Object.keys(m).map(function (k) { return m[k]; }); }
  async function fullLoad(a) {
    var k = cmKey(a), X = FULL[k]; if (X && (X.busy || (X.at && Date.now() - X.at < 6e5))) return X.busy;
    X = FULL[k] = { };
    X.busy = (async function () {
      var ii = await jdoc(a, 'invoicesIndex'), pi = await jdoc(a, 'paymentsIndex');
      var iv = await jmany(a, ['invoices'].concat(Object.keys((ii && ii.m) || {}).sort().map(function (x) { return 'invoices_' + x; })));
      var py = await jmany(a, ['payments'].concat(Object.keys((pi && pi.m) || {}).sort().map(function (x) { return 'payments_' + x; })));
      var ad = await jdoc(a, 'advanceOrders');
      X.inv = mergeBy(iv, 'invoice_id'); X.pay = mergeBy(py, 'payment_id'); X.adv = Array.isArray(ad) ? ad : []; X.at = Date.now();
    })();
    try { await X.busy; } catch (e) { X.err = e.message; X.at = 0; } finally { X.busy = null; }
  }
  function tOf(x) { var t = Date.parse(x.created_at || x.createdAt || x.date || ''); return isNaN(t) ? (+x.invoice_id || +x.payment_id || +x.id || 0) : t; }
  function fullRec(p, CK) {
    if (RA[F.app].srv) return '<div class="rcem">AIO میں مکمل ریکارڈ دکان کے فون میں ہے</div>';
    var X = FULL[cmKey(F.app)];
    if (!X || X.busy || !X.at) {
      if (!X || (!X.busy && !X.err)) { var my = SEQ, ap = F.app; fullLoad(ap).then(function () { if (my === SEQ && F.app === ap && F.ct === 'full') draw(); }); }
      if (X && X.err && !X.busy) { var er = X.err; delete FULL[cmKey(F.app)]; return '<div class="rcbad">❌ پورا ریکارڈ نہیں آیا: ' + E(er) + ' — ٹیب دوبارہ دبائیں</div>'; }
      return '<div class="rcem">⏳ ایپ کے کلاؤڈ سے «' + E(p.n) + '» کا شروع سے پورا ریکارڈ آ رہا ہے… (سب بل اور وصولیاں — پہلی بار چند سیکنڈ)</div>';
    }
    var M = cmGet(p.k) || {}, nm = N(p.n), id = M.id, sup = p.sup;
    var INV = sup ? [] : X.inv.filter(function (i) { return (id != null && String(i.customer_id) === String(id)) || N(i.customer_name) === nm; }).sort(function (a, b) { return tOf(b) - tOf(a); });
    var PAY = X.pay.filter(function (y) { var isS = y.party_type === 'supplier'; if (isS !== sup) return false; return (id != null && y.party_id != null && String(y.party_id) === String(id)) || (!sup && id != null && y.customer_id != null && String(y.customer_id) === String(id)) || N(y.party_name || y.customer_name || y.name) === nm; }).sort(function (a, b) { return tOf(b) - tOf(a); });
    var ADV = sup ? [] : X.adv.filter(function (o) { return N(o.customerName || o.customer_name) === nm; }).sort(function (a, b) { return tOf(b) - tOf(a); });
    var live = INV.filter(function (i) { return !/void|deleted/.test(i.status || ''); }), voided = INV.length - live.length;
    var tb = live.reduce(function (s, i) { return s + (+i.grand_total || 0); }, 0);
    var pin = PAY.filter(function (y) { return !y.deleted && !y.isDeleted; }), tin = 0, tout = 0;
    pin.forEach(function (y) { if (y.direction === 'out') tout += +y.amount || 0; else tin += +y.amount || 0; });
    var IT = {}; live.forEach(function (i) { (i.items || []).forEach(function (r) { var n0 = String(r.name || '').trim() + (r.label ? ' (' + r.label + ')' : ''); if (!n0) return; var q = +r.qty || 0, rt = +(r.unitPrice != null ? r.unitPrice : r.price) || 0; var z = IT[n0] || (IT[n0] = { q: 0, a: 0, u: r.unit || '' }); z.q += q; z.a += q * rt + q * (+r.labor || +r.labour || 0); }); });
    var first = INV.concat(PAY).reduce(function (m, x) { var t = tOf(x); return t && t < m ? t : m; }, Infinity);
    var fs = F.fs || 'sum';
    var h = '<div class="rcfull"><div class="rcfh">📚 مکمل ریکارڈ — شروع سے آج تک' + (first < Infinity ? ' <small>(پہلا اندراج ' + bdt(first).slice(0, 10) + ')</small>' : '') + ' <small>ایپ کا کلاؤڈ · ' + hm(X.at) + '</small></div>'
      + '<div class="rcfs">' + (sup ? '' : '<div><span>🧾 کل بل</span><b>' + live.length + '</b></div><div><span>📦 کل مال</span><b>' + rs(tb) + '</b></div>') + '<div><span>' + (sup ? '💸 کل ادائیگی' : '💵 کل وصولی') + '</span><b>' + rs(sup ? tout : tin) + '</b></div>'
      + (!sup && tout ? '<div><span>↪️ گاہک کو دیا</span><b>' + rs(tout) + '</b></div>' : '') + (voided ? '<div class="v"><span>🗑️ مٹے بل</span><b>' + voided + '</b></div>' : '') + (M.bal != null ? '<div class="bb"><span>📒 ایپ میں بقایا</span><b>' + rs(M.bal) + '</b></div>' : '') + '</div>';
    var ST = sup ? [['py', '💸 سب ادائیگیاں', PAY.length], ['kh', '📒 پورا کھاتہ', PAY.length]] : [['sum', '📦 سامان کا خلاصہ', Object.keys(IT).length], ['bl', '🧾 سب بل', INV.length], ['py', '💵 سب وصولیاں', PAY.length], ['bk', '📋 سب بکنگ', ADV.length], ['kh', '📒 پورا کھاتہ', INV.length + PAY.length]];
    if (!ST.some(function (x) { return x[0] === fs; })) fs = ST[0][0];
    h += '<div class="rctb">' + ST.map(function (x) { return '<button data-r="fs" data-t="' + x[0] + '" class="' + (x[0] === fs ? 'on' : '') + '">' + x[1] + ' <small>' + x[2] + '</small></button>'; }).join('') + '</div>';
    if (fs === 'sum') {
      var ks = Object.keys(IT).sort(function (a, b) { return IT[b].a - IT[a].a; });
      h += ks.length ? '<table class="rcpt"><tr><th>چیز</th><th>کل مقدار</th><th>کل رقم</th></tr>' + ks.map(function (k2) { return '<tr><td>' + E(k2) + '</td><td class="n">' + nf(IT[k2].q) + (IT[k2].u ? ' <small style="display:inline">' + E(IT[k2].u) + '</small>' : '') + '</td><td class="n">' + nf(IT[k2].a) + '</td></tr>'; }).join('') + '<tr style="font-weight:900"><td>کل</td><td></td><td class="n">' + nf(ks.reduce(function (s2, k2) { return s2 + IT[k2].a; }, 0)) + '</td></tr></table>' : '<div class="rcem">کوئی سامان نہیں</div>';
    } else if (fs === 'bl') h += INV.length ? INV.slice(0, 300).map(function (i) { return invCard(i, CK, p); }).join('') + (INV.length > 300 ? '<div class="rcem">… پہلے 300 بل (نئے سے پرانے)</div>' : '') : '<div class="rcem">کوئی بل نہیں</div>';
    else if (fs === 'py') h += PAY.length ? '<table class="rcpt"><tr><th></th><th>تاریخ</th><th>تفصیل</th><th>رقم</th></tr>' + PAY.map(function (y) { var dl = y.deleted || y.isDeleted, out = y.direction === 'out';
        return '<tr class="' + (dl ? 'del' : '') + '"><td>' + ckBox('p' + y.payment_id, CK).replace(' دیکھ لیا', '') + '</td><td class="n">' + bdt(tOf(y)) + '</td><td>' + (out ? (sup ? '💸 ادائیگی' : '↪️ گاہک کو دیا') : (sup ? '↩️ بیوپاری سے آیا' : '💵 وصولی')) + (y.method ? ' <small style="display:inline">(' + E(y.method) + ')</small>' : '') + (y.balance_before != null && y.balance_after != null ? '<small>بقایا ' + nf(y.balance_before) + ' → ' + nf(y.balance_after) + '</small>' : '') + (y.note ? '<small>' + E(y.note) + '</small>' : '') + (y.received_by || y.by ? '<small>👤 ' + E(y.received_by || y.by) + '</small>' : '') + '</td><td class="n ' + (dl ? '' : out === sup ? 'g' : 'r') + '">' + (dl ? '<s>' + nf(y.amount) + '</s>' : nf(y.amount)) + (+y.discount ? '<small>رعایت ' + nf(y.discount) + '</small>' : '') + '</td></tr>'; }).join('') + '</table>' : '<div class="rcem">کوئی وصولی / ادائیگی نہیں</div>';
    else if (fs === 'bk') h += ADV.length ? ADV.slice(0, 300).map(function (o) { var it = (o.items || []), s0 = o.status === 'fulfilled' ? ['✅ پوری (بل بن گیا)', 'ok'] : o.status === 'cancelled' || o.deleted ? ['🗑️ ختم / حذف', 'del'] : ['⏳ ' + E(o.status || 'کھلی'), 'op'];
        return '<div class="rcbill bk ' + s0[1] + '">' + ckBox('o' + o.id, CK) + '<div class="tbh"><b>📋 بکنگ #' + E(o.id) + '</b><div class="bks ' + s0[1] + '">' + s0[0] + '</div></div><div class="tbk"><span>📅 <bdi dir="ltr">' + bdt(tOf(o)) + '</bdi></span>' + (o.employeeName ? '<span>✍️ ' + E(o.employeeName) + '</span>' : '') + '</div>'
          + '<table class="tbt"><tr><th>چیز</th><th>مقدار</th></tr>' + it.map(function (r) { return '<tr><td>' + E(r.name || '') + '</td><td class="n">' + nf(r.qty) + '</td></tr>'; }).join('') + '</table></div>'; }).join('') : '<div class="rcem">کوئی بکنگ نہیں</div>';
    else {   /* 📒 پورا کھاتہ — بل (گیا) اور وصولی (آیا)، چلتا بقایا: شروع کا بقایا + بل − وصولی؛ نئی سے پرانی */
      var EV = [];
      live.forEach(function (i) { EV.push({ t: tOf(i), d: '🧾 بل' + (i.cust_bill_no || i.bill_no ? ' #' + (i.cust_bill_no || i.bill_no) : '') + ' — ' + (i.items || []).map(function (r) { return (r.name || '') + ' ' + nf(r.qty); }).join('، '), red: +i.grand_total || 0, grn: 0 }); });
      INV.filter(function (i) { return live.indexOf(i) < 0; }).forEach(function (i) { EV.push({ t: tOf(i), d: '🗑️ بل مٹایا' + (i.cust_bill_no ? ' #' + i.cust_bill_no : '') + ' — Rs ' + nf(i.grand_total) + ' (حساب میں نہیں)', red: 0, grn: 0, del: 1 }); });
      pin.forEach(function (y) { var out = y.direction === 'out', am = +y.amount || 0, dc = +y.discount || 0;
        EV.push({ t: tOf(y), d: (out ? (sup ? '💸 ادائیگی' : '↪️ گاہک کو دیا') : (sup ? '↩️ بیوپاری سے آیا' : '💵 وصولی')) + (y.method ? ' (' + y.method + ')' : '') + (dc ? ' + رعایت ' + nf(dc) : '') + (y.note ? ' — ' + y.note : ''), red: sup ? (out ? am + dc : 0) : (out ? am : 0), grn: sup ? (out ? 0 : am) : (out ? 0 : am + dc), ba: y.balance_after }); });
      EV.sort(function (a, b) { return a.t - b.t; });
      var run = M.ob || 0, tr = 0, tg = 0;
      EV.forEach(function (e) { if (sup) run += e.grn - e.red; else run += e.red - e.grn; tr += e.red; tg += e.grn; e.bal = run; });
      h += '<div class="rckh"><table><thead><tr><th style="background:#334155;width:78px">تاریخ</th><th style="background:#334155">تفصیل</th><th style="background:#dc2626">🟥 ' + (sup ? 'ادائیگی' : 'مال / رقم دی') + '<br><small>(گیا)</small></th><th style="background:#16a34a">🟩 ' + (sup ? 'مال / رقم آئی' : 'وصولی / واپسی') + '<br><small>(آیا)</small></th><th style="background:#1e3a8a">بقایا</th></tr></thead><tbody>'
        + (M.bal != null ? '<tr class="now"><td colspan="4">💼 ایپ میں اس وقت بقایا</td><td class="n">' + nf(M.bal) + '</td></tr>' : '')
        + EV.slice().reverse().map(function (e) { return '<tr class="' + (e.del ? 'del' : '') + '"><td class="n">' + bdt(e.t).slice(0, 10) + '<small>' + bdt(e.t).slice(11) + '</small></td><td>' + E(e.d) + (e.ba != null ? '<small>ایپ میں بقایا اس وقت: ' + nf(e.ba) + '</small>' : '') + '</td><td class="n rd">' + (e.red ? nf(e.red) : '') + '</td><td class="n gr">' + (e.grn ? nf(e.grn) : '') + '</td><td class="n bl' + (e.bal > 0.5 ? ' p' : '') + '">' + nf(e.bal) + '</td></tr>'; }).join('')
        + '<tr class="op"><td colspan="4">💼 شروع کا بقایا (اوپننگ)</td><td class="n">' + nf(M.ob || 0) + '</td></tr>'
        + '<tr class="tot"><td colspan="2">کل جوڑ (' + EV.length + ' اندراج)</td><td class="n">' + nf(tr) + '</td><td class="n">' + nf(tg) + '</td><td class="n">' + nf(run) + '</td></tr></tbody></table></div>'
        + (M.bal != null && Math.abs(run - M.bal) > 1 ? '<div class="rcbad" style="margin-top:6px">⚠️ اس حساب (' + rs(run) + ') اور ایپ کے بقایا (' + rs(M.bal) + ') میں فرق ' + rs(M.bal - run) + ' — والٹ / ایڈوانس / ہاتھ سے بقایا بدلنا یا پرانے بل اس فہرست میں نہ ہوں تو ایسا ہوتا ہے</div>' : '');
    }
    return h + '</div>';
  }
  function invCard(i, CK, p) {   /* 🧾 کلاؤڈ والا اصل بل — تھرمل شکل (billCard جیسی) */
    var dl = /void|deleted/.test(i.status || ''), it = i.items || [], lab = it.some(function (r) { return +r.labor || +r.labour; }), sum = 0, no = i.cust_bill_no || i.bill_no || i.invoice_no || '';
    var h = '<div class="rcbill' + (dl ? ' del' : '') + '">' + (dl ? '<div class="rcband del">🗑️ بل مٹایا' + (i.voided_at || i.voidedAt ? ' — ' + E(when(i.voided_at || i.voidedAt)) : '') + (i.voided_by || i.voidedBy ? ' · 👤 ' + E(i.voided_by || i.voidedBy) : '') + '</div>' : '') + ckBox('b' + i.invoice_id, CK)
      + '<div class="tbh"><b>' + E(RA[F.app].name) + '</b><div>🧾 بل' + (no ? ' نمبر <b dir="ltr">' + E(no) + '</b>' : '') + '</div></div>'
      + '<div class="tbk"><span>📅 <bdi dir="ltr">' + bdt(tOf(i)) + '</bdi></span><span>👤 ' + E(i.customer_name || p.n) + '</span>' + (i.sold_by ? '<span>✍️ ' + E(i.sold_by) + '</span>' : '') + '</div>'
      + '<table class="tbt"><tr><th>چیز</th><th>مقدار</th><th>ریٹ</th>' + (lab ? '<th>مزدوری</th>' : '') + '<th>رقم</th></tr>';
    it.forEach(function (r) { var q = +r.qty || 0, rt = +(r.unitPrice != null ? r.unitPrice : r.price) || 0, lb = +r.labor || +r.labour || 0, am = q * rt + (lab ? q * lb : 0); sum += am;
      h += '<tr><td>' + E(r.name || '') + (r.label ? ' (' + E(r.label) + ')' : '') + '</td><td class="n">' + nf(q) + (r.unit ? ' <small>' + E(r.unit) + '</small>' : '') + '</td><td class="n">' + nf(rt) + '</td>' + (lab ? '<td class="n">' + nf(lb) + '</td>' : '') + '<td class="n">' + nf(am) + '</td></tr>'; });
    h += '</table><div class="tbs"><div><span>جوڑ</span><b>' + nf(sum) + '</b></div>' + (+i.discount ? '<div><span>اضافی / رعایت</span><b>' + nf(i.discount) + '</b></div>' : '') + (+i.tax_amount ? '<div><span>ٹیکس</span><b>' + nf(i.tax_amount) + '</b></div>' : '')
      + '<div class="gt"><span>کل بل</span><b>' + rs(i.grand_total) + '</b></div>' + (i.previous_balance != null ? '<div><span>پچھلا بقایا</span><b>' + rs(i.previous_balance) + '</b></div><div class="gt"><span>کل واجب</span><b>' + rs((+i.previous_balance || 0) + (+i.grand_total || 0)) + '</b></div>' : '')
      + (i.payment_method ? '<div><span>طریقہ</span><b>' + E(i.payment_method) + '</b></div>' : '') + '</div>';
    return h + '</div>';
  }
  function cuPage(k) {
    var p = parties().filter(function (x) { return x.k === k; })[0], CK = ckAll();
    var top = '<div class="rccp"><button data-r="cux" class="rccx">→ سب گاہک</button><button data-r="cupr" class="rccx">🖨️ پرنٹ</button></div>';
    var M = cmGet(k);
    if (!p) { if (!M) return top + '<div class="rcem">اس دن کے ریکارڈ میں یہ گاہک نہیں — دن بدل کر یا «تینوں دن» میں دیکھیں</div>';
      return top + '<div class="rccn"><div class="nm">' + (M.sup ? '🚚 ' : '👤 ') + E(M.n) + '</div>' + (M.bal != null ? '<div class="bl' + (M.bal > 0.5 ? ' r' : '') + '">ایپ میں بقایا: <b dir="ltr">' + rs(M.bal) + '</b></div>' : '') + (M.ph ? '<div class="sb" dir="ltr" style="text-align:right">📞 ' + E(M.ph) + '</div>' : '') + '</div>'
        + '<div class="rcem" style="padding:10px">' + ({ 0: 'آج', 1: 'کل', 2: 'پرسوں', 9: 'آج، کل اور پرسوں' })[F.day] + ' اس گاہک کی کوئی حرکت بلیک باکس میں نہیں — نیچے شروع سے پورا ریکارڈ:</div>'
        + '<div data-r="cuv">' + fullRec({ k: k, n: M.n, sup: M.sup, L: [], bal: M.bal }, CK) + '</div>'; }
    if (p.bal == null && M && M.bal != null) { p.bal = M.bal; p.balApp = 1; }
    var BL = grpBy(p.L, function (e) { return e.k === 'bl' || e.k === 'pb'; }), BK = grpBy(p.L, function (e) { return e.k === 'bk'; }), PY = p.L.filter(function (e) { return e.k === 'py' || e.k === 'rc'; }), KB = p.L.filter(function (e) { return balOf(e); }).length;
    var T = [['full', '📚 مکمل ریکارڈ (شروع سے)', ''], ['bl', '🧾 بل', BL.length], ['bk', '📋 بکنگ', BK.length], ['py', p.sup ? '💸 ادائیگی' : '💵 وصولی', PY.length], ['kh', '📒 کھاتہ', KB], ['all', '📜 سب حرکتیں', p.L.length]];
    var ct = F.ct || (RA[F.app].srv ? (BL.length ? 'bl' : 'all') : 'full'); F.ct = ct;   /* 📚 HD#472: گاہک دبائیں تو پہلے شروع سے پورا ریکارڈ */
    var h = top + '<div data-r="cuv"><div class="rccn"><div class="nm">' + (p.sup ? '🚚 ' : '👤 ') + E(p.n) + '</div>'
      + (p.bal != null ? '<div class="bl' + (p.bal > 0.5 ? ' r' : '') + '">' + (p.balApp ? 'ایپ میں بقایا' : 'اس وقت بقایا') + ': <b dir="ltr">' + rs(p.bal) + '</b></div>' : '<div class="bl">اس دن بقایا نہیں بدلا</div>')
      + '<div class="sb">' + E(RA[F.app].name) + ' · ' + ({ 0: 'آج', 1: 'کل', 2: 'پرسوں', 9: 'تینوں دن' })[F.day] + ' · آخری حرکت ' + tt(p.t) + (p.del ? ' · <b class="cdl">🗑️ ' + p.del + ' بل مٹا</b>' : '') + (p.res ? ' · <b class="crs">↩️ ' + p.res + ' بل واپس</b>' : '') + '</div></div>'
      + '<div class="rctb">' + T.filter(function (x) { return x[0] !== 'full' || !RA[F.app].srv; }).map(function (x, n) { return (n === 1 ? '<span class="rcsep">⏱️ بلیک باکس (' + ({ 0: 'آج', 1: 'کل', 2: 'پرسوں', 9: '3 دن' })[F.day] + '):</span>' : '') + '<button data-r="ct" data-t="' + x[0] + '" class="' + (x[0] === ct ? 'on' : '') + (x[0] === 'full' ? ' big' : '') + '">' + x[1] + ' <small>' + x[2] + '</small></button>'; }).join('') + '</div>';
    if (ct === 'bl') h += BL.length ? BL.map(function (G) { return billCard(G, CK, p); }).join('') : '<div class="rcem">اس دن کوئی بل نہیں</div>';
    else if (ct === 'bk') h += BK.length ? BK.map(function (G) { return bookCard(G, CK); }).join('') : '<div class="rcem">اس دن کوئی بکنگ نہیں</div>';
    else if (ct === 'py') h += PY.length ? payTable(PY, CK) : '<div class="rcem">اس دن کوئی وصولی / ادائیگی نہیں</div>';
    else if (ct === 'kh') h += khata(p);
    else if (ct === 'full') h += fullRec(p, CK);
    else h += p.L.map(lineHTML).join('');
    return h + '</div>';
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
    DATA.forEach(function (e) { if (rawBad(e) && !okOf(e)) { S.lines.push(e.i); set[e.i] = 1; } });
    var sv = { D: LG.D, rng: LG.rng };
    if (!RA[F.app].srv && F.day !== 9) try { LG.D = DATA.slice().sort(function (a, b) { return a.t - b.t; }); LG.rng = String(F.day);   /* HD#470: تینوں دن اکٹھے ہوں تو چیز وار جانچ نہیں (دن ملے ہوئے) */
      ldItems().forEach(function (x) { var q = ldRun(x.k).errs.filter(function (z) { return !z.bm; }); if (q.length) S.items.push({ k: x.k, n: x.n, c: q.length, why: q[0].why }); });   /* بل کی جمع تفریق اوپر «لال لائنیں» میں پہلے سے — ہر چیز میں دوبارہ نہیں */ }
    catch (y) {} finally { LG.D = sv.D; LG.rng = sv.rng; }
    F.bad = S; F.badSet = set; F.ej = -1;
  }
  function drawErr(o) {
    var B = F.bad || { lines: [], items: [] }, n = B.lines.length + B.items.length, w = $('[data-r="er"]', o);
    o.classList.toggle('rcbadH', !!n); if (!w) return;
    /* 🚨 HD#470 (مالک کا حکم): بڑا لال ڈبہ اب ایک لائن کی پتلی پٹی «🚨 گڑبڑ 93 ▾» — sticky نہیں، لائنیں نہیں چھپاتی؛ دبائیں تو تفصیل کھلے */
    w.innerHTML = n ? '<div class="rcerb" data-r="ert">🚨 گڑبڑ ' + n + (B.lines.length ? ' · ⚠️ لال لائنیں ' + B.lines.length : '') + (B.items.length ? ' · 📊 چیزیں ' + B.items.length : '') + ' <span class="ar">' + (F.erOpen ? '▴ بند' : '▾ کھولیں') + '</span></div>'
      + (F.erOpen ? '<div class="rcerd">' + (B.lines.length ? '<span class="ec" data-r="ejl">⚠️ لال لائنیں: ' + B.lines.length + ' — دبائیں، سیدھا وہاں ⬇️</span>' : '')
      + B.items.slice(0, 12).map(function (x) { return '<span class="ec" data-r="eji" data-k="' + E(x.k) + '">📊 ' + E(x.n) + (x.c > 1 ? ' (' + x.c + ')' : '') + ': ' + E(x.why) + '</span>'; }).join('') + '</div>' : '') : '';
  }
  function flash(el) { if (!el) return; el.classList.remove('rcflash'); void el.offsetWidth; el.classList.add('rcflash'); try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (y) { el.scrollIntoView(); } }
  function jumpLine() {
    var o = $('#recSh'), set = F.badSet || {};
    function els() { return [].filter.call(o.querySelectorAll('.rcln[data-i]'), function (x) { return set[x.dataset.i]; }); }
    var L = els();
    if (!L.length) { F.g = 'bad'; if (F.k === '@' && !F.cu) F.k = ''; F.o = ''; draw(); L = els(); }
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
    var h = '<h3>' + t + (no ? ' — نمبر ' + E(no) : '') + '</h3><div class="rcsub">' + E(RA[F.app].name) + ' · بلیک باکس: ' + hm(e.t) + ' · ' + E(whr(e)) + ' · 📱' + E(e.d) + '</div>';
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
    var L = DATA.filter(function (x) { return x.n === n; }).slice().sort(function (a, b) { return b.t - a.t; });   /* HD#470: نئی سے پرانی */
    var h = '<h3>📒 بقایا کا سفر — «' + E(n) + '»</h3><div class="rcsub">' + E(RA[F.app].name) + ' · ہر حرکت، نئی سے پرانی</div><table><tr><th>وقت</th><th>کیا ہوا</th><th>بقایا</th></tr>';
    L.forEach(function (x) { var isB = (x.k === 'cu' || x.k === 'sp') && x.b != null;
      h += '<tr class="' + (x.w ? 'rd' : isB ? 'gr' : '') + '"><td class="n">' + tt(x.t) + '</td><td>' + (KN[x.k] || E(x.k)) + ' — ' + E(x.x) + ' <span style="color:#64748b;font-size:12px">👤' + E(x.u || '—') + '</span>' + (x.f ? ' <a data-r="full" data-i="' + E(x.i) + '" style="cursor:pointer;color:#166534">📄</a>' : '') + '</td><td class="n">' + (isB ? nf(x.b) + ' → <b>' + nf(x.a) + '</b>' : '') + '</td></tr>'; });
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
      R.h = '<tr' + (id ? ' id="' + id + '"' : '') + ' class="' + cls + (why ? ' lderr' : '') + '">' + html.replace('<!--W-->', why ? '<span class="lderw">🚨 ' + E(why) + '</span>' : '') + '</tr>' + R.h; }   /* HD#470: نئی قطار سب سے اوپر */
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
  /* 📼 HD#478 (مالک کا پکا حکم، 21 دسمبر 2026 — ہیلپ ڈیسک #821: «بٹن نہیں، خودکار نظام»): فروٹ منڈی / سبزی منڈی کے ہر مسئلے (AUTO-CRASH ہو یا گاہک کی شکایت)
     کے ساتھ بلیک باکس کی گڑبڑ والی لائنیں خود — ٹکٹ کھولتے ہی ٹکٹ میں، اور ہر گٹھڑی (فری / پیڈ Claude) میں blackbox/<نمبر>.txt۔
     دن: کریش = ٹکٹ والا دن؛ گاہک کی شکایت = ٹکٹ کا دن + پچھلے 2 دن (جتنے بلیک باکس میں ہوں)۔ صرف پڑھنا؛ اسی فون کا بلیک باکس لاگ اِن چاہیے۔
     جواب: { n, ok, days, text } — لاگ اِن نہ ہو / سبزی منڈی کی دکان نہ چنی ہو تو { n: 0, err } */
  var BADC = {};
  window.PBTRecBad = async function (app, t, crash) {
    app = app === 'SM' ? 'SM' : 'FM';
    var t0 = +t || Date.now(), nd = crash ? 1 : 3, days = [];
    for (var i = 0; i < nd; i++) { var dk = dayKey(t0 - i * 864e5); if (Date.now() - (t0 - i * 864e5) < 3.2 * 864e5 || i === 0) days.push(dk); }
    var ck = app + '|' + (app === 'SM' ? ((shopGet() || {}).p || '') : '') + '|' + days.join(',');
    var c0 = BADC[ck]; if (c0 && Date.now() - c0.at < 120000) return c0.r;
    if (!tk(app)) return { n: 0, err: 'اس فون میں ' + RA[app].name + ' کے بلیک باکس کا لاگ اِن نہیں (📼 بلیک باکس ایک بار کھول کر لاگ اِن کریں)' };
    if (app === 'SM' && !shopGet()) return { n: 0, err: 'سبزی منڈی: بلیک باکس میں دکان نہیں چنی' };
    var all = [];
    for (var d = 0; d < days.length; d++) { var x = await load(app, days[d]); if (x === null) return { n: 0, err: 'بلیک باکس کا لاگ اِن ختم — 📼 دوبارہ کھولیں' }; if (Array.isArray(x)) all = all.concat(x); }
    all = uniq(all); var A = all.slice().sort(function (a, b) { return a.t - b.t; }), pos = {}; A.forEach(function (e, n) { pos[e.i] = n; });
    var sv = F.app; F.app = app;
    try {
      var B = A.filter(function (e) { return rawBad(e) && !okOf(e, app); }), nok = A.filter(function (e) { return rawBad(e) && okOf(e, app); }).length;
      var sum = {}; B.forEach(function (e) { var k = (e.k || '?') + ' / ' + (e.s || e.sk || '—'); sum[k] = (sum[k] || 0) + 1; });
      var out = ['📼 بلیک باکس — خودکار گڑبڑ والی لائنیں (HD#478)', 'ایپ: ' + RA[app].name + (app === 'SM' && shopGet() ? ' · دکان ' + shopGet().n : ''), 'دن: ' + days.map(function (k) { return k.slice(6, 8) + '/' + k.slice(4, 6); }).join('، '),
        'کل لائنیں ' + A.length + ' · 🚨 گڑبڑ ' + B.length + (nok ? ' · ✅ منظور شدہ درستی ' + nok + ' (نیچے نہیں)' : ''), ''];
      if (B.length) { out.push('== گڑبڑ کی قسمیں (قسم / ذریعہ: گنتی) =='); Object.keys(sum).sort(function (a, b) { return sum[b] - sum[a]; }).forEach(function (k) { out.push('  ' + k + ': ' + sum[k]); }); out.push(''); }
      else out.push('✅ ان دنوں میں کوئی گڑبڑ والی لائن نہیں');
      B.slice(-3000).forEach(function (e, n) { out.push('==================== #' + (n + 1) + ' ===================='); out.push(ctxBlock(e, A, pos)); });
      var r = { n: B.length, ok: nok, days: days, text: out.join('\n') };
      BADC[ck] = { at: Date.now(), r: r }; return r;
    } finally { F.app = sv; }
  };
  window.recOpen = function (app, opt) { var na = app && RA[app] ? app : F.app; if (na !== F.app) { spdDay(''); F.cu = ''; F.ct = ''; F.k = RA[na].srv ? '' : '@'; } F.app = na; if (F.app === 'AIO' && F.k === '@') F.k = ''; if (F.app === 'AIO') F.snap = (opt && +opt.no) || 0; var m0 = $('#recSh .rcmd'); if (m0) m0.remove(); if (!$('#recSh') && !pushed) { try { history.pushState({ pbtrec: 1 }, ''); pushed = true; } catch (e) {} } shell(); refresh(true); clearInterval(timer); timer = setInterval(function () { if ($('#recSh') && !document.hidden && (F.day === 0 || F.day === 9) && !$('#recSh .rcmd')) refresh(false); }, 20000); };
})();
