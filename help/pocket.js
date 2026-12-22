/* 🖨️ HD#496 (مالک کا حکم، 22 دسمبر 2026، #853): «جیبی لسٹ» — Promo ← کنٹیکٹس کی PDF: A4 کا ایک ورق (دو صفحے)، سادہ سیاہ سفید Arial، «0300 1234 567»۔
   سب کچھ اسی فون میں بنتا ہے — کوئی نام / نمبر باہر نہیں جاتا۔ Android میں Arial نہیں ہوتا، اس لیے اسی ناپ کا Arimo (fonts/arimo-*.woff2، OFL) — انگریزی نام اور ہندسے؛ اردو نام فون کے خط میں۔
   PBTPocket.make(list, pages) → { blob, urls, n, cols, pt } */
(function () {
  'use strict';
  var FAM = 'PktArial, Arial, "Liberation Sans", Helvetica, "Noto Naskh Arabic", sans-serif', fontP = null;
  function fonts() {
    if (!fontP) fontP = Promise.all(['400', '700'].map(function (w) { var f = new FontFace('PktArial', 'url(../fonts/arimo-' + w + '.woff2)', { weight: w }); return f.load().then(function (x) { document.fonts.add(x); }).catch(function () {}); }));
    return fontP;
  }
  function num(p) { return /^923\d{9}$/.test(p) ? '0' + p.slice(2, 5) + ' ' + p.slice(5, 9) + ' ' + p.slice(9) : '+' + p; }
  function clean(s) { try { s = String(s || '').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, ''); } catch (e) {} return s.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim(); }
  /* ناپ ملی میٹر میں؛ وہی کالم چنے جن میں حروف سب سے بڑے آئیں */
  var PW = 210, PH = 297, M = 6, TOP = 6, GAP = 2.2, NUMW = 6.75, NAMEW = 8.2;   // NUMW / NAMEW = حرف کی اونچائی کے حساب سے چوڑائی (em)
  function plan(n, pages) {
    var best = null;
    for (var c = 2; c <= 9; c++) {
      var rows = Math.ceil(n / pages / c), rh = (PH - 2 * M - TOP) / rows, cw = (PW - 2 * M - GAP * (c - 1)) / c, f = Math.min(rh / 1.16, cw / (NUMW + NAMEW), 4.6);
      if (!best || f > best.f) best = { c: c, rows: rows, rh: Math.min(rh, f * 1.75), cw: cw, f: f };
    }
    return best;
  }
  function draw(L, pl, pg, tot, stamp, K) {
    var cv = document.createElement('canvas'); cv.width = Math.round(PW * K); cv.height = Math.round(PH * K);
    var x = cv.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#000'; x.textBaseline = 'middle';
    var px = pl.f * K, y0 = (M + TOP) * K;
    x.font = '400 ' + 2.7 * K + 'px ' + FAM; x.textAlign = 'left'; x.fillText('Contacts: ' + L.length + '   ' + stamp, M * K, (M + 1.5) * K); x.textAlign = 'right'; x.fillText('Page ' + (pg + 1) + ' / ' + tot, (PW - M) * K, (M + 1.5) * K);
    x.fillRect(M * K, (M + 3.8) * K, (PW - 2 * M) * K, Math.max(1, .15 * K));
    for (var c = 0; c < pl.c; c++) {
      var x0 = (M + c * (pl.cw + GAP)) * K, x1 = x0 + pl.cw * K;
      if (c) { x.fillStyle = '#777'; x.fillRect(x0 - GAP / 2 * K, y0, Math.max(1, .1 * K), pl.rh * pl.rows * K); x.fillStyle = '#000'; }
      for (var r = 0; r < pl.rows; r++) {
        var o = L[(pg * pl.c + c) * pl.rows + r]; if (!o) break;
        var y = y0 + (r + .5) * pl.rh * K;
        x.fillStyle = '#bbb'; x.fillRect(x0, y + pl.rh * K / 2 - 1, x1 - x0, 1); x.fillStyle = '#000';
        x.textAlign = 'right'; x.font = '700 ' + px + 'px ' + FAM; x.fillText(o.num, x1, y); var nw = x.measureText(o.num).width;
        var w = x1 - x0 - nw - px * .5; x.textAlign = 'left'; x.font = '400 ' + px + 'px ' + FAM;
        var t = o.n, q = x.measureText(t).width;
        if (q > w * 1.18) { while (t.length > 1 && x.measureText(t + '.').width > w * 1.18) t = t.slice(0, -1); t = t.trim() + '.'; q = x.measureText(t).width; }
        x.save(); x.beginPath(); x.rect(x0, y - pl.rh * K, w + px * .3, pl.rh * 2 * K); x.clip(); x.translate(x0, y); if (q > w) x.scale(w / q, 1); x.fillText(t, 0, 0); x.restore();   // ذرا لمبا نام تھوڑا سکڑ کر پورا آتا ہے
      }
    }
    return cv;
  }
  async function pack(cv) {   // گرے، بے نقصان — چھوٹے حروف صاف رہیں
    var W = cv.width, H = cv.height, x = cv.getContext('2d'), g = new Uint8Array(W * H);
    for (var y = 0; y < H; y += 256) { var h = Math.min(256, H - y), d = x.getImageData(0, y, W, h).data; for (var i = 0, b = y * W; i < d.length; i += 4) g[b++] = d[i]; await new Promise(function (r) { setTimeout(r); }); }
    var z = new Response(new Blob([g]).stream().pipeThrough(new CompressionStream('deflate')));
    return { w: W, h: H, d: new Uint8Array(await z.arrayBuffer()), f: '/ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode' };
  }
  function jpg(cv) { var s = atob(cv.toDataURL('image/jpeg', .93).split(',')[1]), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return { w: cv.width, h: cv.height, d: u, f: '/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode' }; }
  function pdf(ims) {
    var enc = new TextEncoder(), parts = [], off = [], len = 0, A = 595.28, B = 841.89;
    function put(d) { var b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; }
    function obj(n, a) { off[n] = len; put(n + ' 0 obj\n'); a.forEach(put); put('\nendobj\n'); }
    put('%PDF-1.4\n'); obj(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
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
  async function make(list, pages) {
    await fonts();
    var seen = {}, L = [];
    list.forEach(function (c) { if (!c.p || seen[c.p]) return; seen[c.p] = 1; var n = clean(c.n), nm = num(c.p); if (!n || n.replace(/\D/g, '') === nm.replace(/\D/g, '')) n = '—'; L.push({ n: n, num: nm }); });
    if (!L.length) throw new Error('empty');
    var co = new Intl.Collator('en', { sensitivity: 'base', numeric: true }), rk = function (o) { return o.n === '—' ? 3 : /^[a-z]/i.test(o.n) ? 0 : /^[\u0600-\u06ff]/.test(o.n) ? 1 : 2; };
    L.sort(function (a, b) { return rk(a) - rk(b) || co.compare(a.n, b.n) || (a.num < b.num ? -1 : 1); });
    var pl = plan(L.length, pages), tot = Math.ceil(L.length / (pl.c * pl.rows)), K = 400 / 25.4, ims = [], urls = [];
    var d = new Date(), stamp = d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + ' ' + d.getFullYear();
    for (var k = 0; k < tot; k++) {
      var cv = draw(L, pl, k, tot, stamp, K), im;
      try { if (typeof CompressionStream === 'undefined') throw 0; im = await pack(cv); } catch (e) { im = jpg(cv); }
      ims.push(im);
      var s = document.createElement('canvas'); s.width = 1000; s.height = Math.round(1000 * PH / PW); s.getContext('2d').drawImage(cv, 0, 0, s.width, s.height); urls.push(s.toDataURL('image/jpeg', .8)); cv.width = cv.height = 1;
    }
    return { blob: pdf(ims), urls: urls, n: L.length, cols: pl.c, pages: tot, pt: pl.f * 72 / 25.4 };
  }
  window.PBTPocket = { make: make, num: num };
})();
