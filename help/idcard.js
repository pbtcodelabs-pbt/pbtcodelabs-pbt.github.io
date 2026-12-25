/* 🪪 HD#500 (مالک کا حکم، 22 دسمبر 2026): Promo ← کنٹیکٹس ← «شناختی کارڈ» — مالک اور گھر والوں کے کارڈ نام کے ساتھ صرف اسی فون میں (IndexedDB `pbthd_idcards`)۔
   🔒 تصویر کبھی سرور / فائربیس / ریپو / Promo کے بیک اپ میں نہیں جاتی — اپنا الگ بیک اپ بٹن ہے۔
   چار کونوں سے سیدھا کرنا ← اصل سائز 85.6 × 53.98 ملی میٹر ← A4: ورق کے دونوں طرف (8 / 4؛ پیچھے کالم الٹے تاکہ فرنٹ کے عین پیچھے بیک) یا ایک ہی طرف فرنٹ + بیک۔
   ⚫ HD#542 (مالک کا حکم، 25 دسمبر 2026): صاف بلیک اینڈ وائٹ (`mono`، خود چنا ہوا) / رنگین؛ «ایک کاپی» = فرنٹ + بیک ایک صفحے پر (`one`)؛ پرنٹ کی سیٹنگ PDF کے اندر (`pref`)۔
   🖋️ HD#543 (مالک کا حکم، 25 دسمبر 2026): لکھائی / رنگ 5 درجے (`LV`، خود بخود = 3)؛ 1 / 8 کاپی کا بٹن سامنے؛ کراپ کارڈ جیسا گول کونوں والا (`ring`)، کونے کناروں کی لکیروں سے (`detect`)۔
   PBTId.open(host, {toast, mm}) ، PBTId.up() = ایک قدم واپس */
(function () {
  'use strict';
  var CW = 85.6, CH = 53.98, GAP = 6, PW = 210, PH = 297, IW = 1712, IH = 1080, OFK = 'pbthd_idc_off', BWK = 'pbthd_idc_bw', RAD = 3.18;
  var el = null, opt = {}, V = 'list', C = [], E = null, X = null, P = null, urls = [], busy = false;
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
  /* ⚫ صاف بلیک اینڈ وائٹ: رنگین نقش و نگار اور سایہ سفید کی طرف، تحریر گہری، چہرے کے درمیانی رنگ باقی */
  var monoC = new WeakMap();
  function isBw() { try { return localStorage.getItem(BWK) !== '0'; } catch (e) { return true; } }
  /* درجے: [سیاہ حد، گہرائی، لکیر موٹی] — پرنٹر مدھم کرے تو بھی لکھائی باقی رہے */
  var LV = [[0, .85, 0], [.05, 1, 0], [.12, 1.2, .35], [.2, 1.5, .7], [.28, 1.9, 1]];
  function lv(bw) { try { var n = +localStorage.getItem(BWK + '_lv' + (bw ? 1 : 0)); return n >= 1 && n <= 5 ? n : 3; } catch (e) { return 3; } }
  function mono(bl, bw, n) { var k = (bw ? 'b' : 'c') + n, o = monoC.get(bl); if (!o || o.k !== k) { o = { k: k, p: pic(bl).then(function (im) { return monoDo(im, bw, LV[n - 1]); }) }; monoC.set(bl, o); o.p.catch(function () { monoC.delete(bl); }); } return o.p; }
  function monoDo(im, bw, L) {
    var c = canvas(IW, IH), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, IW, IH);
    var I = x.getImageData(0, 0, IW, IH), D = I.data, n = IW * IH, g = new Float32Array(n), i, j, k, u, v;
    for (i = 0, j = 0; i < n; i++, j += 4) g[i] = Math.max(D[j], D[j + 1], D[j + 2]) * .5 + (D[j] * .299 + D[j + 1] * .587 + D[j + 2] * .114) * .5;
    /* ہر حصے کا اپنا کاغذ کتنا روشن ہے: آس پاس کا 85واں فیصد، پھر چہرے والا خانہ (24 ملی میٹر سے چھوٹا) اپنے گرد کے کاغذ جتنا مانا جاتا ہے تاکہ چہرہ سفید نہ پڑے */
    var S = 20, gw = Math.ceil(IW / S), gh = Math.ceil(IH / S), R = 2, N = new Float32Array(gw * gh), bg = canvas(gw, gh), bx = bg.getContext('2d'), G = bx.createImageData(gw, gh);
    var H = []; for (i = 0; i < gw * gh; i++) H.push(new Uint16Array(64));
    for (v = 0; v < IH; v += 2) for (u = 0; u < IW; u += 2) H[(v / S | 0) * gw + (u / S | 0)][g[v * IW + u] >> 2]++;
    for (v = 0; v < gh; v++) for (u = 0; u < gw; u++) {
      var h = new Uint32Array(64), t = 0, a, b2, s = 0;
      for (a = Math.max(0, v - R); a <= Math.min(gh - 1, v + R); a++) for (b2 = Math.max(0, u - R); b2 <= Math.min(gw - 1, u + R); b2++) { var q = H[a * gw + b2]; for (k = 0; k < 64; k++) { h[k] += q[k]; t += q[k]; } }
      k = 63; while (k > 0 && (s += h[k]) < t * .15) k--;
      N[v * gw + u] = Math.max(120, k * 4 + 2);
    }
    function spread(A, w, h, st, ln, f) { var o = new Float32Array(A.length); for (var a = 0; a < h; a++) for (var b = 0; b < w; b++) { var m = A[a * ln + b * st]; for (var q = Math.max(0, b - 12); q <= Math.min(w - 1, b + 12); q++) m = f(m, A[a * ln + q * st]); o[a * ln + b * st] = m; } return o; }
    [Math.max, Math.min].forEach(function (f) { N = spread(spread(N, gw, gh, 1, gw, f), gh, gw, gw, 1, f); });
    for (i = 0; i < N.length; i++) { G.data[i * 4] = G.data[i * 4 + 1] = G.data[i * 4 + 2] = N[i]; G.data[i * 4 + 3] = 255; }
    bx.putImageData(G, 0, 0); x.drawImage(bg, 0, 0, gw, gh, 0, 0, IW, IH);
    var B = x.getImageData(0, 0, IW, IH).data, C0 = new Float32Array(n); for (i = 0; i < n; i++) { C0[i] = 1 + (245 / B[i * 4] - 1) * .7; g[i] = bw ? Math.min(1, g[i] / B[i * 4]) : Math.min(1, g[i] * C0[i] / 255); }
    /* لکیر موٹی: آس پاس کے سب سے گہرے نقطے کی طرف (باریک لکھائی فوٹو کاپی میں نہ ٹوٹے) */
    if (L[2]) {
      var M = new Float32Array(n), M2 = new Float32Array(n);
      for (v = 0; v < IH; v++) for (u = 0; u < IW; u++) { i = v * IW + u; M[i] = Math.min(g[i], u ? g[i - 1] : 1, u < IW - 1 ? g[i + 1] : 1); }
      for (i = 0; i < n; i++) M2[i] = Math.min(M[i], i >= IW ? M[i - IW] : 1, i < n - IW ? M[i + IW] : 1);
      for (i = 0; i < n; i++) M2[i] = g[i] + (M2[i] - g[i]) * L[2];
    } else M2 = g;
    /* حروف کے کنارے تیز: 5×5 اوسط سے فرق */
    var T = new Float32Array(n), y0, z, bp = bw ? L[0] : L[0] * .6, wp = bw ? .88 : .97, ga = bw ? L[1] : 1 + (L[1] - 1) * .7, sh = bw ? .8 : .5;
    for (v = 0; v < IH; v++) for (u = 0; u < IW; u++) { y0 = v * IW; z = 0; for (k = -2; k <= 2; k++) z += M2[y0 + Math.max(0, Math.min(IW - 1, u + k))]; T[y0 + u] = z / 5; }
    for (v = 0; v < IH; v++) for (u = 0; u < IW; u++) {
      z = 0; for (k = -2; k <= 2; k++) z += T[Math.max(0, Math.min(IH - 1, v + k)) * IW + u];
      i = v * IW + u; z = M2[i] + (M2[i] - z / 5) * sh; z = Math.pow(Math.max(0, Math.min(1, (z - bp) / (wp - bp))), ga); j = i * 4;
      if (bw) D[j] = D[j + 1] = D[j + 2] = Math.round(255 * z);
      else { var q0 = C0[i] * z / Math.max(.02, g[i]), l0 = 255 * z; for (k = 0; k < 3; k++) D[j + k] = Math.max(0, Math.min(255, l0 + (D[j + k] * q0 - l0) * 1.1)); }
    }
    x.putImageData(I, 0, 0); return c;
  }
  /* ───── اسکرینیں ───── */
  function b(k, t, cls, v) { return '<button class="pmB ' + (cls || 'blue') + '" data-id="' + k + '"' + (v != null ? ' data-v="' + esc(v) + '"' : '') + '>' + t + '</button>'; }
  function row() { return '<div class="pmRow">' + Array.prototype.join.call(arguments, '') + '</div>'; }
  function draw() {
    if (!el) return; urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = [];
    var t = { list: '🪪 شناختی کارڈ', edit: '🪪 کارڈ', crop: '✂️ کونے ملائیں', print: P && P.m === 'one' ? '📤 ایک کاپی' : '🖨️ کارڈ پرنٹ' }[V], h = '';
    if (V === 'list') h = list(); else if (V === 'edit') h = edit(); else if (V === 'crop') h = cropH(); else h = printH();
    el.innerHTML = '<div style="flex:0 0 auto;display:flex;align-items:center;gap:8px;background:#1e3a8a;color:#fff;padding:6px 10px"><button class="pmB sm gry" data-id="up">→ واپس</button><b style="font-size:18px">' + t + '</b></div><div id="idB" style="flex:1 1 auto;min-height:0;overflow:auto;padding:8px;background:#f3f5fb">' + h + '</div>';
    if (V === 'crop') cropInit();
  }
  function thumb(bl, t) { return '<div style="flex:1 1 0;min-width:0;text-align:center">' + (bl ? '<img src="' + url(bl) + '" alt="" style="display:block;width:100%;border-radius:3.7%/5.9%;border:1px solid #cbd5e1">' : '<div style="aspect-ratio:1.586;border:2px dashed #94a3b8;border-radius:8px;display:flex;align-items:center;justify-content:center">' + t + '</div>') + '<small>' + t + '</small></div>'; }
  /* مالک کا حکم: «حلوہ ملائی کی طرح آسان» — سامنے صرف ایک ایک بڑا بٹن، باقی سب «⋯ مزید» میں */
  function list() {
    return row(b('new', '➕ نیا کارڈ ڈالیں', 'blue')) +
      (C.map(function (c) { return '<div class="pmCard"><b style="font-size:18px">' + esc(c.n) + '</b><div data-id="one" data-v="' + esc(c.id) + '" style="display:flex;gap:8px;cursor:pointer">' + thumb(c.f, 'فرنٹ') + thumb(c.b, 'بیک') + '</div>' + row(b('one', '📤 ایک کاپی بھیجیں', 'grn', c.id), b('p1', '🖨️ 8 کاپیاں پرنٹ', 'blue', c.id)) + '<details><summary>⋯ مزید</summary>' + row(b('ed', '✏️ بدلیں', 'gry', c.id), b('rm', '🗑️ ہٹائیں', 'gry', c.id)) + '</details></div>'; }).join('') || '<div class="pmCard pmEmpty">ابھی کوئی کارڈ نہیں — اوپر نیلا بٹن دبائیں۔</div>') +
      (C.length > 1 ? row(b('pall', '🖨️ سب کے کارڈ ایک ہی ورق پر', 'blue')) : '') +
      '<div class="pmM">🔒 کارڈ صرف اسی فون میں ہیں، انٹرنیٹ پر نہیں جاتے۔</div>' +
      '<details><summary>💾 بیک اپ (نیا فون لیں تو)</summary><div class="pmM">فون بدلنے یا ایپ کا ڈیٹا صاف ہونے پر کارڈ چلے جاتے ہیں، اس لیے فائل رکھ لیں۔ اس میں کارڈوں کی تصویریں ہیں — کسی اور کو نہ بھیجیں۔</div>' + row(C.length ? b('bk', '⬇️ بیک اپ فائل', 'gry') : '', '<label class="pmB gry" style="text-align:center;line-height:40px">⬆️ بیک اپ واپس<input type="file" data-f="rs" accept=".json,application/json" hidden></label>') + '</details>';
  }
  function src(k, t) {
    var i = '<label class="pmB blue" style="text-align:center;line-height:40px">';
    return '<div class="pmCard"><b>' + t + '</b><div style="display:flex;max-width:340px;margin:auto">' + thumb(E[k], E[k] ? '✅' : '🪪') + '</div>' + row(i + '📷 کیمرہ<input type="file" data-f="' + k + '" accept="image/*" capture="environment" hidden></label>', i + '🖼️ گیلری<input type="file" data-f="' + k + '" accept="image/*" hidden></label>') + '</div>';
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
  function cropH() { return '<div class="pmNote ' + (X.auto ? 'ok">✅ کارڈ مل گیا — سبز گول لکیر کارڈ پر ٹھیک بیٹھی ہے تو «ٹھیک ہے» دبائیں۔' : 'warn">چاروں گول کونے انگلی سے پکڑ کر کارڈ کے گول کونوں پر بٹھائیں۔') + '</div><canvas id="idC" style="display:block;margin:0 auto;touch-action:none;max-width:100%"></canvas>' + row(b('cok', '✅ ٹھیک ہے', 'grn')) + row(b('rot', '↻ کارڈ گھمائیں', 'gry')); }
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
    paint();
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
    var more = '<details class="pmCard"' + (P.more ? ' open' : '') + '><summary data-id="mr">' + (one ? '⚙️ مزید — کارڈ پر تحریر' : '⚙️ مزید — تعداد، کس کس کا، ایک طرف پرنٹ') + '</summary>' +
      (one ? '' : (C.length > 1 ? '<b>کس کس کا؟</b><div class="pmChips">' + C.map(function (c) { return '<button class="pmChip' + (P.ids[c.id] ? ' on' : '') + '" data-id="who" data-v="' + esc(c.id) + '">' + esc(c.n) + '</button>'; }).join('') + '</div>' : '') + (L.length > n ? '<div class="pmM">⚠️ ایک ورق پر صرف پہلے ' + n + ' لوگ آئیں گے</div>' : '') +
      '<b>کتنے کارڈ؟</b>' + row(b('pm', '8 — دونوں طرف', P.m === '8' ? 'blue' : 'gry', '8'), b('pm', '4 — دونوں طرف', P.m === '4' ? 'blue' : 'gry', '4'), b('pm', '4 — ایک ہی طرف، فرنٹ کے ساتھ بیک', P.m === 'side' ? 'blue' : 'gry', 'side'))) +
      '<b>کارڈ پر ہلکی تحریر (مرضی ہو تو)</b><input class="pmIn" id="idT" maxlength="60" placeholder="مثلاً: صرف سم کے لیے" value="' + esc(P.note) + '">' + row(b('note', 'لگائیں', 'gry')) +
      (dup ? '<b>بیک ذرا سرکی ہوئی چھپے تو</b><div class="pmM">دائیں ' + o.x + ' · نیچے ' + o.y + ' ملی میٹر</div>' + row(b('of', '→ دائیں', 'gry', 'x+'), b('of', '← بائیں', 'gry', 'x-'), b('of', '↑ اوپر', 'gry', 'y-'), b('of', '↓ نیچے', 'gry', 'y+')) : '') + '</details>';
    var tone = row(b('bw', (bw ? '✅ ' : '') + '⚫ بلیک اینڈ وائٹ', bw ? 'blue' : 'gry', '1'), b('bw', (bw ? '' : '✅ ') + '🎨 رنگین', bw ? 'gry' : 'blue', '0'));
    var n5 = lv(bw), dots = ''; for (var d = 1; d <= 5; d++) dots += d <= n5 ? '●' : '○';
    tone += row(b('lv', '➖ ہلکی', 'gry', '-'), '<div style="flex:1 1 90px;text-align:center;line-height:1.7"><b>' + (bw ? 'لکھائی' : 'رنگ اور لکھائی') + '</b><br><span dir="ltr" style="letter-spacing:2px;color:#1e3a8a">' + dots + '</span></div>', b('lv', '➕ گہری', 'gry', '+')) + (n5 !== 3 ? row(b('lv', '↺ خود بخود والی سیٹنگ', 'gry', '0')) : '');
    if (L.length < 2) tone = row(b('pm', (one ? '✅ ' : '') + '1 کاپی', one ? 'blue' : 'gry', 'one'), b('pm', (P.m === '8' ? '✅ ' : '') + '8 کاپیاں', P.m === '8' ? 'blue' : 'gry', '8')) + tone;
    return tone + (!L.length ? '<div class="pmNote warn">نیچے «مزید» سے نام چنیں</div>' : busy || !P.r ? '<div class="pmNote">⏳ صفحہ بن رہا ہے…</div>' :
      one ? '<div class="pmCard"><b>✅ ' + esc(L[0].n) + '</b><img src="' + url(P.r.img) + '" alt="" style="display:block;width:100%;max-width:420px;margin:0 auto;border:1px solid #cbd5e1">' +
        row(b('send', '📤 پرنٹ کے لیے بھیجیں (PDF)', 'grn'), b('simg', '🖼️ تصویر بھیجیں', 'blue')) + row(b('sv', '⬇️ فون میں محفوظ', 'gry')) + '<div class="pmM">پرنٹ نکلوانا ہو تو PDF بھیجیں، کارڈ اصل سائز میں چھپے گا۔</div></div>' :
      '<div class="pmCard"><b>✅ ' + n + ' کارڈ تیار</b>' + row(b('send', '📤 واٹس ایپ پر بھیجیں', 'grn'), b('sv', '⬇️ فون میں محفوظ', 'gry')) +
      '<div class="pmNote warn">سیٹنگ فائل کے اندر لگی ہے، پھر بھی پرنٹ والے کو کہیں: «' + (dup ? 'ورق کے <b>دونوں طرف</b>، ' : '') + '<b>A4</b>، <b>اصل سائز</b>»<br><small dir="ltr">Actual size 100%' + (dup ? ' · Flip on long edge' : '') + '</small></div>' +
      P.r.pg.map(function (x, i) { return '<b>' + (dup ? (i ? 'پچھلی طرف' : 'اگلی طرف') : 'صفحہ') + '</b><div dir="ltr" style="overflow:auto;border:1px solid #cbd5e1;background:#fff"><img src="' + url(x) + '" alt="" style="display:block;' + (P.real ? 'max-width:none;width:' + Math.round(PW * (opt.mm ? opt.mm() : 6.3)) + 'px' : 'width:100%') + '"></div>'; }).join('') + row(b('real', P.real ? '📄 پورا صفحہ دیکھیں' : '📏 اصل سائز میں دیکھیں', 'gry', P.real ? '' : '1')) + '</div>') + more;
  }
  /* پرنٹ کی سیٹنگ فائل ہی میں: سائز نہ بدلے، کاغذ A4، ایک کاپی، دونوں طرف لمبے کنارے سے */
  function pref(dup) { return '/ViewerPreferences << /PrintScaling /None /PickTrayByPDFSize true /NumCopies 1 /Duplex /' + (dup ? 'DuplexFlipLongEdge' : 'Simplex') + ' >> '; }
  function page(items, K, dx, dy, ticks, note, bw) {
    var cv = canvas(PW * K, PH * K), x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.imageSmoothingQuality = 'high';
    items.forEach(function (it) {
      var X0 = (it.x + dx) * K, Y0 = (it.y + dy) * K, w = CW * K, h = CH * K, r = RAD * K;
      x.save(); x.beginPath(); x.roundRect(X0, Y0, w, h, r); x.clip(); x.drawImage(it.i, X0, Y0, w, h);
      if (note) { x.translate(X0 + w / 2, Y0 + h / 2); x.rotate(-.42); x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = /[\u0600-\u06ff]/.test(note) ? 'rtl' : 'ltr'; var f = 6 * K; x.font = '700 ' + f + 'px Arial, sans-serif'; f = Math.min(f, f * w * .85 / x.measureText(note).width); x.font = '700 ' + f + 'px Arial, sans-serif'; x.fillStyle = bw ? 'rgba(0,0,0,.4)' : 'rgba(190,20,20,.42)'; x.fillText(note, 0, 0); }
      x.restore(); x.strokeStyle = '#9ca3af'; x.lineWidth = .12 * K; x.beginPath(); x.roundRect(X0, Y0, w, h, r); x.stroke();
      if (ticks) { x.strokeStyle = '#000'; x.beginPath(); [[X0, -1], [X0 + w, 1]].forEach(function (a) { [[Y0, -1], [Y0 + h, 1]].forEach(function (c) { x.moveTo(a[0] + a[1] * .7 * K, c[0]); x.lineTo(a[0] + a[1] * 2.4 * K, c[0]); x.moveTo(a[0], c[0] + c[1] * .7 * K); x.lineTo(a[0], c[0] + c[1] * 2.4 * K); }); }); x.stroke(); }
    });
    return cv;
  }
  function pocket() { return new Promise(function (ok, no) { if (window.PBTPocket && window.PBTPocket.pack) return ok(); var s = document.createElement('script'); s.src = 'pocket.js'; s.onload = ok; s.onerror = function () { s.remove(); no(new Error('انٹرنیٹ دیکھیں')); }; document.head.appendChild(s); }); }
  var job = 0;
  function build() {
    var L = chosen(), me = ++job, pm = P, bw = isBw(), ln = lv(bw), get = function (f) { return mono(f, bw, ln); }, one = P.m === 'one', n = slots(P.m); P.r = null; if (!L.length) { busy = false; draw(); return; }
    busy = true; draw(); L = L.slice(0, n);
    pocket().then(function () { return Promise.all(L.map(function (c) { return Promise.all([get(c.f), get(c.b)]); })); }).then(async function (im) {
      var x0 = (PW - 2 * CW - GAP) / 2, y0 = (PH - 4 * CH - 3 * GAP) / 2, at = function (r, c) { return { x: x0 + c * (CW + GAP), y: y0 + r * (CH + GAP) }; }, A = [], B = [], K = 400 / 25.4, o = off(), i, f, k;
      for (i = 0; i < n; i++) {
        k = im[Math.floor(i * im.length / n)];
        if (one) { x0 = (PW - CW) / 2; A.push({ x: x0, y: 30, i: k[0] }, { x: x0, y: 30 + CH + GAP, i: k[1] }); }
        else if (pm.m === 'side') { f = at(i, 0); f.i = k[0]; A.push(f); f = at(i, 1); f.i = k[1]; A.push(f); }
        else { f = at(i >> 1, i & 1); f.i = k[0]; A.push(f); f = at(i >> 1, 1 - (i & 1)); f.i = k[1]; B.push(f); }   // لمبے کنارے سے پلٹنے پر کالم الٹ جاتے ہیں
      }
      var out = [], pg = [], sets = B.length ? [[A, 0, 0, true], [B, o.x, o.y, false]] : [[A, 0, 0, !one]], img = null;
      for (i = 0; i < sets.length; i++) { var s = sets[i], cv = page(s[0], K, s[1], s[2], s[3], pm.note, bw);
        if (one) { var m = 4, ic = canvas((CW + 2 * m) * K, (2 * CH + GAP + 2 * m) * K); ic.getContext('2d').drawImage(cv, -Math.round((x0 - m) * K), -Math.round((30 - m) * K)); img = await toBlob(ic, .93); ic.width = ic.height = 1; }
        out.push(bw ? await window.PBTPocket.pack(cv) : window.PBTPocket.jpg(cv)); pg.push(await toBlob(cv, .9)); cv.width = cv.height = 1; await new Promise(function (r) { setTimeout(r); }); }
      if (me !== job || P !== pm) return; pm.r = { blob: window.PBTPocket.pdf(out, pref(B.length)), pg: pg, img: img };
    }).catch(function (e) { if (me === job) toast('⚠️ صفحہ نہیں بنا — ' + (e && e.message || e)); }).then(function () { if (me !== job) return; busy = false; if (V === 'print') { var t = $('#idB').scrollTop; draw(); $('#idB').scrollTop = t; } });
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
    save: function () { if ($('#idN')) nameIn(); if (!E.n) return toast('پہلے نام لکھیں'); if (!E.f || !E.b) return toast('فرنٹ اور بیک دونوں تصویریں ڈالیں'); put(E).then(load).then(function () { E = null; V = 'list'; draw(); toast('✅ کارڈ محفوظ'); try { navigator.storage.persist(); } catch (e) {} }).catch(function () { toast('⚠️ محفوظ نہیں ہوا — فون میں جگہ دیکھیں'); }); },
    rot: function () { var c = X.c, H = c.height; X.p = X.p.map(function (p) { return { x: H - p.y, y: p.x }; }); X.p.unshift(X.p.pop()); X.c = turn(c); draw(); },
    cok: function (v, t) { if (!convex(X.p)) return toast('⚠️ کونے ترتیب سے کارڈ کے کونوں پر رکھیں'); t.disabled = true; t.textContent = '⏳'; var x = X; setTimeout(function () { var c; Promise.resolve().then(function () { c = warp(x.c, x.p, x.tidy); return toBlob(c, .93); }).then(function (bl) { if (X !== x || !E) return; E[x.k] = bl; X = null; V = 'edit'; if (E.wiz && E.f && E.b) { delete E.wiz; A.save(); } else draw(); }).catch(function (e) { toast('⚠️ ' + (e && e.message || e)); draw(); }); }, 40); },
    mr: function () { P.more = !P.more; },
    one: function (v) { goPrint([v], 'one'); }, bw: function (v) { if (isBw() === (v === '1')) return; try { localStorage.setItem(BWK, v); } catch (e) {} build(); },
    lv: function (v) { var w = isBw(), o = lv(w), n = v === '0' ? 3 : Math.max(1, Math.min(5, o + (v === '+' ? 1 : -1))); if (n === o) return toast(v === '+' ? 'اس سے زیادہ گہری نہیں ہوتی' : 'اس سے زیادہ ہلکی نہیں ہوتی'); try { localStorage.setItem(BWK + '_lv' + (w ? 1 : 0), n); } catch (e) {} build(); },
    p1: function (v) { goPrint([v]); }, pall: function () { goPrint(C.map(function (c) { return c.id; })); },
    who: function (v) { if (P.ids[v]) delete P.ids[v]; else P.ids[v] = 1; build(); }, pm: function (v) { P.m = v; build(); },
    note: function () { P.note = $('#idT').value.trim(); build(); }, real: function (v) { P.real = !!v; draw(); },
    of: function (v) { var o = off(), k = v.charAt(0); o[k] = Math.max(-5, Math.min(5, o[k] + (v.charAt(1) === '+' ? .5 : -.5))); localStorage.setItem(OFK, JSON.stringify(o)); build(); },
    send: function () { if (P.r) share([new File([P.r.blob], fname() + '.pdf', { type: 'application/pdf' })]); }, sv: function () { if (P.r) save(P.r.blob, fname() + '.pdf'); },
    simg: function () { if (P.r && P.r.img) share([new File([P.r.img], fname() + '.jpg', { type: 'image/jpeg' })]); },
    bk: function () { Promise.all(C.map(function (c) { return Promise.all([b64(c.f), b64(c.b)]).then(function (z) { return { id: c.id, n: c.n, t: c.t, f: z[0], b: z[1] }; }); })).then(function (l) { save(new Blob([JSON.stringify({ app: 'pbthd-idcards', v: 1, cards: l })], { type: 'application/json' }), 'ID-Cards-Backup-' + day() + '.json'); }).catch(function () { toast('⚠️ بیک اپ نہیں بنا'); }); }
  };
  function up() {
    if (!el) return false;
    if (V === 'crop') { X = null; V = 'edit'; } else if (V === 'edit' && E.wiz && (E.n || E.f)) { if (E.f) delete E.f; else E.n = ''; } else if (V === 'edit') { E = null; V = 'list'; } else if (V === 'print') { job++; busy = false; P = null; V = 'list'; } else { close(); return true; }
    draw(); return true;
  }
  function close() { job++; busy = false; urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; if (el) el.remove(); el = null; E = X = P = null; C = []; }
  function open(host, o) {
    close(); opt = o || {}; V = 'list'; el = document.createElement('div'); el.id = 'pmIdc'; el.style.cssText = 'position:fixed;inset:0;z-index:55;display:flex;flex-direction:column;background:#f3f5fb'; host.appendChild(el);
    el.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-id]'); if (t && A[t.getAttribute('data-id')]) A[t.getAttribute('data-id')](t.getAttribute('data-v'), t); });
    el.addEventListener('change', function (e) { var k = e.target.getAttribute('data-f'), f = e.target.files && e.target.files[0]; if (!k || !f) return; nameIn(); if (k === 'rs') restore(f); else picked(k, f); });
    load().then(draw).catch(function () { draw(); toast('⚠️ فون کا ذخیرہ نہیں کھلا'); });
  }
  window.PBTId = { open: open, up: up, close: close };
})();
