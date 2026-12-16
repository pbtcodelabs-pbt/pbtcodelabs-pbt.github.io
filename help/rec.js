/* 📼 HD#412 (مالک کا حکم، 16 دسمبر 2026 — ہیلپ ڈیسک #704): «ریکارڈر» — فروٹ منڈی (اور بعد میں سبزی منڈی) کی ہر حرکت لائیو۔
   ریکارڈ ایپ کے اپنے مالک کی فائربیس میں ہے (FM: fm-saddam-mandi → shopData/rec_<YYYYMMDD>_<HH>، خانہ L = JSON لائنیں) — ہمارے سرور پر نہیں۔
   یہاں صرف پڑھنا: اسی فائربیس کے ڈویلپر اکاؤنٹ سے ایک بار لاگ اِن (ای میل / پاس ورڈ کہیں محفوظ نہیں — صرف refresh token اسی فون میں `pbthd_rec_<ایپ>`)۔
   چھانٹی: دن، وقت (سے / تک)، چیز / گاہک / بل، بندہ، قسم، صرف مشکوک؛ ہر 20 سیکنڈ تازہ۔ لائن کے خانے: FM کی CLAUDE.md «📼 ریکارڈر»۔ */
(function () {
  'use strict';
  var RA = {
    FM: { name: 'فروٹ منڈی', project: 'fm-saddam-mandi', key: 'AIzaSyAMmL3RfVrS6ff95rz18WKxRU265lKv3gE' },
    SM: { name: 'سبزی منڈی', project: 'sabzi-mandi-143e6', key: 'AIzaSyAfvu0JOHGgNzp9HEcRpCnE40jSN2X2n7w' }   /* HD#413: SM#367 سے */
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
  function css() {
    if ($('#recCss')) return;
    var s = document.createElement('style'); s.id = 'recCss';
    s.textContent = '#recSh{position:fixed;left:0;right:0;bottom:0;top:var(--tkH,0px);z-index:9000;background:#f8fafc;display:flex;flex-direction:column;direction:rtl;font-family:inherit}'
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
      + '@media print{body.rcPrint>*{display:none!important}body.rcPrint>#recSh{display:block!important;position:static}body.rcPrint #recSh>*{display:none!important}body.rcPrint #recSh>.rcmd{display:block!important;position:static;background:#fff;padding:0}body.rcPrint #recSh .rcmt{display:none!important}body.rcPrint #recSh .rcpp{max-width:none;border-radius:0}}';
    document.head.appendChild(s);
  }
  function shell() {
    css();
    var o = $('#recSh'); if (o) return o;
    o = document.createElement('div'); o.id = 'recSh';
    o.innerHTML = '<div class="rchd"><button data-r="bk" title="واپس">→ واپس</button><span style="font-size:22px">📼</span><b>ریکارڈر</b><button data-r="out" title="لاگ آؤٹ">🔓</button><button data-r="hm" title="ہیلپ ڈیسک ہوم">🏠 ہوم</button></div>'
      + '<div class="rcap">' + Object.keys(RA).map(function (a) { return '<button data-r="app" data-a="' + a + '">' + E(RA[a].name) + (RA[a].soon ? ' (جلد)' : '') + '</button>'; }).join('') + '</div>'
      + '<div class="rcfl"><select data-f="day"><option value="0">آج</option><option value="1">کل</option><option value="2">پرسوں</option><option value="3">3 دن پہلے</option><option value="4">4 دن پہلے</option><option value="5">5 دن پہلے</option><option value="6">6 دن پہلے</option></select>'
      + '<input data-f="from" type="time" title="سے"><input data-f="to" type="time" title="تک">'
      + '<input data-f="q" type="search" placeholder="🔍 چیز / گاہک / بل نمبر"><input data-f="who" type="search" placeholder="👤 بندہ / فون">'
      + '<select data-f="k"><option value="">سب قسمیں</option>' + Object.keys(KN).map(function (k) { return '<option value="' + k + '">' + KN[k] + '</option>'; }).join('') + '<option value="!">⚠️ صرف مشکوک</option><option value="~">☁️ / ⚙️ ایپ خود</option></select></div>'
      + '<div class="rcst" data-r="st"></div><div class="rcob" data-r="ob" style="display:none"></div><div class="rcls" data-r="ls"></div>';
    o.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r]'); if (!b) return;
      var r = b.dataset.r;
      if (r === 'x' || r === 'bk') close();
      else if (r === 'hm') { pushed = false; close(true); try { location.replace('#/'); } catch (y) {} }
      else if (r === 'app') { F.app = b.dataset.a; F.o = ''; refresh(true); }
      else if (r === 'out') { tkSet(F.app, null); if (F.app === 'SM') shopSet(null); refresh(true); }
      else if (r === 'ob') { F.o = ''; draw(); }
      else if (r === 'obj') { F.o = b.dataset.o; F.on = b.dataset.n; draw(); $('[data-r="ls"]', o).scrollTop = 0; }
      else if (r === 'go') doLogin();
      else if (r === 'full') { var e1 = byI(b.dataset.i); if (e1) modal(fullHTML(e1)); }
      else if (r === 'cmp') { var e2 = byI(b.dataset.i); if (e2) modal(cmpHTML(e2)); }
      else if (r === 'bal') modal(balHTML(b.dataset.n));
      else if (r === 'mx') { var m0 = $('.rcmd', o); if (m0) m0.remove(); }
      else if (r === 'mp') { document.body.classList.add('rcPrint'); setTimeout(function () { try { window.print(); } catch (y) {} setTimeout(function () { document.body.classList.remove('rcPrint'); }, 800); }, 50); }
      else if (r === 'shop') { shopSet({ p: b.dataset.p, n: b.dataset.n }); refresh(true); }
      else if (r === 'spgo') { var v = String(($('[data-l="sp"]', o) || {}).value || '').replace(/[^0-9A-Za-z-]/g, '').toUpperCase(); if (/^\d{10,13}-[A-Z0-9]{8}$/.test(v)) { shopSet({ p: 'shops/' + v + '/data/', n: v }); refresh(true); } }
      else if (r === 'shc') { shopSet(null); refresh(true); }
    });
    o.addEventListener('input', function (e) { var f = e.target.dataset.f; if (!f || f === 'day') return; F[f] = e.target.value; draw(); });
    o.addEventListener('change', function (e) { var f = e.target.dataset.f; if (f === 'day') { F.day = +e.target.value; refresh(true); } else if (f === 'k') { F.k = e.target.value; draw(); } });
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
    return '<div class="rclg"><b>🔐 ' + E(c.name) + ' کا ریکارڈ کھولیں</b><div style="font-size:14px;color:#475569;line-height:1.9">صرف وہی <b>ڈویلپر پینل والا پاس ورڈ</b> ڈالیں جو ایپ میں ورژن پر 7 ٹیپ کر کے ڈالتے ہیں — ای میل نہیں چاہیے۔ ایک بار میں فروٹ منڈی اور سبزی منڈی دونوں کھل جائیں گی؛ پاس ورڈ کہیں محفوظ نہیں ہوتا۔</div>'
      + '<input data-l="pw" type="password" dir="ltr" placeholder="ڈویلپر پینل والا پاس ورڈ" autocomplete="current-password" onkeydown="if(event.key===\'Enter\'){var b=this.parentNode.querySelector(\'[data-r=go]\');b&&b.click();}">'
      + '<div data-l="er" style="color:#b91c1c;min-height:20px;font-size:14px;line-height:1.8"></div><button data-r="go">کھولیں</button></div>';
  }
  async function refresh(full) {
    var o = shell(), ls = $('[data-r="ls"]', o);
    o.querySelectorAll('[data-r="app"]').forEach(function (b) { b.classList.toggle('on', b.dataset.a === F.app); });
    var c = RA[F.app];
    if (c.soon) { DATA = []; ls.innerHTML = '<div class="rcem">🛠️ ' + E(c.name) + ' کا ریکارڈر جلد — فروٹ منڈی کے بعد اسی طرح لگے گا۔</div>'; $('[data-r="st"]', o).textContent = ''; return; }
    if (!tk(F.app)) { DATA = []; ls.innerHTML = loginBox(); $('[data-r="st"]', o).textContent = ''; return; }
    if (!full && $('.rcsp', o)) return;
    if (busy) return; busy = true;
    if (full) ls.innerHTML = '<div class="rcem">⏳ ریکارڈ آ رہا ہے…</div>';
    try { var d = await load(F.app, dayKey(Date.now() - F.day * 864e5)); if (d === null) { ls.innerHTML = loginBox(); busy = false; return; } if (d === 'shop') { busy = false; DATA = []; return shopPick(); } DATA = d; F.at = Date.now(); F.err = ''; }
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
      + '<div style="font-size:12px;color:#64748b;line-height:1.8;margin-top:8px">ریکارڈر صرف آن لائن پیکج (مالک + ملازم) والی دکان کا کلاؤڈ پر آتا ہے — SM#370 سے۔</div></div>';
    ls.innerHTML = h;
  }
  function mins(t) { var d = new Date(t); return d.getHours() * 60 + d.getMinutes(); }
  function tm(s) { if (!s) return -1; var p = s.split(':'); return (+p[0]) * 60 + (+p[1]); }
  function draw() {
    var o = $('#recSh'); if (!o || $('.rclg', o)) return;
    var q = F.q.trim().toLowerCase(), w = F.who.trim().toLowerCase(), a = tm(F.from), b = tm(F.to);
    var L = DATA.filter(function (e) {
      if (F.o && e.o !== F.o) return false;
      if (F.k === '!' ? !e.w : F.k === '~' ? !(e.sk && e.sk !== 'user') : (F.k && e.k !== F.k)) return false;
      var m = mins(e.t); if (a >= 0 && m < a) return false; if (b >= 0 && m > b) return false;
      if (q && ((e.n || '') + ' ' + (e.x || '') + ' ' + (e.o || '')).toLowerCase().indexOf(q) < 0) return false;
      if (w && ((e.u || '') + ' ' + (e.p || '') + ' ' + (e.r || '') + ' ' + (RL[e.r] || '') + ' ' + (e.d || '')).toLowerCase().indexOf(w) < 0) return false;
      return true;
    });
    var nw = DATA.filter(function (e) { return e.w; }).length;
    $('[data-r="st"]', o).innerHTML = '<span class="rclv">● لائیو</span><span>کل ' + DATA.length + ' لائنیں · دکھ رہیں ' + L.length + '</span>' + (nw ? '<span style="color:#b91c1c;font-weight:700">⚠️ مشکوک ' + nw + '</span>' : '')
      + (F.app === 'SM' && shopGet() ? '<span class="rco" data-r="shc">🏪 ' + E(shopGet().n) + ' — بدلیں</span>' : '') + (F.at ? '<span>تازہ: ' + hm(F.at) + '</span>' : '') + (F.err ? '<span style="color:#b91c1c">❌ ' + E(F.err) + '</span>' : '');
    var ob = $('[data-r="ob"]', o); ob.style.display = F.o ? 'block' : 'none'; ob.textContent = F.o ? '📜 صرف «' + (F.on || F.o) + '» کی کہانی — یہاں دبائیں تو سب' : '';
    $('[data-r="ls"]', o).innerHTML = L.length ? L.slice(0, 1000).map(function (e) {
      return '<div class="rcln' + (e.w ? ' rcw' : '') + '"><div class="rcm">' + hm(e.t) + ' · 👤 ' + E(e.u || '—') + (e.r ? ' (' + E(RL[e.r] || e.r) + ')' : '') + (e.p ? ' 📞' + E(e.p) : '') + ' · 📱' + E(e.d) + (e.sk && SK[e.sk] ? ' · ' + SK[e.sk] : '') + '</div>'
        + '<b>' + (KN[e.k] || E(e.k)) + '</b>' + (e.n ? ' <span class="rco" data-r="obj" data-o="' + E(e.o) + '" data-n="' + E(e.n) + '">📜 ' + E(e.n) + '</span>' : '') + '<br>' + E(e.x)
        + (e.f || (e.n && /^(cu|sp|bl|py|rc|bk|pb)$/.test(e.k)) ? '<div style="margin-top:4px">' + (e.f ? '<span class="rco" data-r="full" data-i="' + E(e.i) + '">📄 پورا دیکھیں</span>' : '') + (e.f && e.k === 'bl' ? '<span class="rco" data-r="cmp" data-i="' + E(e.i) + '">🔍 ملائیں</span>' : '') + (e.n && /^(cu|sp|bl|py|rc|bk|pb)$/.test(e.k) ? '<span class="rco" data-r="bal" data-n="' + E(e.n) + '">📒 بقایا کا سفر</span>' : '') + '</div>' : '')
        + (e.s ? '<div class="rcm" dir="ltr" style="text-align:right">⚙️ ' + E(e.s) + '</div>' : '') + '</div>';
    }).join('') : '<div class="rcem">' + (DATA.length ? 'اس چھانٹی میں کوئی لائن نہیں' : 'اس دن کا کوئی ریکارڈ نہیں (ریکارڈر FM#621 / SM#370 سے شروع)') + '</div>';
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
  function itemsTable(it, cap) {
    if (!it || !it.length) return '';
    var lab = it.some(function (r) { return +r[4]; }), sum = 0;
    var h = (cap ? '<div style="font-weight:700;margin-top:6px">' + cap + '</div>' : '') + '<table><tr><th>#</th><th>چیز</th><th>مقدار</th><th>ریٹ</th>' + (lab ? '<th>مزدوری</th>' : '') + '<th>رقم</th></tr>';
    it.forEach(function (r, k) { var am = (+r[1] || 0) * (+r[2] || 0) + (lab ? (+r[1] || 0) * (+r[4] || 0) : 0); sum += am;
      h += '<tr><td>' + (k + 1) + '</td><td>' + E(r[0]) + '</td><td class="n">' + nf(r[1]) + (r[3] ? ' ' + E(r[3]) : '') + '</td><td class="n">' + nf(r[2]) + '</td>' + (lab ? '<td class="n">' + nf(r[4]) + '</td>' : '') + '<td class="n">' + nf(am) + '</td></tr>'; });
    return h + '<tr class="gr"><td colspan="' + (lab ? 5 : 4) + '"><b>چیزوں کا جوڑ</b></td><td class="n"><b>' + nf(sum) + '</b></td></tr></table>';
  }
  function kv(k, v, cls) { return v === '' || v == null ? '' : '<div class="rckv' + (cls ? ' ' + cls : '') + '"><b>' + k + '</b><span>' + v + '</span></div>'; }
  function fullHTML(e) {
    var f = e.f || {}, k = e.k, used = { it: 1 };
    function g(ks) { ks.forEach(function (x) { used[x] = 1; }); return fv1(f, ks); }
    var party = g(['customer_name', 'customerName', 'party_name', 'supplier_name', 'name']) || e.n, ph = g(['customer_phone', 'customerPhone']);
    var no = g(['cust_bill_no', 'bill_no', 'invoice_no', 'chalanNo']), by = g(['sold_by', 'employeeName', 'salesman_name', 'submitted_by', 'by']), tm = g(['created_at', 'createdAt', 'submitted_at']);
    var st = g(['status']), t = TT[k] || (KN[k] || k);
    if (k === 'py') t = (f.party_type === 'supplier' || f.direction === 'out') ? '💸 بیوپاری کو ادائیگی' : '💵 گاہک سے وصولی';
    var h = '<h3>' + t + (no ? ' — نمبر ' + E(no) : '') + '</h3><div class="rcsub">' + E(RA[F.app].name) + ' · ریکارڈر: ' + hm(e.t) + ' · 👤 ' + E(e.u || '—') + (e.r ? ' (' + E(RL[e.r] || e.r) + ')' : '') + ' · 📱' + E(e.d) + '</div>';
    h += '<div style="margin:4px 0 6px;font-weight:700">' + E(e.x) + '</div>';
    h += kv('👥 ' + (k === 'cp' || k === 'ch' ? 'نام' : 'گاہک / فریق'), E(party)) + kv('📞 فون', E(ph)) + kv('✍️ ' + (FL[k === 'bk' ? 'employeeName' : k === 'pb' ? 'salesman_name' : 'sold_by']), E(by)) + kv('🕒 وقت', E(when(tm))) + kv('حالت', E(ST[st] || st));
    if (k === 'ch') h += kv('چیز', E(g(['variant']))) + kv('اصل مقدار', nf(g(['origQty']))) + kv('باقی مقدار', nf(g(['qty']))) + kv('ریٹ', nf(g(['rate']))) + kv('ذریعہ', E(g(['source']))) + kv('بیوپاری', E(g(['supplier', 'supplierName'])));
    h += itemsTable(f.it, k === 'rc' ? 'طریقے' : '');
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
  function modal(html) {
    var o = $('#recSh'), m = $('.rcmd', o); if (!m) { m = document.createElement('div'); m.className = 'rcmd'; o.appendChild(m); }
    m.innerHTML = '<div class="rcmt"><button data-r="mx">→ واپس</button><button data-r="mp">🖨️ پرنٹ / PDF</button></div><div class="rcpp">' + html + '</div>'; m.scrollTop = 0;
  }
  /* HD#416 (مالک کا حکم): فون کا «پیچھے» بٹن بھی ریکارڈر بند کر کے ہیلپ ڈیسک پر لائے */
  var pushed = false;
  function close(fromPop) { clearInterval(timer); var o = $('#recSh'); if (o) o.remove(); if (pushed && fromPop !== true) { pushed = false; try { history.back(); } catch (e) {} } pushed = false; }
  window.addEventListener('popstate', function () { if ($('#recSh')) close(true); });
  window.recOpen = function (app) { F.app = app && RA[app] ? app : F.app; if (!$('#recSh') && !pushed) { try { history.pushState({ pbtrec: 1 }, ''); pushed = true; } catch (e) {} } shell(); refresh(true); clearInterval(timer); timer = setInterval(function () { if ($('#recSh') && !document.hidden && F.day === 0) refresh(false); }, 20000); };
})();
