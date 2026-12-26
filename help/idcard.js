/* 🪪 HD#500 (مالک کا حکم، 22 دسمبر 2026): My Documents ← «شناختی کارڈ» (HD#555 سے پہلے Promo میں تھا) — مالک اور گھر والوں کے کارڈ نام کے ساتھ صرف اسی فون میں (IndexedDB `pbthd_idcards`)۔
   🔒 تصویر کبھی سرور / فائربیس / ریپو / Promo کے بیک اپ میں نہیں جاتی — اپنا الگ بیک اپ بٹن ہے۔
   چار کونوں سے سیدھا کرنا ← اصل سائز 85.6 × 53.98 ملی میٹر ← A4: ورق کے دونوں طرف (8 / 4؛ پیچھے کالم الٹے تاکہ فرنٹ کے عین پیچھے بیک) یا ایک ہی طرف فرنٹ + بیک۔
   ⚫ HD#542 (مالک کا حکم، 25 دسمبر 2026): صاف بلیک اینڈ وائٹ (`mono`، خود چنا ہوا) / رنگین؛ «ایک کاپی» = فرنٹ + بیک ایک صفحے پر (`one`)؛ پرنٹ کی سیٹنگ PDF کے اندر (`pref`)۔
   🎚️ HD#544 (مالک کا حکم، 25 دسمبر 2026): لکھائی / روشنی / صفائی / رنگ کی سلائیڈر بار؛ تصویر اپنی جگہ کھڑی رہتی ہے اور وہیں بدلتی ہے (`paint`، چھوٹی نقل پر)، چھپنے والی اصل فائل پیچھے الگ دھاگے میں (`WK`، `full`) — ہر ٹچ پر صفحہ دوبارہ نہ بنائیں۔ 1 / 8 کاپی کا بٹن سامنے؛ کراپ گول کونوں والا (`ring`)۔
   🖊️ HD#555 (مالک کا حکم، 26 دسمبر 2026): «واٹر مارک» کا ٹیب سلائیڈروں کے ساتھ اوپر — تحریر، سائز، زاویہ، ہلکا / گہرا، حذف؛ «سیدھا / ترچھا» کے پکے بٹن نہیں (مالک کا حکم)، انگلی سے کھسکانا، دو انگلیوں سے سائز اور زاویہ (`mark`, `grab`)۔ «مزید» والا پرانا خانہ ختم۔ تحریر ہر بار نئی (محفوظ نہیں ہوتی)، صرف انداز `pbthd_idc_wm` میں۔
   PBTId.open(host, {toast, mm}) ، PBTId.up() = ایک قدم واپس */
(function () {
  'use strict';
  var CW = 85.6, CH = 53.98, GAP = 6, PW = 210, PH = 297, IW = 1712, IH = 1080, OFK = 'pbthd_idc_off', BWK = 'pbthd_idc_bw', RAD = 3.18, OM = 4;
  var el = null, opt = {}, V = 'list', C = [], E = null, X = null, P = null, urls = [];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(s) { return el ? el.querySelector(s) : null; }
  function toast(m) { if (opt.toast) opt.toast(m); }
  function url(b) { var u = URL.createObjectURL(b); urls.push(u); return u; }
  /* ───── فون کا ذخیرہ ───── */
  var dbP = null;
  function db() {
    if (!dbP) { dbP = new Promise(function (ok, no) { var r = indexedDB.open('pbthd_idcards', 1); r.onupgradeneeded = function () { r.result.createObjectStore('c', { keyPath: 'id' }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); dbP.catch(function () { dbP = null; }); }
    return dbP;
  }
  function tx(mode, fn) { return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('c', mode), r = fn(t.objectStore('c')); t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = function () { no(t.error); }; }); }); }
  function load() { return tx('readonly', function (s) { return s.getAll(); }).then(function (l) { C = (l || []).sort(function (a, b) { return a.t - b.t; }); }); }
  function put(c) { return tx('readwrite', function (s) { return s.put(c); }); }
  /* ───── تصویر ───── */
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; }
  function toBlob(c, q) { return new Promise(function (ok, no) { c.toBlob(function (b) { if (b) ok(b); else no(new Error('تصویر نہیں بنی')); }, 'image/jpeg', q); }); }
  function pic(b) { return new Promise(function (ok, no) { var i = new Image(), u = URL.createObjectURL(b); i.onload = function () { URL.revokeObjectURL(u); ok(i); }; i.onerror = function () { URL.revokeObjectURL(u); no(new Error('تصویر نہیں کھلی')); }; i.src = u; }); }
  /* سیدھے کارڈ (u,v) سے تصویر کے نقطے تک — چار کونوں کا پرسپیکٹو */
  function homo(p) {
    var a = p[0], b = p[1], c = p[2], d = p[3], dx1 = b.x - c.x, dx2 = d.x - c.x, dy1 = b.y - c.y, dy2 = d.y - c.y, sx = a.x - b.x + c.x - d.x, sy = a.y - b.y + c.y - d.y, k = dx1 * dy2 - dx2 * dy1;
    var g = (sx * dy2 - dx2 * sy) / k, h = (dx1 * sy - sx * dy1) / k;
    return [b.x - a.x + g * b.x, d.x - a.x + h * d.x, a.x, b.y - a.y + g * b.y, d.y - a.y + h * d.y, a.y, g, h];
  }
  function warp(src, p, tidy) {
    var W = src.width, H = src.height, S = src.getContext('2d').getImageData(0, 0, W, H).data, out = canvas(IW, IH), cx = out.getContext('2d'), I = cx.createImageData(IW, IH), D = I.data, m = homo(p), o = 0, hist = new Uint32Array(256);
    for (var y = 0; y < IH; y++) for (var x = 0; x < IW; x++, o += 4) {
      var u = (x + .5) / IW, v = (y + .5) / IH, w = m[6] * u + m[7] * v + 1, sx = (m[0] * u + m[1] * v + m[2]) / w - .5, sy = (m[3] * u + m[4] * v + m[5]) / w - .5;
      sx = Math.max(0, Math.min(W - 1.001, sx)); sy = Math.max(0, Math.min(H - 1.001, sy));
      var ix = sx | 0, iy = sy | 0, fx = sx - ix, fy = sy - iy, i = (iy * W + ix) * 4, a = (1 - fx) * (1 - fy), b = fx * (1 - fy), c = (1 - fx) * fy, d = fx * fy, j = i + W * 4;
      for (var k = 0; k < 3; k++) D[o + k] = S[i + k] * a + S[i + 4 + k] * b + S[j + k] * c + S[j + 4 + k] * d;
      D[o + 3] = 255; hist[(D[o] * 77 + D[o + 1] * 150 + D[o + 2] * 29) >> 8]++;
    }
    if (tidy) {   // روشنی برابر — فرنٹ اور بیک ایک جیسے صاف
      var N = IW * IH, lo = 0, hi = 255, s = 0; while (lo < 70 && (s += hist[lo]) < N * .01) lo++; s = 0; while (hi > 130 && (s += hist[hi]) < N * .03) hi--;
      var T = new Uint8ClampedArray(256); for (var q = 0; q < 256; q++) T[q] = (q - lo) * 250 / (hi - lo);
      for (o = 0; o < D.length; o += 4) { D[o] = T[D[o]]; D[o + 1] = T[D[o + 1]]; D[o + 2] = T[D[o + 2]]; }
    }
    cx.putImageData(I, 0, 0); cx.fillStyle = '#fff'; cx.beginPath(); cx.rect(0, 0, IW, IH); cx.roundRect(0, 0, IW, IH, RAD * .96 * IW / CW); cx.fill('evenodd'); return out;
  }
  /* ⚫ صاف بلیک اینڈ وائٹ / رنگین: پس منظر سفید کی طرف، تحریر گہری، چہرے کے درمیانی رنگ باقی۔ prep = بھاری کام ایک ہی بار؛ tone = سلائیڈر کا ہلکا کام۔
     دونوں فنکشن الگ دھاگے میں بھی چلتے ہیں، اس لیے باہر کا کوئی متغیر استعمال نہ کریں */
  function isBw() { try { return localStorage.getItem(BWK) !== '0'; } catch (e) { return true; } }
  function prep(D, IW, IH, bw, mk) {
    var n = IW * IH, g = new Float32Array(n), i, j, k, u, v;
    for (i = 0, j = 0; i < n; i++, j += 4) g[i] = Math.max(D[j], D[j + 1], D[j + 2]) * .5 + (D[j] * .299 + D[j + 1] * .587 + D[j + 2] * .114) * .5;
    /* ہر حصے کا اپنا کاغذ کتنا روشن ہے: آس پاس کا 85واں فیصد، پھر چہرے والا خانہ (24 ملی میٹر سے چھوٹا) اپنے گرد کے کاغذ جتنا مانا جاتا ہے تاکہ چہرہ سفید نہ پڑے */
    var S = 20, gw = Math.ceil(IW / S), gh = Math.ceil(IH / S), R = 2, N = new Float32Array(gw * gh), H = []; for (i = 0; i < gw * gh; i++) H.push(new Uint16Array(64));
    for (v = 0; v < IH; v += 2) for (u = 0; u < IW; u += 2) H[(v / S | 0) * gw + (u / S | 0)][g[v * IW + u] >> 2]++;
    for (v = 0; v < gh; v++) for (u = 0; u < gw; u++) {
      var h = new Uint32Array(64), t = 0, a, b2, s = 0;
      for (a = Math.max(0, v - R); a <= Math.min(gh - 1, v + R); a++) for (b2 = Math.max(0, u - R); b2 <= Math.min(gw - 1, u + R); b2++) { var q = H[a * gw + b2]; for (k = 0; k < 64; k++) { h[k] += q[k]; t += q[k]; } }
      k = 63; while (k > 0 && (s += h[k]) < t * .15) k--;
      N[v * gw + u] = Math.max(120, k * 4 + 2);
    }
    function spread(A, w, h, st, ln, f) { var o = new Float32Array(A.length); for (var a = 0; a < h; a++) for (var b = 0; b < w; b++) { var m = A[a * ln + b * st]; for (var q = Math.max(0, b - 12); q <= Math.min(w - 1, b + 12); q++) m = f(m, A[a * ln + q * st]); o[a * ln + b * st] = m; } return o; }
    [Math.max, Math.min].forEach(function (f) { N = spread(spread(N, gw, gh, 1, gw, f), gh, gw, gw, 1, f); });
    var bg = mk(gw, gh), bx = bg.getContext('2d'), G = bx.createImageData(gw, gh), big = mk(IW, IH), x = big.getContext('2d', { willReadFrequently: true });
    for (i = 0; i < N.length; i++) { G.data[i * 4] = G.data[i * 4 + 1] = G.data[i * 4 + 2] = N[i]; G.data[i * 4 + 3] = 255; }
    bx.putImageData(G, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(bg, 0, 0, gw, gh, 0, 0, IW, IH);
    var B = x.getImageData(0, 0, IW, IH).data, C = bw ? null : new Uint8ClampedArray(n * 3);
    for (i = 0, j = 0; i < n; i++, j += 4) { var c0 = 1 + (245 / B[j] - 1) * .7; if (bw) g[i] = Math.min(1, g[i] / B[j]); else { g[i] = Math.min(1, g[i] * c0 / 255); C[i * 3] = D[j] * c0; C[i * 3 + 1] = D[j + 1] * c0; C[i * 3 + 2] = D[j + 2] * c0; } }
    /* e = موٹی لکیر (آس پاس کا سب سے گہرا نقطہ)؛ dg، de = 5×5 اوسط سے فرق (تیز کنارے) */
    var M = new Float32Array(n), e = new Float32Array(n);
    for (v = 0; v < IH; v++) for (u = 0; u < IW; u++) { i = v * IW + u; M[i] = Math.min(g[i], u ? g[i - 1] : 1, u < IW - 1 ? g[i + 1] : 1); }
    for (i = 0; i < n; i++) e[i] = Math.min(M[i], i >= IW ? M[i - IW] : 1, i < n - IW ? M[i + IW] : 1);
    function diff(A) {
      var T = M, o = new Int8Array(n), z, y0;
      for (v = 0; v < IH; v++) for (u = 0; u < IW; u++) { y0 = v * IW; z = 0; for (k = -2; k <= 2; k++) z += A[y0 + Math.max(0, Math.min(IW - 1, u + k))]; T[y0 + u] = z / 5; }
      for (v = 0; v < IH; v++) for (u = 0; u < IW; u++) { z = 0; for (k = -2; k <= 2; k++) z += T[Math.max(0, Math.min(IH - 1, v + k)) * IW + u]; o[v * IW + u] = Math.max(-127, Math.min(127, Math.round((A[v * IW + u] - z / 5) * 127))); }
      return o;
    }
    var dg = diff(g), de = diff(e), g8 = new Uint8ClampedArray(n), e8 = new Uint8ClampedArray(n); for (i = 0; i < n; i++) { g8[i] = g[i] * 255; e8[i] = e[i] * 255; }
    return { w: IW, h: IH, bw: bw, g: g8, e: e8, dg: dg, de: de, C: C };
  }
  /* اسکرین کے لیے چھوٹی نقل */
  function pool(q, z) {
    var w = q.w / z | 0, h = q.h / z | 0, o = { w: w, h: h, bw: q.bw }, zz = z * z;
    function one(A, st, T) { var r = new T(w * h * st); for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) for (var c = 0; c < st; c++) { var m = 0; for (var a = 0; a < z; a++) for (var b = 0; b < z; b++) m += A[((y * z + a) * q.w + x * z + b) * st + c]; r[(y * w + x) * st + c] = Math.round(m / zz); } return r; }
    o.g = one(q.g, 1, Uint8ClampedArray); o.e = one(q.e, 1, Uint8ClampedArray); o.dg = one(q.dg, 1, Int8Array); o.de = one(q.de, 1, Int8Array); o.C = q.C ? one(q.C, 3, Uint8ClampedArray) : null; return o;
  }
  /* p = {t لکھائی, l روشنی, s صفائی, c رنگ} ہر ایک -50 سے 50، 0 = خود بخود */
  function tone(q, p, D) {
    var LV = [[0, .85, 0], [.05, 1, 0], [.12, 1.2, .35], [.2, 1.5, .7], [.28, 1.9, 1]], f = 2 + p.t / 25, a = Math.min(3, Math.floor(f)), L = LV[a].map(function (m, i) { return m + (LV[a + 1][i] - m) * (f - a); });
    var bw = q.bw, bp = bw ? L[0] : L[0] * .6, wp = (bw ? .88 : .97) - p.s / 50 * .14, ga = (bw ? L[1] : 1 + (L[1] - 1) * .7) * Math.pow(2, -p.l / 50), sh = (bw ? .8 : .5) * (1 + p.s / 50) * 255 / 127, th = L[2], sat = 1.1 * (1 + p.c / 50), T = new Uint8ClampedArray(256), n = q.g.length, i, j, k, z;
    for (i = 0; i < 256; i++) T[i] = 255 * Math.pow(Math.max(0, Math.min(1, (i / 255 - bp) / (wp - bp))), ga);
    for (i = 0, j = 0; i < n; i++, j += 4) {
      z = q.g[i] + (q.e[i] - q.g[i]) * th + (q.dg[i] + (q.de[i] - q.dg[i]) * th) * sh; z = T[z < 0 ? 0 : z > 255 ? 255 : z + .5 | 0];
      if (bw) D[j] = D[j + 1] = D[j + 2] = z; else { var r = z / Math.max(5, q.g[i]); for (k = 0; k < 3; k++) D[j + k] = z + (q.C[i * 3 + k] * r - z) * sat; }
      D[j + 3] = 255;
    }
  }
  /* الگ دھاگا: سلائیڈر چلتے وقت اسکرین نہ رکے۔ مکمل سائز کی 4 تیاریاں یاد رکھتا ہے */
  var WK = null, wn = 0, wait = {};
  function work(m) {
    if (!WK) {
      var code = prep + ';' + pool + ';' + tone + ';var K=[];function mk(w,h){return new OffscreenCanvas(w,h)}' +
        'onmessage=async function(ev){var m=ev.data;try{var k=m.key+m.bw,o=K.filter(function(z){return z.k===k})[0];if(!o){var im=await createImageBitmap(m.blob),c=mk(m.w,m.h),x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";x.drawImage(im,0,0,m.w,m.h);im.close();o={k:k,q:prep(x.getImageData(0,0,m.w,m.h).data,m.w,m.h,m.bw,mk)};K.push(o);if(K.length>4)K.shift()}' +
        'if(m.z)postMessage({n:m.n,r:pool(o.q,m.z)});else{var d=new Uint8ClampedArray(m.w*m.h*4);tone(o.q,m.p,d);postMessage({n:m.n,r:d},[d.buffer])}}catch(e){postMessage({n:m.n,e:String(e&&e.message||e)})}}';
      var u = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })); WK = new Worker(u); URL.revokeObjectURL(u);
      WK.onmessage = function (e) { var w = wait[e.data.n]; delete wait[e.data.n]; if (w) { if (e.data.e) w[1](new Error(e.data.e)); else w[0](e.data.r); } };
      WK.onerror = function (e) { var a = wait; wait = {}; Object.keys(a).forEach(function (k) { a[k][1](new Error(e.message || 'دھاگا رک گیا')); }); stopWk(); };
    }
    return new Promise(function (ok, no) { m.n = ++wn; m.w = IW; m.h = IH; wait[m.n] = [ok, no]; WK.postMessage(m); });
  }
  function stopWk() { if (WK) WK.terminate(); WK = null; wait = {}; keys = new WeakMap(); }
  var keys = new WeakMap(), kn = 0;
  function key(bl) { if (!keys.has(bl)) keys.set(bl, 'k' + (++kn) + '-'); return keys.get(bl); }
  /* سلائیڈر کی سیٹنگ — بلیک اینڈ وائٹ اور رنگین کی الگ الگ یاد */
  var AJ = [['t', '🖋️ لکھائی'], ['l', '☀️ روشنی'], ['s', '✨ صفائی'], ['c', '🎨 رنگ']], ajM = null;
  function adj(bw) { if (!ajM) { var o = {}; try { o = JSON.parse(localStorage.getItem(BWK + '_adj')) || {}; } catch (e) {} ajM = {}; ['b', 'c'].forEach(function (m) { ajM[m] = {}; AJ.forEach(function (a) { ajM[m][a[0]] = Math.max(-50, Math.min(50, Math.round(+(o[m] || {})[a[0]]) || 0)); }); }); } return ajM[bw ? 'b' : 'c']; }
  function adjSave() { try { localStorage.setItem(BWK + '_adj', JSON.stringify(ajM)); } catch (e) {} }
  /* ───── اسکرینیں ───── */
  function b(k, t, cls, v) { return '<button class="pmB ' + (cls || 'blue') + '" data-id="' + k + '"' + (v != null ? ' data-v="' + esc(v) + '"' : '') + '>' + t + '</button>'; }
  function row() { return '<div class="pmRow">' + Array.prototype.join.call(arguments, '') + '</div>'; }
  function draw() {
    if (!el) return; var sc = V === 'print' && el.querySelector('#idTl') ? $('#idB').scrollTop : 0; urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = [];
    var t = { list: '🪪 شناختی کارڈ', edit: '🪪 کارڈ', crop: '✂️ کونے ملائیں', print: P && P.m === 'one' ? '📤 ایک کاپی' : '🖨️ کارڈ پرنٹ' }[V], h = '';
    if (V === 'list') h = list(); else if (V === 'edit') h = edit(); else if (V === 'crop') h = cropH(); else h = printH();
    el.innerHTML = '<div style="flex:0 0 auto;display:flex;align-items:center;gap:8px;background:#1e3a8a;color:#fff;padding:6px 10px"><button class="pmB sm gry" data-id="up">→ واپس</button><b style="font-size:18px">' + t + '</b></div><div id="idB" style="flex:1 1 auto;min-height:0;overflow:auto;padding:8px;background:#f3f5fb">' + h + '</div>';
    if (V === 'crop') cropInit();
    if (V === 'print') { if (sc) $('#idB').scrollTop = sc; paint(); }
  }
  function thumb(bl, t) { return '<div style="flex:1 1 0;min-width:0;text-align:center">' + (bl ? '<img src="' + url(bl) + '" alt="" style="display:block;width:100%;border-radius:3.7%/5.9%;border:1px solid #cbd5e1">' : '<div style="aspect-ratio:1.586;border:2px dashed #94a3b8;border-radius:8px;display:flex;align-items:center;justify-content:center">' + t + '</div>') + '<small>' + t + '</small></div>'; }
  /* مالک کا حکم: «حلوہ ملائی کی طرح آسان» — سامنے صرف ایک ایک بڑا بٹن، باقی سب «⋯ مزید» میں */
  function list() {
    return row(b('new', '➕ نیا کارڈ ڈالیں', 'blue')) +
      (C.map(function (c) { return '<div class="pmCard"><b style="font-size:18px">' + esc(c.n) + '</b><div data-id="one" data-v="' + esc(c.id) + '" style="display:flex;gap:8px;cursor:pointer">' + thumb(c.f, 'فرنٹ') + thumb(c.b, 'بیک') + '</div>' + row(b('one', '📤 ایک کاپی بھیجیں', 'grn', c.id), b('p1', '🖨️ 8 کاپیاں پرنٹ', 'blue', c.id)) + '<details><summary>⋯ مزید</summary>' + row(b('ed', '✏️ بدلیں / گھمائیں', 'gry', c.id), b('rm', '🗑️ ہٹائیں', 'gry', c.id)) + '</details></div>'; }).join('') || '<div class="pmCard pmEmpty">ابھی کوئی کارڈ نہیں — اوپر نیلا بٹن دبائیں۔</div>') +
      (C.length > 1 ? row(b('pall', '🖨️ سب کے کارڈ ایک ہی ورق پر', 'blue')) : '') +
      '<div class="pmM">🔒 کارڈ صرف اسی فون میں ہیں، انٹرنیٹ پر نہیں جاتے۔</div>' +
      '<details><summary>💾 بیک اپ (نیا فون لیں تو)</summary><div class="pmM">فون بدلنے یا ایپ کا ڈیٹا صاف ہونے پر کارڈ چلے جاتے ہیں، اس لیے فائل رکھ لیں۔ اس میں کارڈوں کی تصویریں ہیں — کسی اور کو نہ بھیجیں۔</div>' + row(C.length ? b('bk', '⬇️ بیک اپ فائل', 'gry') : '', '<label class="pmB gry" style="text-align:center;line-height:40px">⬆️ بیک اپ واپس<input type="file" data-f="rs" accept=".json,application/json" hidden></label>') + '</details>';
  }
  function src(k, t) {
    var i = '<label class="pmB blue" style="text-align:center;line-height:40px">';
    return '<div class="pmCard"><b>' + t + '</b><div data-th="' + k + '" style="display:flex;max-width:340px;margin:auto">' + thumb(E[k], E[k] ? '✅' : '🪪') + '</div>' +
      (E[k] && !E.wiz ? row(b('tw', '⤹ بائیں جھکائیں', 'gry', k + '-'), b('tw', '⤸ دائیں جھکائیں', 'gry', k + '+'), b('tw', '🔄 الٹا سیدھا', 'gry', k + 'u')) : '') + row(i + '📷 کیمرہ<input type="file" data-f="' + k + '" accept="image/*" capture="environment" hidden></label>', i + '🖼️ گیلری<input type="file" data-f="' + k + '" accept="image/*" hidden></label>') + '</div>';
  }
  function edit() {
    if (E.wiz) {   // نیا کارڈ: ایک وقت میں ایک ہی کام
      if (!E.n) return '<div class="pmCard"><b style="font-size:19px">1️⃣ کس کا کارڈ ہے؟</b><div class="pmRow">' + ['میرا کارڈ', 'بیگم', 'بیٹا', 'بیٹی', 'والد', 'والدہ'].map(function (n) { return b('wn', n, 'blue', n); }).join('') + '</div><input class="pmIn" id="idN" maxlength="50" placeholder="یا نام لکھیں">' + row(b('wn', 'آگے ←', 'grn', '')) + '</div>';
      return '<div class="pmNote ok"><b>' + esc(E.n) + '</b></div>' + (!E.f ? src('f', '2️⃣ سامنے والی طرف (فرنٹ)') : src('b', '3️⃣ پچھلی طرف (بیک)')) + '<div class="pmM"><b>اصل کارڈ</b> کی تصویر لیں، فوٹو کاپی کی نہیں۔ کارڈ گہرے رنگ کی میز یا کپڑے پر رکھیں، روشنی ہو، فلیش بند، اوپر سے سیدھی تصویر۔</div>';
    }
    return '<div class="pmCard"><b>کس کا کارڈ ہے؟</b><input class="pmIn" id="idN" maxlength="50" placeholder="نام" value="' + esc(E.n) + '"><div class="pmChips">' + ['میرا کارڈ', 'بیگم', 'بیٹا', 'بیٹی', 'والد', 'والدہ'].map(function (n) { return '<button class="pmChip" data-id="nm" data-v="' + n + '">' + n + '</button>'; }).join('') + '</div></div>' +
      src('f', 'فرنٹ') + src('b', 'بیک') + row(b('save', '✅ محفوظ کریں', 'grn')) + '<div class="pmM"><b>اصل کارڈ</b> کی تصویر لیں، فوٹو کاپی کی نہیں۔ کارڈ گہرے رنگ کی میز یا کپڑے پر رکھیں، روشنی ہو، فلیش بند، اوپر سے سیدھی تصویر۔</div>';
  }
  /* ───── کونے ───── */
  function cropH() { return '<div class="pmNote ' + (X.auto ? 'ok">✅ کارڈ مل گیا — سبز گول لکیر کارڈ پر ٹھیک بیٹھی ہے تو «ٹھیک ہے» دبائیں۔' : 'warn">چاروں گول کونے انگلی سے پکڑ کر کارڈ کے گول کونوں پر بٹھائیں۔') + '</div><canvas id="idC" style="display:block;margin:0 auto;touch-action:none;max-width:100%"></canvas>' + row(b('cok', '✅ ٹھیک ہے', 'grn')) + row(b('rot', '↶ بائیں گھمائیں', 'gry', 'l'), b('rot', '↷ دائیں گھمائیں', 'gry', 'r')) + row(b('tl', '⤹ لکیر بائیں جھکائیں', 'gry', '-'), b('tl', '⤸ لکیر دائیں جھکائیں', 'gry', '+')); }
  /* کارڈ خود ڈھونڈنا: کنارے کے رنگ سے مختلف سب سے بڑا ٹکڑا ← اس کے چار کونے؛ شک ہو تو null (مالک خود رکھیں) */
  function detect(c) {
    var s = 640 / Math.max(c.width, c.height), w = Math.round(c.width * s), h = Math.round(c.height * s), k = canvas(w, h), x = k.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h).data, R = [[], [], []], i, j, y, z, n = w * h, M = new Uint8Array(n);
    for (y = 0; y < h; y++) for (j = 0; j < w; j++) if (y < 8 || j < 8 || y >= h - 8 || j >= w - 8) for (z = 0; z < 3; z++) R[z].push(d[(y * w + j) * 4 + z]);
    var bg = R.map(function (a) { a.sort(function (p, q) { return p - q; }); return a[a.length >> 1]; }), sp = Math.max.apply(null, R.map(function (a) { return a[a.length * .9 | 0] - a[a.length * .1 | 0]; })), th = Math.max(36, sp * .9);
    for (i = 0; i < n; i++) M[i] = Math.abs(d[i * 4] - bg[0]) + Math.abs(d[i * 4 + 1] - bg[1]) + Math.abs(d[i * 4 + 2] - bg[2]) > th * 1.5 ? 1 : 0;
    var best = null, st = new Int32Array(n);
    for (i = 0; i < n; i++) if (M[i] === 1) {
      var top = 0, a = 0, e = [1e9, 0, -1e9, 0, -1e9, 0, 1e9, 0]; st[top++] = i; M[i] = 2;
      while (top) { var q = st[--top], X0 = q % w, Y0 = q / w | 0, p = X0 + Y0, m = X0 - Y0; a++; if (p < e[0]) { e[0] = p; e[1] = q; } if (m > e[2]) { e[2] = m; e[3] = q; } if (p > e[4]) { e[4] = p; e[5] = q; } if (m < e[6]) { e[6] = m; e[7] = q; }
        if (X0 > 0 && M[q - 1] === 1) { M[q - 1] = 2; st[top++] = q - 1; } if (X0 < w - 1 && M[q + 1] === 1) { M[q + 1] = 2; st[top++] = q + 1; } if (Y0 > 0 && M[q - w] === 1) { M[q - w] = 2; st[top++] = q - w; } if (Y0 < h - 1 && M[q + w] === 1) { M[q + w] = 2; st[top++] = q + w; } }
      if (!best || a > best.a) best = { a: a, e: e };
    }
    if (!best || best.a < n * .1) return null;
    var P4 = [1, 3, 5, 7].map(function (o) { var q = best.e[o]; return { x: q % w + (o === 3 || o === 5 ? 1 : 0), y: (q / w | 0) + (o >= 5 ? 1 : 0) }; }), L = function (u, v) { return Math.hypot(P4[u].x - P4[v].x, P4[u].y - P4[v].y); }, W4 = (L(0, 1) + L(3, 2)) / 2, H4 = (L(0, 3) + L(1, 2)) / 2, ra = W4 / H4, ar = 0;
    P4.forEach(function (p, u) { var v = P4[(u + 1) % 4]; ar += p.x * v.y - v.x * p.y; }); ar /= 2;
    if (Math.max(ra, 1 / ra) < 1.25 || Math.max(ra, 1 / ra) > 2.05 || ar < n * .12 || ar > n * .97 || best.a < ar * .6 || best.a > ar * 1.15) return null;
    /* گول کونے: ہر کنارے کے بیچ والے حصے سے سیدھی لکیر، اور لکیریں جہاں ملیں وہ اصل کونا */
    var ln = P4.map(function (p, u) {
      var t = P4[(u + 1) % 4], l = Math.hypot(t.x - p.x, t.y - p.y), ex = (t.x - p.x) / l, ey = (t.y - p.y) / l, nx = ey, ny = -ex, pts = [], f, e;   // n = باہر کی طرف
      for (f = .14; f <= .86; f += .012) for (e = l * .05 + 4; e > -l * .05 - 4; e -= .25) { var qx = Math.floor(p.x + ex * l * f + nx * e), qy = Math.floor(p.y + ey * l * f + ny * e); if (qx >= 0 && qy >= 0 && qx < w && qy < h && M[qy * w + qx] === 2) { pts.push([l * f, e]); break; } }
      if (pts.length < 20) return null;
      var a = 0, b = 0, keep = pts;
      for (var it = 0; it < 4; it++) { var sn = keep.length, sx = 0, sy = 0, sxx = 0, sxy = 0; keep.forEach(function (o) { sx += o[0]; sy += o[1]; sxx += o[0] * o[0]; sxy += o[0] * o[1]; }); a = (sn * sxy - sx * sy) / (sn * sxx - sx * sx); b = (sy - a * sx) / sn; var res = pts.map(function (o) { return Math.abs(o[1] - a * o[0] - b); }), md = Math.max(.6, res.slice().sort(function (m, k) { return m - k; })[pts.length >> 1] * 2.5); keep = pts.filter(function (o, i) { return res[i] <= md; }); if (keep.length < 12) return null; }
      return { x: p.x + nx * b, y: p.y + ny * b, dx: ex + nx * a, dy: ey + ny * a };
    });
    var cx = 0, cy = 0; P4.forEach(function (p) { cx += p.x / 4; cy += p.y / 4; });
    return { tall: ra < 1, p: P4.map(function (p, u) {
      var A1 = ln[(u + 3) % 4], B1 = ln[u], X1 = p.x + (p.x - cx) * .02, Y1 = p.y + (p.y - cy) * .034;   // لکیر نہ ملے تو قوس جتنا باہر
      if (A1 && B1) { var de = A1.dx * B1.dy - A1.dy * B1.dx, tt = ((B1.x - A1.x) * B1.dy - (B1.y - A1.y) * B1.dx) / de, x2 = A1.x + A1.dx * tt, y2 = A1.y + A1.dy * tt; if (Math.hypot(x2 - p.x, y2 - p.y) < W4 * .06 + H4 * .06) { X1 = x2; Y1 = y2; } }
      return { x: Math.max(0, Math.min(c.width, X1 / s)), y: Math.max(0, Math.min(c.height, Y1 / s)) };
    }) };
  }
  function turn(c0) { var c = canvas(c0.height, c0.width), x = c.getContext('2d', { willReadFrequently: true }); x.translate(c.width, 0); x.rotate(Math.PI / 2); x.drawImage(c0, 0, 0); return c; }
  function setX(k, c) { var a = detect(c); if (a && a.tall) { c = turn(c); a = detect(c); } X = { k: k, c: c, p: a ? a.p : corners(c), auto: !!a, tidy: true }; }
  function corners(c) { var w = c.width, h = c.height, cw = Math.min(w * .84, h * .84 * CW / CH), ch = cw * CH / CW, x = (w - cw) / 2, y = (h - ch) / 2; return [{ x: x, y: y }, { x: x + cw, y: y }, { x: x + cw, y: y + ch }, { x: x, y: y + ch }]; }
  /* کارڈ کے گول کونے تصویر کے زاویے کے ساتھ: ہر کونے کی قوس؛ درمیانی نقطہ = پکڑنے کی جگہ */
  function ring(p) {
    var m = homo(p), ru = RAD / CW, rv = RAD / CH, out = [];
    [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(function (c, i) { for (var k = 0; k <= 12; k++) { var a = Math.PI * (1 + i / 2 + k / 24), u = (c[0] ? 1 - ru : ru) + ru * Math.cos(a), v = (c[1] ? 1 - rv : rv) + rv * Math.sin(a), w = m[6] * u + m[7] * v + 1; out.push({ x: (m[0] * u + m[1] * v + m[2]) / w, y: (m[3] * u + m[4] * v + m[5]) / w }); } });
    return out;
  }
  function cropInit() {
    var cv = $('#idC'), B = $('#idB'), dpr = Math.min(3, window.devicePixelRatio || 1), s = Math.min((B.clientWidth - 16) / X.c.width, Math.max(240, B.clientHeight - 215) / X.c.height), w = X.c.width * s, h = X.c.height * s, x = cv.getContext('2d'), at = -1, dx = 0, dy = 0, grip = X.p;
    cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
    function paint() {
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.drawImage(X.c, 0, 0, w, h);
      var ok = convex(X.p), g = ok ? ring(X.p) : X.p; grip = ok ? [6, 19, 32, 45].map(function (i) { return g[i]; }) : X.p;
      function path(f) { x.beginPath(); if (f) x.rect(0, 0, w, h); g.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p.x * s, p.y * s); }); x.closePath(); }
      path(true); x.fillStyle = 'rgba(0,0,0,.5)'; x.fill('evenodd'); path(); x.lineWidth = 2.5; x.strokeStyle = ok ? '#22c55e' : '#dc2626'; x.stroke();
      if (ok) [0, 1, 2, 3].forEach(function (i) { x.beginPath(); for (var k = 0; k <= 12; k++) x.lineTo(g[i * 13 + k].x * s, g[i * 13 + k].y * s); x.lineWidth = 7; x.lineCap = 'round'; x.strokeStyle = i === at ? '#dc2626' : '#fff'; x.stroke(); x.lineWidth = 4; x.strokeStyle = i === at ? '#fca5a5' : '#16a34a'; x.stroke(); });
      grip.forEach(function (p, i) { x.beginPath(); x.arc(p.x * s, p.y * s, 14, 0, 7); x.fillStyle = i === at ? 'rgba(220,38,38,.2)' : 'rgba(34,197,94,.25)'; x.fill(); });
      if (at >= 0) {   // انگلی کے نیچے والا کونا بڑا کر کے دوسری طرف، گول لکیر سمیت
        var p = grip[at], R = 56, lx = p.x * s < w / 2 ? w - R - 6 : R + 6, ly = R + 6, z = s * 3, q = R / z; if (h < 2 * R) return;
        x.save(); x.beginPath(); x.arc(lx, ly, R, 0, 7); x.fillStyle = '#000'; x.fill(); x.clip(); x.drawImage(X.c, p.x - q, p.y - q, 2 * q, 2 * q, lx - R, ly - R, 2 * R, 2 * R); x.beginPath(); g.forEach(function (t, i) { x[i ? 'lineTo' : 'moveTo'](lx + (t.x - p.x) * z, ly + (t.y - p.y) * z); }); x.closePath(); x.strokeStyle = '#dc2626'; x.lineWidth = 2; x.stroke(); x.restore(); x.beginPath(); x.arc(lx, ly, R, 0, 7); x.lineWidth = 2; x.strokeStyle = '#fff'; x.stroke();
      }
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s }; }
    cv.onpointerdown = function (e) { var q = pos(e), best = 1e9; grip.forEach(function (p, i) { var d = Math.hypot(p.x - q.x, p.y - q.y); if (d < best) { best = d; at = i; } }); if (best * s > 70) { at = -1; return; } dx = X.p[at].x - q.x; dy = X.p[at].y - q.y; try { cv.setPointerCapture(e.pointerId); } catch (z) {} paint(); };
    cv.onpointermove = function (e) { if (at < 0) return; var q = pos(e); X.p[at] = { x: Math.max(0, Math.min(X.c.width, q.x + dx)), y: Math.max(0, Math.min(X.c.height, q.y + dy)) }; paint(); };
    cv.onpointerup = cv.onpointercancel = function () { at = -1; paint(); };
    X.paint = paint; paint();
  }
  function convex(p) { var s = 0; for (var i = 0; i < 4; i++) { var a = p[i], c = p[(i + 1) % 4], d = p[(i + 2) % 4], z = (c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x); if (z <= 0) return false; s += z; } return s > 4000; }
  function picked(k, f) {
    pic(f).then(function (i) { var s = Math.min(1, 2800 / Math.max(i.naturalWidth, i.naturalHeight)), c = canvas(i.naturalWidth * s, i.naturalHeight * s); c.getContext('2d', { willReadFrequently: true }).drawImage(i, 0, 0, c.width, c.height); if (!E) return; setX(k, c); V = 'crop'; draw(); }).catch(function (e) { toast('⚠️ ' + e.message); });
  }
  /* ───── پرنٹ ───── */
  function off() { try { var o = JSON.parse(localStorage.getItem(OFK)) || {}; return { x: +o.x || 0, y: +o.y || 0 }; } catch (e) { return { x: 0, y: 0 }; } }
  function slots(m) { return m === 'one' ? 1 : m === 'side' || m === '4' ? 4 : 8; }
  function chosen() { return C.filter(function (c) { return P.ids[c.id]; }); }
  function printH() {
    var o = off(), one = P.m === 'one', dup = P.m === '8' || P.m === '4', bw = isBw(), L = chosen(), n = slots(P.m);
    var more = one ? '' : '<details class="pmCard"' + (P.more ? ' open' : '') + '><summary data-id="mr">' + '⚙️ مزید — تعداد، کس کس کا، ایک طرف پرنٹ' + '</summary>' +
      (C.length > 1 ? '<b>کس کس کا؟</b><div class="pmChips">' + C.map(function (c) { return '<button class="pmChip' + (P.ids[c.id] ? ' on' : '') + '" data-id="who" data-v="' + esc(c.id) + '">' + esc(c.n) + '</button>'; }).join('') + '</div>' : '') + (L.length > n ? '<div class="pmM">⚠️ ایک ورق پر صرف پہلے ' + n + ' لوگ آئیں گے</div>' : '') +
      '<b>کتنے کارڈ؟</b>' + row(b('pm', '8 — دونوں طرف', P.m === '8' ? 'blue' : 'gry', '8'), b('pm', '4 — دونوں طرف', P.m === '4' ? 'blue' : 'gry', '4'), b('pm', '4 — ایک ہی طرف، فرنٹ کے ساتھ بیک', P.m === 'side' ? 'blue' : 'gry', 'side')) +
      (dup ? '<b>بیک ذرا سرکی ہوئی چھپے تو</b><div class="pmM">دائیں ' + o.x + ' · نیچے ' + o.y + ' ملی میٹر</div>' + row(b('of', '→ دائیں', 'gry', 'x+'), b('of', '← بائیں', 'gry', 'x-'), b('of', '↑ اوپر', 'gry', 'y-'), b('of', '↓ نیچے', 'gry', 'y+')) : '') + '</details>';
    var chip = function (k, v, t, on) { return '<button class="pmB sm ' + (on ? 'blue' : 'gry') + '" style="flex:1 1 auto;padding:0 4px;white-space:nowrap" data-id="' + k + '" data-v="' + v + '" aria-pressed="' + !!on + '">' + t + '</button>'; }, a = adj(bw), sq = 'flex:0 0 40px;padding:0;min-height:34px;font-size:22px;line-height:1;font-family:Arial,sans-serif;font-weight:700';
    var tools = '<div id="idTl" style="position:sticky;top:-8px;z-index:2;background:#f3f5fb;margin:-8px -8px 6px;padding:6px 8px;box-shadow:0 2px 5px rgba(0,0,0,.1)"><div style="display:flex;gap:5px">' + chip('wt', '', '🎚️ کاپی اور صفائی', !P.wo) + chip('wt', '1', '🖊️ واٹر مارک', P.wo) + '</div>' +
      (P.wo ? wmH(chip) : '<div style="display:flex;gap:5px;margin-top:4px">' + (L.length < 2 ? chip('pm', 'one', '1 کاپی', one) + chip('pm', '8', '8 کاپیاں', P.m === '8') : '') + chip('bw', '1', '⚫ بلیک اینڈ وائٹ', bw) + chip('bw', '0', '🎨 رنگین', !bw) + '</div>' + AJ.filter(function (x) { return !bw || x[0] !== 'c'; }).map(function (x) { return '<div style="display:flex;align-items:center;gap:6px;margin-top:4px"><b style="flex:0 0 78px;font-size:14px;line-height:1.6;white-space:nowrap">' + x[1] + '</b><div dir="ltr" style="flex:1 1 0;min-width:0;display:flex;align-items:center;gap:6px"><button class="pmB sm gry" style="' + sq + '" data-id="aj" data-v="' + x[0] + '-" aria-label="' + x[1] + ' کم">−</button><input type="range" min="-50" max="50" step="1" data-a="' + x[0] + '" value="' + a[x[0]] + '" aria-label="' + x[1] + '" style="flex:1 1 0;min-width:0;height:34px;margin:0;accent-color:#1e3a8a"><button class="pmB sm gry" style="' + sq + '" data-id="aj" data-v="' + x[0] + '+" aria-label="' + x[1] + ' زیادہ">+</button><span data-n="' + x[0] + '" style="flex:0 0 30px;text-align:center;font:700 13px Arial,sans-serif;color:#1e3a8a">' + sg(a[x[0]]) + '</span></div></div>'; }).join('')) + '</div>';
    if (!L.length) return tools + '<div class="pmNote warn">نیچے «مزید» سے نام چنیں</div>' + more;
    var cv = function (i, w, h, css) { return '<canvas data-pv="' + i + '" width="' + Math.round(w) + '" height="' + Math.round(h) + '" style="display:block;background:#fff;' + css + '"></canvas>'; }, K = P.real ? 10 : 6, full = P.real ? 'max-width:none;width:' + Math.round(PW * (opt.mm ? opt.mm() : 6.3)) + 'px' : 'width:100%';
    var rst = row(b('a0', '↺ سلائیڈر واپس خود بخود پر', 'gry'));
    return tools + (one ? '<div class="pmCard"><b id="idH"></b>' + cv(0, (CW + 2 * OM) * 10, (2 * CH + GAP + 2 * OM) * 10, 'width:100%;max-width:420px;margin:0 auto;border:1px solid #cbd5e1') +
        row(b('send', '📤 پرنٹ کے لیے بھیجیں (PDF)', 'grn'), b('simg', '🖼️ تصویر بھیجیں', 'blue')) + row(b('sv', '⬇️ فون میں محفوظ', 'gry')) + '<div class="pmM">پرنٹ نکلوانا ہو تو PDF بھیجیں، کارڈ اصل سائز میں چھپے گا۔</div>' + rst + '</div>' :
      '<div class="pmCard"><b id="idH"></b>' + row(b('send', '📤 واٹس ایپ پر بھیجیں', 'grn'), b('sv', '⬇️ فون میں محفوظ', 'gry')) +
      (dup ? [0, 1] : [0]).map(function (i) { return '<b>' + (dup ? (i ? 'پچھلی طرف' : 'اگلی طرف') : 'صفحہ') + '</b><div dir="ltr" style="overflow:auto;border:1px solid #cbd5e1;background:#fff">' + cv(i, PW * K, PH * K, full) + '</div>'; }).join('') + row(b('real', P.real ? '📄 پورا صفحہ دیکھیں' : '📏 اصل سائز میں دیکھیں', 'gry', P.real ? '' : '1')) +
      '<div class="pmNote warn">سیٹنگ فائل کے اندر لگی ہے، پھر بھی پرنٹ والے کو کہیں: «' + (dup ? 'ورق کے <b>دونوں طرف</b>، ' : '') + '<b>A4</b>، <b>اصل سائز</b>»<br><small dir="ltr">Actual size 100%' + (dup ? ' · Flip on long edge' : '') + '</small></div>' + rst + '</div>') + more;
  }
  /* ───── 🖊️ واٹر مارک ───── z = حرف کا سائز (ملی میٹر؛ 0 = خود، کارڈ میں پورا)، a = زاویہ، d = گہرائی ٪، x / y = درمیان کی جگہ (0 تا 1)۔ HD#557 (مالک کا حکم): فرنٹ [0] اور بیک [1] بالکل الگ، ایک ہلے تو دوسرا نہیں؛ MS = ابھی چنی ہوئی طرف (سلائیڈر اسی پر) */
  var WMK = 'pbthd_idc_wm', wmS = null, MS = 0, WR = [['z', '🔠 سائز', 1.5, 16, .1, .5], ['a', '↗️ زاویہ', -180, 180, 1, 5], ['d', '💧 گہرائی', 10, 100, 1, 5]];
  function lim(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function wmNew() { return [0, 1].map(function () { return { z: 0, a: -24, d: 40, x: .5, y: .5 }; }); }
  function wm() {
    if (!wmS) { wmS = wmNew(); try { var o = JSON.parse(localStorage.getItem(WMK)) || {};
      wmS.forEach(function (w, i) { var q = Array.isArray(o) ? o[i] || {} : { z: o.z, a: o.a, d: o.d, x: ((o.p || [])[i] || [])[0], y: ((o.p || [])[i] || [])[1] };   /* پرانا انداز: سائز / زاویہ / گہرائی دونوں کی ایک */
        ['z', 'a', 'd', 'x', 'y'].forEach(function (k) { if (typeof q[k] === 'number' && isFinite(q[k])) w[k] = k === 'x' || k === 'y' ? lim(q[k], 0, 1) : q[k]; }); }); } catch (e) {} }
    return wmS;
  }
  function wmSave() { try { localStorage.setItem(WMK, JSON.stringify(wm())); } catch (e) {} }
  var mx = null;
  /* تحریر کی لائنیں اور ناپ، ملی میٹر میں */
  function wmBox(i) {
    var t = (P && P.note || '').trim(), s = wm()[i]; if (!t) return null; mx = mx || canvas(1, 1).getContext('2d');
    var L = t.split('\n').map(function (l) { return { t: l.trim(), k: 1 }; }).filter(function (l) { return l.t; }), fam = getComputedStyle(el).fontFamily, W = 0, H = 0, z = s.z;
    L.forEach(function (l) { l.u = /[\u0600-\u06ff]/.test(l.t); l.f = l.u ? '400 $px ' + fam : '700 $px Arial, sans-serif'; l.k *= l.u ? 1.35 : 1; mx.font = l.f.replace('$', 100 * l.k); mx.direction = l.u ? 'rtl' : 'ltr'; l.w = mx.measureText(l.t).width / 100; l.h = l.k * (l.u ? 1.55 : 1.2); W = Math.max(W, l.w); H += l.h; });
    if (!z) z = lim(Math.min(6, CW * .75 / W, CH * .7 / H), 1.5, 16);
    return { L: L, z: z, w: W * z, h: H * z };
  }
  function wmAll() { var a = wmBox(0); return a && [a, wmBox(1)]; }
  /* `multiply` = کارڈ کی اپنی لکھائی اور تصویر نیچے سے پوری نظر آتی ہے */
  function mark(x, X0, Y0, K, i, bw, B) {
    var s = wm()[i], y = -B.h / 2 * K; x.save(); x.globalCompositeOperation = 'multiply'; x.translate(X0 + s.x * CW * K, Y0 + s.y * CH * K); x.rotate(s.a * Math.PI / 180); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = (bw ? 'rgba(0,0,0,' : 'rgba(29,78,216,') + s.d / 100 + ')';
    B.L.forEach(function (l) { x.font = l.f.replace('$', B.z * l.k * K); x.direction = l.u ? 'rtl' : 'ltr'; x.fillText(l.t, 0, y + l.h * B.z * K / 2); y += l.h * B.z * K; }); x.restore();
  }
  function wmV(k) { var s = wm()[MS], B = k === 'z' && !s.z ? wmBox(MS) : null; return k === 'z' ? Math.round((s.z || (B ? B.z : 6)) * 10) / 10 : s[k]; }
  function wmT(k) { var v = wmV(k); return k === 'a' ? (v ? Math.abs(v) + '°' : 'سیدھا') : k === 'd' ? v + '%' : v; }
  function wmRows() { return lim((P.note || '').split('\n').length, 1, 3); }
  function wmH(chip) {
    var sq = 'flex:0 0 40px;padding:0;min-height:34px;font-size:22px;line-height:1;font-family:Arial,sans-serif;font-weight:700';
    return '<textarea class="pmIn" id="idT" rows="' + wmRows() + '" maxlength="120" style="display:block;margin-top:5px;font-size:16px;line-height:1.7;padding:5px 10px;resize:none;min-height:40px" placeholder="یہاں لکھیں، مثلاً: صرف مدرسہ رجسٹریشن کے لیے">' + esc(P.note) + '</textarea>' +
      WR.map(function (x) { return '<div style="display:flex;align-items:center;gap:6px;margin-top:4px"><b style="flex:0 0 78px;font-size:14px;line-height:1.6;white-space:nowrap">' + x[1] + '</b><div dir="ltr" style="flex:1 1 0;min-width:0;display:flex;align-items:center;gap:6px"><button class="pmB sm gry" style="' + sq + '" data-id="wj" data-v="' + x[0] + '-" aria-label="' + x[1] + ' کم">−</button><input type="range" min="' + x[2] + '" max="' + x[3] + '" step="' + x[4] + '" data-w="' + x[0] + '" value="' + wmV(x[0]) + '" aria-label="' + x[1] + '" style="flex:1 1 0;min-width:0;height:34px;margin:0;accent-color:#1e3a8a"><button class="pmB sm gry" style="' + sq + '" data-id="wj" data-v="' + x[0] + '+" aria-label="' + x[1] + ' زیادہ">+</button><span data-wn="' + x[0] + '" style="flex:0 0 38px;text-align:center;font:700 13px Arial,sans-serif;color:#1e3a8a">' + wmT(x[0]) + '</span></div></div>'; }).join('') +
      '<div style="display:flex;gap:5px;margin-top:4px">' + chip('ws', '0', 'فرنٹ', MS === 0) + chip('ws', '1', 'بیک', MS === 1) + '<button class="pmB sm red" style="flex:1 1 auto;padding:0 4px;white-space:nowrap" data-id="wx">🗑️ ہٹائیں</button></div>' +
      '<div class="pmM" style="line-height:1.7">👆 ایک انگلی سے جہاں چاہیں کھسکائیں۔ ✌️ دو انگلیوں سے بڑی چھوٹی کریں اور گھمائیں۔ فرنٹ اور بیک الگ الگ۔</div>';
  }
  /* سلائیڈر، بٹن اور انگلی — سب یہیں سے؛ صفحہ دوبارہ نہیں بنتا */
  function wmSet(o) {
    var s = wm()[MS]; Object.keys(o).forEach(function (k) { s[k] = o[k]; }); wmSave();
    ['0', '1'].forEach(function (v) { var t = $('[data-id="ws"][data-v="' + v + '"]'), on = +v === MS; if (t) { t.classList.toggle('blue', on); t.classList.toggle('gry', !on); t.setAttribute('aria-pressed', on); } });
    WR.forEach(function (x) { var i = $('[data-w="' + x[0] + '"]'); if (i) { i.value = wmV(x[0]); $('[data-wn="' + x[0] + '"]').textContent = wmT(x[0]); } });
    touch();
  }
  /* انگلی: تحریر کے اندر سے پکڑیں تو کھسکتی ہے، باہر سے صفحہ ویسے ہی اوپر نیچے */
  var PT = {}, G = null;
  function where(cv, e) {
    var r = cv.getBoundingClientRect(), k = r.width / (P.m === 'one' ? CW + 2 * OM : PW), X = (e.clientX - r.left) / k, Y = (e.clientY - r.top) / k, A = wmAll(), S = wm(), hit = null; if (!A) return null;
    (P.at && P.at[cv.getAttribute('data-pv')] || []).forEach(function (t) { var s = S[t.s], B = A[t.s], dx = X - t.x - s.x * CW, dy = Y - t.y - s.y * CH, a = -s.a * Math.PI / 180, u = dx * Math.cos(a) - dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a); if (Math.abs(u) < B.w / 2 + 5 && Math.abs(v) < B.h / 2 + 5) hit = t; });
    return { k: k, t: hit };
  }
  function onCv(e) { var c = P && V === 'print' && P.wo && e.target.getAttribute && e.target.getAttribute('data-pv') != null; return c ? e.target : null; }
  function pair() { var k = Object.keys(PT), a = PT[k[0]], c = PT[k[1]]; return { d: Math.max(20, Math.hypot(a.x - c.x, a.y - c.y)), a: Math.atan2(c.y - a.y, c.x - a.x) * 180 / Math.PI }; }
  function grab(e) {
    var c = onCv(e); if (!c) return; var w = where(c, e); if (!w || !w.t && !G) return;
    PT[e.pointerId] = { x: e.clientX, y: e.clientY }; try { c.setPointerCapture(e.pointerId); } catch (z) {}
    if (!G) { G = { k: w.k }; if (MS !== w.t.s) { MS = w.t.s; wmSet({}); } } if (Object.keys(PT).length === 2) { var q = pair(); G.d = q.d; G.a = q.a; G.z0 = wmV('z'); G.a0 = wm()[MS].a; }
  }
  function drag(e) {
    var o = PT[e.pointerId], q = wm()[MS]; if (!o || !G || !P) return; var n = Object.keys(PT).length, dx = (e.clientX - o.x) / n, dy = (e.clientY - o.y) / n; o.x = e.clientX; o.y = e.clientY;
    q.x = lim(q.x + dx / G.k / CW, 0, 1); q.y = lim(q.y + dy / G.k / CH, 0, 1); if (n !== 2) return wmSet({});
    var w = pair(), a = G.a0 + w.a - G.a; a = ((a + 540) % 360) - 180; a = Math.abs(a) < 4 ? 0 : Math.round(a); wmSet({ z: Math.round(lim(G.z0 * w.d / G.d, 1.5, 16) * 10) / 10, a: a });
  }
  function drop(e) { if (!PT[e.pointerId]) return; delete PT[e.pointerId]; if (!Object.keys(PT).length) G = null; }
  function sg(n) { return n > 0 ? '+' + n : n < 0 ? '−' + -n : '0'; }
  /* پرنٹ کی سیٹنگ فائل ہی میں: سائز نہ بدلے، کاغذ A4، ایک کاپی، دونوں طرف لمبے کنارے سے */
  function pref(dup) { return '/ViewerPreferences << /PrintScaling /None /PickTrayByPDFSize true /NumCopies 1 /Duplex /' + (dup ? 'DuplexFlipLongEdge' : 'Simplex') + ' >> '; }
  function page(items, K, dx, dy, ticks, note, bw, on) {   // note = wmAll()
    var x = on || canvas(PW * K, PH * K).getContext('2d'), cv = x.canvas; x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.imageSmoothingQuality = 'high';
    items.forEach(function (it) {
      var X0 = (it.x + dx) * K, Y0 = (it.y + dy) * K, w = CW * K, h = CH * K, r = RAD * K;
      x.save(); x.beginPath(); x.roundRect(X0, Y0, w, h, r); x.clip(); x.drawImage(it.i, X0, Y0, w, h);
      if (note) mark(x, X0, Y0, K, it.s, bw, note[it.s]);
      x.restore(); x.strokeStyle = '#9ca3af'; x.lineWidth = .12 * K; x.beginPath(); x.roundRect(X0, Y0, w, h, r); x.stroke();
      if (ticks) { x.strokeStyle = '#000'; x.beginPath(); [[X0, -1], [X0 + w, 1]].forEach(function (a) { [[Y0, -1], [Y0 + h, 1]].forEach(function (c) { x.moveTo(a[0] + a[1] * .7 * K, c[0]); x.lineTo(a[0] + a[1] * 2.4 * K, c[0]); x.moveTo(a[0], c[0] + c[1] * .7 * K); x.lineTo(a[0], c[0] + c[1] * 2.4 * K); }); }); x.stroke(); }
    });
    return cv;
  }
  function pocket() { return new Promise(function (ok, no) { if (window.PBTPocket && window.PBTPocket.pack) return ok(); var s = document.createElement('script'); s.src = 'pocket.js'; s.onload = ok; s.onerror = function () { s.remove(); no(new Error('انٹرنیٹ دیکھیں')); }; document.head.appendChild(s); }); }
  var job = 0, tmr = 0, raf = 0;
  function lay(im, m) {   // ہر کارڈ کی جگہ (ملی میٹر)؛ im = [[فرنٹ، بیک]…]
    var n = slots(m), x0 = (PW - 2 * CW - GAP) / 2, y0 = (PH - 4 * CH - 3 * GAP) / 2, at = function (r, c, i, s) { return { x: x0 + c * (CW + GAP), y: y0 + r * (CH + GAP), i: i, s: s }; }, A = [], B = [];
    if (m === 'one') { x0 = (PW - CW) / 2; return [[{ x: x0, y: 30, i: im[0][0], s: 0 }, { x: x0, y: 30 + CH + GAP, i: im[0][1], s: 1 }]]; }
    for (var i = 0; i < n; i++) {
      var k = im[Math.floor(i * im.length / n)];
      if (m === 'side') A.push(at(i, 0, k[0], 0), at(i, 1, k[1], 1)); else { A.push(at(i >> 1, i & 1, k[0], 0)); B.push(at(i >> 1, 1 - (i & 1), k[1], 1)); }   // لمبے کنارے سے پلٹنے پر کالم الٹ جاتے ہیں
    }
    return B.length ? [A, B] : [A];
  }
  /* اسی وقت، اسی جگہ: صرف کینوس کے نقطے بدلتے ہیں، صفحہ نہیں */
  function paint() {
    raf = 0; if (V !== 'print' || !P || !el) return; state(); if (!P.q && !P.raw) return;
    var q = P.q || { bw: false }, a = adj(q.bw), o = off(), one = P.m === 'one';
    var im = !P.q ? P.raw : q.l.map(function (pr) { return pr.map(function (k) { if (!k.cv) { k.cv = canvas(k.w, k.h); k.id = k.cv.getContext('2d').createImageData(k.w, k.h); } var s = JSON.stringify(a); if (k.s !== s) { tone(k, a, k.id.data); k.cv.getContext('2d').putImageData(k.id, 0, 0); k.s = s; } return k.cv; }); });
    var B = wmAll(); P.at = {};
    lay(im, P.m).forEach(function (A, i) {
      var c = el.querySelector('[data-pv="' + i + '"]'); if (!c) return; var K = c.width / (one ? CW + 2 * OM : PW), x = c.getContext('2d');
      if (one) A = A.map(function (t) { return { x: t.x - (PW - CW) / 2 + OM, y: t.y - 30 + OM, i: t.i, s: t.s }; });
      P.at[i] = A.map(function (t) { return { x: t.x + (i ? o.x : 0), y: t.y + (i ? o.y : 0), s: t.s }; });
      page(A, K, i ? o.x : 0, i ? o.y : 0, !i && !one, B, q.bw, x);
    });
  }
  function state() { var h = $('#idH'); if (h) h.textContent = !P.q ? '⏳ تصویر کھل رہی ہے' : (P.r ? '✅ ' : '⏳ ') + (P.m === 'one' ? (chosen()[0] || {}).n : slots(P.m) + ' کارڈ'); ['send', 'simg', 'sv'].forEach(function (k) { var t = $('[data-id="' + k + '"]'); if (t) t.disabled = !P.r; }); }
  function touch() { job++; P.r = null; if (!raf) raf = requestAnimationFrame(paint); clearTimeout(tmr); tmr = setTimeout(full, 450); }   // سلائیڈر ہلا
  function fail(e) { toast('⚠️ صفحہ نہیں بنا — ' + (e && e.message || e)); }
  /* نام / تعداد / رنگ بدلا: پرانی تصویر تب تک کھڑی رہتی ہے جب تک نئی تیار نہ ہو */
  function build() {
    var L = chosen().slice(0, slots(P.m)), pm = P, bw = isBw(), z = L.length > 1 ? 4 : 2, me = ++job, sig = (bw ? 'b' : 'c') + z + L.map(function (c) { return c.id; }).join();
    clearTimeout(tmr); P.r = null; if (!L.length) P.q = null; draw(); if (!L.length) return;
    if (P.q && P.q.sig === sig) { tmr = setTimeout(full, 60); return; }
    if (!P.q) Promise.all(L.map(function (c) { return Promise.all([pic(c.f), pic(c.b)]); })).then(function (l) { if (P === pm && !pm.q) { pm.raw = l; paint(); } }).catch(function () {});   // تیاری تک محفوظ تصویر ہی، خالی ڈبہ نہیں
    var get = function (w) { pm.pre = pm.pre || {}; var k = (w ? 'b' : 'c') + sig.slice(1); return pm.pre[k] || (pm.pre[k] = Promise.all(L.map(function (c) { return Promise.all([c.f, c.b].map(function (f) { return work({ key: key(f), blob: f, bw: w, z: z }); })); })).then(function (l) { return { bw: w, sig: k, l: l }; }, function (e) { delete pm.pre[k]; throw e; })); };
    get(bw).then(function (q) { if (me !== job && !(P === pm && isBw() === bw && (!pm.q || pm.q.sig !== sig) && chosen().slice(0, slots(P.m)).map(function (c) { return c.id; }).join() === L.map(function (c) { return c.id; }).join())) return; pm.q = q; paint(); clearTimeout(tmr); tmr = setTimeout(full, 60); if (L.length < 2) get(!bw).catch(function () {}); }).catch(function (e) { if (P === pm) fail(e); });
  }
  /* چھپنے والی اصل فائل — 400 نقطے فی انچ */
  function full() {
    if (!P || V !== 'print' || !P.q) return; var me = ++job, pm = P, bw = isBw(), a = Object.assign({}, adj(bw)), m = P.m, one = m === 'one', o = off(), note = wmAll(), K = 400 / 25.4, L = chosen().slice(0, slots(m)), live = function () { return me === job && P === pm; }; if (!L.length) return;
    pocket().then(async function () {
      var im = [], i, k; for (i = 0; i < L.length; i++) { var pr = []; for (k = 0; k < 2; k++) { var f = k ? L[i].b : L[i].f, d = await work({ key: key(f), blob: f, bw: bw, p: a }); if (!live()) return; var c = canvas(IW, IH); c.getContext('2d').putImageData(new ImageData(d, IW, IH), 0, 0); pr.push(c); } im.push(pr); }
      var sets = lay(im, m), out = [], img = null;
      for (i = 0; i < sets.length; i++) {
        var cv = page(sets[i], K, i ? o.x : 0, i ? o.y : 0, !i && !one, note, bw);
        if (one) { var ic = canvas((CW + 2 * OM) * K, (2 * CH + GAP + 2 * OM) * K); ic.getContext('2d').drawImage(cv, -Math.round(((PW - CW) / 2 - OM) * K), -Math.round((30 - OM) * K)); img = await toBlob(ic, .93); ic.width = ic.height = 1; }
        out.push(bw ? await window.PBTPocket.pack(cv) : window.PBTPocket.jpg(cv)); cv.width = cv.height = 1; if (!live()) return; await new Promise(function (r) { setTimeout(r); });
      }
      if (!live()) return; pm.r = { blob: window.PBTPocket.pdf(out, pref(sets.length > 1)), img: img }; state();
    }).catch(function (e) { if (live()) fail(e); });
  }
  function save(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); toast('✅ محفوظ — Downloads میں'); }
  function share(files) { if (navigator.canShare && navigator.canShare({ files: files })) navigator.share({ files: files }).catch(function (e) { if (!e || e.name !== 'AbortError') files.forEach(function (f) { save(f, f.name); }); }); else files.forEach(function (f) { save(f, f.name); }); }
  function day() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function fname() { return (P.m === 'one' ? 'ID-Card-Copy-' : 'ID-Card-A4-') + day(); }
  function by(id) { return C.filter(function (c) { return c.id === id; })[0]; }
  function goPrint(ids, m) { P = { ids: {}, m: m || '8', note: '', real: false, r: null }; ids.forEach(function (i) { P.ids[i] = 1; }); V = 'print'; build(); }
  function b64(bl) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; r.readAsDataURL(bl); }); }
  function unb64(s) { if (!/^data:image\/jpeg;base64,/.test(s)) throw new Error('فائل خراب ہے'); var t = atob(s.split(',')[1]), u = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return new Blob([u], { type: 'image/jpeg' }); }
  function restore(f) {
    f.text().then(function (t) { var o; try { o = JSON.parse(t); } catch (e) {} if (!o || o.app !== 'pbthd-idcards' || !Array.isArray(o.cards)) throw new Error('یہ کارڈوں کی بیک اپ فائل نہیں'); return o.cards.map(function (c) { return { id: String(c.id), n: String(c.n || '').slice(0, 50), t: +c.t || Date.now(), f: unb64(c.f), b: unb64(c.b) }; }); })
      .then(function (l) { var nw = l.filter(function (c) { return !by(c.id); }); return Promise.all(nw.map(put)).then(load).then(function () { toast('✅ ' + nw.length + ' کارڈ واپس آ گئے'); draw(); }); }).catch(function (e) { toast('⚠️ ' + (e && e.message || 'فائل نہیں کھلی')); });
  }
  function nameIn() { var i = $('#idN'); if (i && E) E.n = i.value.trim(); }
  var A = {
    up: function () { up(); },
    'new': function () { E = { id: 'c' + Date.now().toString(36), n: '', t: Date.now(), wiz: 1 }; V = 'edit'; draw(); },
    ed: function (v) { E = Object.assign({}, by(v)); V = 'edit'; draw(); },
    wn: function (v) { E.n = v || $('#idN').value.trim(); if (!E.n) return toast('نام لکھیں یا اوپر سے چنیں'); draw(); },
    nm: function (v) { $('#idN').value = v; },
    rm: function (v) { var c = by(v); if (c && confirm('«' + c.n + '» کا کارڈ اس فون سے ہٹا دیں؟ واپس نہیں آئے گا۔')) tx('readwrite', function (s) { return s.delete(v); }).then(load).then(draw).catch(function () { toast('⚠️ نہیں ہٹا'); }); },
    save: function () { if ($('#idN')) nameIn(); if (!E.n) return toast('پہلے نام لکھیں'); if (!E.f || !E.b) return toast('فرنٹ اور بیک دونوں تصویریں ڈالیں'); if (E._t && Object.keys(E._t).some(function (k) { return E._t[k].go; })) return toast('⏳ ایک لمحہ، تصویر گھوم رہی ہے'); delete E._t; put(E).then(load).then(function () { E = null; V = 'list'; draw(); toast('✅ کارڈ محفوظ'); try { navigator.storage.persist(); } catch (e) {} }).catch(function () { toast('⚠️ محفوظ نہیں ہوا — فون میں جگہ دیکھیں'); }); },
    rot: function (v) { for (var i = v === 'l' ? 3 : 1; i--;) { var H = X.c.height; X.p = X.p.map(function (p) { return { x: H - p.y, y: p.x }; }); X.p.unshift(X.p.pop()); X.c = turn(X.c); } draw(); },
    tl: function (v) { var a = (v === '+' ? .5 : -.5) * Math.PI / 180, cx = 0, cy = 0, w = X.c.width, h = X.c.height; X.p.forEach(function (p) { cx += p.x / 4; cy += p.y / 4; }); X.p = X.p.map(function (p) { var x = p.x - cx, y = p.y - cy; return { x: Math.max(0, Math.min(w, cx + x * Math.cos(a) - y * Math.sin(a))), y: Math.max(0, Math.min(h, cy + x * Math.sin(a) + y * Math.cos(a))) }; }); X.paint(); },
    /* محفوظ کارڈ: ہمیشہ شروع والی تصویر سے گھمایا جاتا ہے، بار بار دبانے سے صفائی کم نہیں ہوتی */
    tw: function (v) {
      var k = v.charAt(0), m = v.charAt(1), e = E, T = e._t = e._t || {}, o = T[k]; if (!o || o.out !== e[k] && !o.go) o = T[k] = { src: e[k], d: 0, out: e[k] };
      o.d = m === 'u' ? (o.d + 180) % 360 : o.d + (m === '+' ? .5 : -.5); o.go = true; var n = o.n = (o.n || 0) + 1;
      pic(o.src).then(function (im) { var c = canvas(IW, IH), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, IW, IH); x.beginPath(); x.roundRect(0, 0, IW, IH, RAD * .96 * IW / CW); x.clip(); x.translate(IW / 2, IH / 2); x.rotate(o.d * Math.PI / 180); x.imageSmoothingQuality = 'high'; x.drawImage(im, -IW / 2, -IH / 2, IW, IH); return toBlob(c, .95); })
        .then(function (bl) { if (n !== o.n || T[k] !== o) return; o.go = false; o.out = e[k] = bl; var t = E === e && $('[data-th="' + k + '"] img'); if (t) t.src = url(bl); }).catch(function (z) { toast('⚠️ ' + z.message); });
    },
    cok: function (v, t) { if (!convex(X.p)) return toast('⚠️ کونے ترتیب سے کارڈ کے کونوں پر رکھیں'); t.disabled = true; t.textContent = '⏳'; var x = X; setTimeout(function () { var c; Promise.resolve().then(function () { c = warp(x.c, x.p, x.tidy); return toBlob(c, .93); }).then(function (bl) { if (X !== x || !E) return; E[x.k] = bl; X = null; V = 'edit'; if (E.wiz && E.f && E.b) { delete E.wiz; A.save(); } else draw(); }).catch(function (e) { toast('⚠️ ' + (e && e.message || e)); draw(); }); }, 40); },
    wt: function (v) { if (!!v === !!P.wo) return; P.wo = !!v; $('#idB').scrollTop = 0; draw(); if (v && !P.note) $('#idT').focus(); },
    ws: function (v) { MS = +v; wmSet({}); },
    wj: function (v) { var x = WR.filter(function (r) { return r[0] === v.charAt(0); })[0], o = {}; o[x[0]] = Math.round(lim(wmV(x[0]) + (v.charAt(1) === '+' ? x[5] : -x[5]), x[2], x[3]) * 10) / 10; wmSet(o); },
    wx: function () { P.note = ''; $('#idT').value = ''; wmS = wmNew(); wmSet({}); toast('🗑️ واٹر مارک ہٹ گیا'); },
    mr: function () { P.more = !P.more; },
    one: function (v) { goPrint([v], 'one'); }, bw: function (v) { if (isBw() === (v === '1')) return; try { localStorage.setItem(BWK, v); } catch (e) {} build(); },
    aj: function (v) { var k = v.charAt(0), i = $('[data-a="' + k + '"]'); i.value = +i.value + (v.charAt(1) === '+' ? 4 : -4); slide(i); },
    a0: function () { var a = adj(isBw()); Object.keys(a).forEach(function (k) { a[k] = 0; var i = $('[data-a="' + k + '"]'); if (i) { i.value = 0; $('[data-n="' + k + '"]').textContent = '0'; } }); adjSave(); touch(); },
    p1: function (v) { goPrint([v]); }, pall: function () { goPrint(C.map(function (c) { return c.id; })); },
    who: function (v) { if (P.ids[v]) delete P.ids[v]; else P.ids[v] = 1; build(); }, pm: function (v) { if (P.m === v) return; P.m = v; $('#idB').scrollTop = 0; build(); },
    real: function (v) { P.real = !!v; draw(); },
    of: function (v) { var o = off(), k = v.charAt(0); o[k] = Math.max(-5, Math.min(5, o[k] + (v.charAt(1) === '+' ? .5 : -.5))); localStorage.setItem(OFK, JSON.stringify(o)); build(); },
    send: function () { if (P.r) share([new File([P.r.blob], fname() + '.pdf', { type: 'application/pdf' })]); }, sv: function () { if (P.r) save(P.r.blob, fname() + '.pdf'); },
    simg: function () { if (P.r && P.r.img) share([new File([P.r.img], fname() + '.jpg', { type: 'image/jpeg' })]); },
    bk: function () { Promise.all(C.map(function (c) { return Promise.all([b64(c.f), b64(c.b)]).then(function (z) { return { id: c.id, n: c.n, t: c.t, f: z[0], b: z[1] }; }); })).then(function (l) { save(new Blob([JSON.stringify({ app: 'pbthd-idcards', v: 1, cards: l })], { type: 'application/json' }), 'ID-Cards-Backup-' + day() + '.json'); }).catch(function () { toast('⚠️ بیک اپ نہیں بنا'); }); }
  };
  function slide(i) { var k = i.getAttribute('data-a'), v = +i.value; if (!P || adj(isBw())[k] === v) return; adj(isBw())[k] = v; $('[data-n="' + k + '"]').textContent = sg(v); adjSave(); touch(); }
  function up() {
    if (!el) return false;
    if (V === 'crop') { X = null; V = 'edit'; } else if (V === 'edit' && E.wiz && (E.n || E.f)) { if (E.f) delete E.f; else E.n = ''; } else if (V === 'edit') { E = null; V = 'list'; } else if (V === 'print') { job++; clearTimeout(tmr); P = null; V = 'list'; } else { close(); return true; }
    draw(); return true;
  }
  function close() { job++; clearTimeout(tmr); stopWk(); urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; if (el) el.remove(); el = null; E = X = P = null; C = []; }
  function open(host, o) {
    close(); opt = o || {}; V = 'list'; el = document.createElement('div'); el.id = 'pmIdc'; el.style.cssText = 'position:fixed;inset:0;z-index:55;display:flex;flex-direction:column;background:#f3f5fb'; host.appendChild(el);
    el.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-id]'); if (t && A[t.getAttribute('data-id')]) A[t.getAttribute('data-id')](t.getAttribute('data-v'), t); });
    el.addEventListener('input', function (e) { var w = e.target.getAttribute('data-w'), o = {}; if (e.target.getAttribute('data-a')) slide(e.target); else if (w) { o[w] = +e.target.value; wmSet(o); } else if (e.target.id === 'idT' && P) { P.note = e.target.value; e.target.rows = wmRows(); wmSet({}); } });
    el.addEventListener('pointerdown', grab); el.addEventListener('pointermove', drag); el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop); PT = {}; G = null;
    el.addEventListener('touchstart', function (e) { var c = onCv(e), w = c && where(c, e.changedTouches[0]); if (w && (w.t || G)) e.preventDefault(); }, { passive: false });
    el.addEventListener('change', function (e) { var k = e.target.getAttribute('data-f'), f = e.target.files && e.target.files[0]; if (!k || !f) return; nameIn(); if (k === 'rs') restore(f); else picked(k, f); });
    load().then(draw).catch(function () { draw(); toast('⚠️ فون کا ذخیرہ نہیں کھلا'); });
  }
  window.PBTId = { open: open, up: up, close: close };
})();
