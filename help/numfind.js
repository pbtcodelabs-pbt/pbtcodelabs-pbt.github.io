/* 📞 HD#506 (مالک کا حکم، 23 دسمبر 2026): ہوم پر «نمبر لکھیں، نام دیکھیں» — صرف مالک؛ سب کچھ اسی فون میں، کوئی نام / نمبر / کال باہر نہیں جاتی۔
   نام: My Documents کے کنٹیکٹس (pbthd_promo_contacts + PTCL)؛ آخری کال: «SMS Backup & Restore» کی کال ریکارڈ فائل (XML) — ویب سائٹ فون کا کال ریکارڈ خود نہیں پڑھ سکتی؛ آخری میسج: Promo کا ریکارڈ۔ */
(function () {
  'use strict';
  var K = 'pbthd_promo_calls', q = '', msg = '', C = null, sig = '';
  function ld(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dig(s) { return String(s || '').replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 0x6F0; }).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/\D/g, ''); }
  function show(p) { return /^923\d{9}$/.test(p) ? '0' + p.slice(2, 5) + ' ' + p.slice(5) : /^92/.test(p) ? '0' + p.slice(2) : '+' + p; }
  function calls() { var o = ld(K, null); return o && o.m ? o : { at: 0, m: {} }; }
  function data() {
    var s = ['pbthd_promo_contacts', 'pbthd_promo_cfg', 'pbthd_promo_log', K].map(function (k) { return localStorage.getItem(k) || ''; }).join('|');
    if (C && s === sig) return C; sig = s;
    var by = {}, L = [], cl = calls(), g = ld('pbthd_promo_cfg', {}) || {}, a = ld('pbthd_promo_contacts', []);
    function add(p, n, z) { if (!p) return; if (by[p]) { if (!by[p].n && n) by[p].n = n; return; } L.push(by[p] = { p: String(p), n: n || '', z: z }); }
    (Array.isArray(a) ? a : []).forEach(function (c) { add(c.p, c.n === show(c.p) ? '' : c.n, c.z); });
    (Array.isArray(g.land) ? g.land : []).forEach(function (c) { add(c.p, c.n); });
    Object.keys(cl.m).forEach(function (p) { add(p, cl.m[p].n); by[p].k = cl.m[p]; });
    (ld('pbthd_promo_log', []) || []).forEach(function (l) { var o = by[l.p]; if (o && !(o.w > l.t)) o.w = l.t; });
    return (C = { L: L, at: cl.at, last: cl.last || 0 });
  }
  function ago(t) {
    var a = new Date(), b = new Date(t), d = Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
    return d <= 0 ? 'آج' : d === 1 ? 'کل' : d < 60 ? d + ' دن پہلے' : d < 730 ? Math.round(d / 30.4) + ' مہینے پہلے' : Math.round(d / 365) + ' سال پہلے';
  }
  function when(t) {
    var d = new Date(t), h = d.getHours(), M = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
    return '<b>' + ago(t) + '</b> — ' + d.getDate() + ' ' + M[d.getMonth()] + ' ' + d.getFullYear() + '، <span dir="ltr">' + (h % 12 || 12) + ':' + ('0' + d.getMinutes()).slice(-2) + (h < 12 ? ' AM' : ' PM') + '</span>';
  }
  var TY = { 1: '↙️ ان کی کال آئی تھی', 2: '↗️ آپ نے کی تھی', 3: '❌ مس کال', 5: '🚫 کاٹ دی تھی', 6: '⛔ بلاک' };
  function dur(s) { return s > 0 ? ' · ' + (s >= 60 ? Math.floor(s / 60) + ' منٹ ' : '') + (s % 60 ? s % 60 + ' سیکنڈ' : '') : ''; }
  function row(o, at) {
    var k = o.k;
    return '<div class="nfR"><div class="nfN"><b dir="auto">' + (o.n ? esc(o.n) : 'نام سیو نہیں') + '</b><a href="tel:+' + esc(o.p) + '" dir="ltr">📞 ' + esc(show(o.p)) + '</a></div>' +
      '<div>آخری کال: ' + (k ? when(k.t) + '<br>' + (TY[k.y] || '📞') + dur(k.d) : at ? 'کال ریکارڈ میں کوئی کال نہیں' : 'کال ریکارڈ ابھی نہیں ڈالا') + '</div>' +
      (k && k.c && k.c !== k.t ? '<div>آخری بار بات ہوئی: ' + when(k.c) + '</div>' : '') +
      (o.w ? '<div>آخری واٹس ایپ (Promo سے): ' + when(o.w) + '</div>' : '') + (o.z ? '<div>📵 اب فون بک میں نہیں</div>' : '') + '</div>';
  }
  function find(d) {
    var r = d.replace(/^00/, ''), D = data(), a = [], b = [], pk = r.replace(/^(92|0)/, '');
    D.L.forEach(function (o) { if (o.p.indexOf('92' + pk) === 0 || o.p.indexOf(r) === 0) a.push(o); else if (d.charAt(0) !== '0' && o.p.indexOf(r) > 0) b.push(o); });
    var s = function (x, y) { return ((y.k && y.k.t) || 0) - ((x.k && x.k.t) || 0); };
    return a.sort(s).concat(b.sort(s));
  }
  function out() {
    var d = dig(q); if (!d) return ''; if (d.length < 3) return '<div class="nfE">کم از کم 3 ہندسے لکھیں</div>';
    var D = data(), l = find(d);
    if (!D.L.length) return '<div class="nfE">ابھی فون بک نہیں ڈالی — My Documents ← میرے کنٹیکٹس میں فائل ڈالیں</div>';
    if (!l.length) return '<div class="nfE">یہ نمبر آپ کی فون بک میں نہیں</div>';
    return l.slice(0, 6).map(function (o) { return row(o, D.at); }).join('') + (l.length > 6 ? '<div class="nfE">اور ' + (l.length - 6) + ' نمبر — آگے کے ہندسے لکھیں</div>' : '');
  }
  function foot() {
    var D = data();
    return (msg ? '<div class="nfE">' + msg + '</div>' : '') + '<button type="button" class="nfF" data-nf="file">' + (D.at ? '🔄 کال ریکارڈ تازہ کریں — آخری کال اس میں: ' + ago(D.last) : '📂 آخری کال دیکھنے کے لیے کال ریکارڈ ڈالیں') + '</button>';
  }
  function html() {
    return '<div class="nf" id="nf" dir="rtl"><div class="nfB"><span>📞</span><input id="nfQ" type="text" inputmode="tel" enterkeyhint="done" autocomplete="off" dir="ltr" placeholder="نمبر لکھیں — نام اور آخری کال" value="' + esc(q) + '"><button type="button" data-nf="x" aria-label="صاف" style="' + (q || msg ? '' : 'display:none') + '">✕</button></div><div id="nfO">' + out() + '</div><div id="nfT">' + (q || msg ? foot() : '') + '</div><input type="file" id="nfFile" hidden></div>';
  }
  function paint() { var o = document.getElementById('nfO'); if (!o) return; o.innerHTML = out(); document.getElementById('nfT').innerHTML = q || msg ? foot() : ''; document.querySelector('#nf [data-nf=x]').style.display = q || msg ? '' : 'none'; }
  /* کال ریکارڈ (XML) — ہر نمبر کی صرف آخری کال اور آخری بار بات؛ پرانی فائل نئے وقت کو نہیں مٹاتی */
  function take(txt) {
    var o = calls(), re = /<call\s[^>]*>/gi, m, n = 0;
    function at(k) { var r = new RegExp('\\b' + k + '="([^"]*)"', 'i').exec(m[0]); return r ? r[1] : ''; }
    while ((m = re.exec(txt))) {
      var p = window.PBTNorm ? window.PBTNorm(at('number')) : null; if (p && p.skip === 'land') p = p.p; if (!p || p.skip) continue;
      var t = +at('date'), y = +at('type'), d = +at('duration') || 0; if (!(t > 0)) continue; n++;
      var c = o.m[p] || (o.m[p] = { t: 0, y: 0, d: 0 });
      if (t >= c.t) { c.t = t; c.y = y; c.d = d; var x = document.createElement('textarea'); x.innerHTML = at('contact_name'); if (x.value && !/^\(?unknown\)?$/i.test(x.value)) c.n = x.value; }
      if (d > 0 && (y === 1 || y === 2) && !(c.c > t)) c.c = t;
      if (!(o.last > t)) o.last = t;
    }
    if (n) { o.at = Date.now(); localStorage.setItem(K, JSON.stringify(o)); C = null; }
    return n;
  }
  document.addEventListener('input', function (e) { if (e.target.id === 'nfQ') { q = e.target.value; msg = ''; paint(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'nfQ') e.target.blur(); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-nf]'); if (!b) return;
    if (b.getAttribute('data-nf') === 'x') { q = msg = ''; var i = document.getElementById('nfQ'); if (i) { i.value = ''; i.focus(); } paint(); return; }
    var f = document.getElementById('nfFile'); if (f) { f.value = ''; f.click(); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'nfFile' || !e.target.files[0]) return;
    e.target.files[0].text().then(function (t) { var n = take(t); msg = n ? '✅ ' + n + ' کالیں پڑھ لیں' : '⚠️ اس فائل میں کال ریکارڈ نہیں ملا — «SMS Backup & Restore» ایپ کی calls والی فائل چنیں'; }).catch(function () { msg = '⚠️ فائل محفوظ نہیں ہوئی — دوبارہ چنیں'; }).then(paint);
  });
  var st = document.createElement('style');
  st.textContent = '.nf{margin:0 0 8px;word-spacing:.22em}.nfB{display:flex;align-items:center;gap:8px;background:#fff;border:2px solid #16a34a;border-radius:14px;padding:0 10px;height:48px;box-sizing:border-box}.nfB input{flex:1;min-width:0;border:0;outline:0;background:none;font:700 18px Arial,sans-serif;color:#0f172a;height:100%;padding:0}.nfB input::placeholder{word-spacing:.22em;font:400 15px Noori,Tahoma,sans-serif;color:#64748b;text-align:right}.nfB button{border:0;background:#e2e8f0;color:#0f172a;width:32px;height:32px;border-radius:50%;font-size:15px}' +
    '.nfR{background:#fff;color:#0f172a;border:1px solid #bbf7d0;border-radius:12px;padding:6px 12px;margin-top:6px;font-size:15px;line-height:1.9}.nfN{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.nfN b{font-size:19px;color:#14532d;min-width:0;overflow-wrap:anywhere}.nfN a{color:#15803d;font:700 16px Arial,sans-serif;text-decoration:none;white-space:nowrap;padding:8px 0}.nfE{background:#fff;color:#334155;border-radius:10px;padding:4px 12px;margin-top:6px;font-size:15px;line-height:1.9}.nfF{word-spacing:.22em;width:100%;margin-top:6px;border:0;border-radius:12px;min-height:44px;background:#dcfce7;color:#14532d;font:inherit;font-size:15px}';
  document.head.appendChild(st);
  window.PBTNum = { html: html, take: take };
})();
