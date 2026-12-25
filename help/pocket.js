/* 🖨️ HD#496 (مالک کا حکم، 22 دسمبر 2026، #853): «جیبی لسٹ» — Promo ← کنٹیکٹس کی PDF: A4 کا ایک ورق (دو صفحے)، سادہ سیاہ سفید Arial، «0300 67 93 693»۔
   سب کچھ اسی فون میں بنتا ہے — کوئی نام / نمبر باہر نہیں جاتا۔ Android میں Arial نہیں ہوتا، اس لیے اسی ناپ کا Arimo (fonts/arimo-*.woff2، OFL) — انگریزی نام اور ہندسے؛ اردو نام فون کے خط میں۔
   HD#505 (مالک کا حکم): sort = 'az' (نام) یا 'num' (0300 والے اکٹھے، پھر 0301 … آخر میں PTCL، پھر باہر کے ملک) — نمبر والی میں کوڈ بدلنے پر موٹی لکیر۔
   PBTPocket.make(list, pages, sort) → { blob, urls, n, cols, pt } */
(function () {
  'use strict';
  var FAM = 'PktArial, Arial, "Liberation Sans", Helvetica, "Noto Naskh Arabic", sans-serif', fontP = null;
  function fonts() {
    if (!fontP) fontP = Promise.all(['400', '700'].map(function (w) { var f = new FontFace('PktArial', 'url(../fonts/arimo-' + w + '.woff2)', { weight: w }); return f.load().then(function (x) { document.fonts.add(x); }).catch(function () {}); }));
    return fontP;
  }
  var A2 = /^(2[1245]|4[0-9]|5[1-35-7]|6[1-8]|7[14]|8[16]|91)/;   // دو ہندسوں والے شہر کے کوڈ (042…)، باقی تین والے (0544…)
  function num(p) {
    if (/^923\d{9}$/.test(p)) return '0' + p.slice(2, 5) + ' ' + p.slice(5, 7) + ' ' + p.slice(7, 9) + ' ' + p.slice(9);   // مالک کا پکا انداز (HD#499): 0300 67 93 693
    if (/^92\d{9,11}$/.test(p)) { var d = p.slice(2), k = A2.test(d) ? 2 : 3, r = d.slice(k); return '0' + d.slice(0, k) + ' ' + (r.length === 9 ? r.slice(0, 3) + ' ' + r.slice(3, 6) + ' ' + r.slice(6) : r.slice(0, 2) + ' ' + r.slice(2, 4) + ' ' + r.slice(4)); }
    return '+' + p;
  }
  function clean(s) { try { s = String(s || '').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, ''); } catch (e) {} return s.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim(); }
  /* ناپ ملی میٹر میں؛ وہی کالم چنے جن میں حروف سب سے بڑے آئیں۔ HD#498: ہر کنٹیکٹ اپنے ڈبے میں (نام | نمبر)، باریک لائنیں، باہر گول کونوں والا بارڈر، اوپر کونے میں پرنٹ کی تاریخ */
  var PW = 210, PH = 297, M = 6, TOP = 6, PAD = .7, NUMW = 7.05, NAMEW = 7.6;   // NUMW / NAMEW = حرف کی اونچائی کے حساب سے چوڑائی (em)
  function plan(n, pages) {
    var best = null;
    for (var c = 2; c <= 9; c++) {
      var rows = Math.ceil(n / pages / c), rh = (PH - 2 * M - TOP) / rows, cw = (PW - 2 * M) / c, f = Math.min(rh / 1.2, (cw - 4 * PAD) / (NUMW + NAMEW), 4.4);
      if (!best || f > best.f) best = { c: c, rows: rows, rh: Math.min(rh, f * 1.75), cw: cw, f: f };
    }
    return best;
  }
  function draw(L, pl, pg, tot, stamp, K, sort) {
    var cv = document.createElement('canvas'); cv.width = Math.round(PW * K); cv.height = Math.round(PH * K);
    var x = cv.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#000'; x.textBaseline = 'middle';
    var px = pl.f * K, L0 = M * K, W = (PW - 2 * M) * K, y0 = (M + TOP) * K, H = pl.rh * pl.rows * K, cw = pl.cw * K, rh = pl.rh * K, pad = PAD * K, nb = NUMW * px + 2 * pad, thin = Math.max(1, Math.round(.1 * K));
    x.font = '700 ' + 3.3 * K + 'px ' + FAM; x.textAlign = 'left'; x.fillText('Print date: ' + stamp + '     ' + (sort === 'num' ? 'By number: 0300, 0301, 0302 …' : 'A to Z'), L0 + K, (M + 2.4) * K);
    x.font = '400 ' + 2.9 * K + 'px ' + FAM; x.textAlign = 'right'; x.fillText('Contacts: ' + L.length + '     Page ' + (pg + 1) + ' / ' + tot, L0 + W - K, (M + 2.4) * K);
    function vl(X, col, w) { x.fillStyle = col; x.fillRect(Math.round(X - w / 2), y0, w, H); }
    x.save(); x.beginPath(); x.roundRect(L0, y0, W, H, 2.5 * K); x.clip();
    for (var r = 1; r < pl.rows; r++) { x.fillStyle = '#888'; x.fillRect(L0, Math.round(y0 + r * rh - thin / 2), W, thin); }
    for (var c = 0; c < pl.c; c++) { vl(L0 + (c + 1) * cw - nb, '#888', thin); if (c) vl(L0 + c * cw, '#000', thin + 1); }
    if (sort === 'num') for (c = 0; c < pl.c; c++) for (r = 1; r < pl.rows; r++) { var i0 = (pg * pl.c + c) * pl.rows + r; if (L[i0] && L[i0].k !== L[i0 - 1].k) { x.fillStyle = '#000'; x.fillRect(L0 + c * cw, Math.round(y0 + r * rh - .2 * K), cw, Math.max(3, Math.round(.4 * K))); } }
    x.restore();
    x.strokeStyle = '#000'; x.lineWidth = .2 * K; x.beginPath(); x.roundRect(L0, y0, W, H, 2.5 * K); x.stroke(); x.fillStyle = '#000';
    for (c = 0; c < pl.c; c++) for (r = 0; r < pl.rows; r++) {
      var o = L[(pg * pl.c + c) * pl.rows + r]; if (!o) break;
      var y = y0 + (r + .5) * rh, x0 = L0 + c * cw, e = c ? 0 : (r === 0 || r === pl.rows - 1 ? .5 * K : 0);
      x.font = '700 ' + px + 'px ' + FAM; x.textAlign = 'left'; put(x, o.num, x0 + cw - nb + pad, y, nb - 2 * pad - (c === pl.c - 1 && (r === 0 || r === pl.rows - 1) ? .5 * K : 0));
      x.font = '400 ' + px + 'px ' + FAM; var w = cw - nb - 2 * pad - e, t = o.n;
      if (x.measureText(t).width > w * 1.25) { while (t.length > 1 && x.measureText(t + '.').width > w * 1.25) t = t.slice(0, -1); t = t.trim() + '.'; }
      put(x, t, x0 + pad + e, y, w);   // ذرا لمبا نام تھوڑا سکڑ کر پورا آتا ہے
    }
    return cv;
  }
  function put(x, t, X, y, w) { var q = x.measureText(t).width; x.save(); x.translate(X, y); if (q > w) x.scale(w / q, 1); x.fillText(t, 0, 0); x.restore(); }
  async function pack(cv) {   // گرے، بے نقصان — چھوٹے حروف صاف رہیں
    var W = cv.width, H = cv.height, x = cv.getContext('2d'), g = new Uint8Array(W * H);
    for (var y = 0; y < H; y += 256) { var h = Math.min(256, H - y), d = x.getImageData(0, y, W, h).data; for (var i = 0, b = y * W; i < d.length; i += 4) g[b++] = d[i]; await new Promise(function (r) { setTimeout(r); }); }
    var z = new Response(new Blob([g]).stream().pipeThrough(new CompressionStream('deflate')));
    return { w: W, h: H, d: new Uint8Array(await z.arrayBuffer()), f: '/ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode' };
  }
  function jpg(cv) { var s = atob(cv.toDataURL('image/jpeg', .93).split(',')[1]), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return { w: cv.width, h: cv.height, d: u, f: '/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode' }; }
  function pdf(ims, cat) {   // cat = کیٹلاگ میں اضافی سیٹنگ (HD#542: کارڈ کی PDF میں پرنٹ کی سیٹنگ)
    var enc = new TextEncoder(), parts = [], off = [], len = 0, A = 595.28, B = 841.89;
    function put(d) { var b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; }
    function obj(n, a) { off[n] = len; put(n + ' 0 obj\n'); a.forEach(put); put('\nendobj\n'); }
    put(cat ? '%PDF-1.7\n' : '%PDF-1.4\n'); obj(1, ['<< /Type /Catalog /Pages 2 0 R ' + (cat || '') + '>>']);
    obj(2, ['<< /Type /Pages /Kids [' + ims.map(function (_, k) { return (3 + k * 3) + ' 0 R'; }).join(' ') + '] /Count ' + ims.length + ' >>']);
    ims.forEach(function (m, k) {
      var n = 3 + k * 3, cs = 'q ' + A + ' 0 0 ' + B + ' 0 0 cm /I Do Q';
      obj(n, ['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + A + ' ' + B + '] /Resources << /XObject << /I ' + (n + 1) + ' 0 R >> >> /Contents ' + (n + 2) + ' 0 R >>']);
      obj(n + 1, ['<< /Type /XObject /Subtype /Image /Width ' + m.w + ' /Height ' + m.h + ' ' + m.f + ' /Length ' + m.d.length + ' >>\nstream\n', m.d, '\nendstream']);
      obj(n + 2, ['<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream']);
    });
    var tot = 3 + ims.length * 3, xr = len, t = 'xref\n0 ' + tot + '\n0000000000 65535 f \n';
    for (var n = 1; n < tot; n++) t += String(off[n]).padStart(10, '0') + ' 00000 n \n';
    put(t + 'trailer\n<< /Size ' + tot + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  }
  async function make(list, pages, sort) {
    await fonts();
    var seen = {}, L = [];
    list.forEach(function (c) { if (!c.p || seen[c.p]) return; seen[c.p] = 1; var n = clean(c.n), nm = num(c.p); if (!n || n.replace(/\D/g, '') === nm.replace(/\D/g, '')) n = '—'; L.push({ n: n, num: nm, p: c.p, k: nm.split(' ')[0].slice(0, nm.charAt(0) === '+' ? 3 : 9) }); });
    if (!L.length) throw new Error('empty');
    var co = new Intl.Collator('en', { sensitivity: 'base', numeric: true }), rk = function (o) { return o.n === '—' ? 3 : /^[a-z]/i.test(o.n) ? 0 : /^[\u0600-\u06ff]/.test(o.n) ? 1 : 2; };
    var nk = function (o) { return /^923\d{9}$/.test(o.p) ? 0 : /^92/.test(o.p) ? 1 : 2; };
    if (sort === 'num') L.sort(function (a, b) { return nk(a) - nk(b) || (a.p < b.p ? -1 : a.p > b.p ? 1 : 0); });
    else L.sort(function (a, b) { return rk(a) - rk(b) || co.compare(a.n, b.n) || (a.num < b.num ? -1 : 1); });
    var pl = plan(L.length, pages), tot = Math.ceil(L.length / (pl.c * pl.rows)), K = 400 / 25.4, ims = [], urls = [], big = [];
    var d = new Date(), stamp = d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + ' ' + d.getFullYear();
    for (var k = 0; k < tot; k++) {
      var cv = draw(L, pl, k, tot, stamp, K, sort), im;
      try { if (typeof CompressionStream === 'undefined') throw 0; im = await pack(cv); } catch (e) { im = jpg(cv); }
      ims.push(im);
      var full = await new Promise(function (r) { cv.toBlob(r, 'image/jpeg', .9); }); big.push(full ? URL.createObjectURL(full) : '');   // HD#499: پری ویو کے لیے پوری باریکی والا صفحہ
      var s = document.createElement('canvas'); s.width = 1000; s.height = Math.round(1000 * PH / PW); s.getContext('2d').drawImage(cv, 0, 0, s.width, s.height); urls.push(s.toDataURL('image/jpeg', .8)); cv.width = cv.height = 1;
    }
    return { blob: pdf(ims), urls: urls, big: big, n: L.length, cols: pl.c, pages: tot, pt: pl.f * 72 / 25.4 };
  }
  window.PBTPocket = { make: make, num: num, pdf: pdf, jpg: jpg, pack: pack };
})();
