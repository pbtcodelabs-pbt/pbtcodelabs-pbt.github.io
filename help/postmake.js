/* HD#460 (مالک کا حکم): «اپنا پوسٹر خود بنائیں» — پوسٹر بنانے کا اسٹوڈیو (پروموشن والے صفحے پر)۔
   HD#462 (مالک کا حکم): سادہ ایڈیٹر — خالی سفید صفحہ (پہلے سے کوئی لکھائی نہیں)، پوسٹر پر جہاں دبائیں وہیں لکھیں،
   منتخب چیز پر چھوٹی پٹی (فونٹ اپنے نام میں، سائز، رنگ، بیک گراؤنڈ، حذف)، کونے سے چھوٹا بڑا، پس منظر رنگ / میل / تصویر،
   18 بارڈر، تصویر / اسکرین شاٹ پیسٹ یا فائل، ✂️ crop، 🪄 سادہ پیچھے کا رنگ ہٹانا؛ لمبے فارم والے ڈبے ختم۔
   محفوظ (فون میں، «میرے پوسٹر») اور بھیجنا (واٹس ایپ گروپ یا فرد — شیئر مینیو سے) ویسا ہی۔
   window.PBTPosterMake = { open(design), list(), mount(el) } — فونٹ فائلیں posted.js سے لیتا ہے۔ */
(function () {
  'use strict';
  if (window.PBTPosterMake) return;
  const FB = [{ k: 'noorik', n: 'نوری نستعلیق کشیدہ', fam: '"PBTDig",NooriK,Noori,serif' }, { k: 'arial', n: 'Arial', fam: 'Arial,Helvetica,sans-serif', en: 1 }];
  const fonts = () => (window.PBTPosterEd && window.PBTPosterEd.FONTS) || FB;
  const fmap = k => fonts().find(f => f.k === k) || fonts()[0];
  const loadF = k => { try { return Promise.resolve(window.PBTPosterEd.loadFont(k)); } catch (e) { return Promise.resolve(); } };
  const loadAll = () => { try { return Promise.resolve(window.PBTPosterEd.loadAllFonts()); } catch (e) { return Promise.resolve(); } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const SZ = { p: [1080, 1350, 'عمودی (واٹس ایپ)'], s: [1080, 1080, 'چوکور'], st: [1080, 1920, 'اسٹیٹس / لمبا'] };
  /* HD#462: 18 بارڈر (+ بغیر) */
  const BORDERS = [['none', 'بغیر'], ['solid', 'سیدھی'], ['double', 'دوہری'], ['triple', 'تہری'], ['dashed', 'ڈیش'], ['dotted', 'نقطے'], ['dashdot', 'ڈیش نقطہ'], ['thick', 'موٹی گول'], ['frame', 'فریم'],
    ['corners', 'کونے'], ['ornate', 'سجاوٹی'], ['wave', 'لہر'], ['zigzag', 'زِگ زیگ'], ['beads', 'موتی'], ['stars', 'ستارے'], ['diamonds', 'ہیرے'], ['scallop', 'جھالر'], ['film', 'فلم'], ['rainbow', 'قوسِ قزح']];
  const PRE = [['#0f766e', '#14532d'], ['#1d4ed8', '#0c1a4b'], ['#7c3aed', '#3b0764'], ['#be123c', '#4c0519'], ['#f59e0b', '#b45309'], ['#0ea5e9', '#0369a1'], ['#111827', '#374151'], ['#ffffff', '#e2e8f0'], ['#fde68a', '#fb923c'], ['#16a34a', '#bbf7d0'], ['#f472b6', '#9d174d'], ['#064e3b', '#facc15']];
  const COLS = ['#ffffff', '#000000', '#0f172a', '#64748b', '#dc2626', '#ea580c', '#f59e0b', '#facc15', '#16a34a', '#0f766e', '#0ea5e9', '#2563eb', '#7c3aed', '#db2777', '#7c2d12', '#fef3c7', '#dcfce7', '#dbeafe'];
  /* HD#462: نیا پوسٹر = خالی سفید صفحہ، کوئی لکھائی نہیں */
  const newD = () => ({ v: 2, sz: 'p', name: '', bg: { t: 'solid', c1: '#ffffff', c2: '#e2e8f0', dir: 'v', img: '', dim: 0 }, bd: { t: 'none', c: '#0f172a', w: 10 }, nid: 1, items: [] });
  const lum = h => { h = String(h || '#000').replace('#', ''); const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16) || 0; return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };

  /* ---------- محفوظ پوسٹر (IndexedDB) ---------- */
  let dbp;
  const db = () => dbp || (dbp = new Promise((res, rej) => { try { const r = indexedDB.open('pbtPosterMake', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }));
  const tx = (mode, fn) => db().then(d => new Promise((res, rej) => { const t = d.transaction('p', mode), q = fn(t.objectStore('p')); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); }));
  const dbPut = r => tx('readwrite', s => s.put(r)).then(() => true, () => false);
  const dbAll = () => tx('readonly', s => s.getAll()).then(a => a || [], () => []);
  const dbDel = id => tx('readwrite', s => s.delete(id)).then(() => true, () => false);
  function refreshCount() { dbAll().then(a => { const c = document.getElementById('pbtMkCnt'); if (c) c.textContent = a.length ? '(' + a.length + ')' : ''; }); }

  /* ---------- تصویر ---------- */
  const IMC = {};
  const loadImg = src => IMC[src] || (IMC[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
  function readImg(file, maxPx, type, q) {
    return new Promise((res, rej) => {
      const fr = new FileReader(); fr.onerror = () => rej(fr.error);
      fr.onload = () => { const im = new Image(); im.onerror = () => rej(new Error('img')); im.onload = () => { const s = Math.min(1, maxPx / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL(type, q)); }; im.src = fr.result; };
      fr.readAsDataURL(file);
    });
  }
  /* HD#462: سادہ پیچھے کا رنگ ہٹانا — کناروں سے ایک جیسے رنگ کو بہا کر شفاف (اسکرین شاٹ / ایک رنگ والا پیچھا) */
  function removeBg(x, w, h, tol) {
    const im = x.getImageData(0, 0, w, h), d = im.data, N = w * h, cnt = {};
    let best = null, bn = 0;
    const edge = [];
    for (let i = 0; i < w; i++) { edge.push(i, (h - 1) * w + i); }
    for (let j = 0; j < h; j++) { edge.push(j * w, j * w + w - 1); }
    edge.forEach(p => { const o = p * 4; if (d[o + 3] < 20) return; const k = (d[o] >> 4) + ',' + (d[o + 1] >> 4) + ',' + (d[o + 2] >> 4); const c = cnt[k] || (cnt[k] = { n: 0, r: 0, g: 0, b: 0 }); c.n++; c.r += d[o]; c.g += d[o + 1]; c.b += d[o + 2]; if (c.n > bn) { bn = c.n; best = c; } });
    if (!best) return 0;
    const R = best.r / best.n, G = best.g / best.n, B = best.b / best.n;
    const dist = p => { const o = p * 4; return Math.sqrt((d[o] - R) * (d[o] - R) + (d[o + 1] - G) * (d[o + 1] - G) + (d[o + 2] - B) * (d[o + 2] - B)); };
    const seen = new Uint8Array(N), st = [];
    edge.forEach(p => { if (!seen[p] && dist(p) <= tol) { seen[p] = 1; st.push(p); } });
    let n = 0;
    while (st.length) {
      const p = st.pop(); d[p * 4 + 3] = 0; n++;
      const px = p % w, nb = [px > 0 ? p - 1 : -1, px < w - 1 ? p + 1 : -1, p - w, p + w];
      for (let k = 0; k < 4; k++) { const q = nb[k]; if (q < 0 || q >= N || seen[q]) continue; if (dist(q) <= tol) { seen[q] = 1; st.push(q); } }
    }
    /* کنارہ نرم */
    for (let p = 0; p < N; p++) {
      if (seen[p]) continue; const px = p % w;
      if ((px > 0 && seen[p - 1]) || (px < w - 1 && seen[p + 1]) || (p >= w && seen[p - w]) || (p + w < N && seen[p + w])) { const a = clamp((dist(p) - tol) / (tol * .9 + 1), 0, 1); d[p * 4 + 3] = Math.round(d[p * 4 + 3] * (.35 + .65 * a)); }
    }
    x.putImageData(im, 0, 0);
    return n / N;
  }
  const RBT = [0, 26, 52, 90];
  async function procImg(it) {
    if (!it.o) it.o = it.src;
    const base = await loadImg(it.o); if (!base) return false;
    const cr = it.cr || { x: 0, y: 0, w: 1, h: 1 }, sx = Math.round(cr.x * base.width), sy = Math.round(cr.y * base.height), sw = Math.max(1, Math.round(cr.w * base.width)), sh = Math.max(1, Math.round(cr.h * base.height));
    const c = document.createElement('canvas'); c.width = sw; c.height = sh; const x = c.getContext('2d'); x.drawImage(base, sx, sy, sw, sh, 0, 0, sw, sh);
    let gone = 0; if (it.rb) gone = removeBg(x, sw, sh, RBT[it.rb] || 52);
    const png = it.rb || /^data:image\/png/.test(it.o);
    it.src = (!it.rb && !it.cr) ? it.o : c.toDataURL(png ? 'image/png' : 'image/jpeg', .9);
    return { gone };
  }
  function pathRR(x, X, Y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function rr(x, c, X, Y, w, h, r) { pathRR(x, X, Y, w, h, r); x.fillStyle = c; x.fill(); }
  /* کنارے کے ساتھ ساتھ نشان (موتی، ستارے، ہیرے، جھالر) */
  function along(W, H, d, sp, fn) {
    const sides = [[d, d, W - d, d], [W - d, d, W - d, H - d], [W - d, H - d, d, H - d], [d, H - d, d, d]];
    sides.forEach(s => { const L = Math.hypot(s[2] - s[0], s[3] - s[1]), n = Math.max(1, Math.round(L / sp)), a = Math.atan2(s[3] - s[1], s[2] - s[0]); for (let k = 0; k < n; k++) { const t = k / n; fn(s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t, a); } });
  }
  function sideWave(x, W, H, d, amp, per, zig) {
    const sides = [[d, d, W - d, d], [W - d, d, W - d, H - d], [W - d, H - d, d, H - d], [d, H - d, d, d]];
    x.beginPath();
    sides.forEach((s, si) => {
      const L = Math.hypot(s[2] - s[0], s[3] - s[1]), n = Math.max(2, Math.round(L / per)), ux = (s[2] - s[0]) / L, uy = (s[3] - s[1]) / L, nx = -uy, ny = ux;
      const steps = zig ? n * 2 : n * 16;
      for (let k = 0; k <= steps; k++) {
        const t = k / steps, off = zig ? (k % 2 ? amp : -amp) * (k === 0 || k === steps ? 0 : 1) : Math.sin(t * n * Math.PI * 2) * amp;
        const px = s[0] + ux * L * t + nx * off, py = s[1] + uy * L * t + ny * off;
        if (k === 0 && si === 0) x.moveTo(px, py); else x.lineTo(px, py);
      }
    });
    x.closePath(); x.stroke();
  }
  function star(x, cx, cy, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * .45 : r; x.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } x.closePath(); x.fill(); }
  function drawBorder(x, W, H, b) {
    if (!b || !b.t || b.t === 'none') return;
    const col = b.c || '#ffffff', w = b.w || 10, m = 24;
    x.save(); x.strokeStyle = col; x.fillStyle = col; x.lineJoin = 'round';
    const rect = (i, lw, r) => { x.lineWidth = lw; pathRR(x, m + i, m + i, W - 2 * (m + i), H - 2 * (m + i), r); x.stroke(); };
    const t = b.t;
    if (t === 'solid') rect(w / 2, w, 30);
    else if (t === 'double') { rect(w * .25, w * .5, 32); rect(w * 1.5, w * .5, 22); }
    else if (t === 'triple') { rect(w * .2, w * .4, 32); rect(w * 1.2, w * .4, 26); rect(w * 2.2, w * .4, 20); }
    else if (t === 'dashed') { x.setLineDash([w * 3, w * 1.6]); rect(w / 2, w, 30); }
    else if (t === 'dotted') { x.lineCap = 'round'; x.setLineDash([0, w * 1.9]); rect(w / 2, w, 30); }
    else if (t === 'dashdot') { x.lineCap = 'round'; x.setLineDash([w * 3, w * 1.4, 0, w * 1.4]); rect(w / 2, w, 30); }
    else if (t === 'thick') { rect(w, w * 2, 52); x.globalAlpha = .7; rect(w * 2.6, Math.max(2, w * .3), 38); }
    else if (t === 'frame') { x.lineWidth = w * 4; x.strokeRect(w * 2, w * 2, W - w * 4, H - w * 4); x.lineWidth = Math.max(2, w * .3); x.strokeRect(w * 5, w * 5, W - w * 10, H - w * 10); }
    else if (t === 'corners') {
      x.lineWidth = w; x.lineCap = 'round'; const L = Math.min(W, H) * .16, o = m + w;
      [[o, o, 1, 1], [W - o, o, -1, 1], [o, H - o, 1, -1], [W - o, H - o, -1, -1]].forEach(p => { x.beginPath(); x.moveTo(p[0] + p[2] * L, p[1]); x.lineTo(p[0], p[1]); x.lineTo(p[0], p[1] + p[3] * L); x.stroke(); });
      x.globalAlpha = .55; rect(w * 2.4, Math.max(2, w * .25), 12);
    }
    else if (t === 'ornate') {
      rect(w * .2, w * .4, 30); rect(w * 1.7, w * .4, 22);
      const o = m + w * 1.7;
      [[o, o], [W - o, o], [o, H - o], [W - o, H - o]].forEach(p => { x.beginPath(); x.arc(p[0], p[1], w * 1.5, 0, 7); x.fill(); });
      [[W / 2, o], [W / 2, H - o], [o, H / 2], [W - o, H / 2]].forEach(p => { x.save(); x.translate(p[0], p[1]); x.rotate(Math.PI / 4); x.fillRect(-w * .9, -w * .9, w * 1.8, w * 1.8); x.restore(); });
    }
    else if (t === 'wave') { x.lineWidth = w * .7; sideWave(x, W, H, m + w * 1.4, w * 1.1, w * 7, 0); }
    else if (t === 'zigzag') { x.lineWidth = w * .7; sideWave(x, W, H, m + w * 1.4, w * 1.1, w * 4, 1); }
    else if (t === 'beads') along(W, H, m + w, w * 3, (px, py) => { x.beginPath(); x.arc(px, py, w * .95, 0, 7); x.fill(); });
    else if (t === 'stars') along(W, H, m + w * 1.3, w * 4.6, (px, py) => star(x, px, py, w * 1.45));
    else if (t === 'diamonds') along(W, H, m + w, w * 3, (px, py) => { x.save(); x.translate(px, py); x.rotate(Math.PI / 4); x.fillRect(-w * .75, -w * .75, w * 1.5, w * 1.5); x.restore(); });
    else if (t === 'scallop') { along(W, H, m + w * 1.2, w * 2.6, (px, py) => { x.beginPath(); x.arc(px, py, w * 1.45, 0, 7); x.fill(); }); x.fillStyle = 'rgba(0,0,0,0)'; }
    else if (t === 'film') {
      x.lineWidth = w * 4; x.strokeRect(m + w * 2, m + w * 2, W - 2 * (m + w * 2), H - 2 * (m + w * 2)); x.fillStyle = '#ffffff';
      along(W, H, m + w * 2, w * 3.4, (px, py, a) => { x.save(); x.translate(px, py); x.rotate(a); rr(x, '#ffffff', -w * .8, -w * .55, w * 1.6, w * 1.1, w * .3); x.restore(); });
    }
    else if (t === 'rainbow') { const g = x.createLinearGradient(0, 0, W, H); ['#ef4444', '#f59e0b', '#facc15', '#22c55e', '#0ea5e9', '#6366f1', '#a855f7'].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c)); x.strokeStyle = g; rect(w * .7, w * 1.4, 34); }
    x.restore();
  }

  /* ---------- پوسٹر بنانا ---------- */
  const ARW = /[\u0600-\u06FF]/;
  async function prep(D) {
    try { if (!window.__pbtDig) { const ff = new FontFace('PBTDig', 'local("Arial"), local("Arimo"), local("Liberation Sans"), local("Helvetica"), local("Roboto")', { unicodeRange: 'U+0030-0039, U+002B, U+002D, U+002F, U+003A, U+003D' }); await ff.load(); document.fonts.add(ff); window.__pbtDig = 1; } } catch (e) {}
    try { await Promise.all([document.fonts.load('60px NooriK', 'ابج'), document.fonts.load('60px Noori', 'ابج')]); } catch (e) {}
    const u = {}; D.items.forEach(i => { if (i.k === 't') u[i.f] = 1; });
    await Promise.all(Object.keys(u).map(loadF));
  }
  function wrap(x, text, maxW) {
    const out = [];
    String(text == null ? '' : text).split('\n').forEach(par => {
      const ws = par.split(/\s+/).filter(Boolean); if (!ws.length) { out.push(''); return; }
      let cur = ''; ws.forEach(w => { const t = cur ? cur + ' ' + w : w; if (cur && x.measureText(t).width > maxW) { out.push(cur); cur = w; } else cur = t; }); out.push(cur);
    });
    return out;
  }
  const lhOf = (f, rtl) => (f.en && !rtl ? 1.3 : 1.65);
  async function renderD(D, skip) {
    await prep(D);
    const S = SZ[D.sz] || SZ.p, W = S[0], H = S[1], cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), b = D.bg || {}, boxes = [];
    let drew = false;
    if (b.t === 'img' && b.img) { const im = await loadImg(b.img); if (im) { const s = Math.max(W / im.width, H / im.height); x.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s); drew = true; } }
    if (!drew) {
      if (b.t === 'solid' || (b.t === 'img')) { x.fillStyle = b.c1 || '#ffffff'; x.fillRect(0, 0, W, H); }
      else { const g = b.dir === 'h' ? x.createLinearGradient(0, 0, W, 0) : b.dir === 'd' ? x.createLinearGradient(0, 0, W, H) : x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, b.c1 || '#0f766e'); g.addColorStop(1, b.c2 || '#14532d'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    }
    if (b.dim > 0 && b.t === 'img') { x.fillStyle = 'rgba(0,0,0,' + (b.dim / 100) + ')'; x.fillRect(0, 0, W, H); }
    for (const it of D.items) {
      const cx = it.x * W, cy = it.y * H;
      if (it.k === 'i') {
        const im = await loadImg(it.src); if (!im) continue;
        const iw = it.w * W, ih = iw * im.height / im.width; if (it.id !== skip) x.drawImage(im, cx - iw / 2, cy - ih / 2, iw, ih); boxes.push({ id: it.id, x: cx - iw / 2, y: cy - ih / 2, w: iw, h: ih }); continue;
      }
      const f = fmap(it.f), rtl = ARW.test(it.t || '') || !String(it.t || '').trim(), font = (f.en && !rtl ? 'bold ' : '') + it.s + 'px ' + f.fam;
      x.font = font; x.direction = rtl ? 'rtl' : 'ltr';
      const lines = wrap(x, it.t, W * (it.mw || .84)), lh = it.s * lhOf(f, rtl), ws = lines.map(l => x.measureText(l).width), bw = Math.max(it.s * .8, ...ws), bh = Math.max(1, lines.length) * lh, x0 = cx - bw / 2, y0 = cy - bh / 2;
      if (it.id !== skip) {
        if (it.bg) rr(x, it.bg, x0 - 28, y0 - 10, bw + 56, bh + 20, 28);
        x.save(); x.font = font; x.direction = rtl ? 'rtl' : 'ltr'; x.fillStyle = it.c || '#fff'; x.textBaseline = 'middle';
        if (it.sh) { x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 12; x.shadowOffsetY = 4; }
        lines.forEach((l, i) => { const al = it.al || 'c'; x.textAlign = al === 'r' ? 'right' : al === 'l' ? 'left' : 'center'; x.fillText(l, al === 'r' ? x0 + bw : al === 'l' ? x0 : cx, y0 + lh * (i + .5)); });
        x.restore();
      }
      boxes.push({ id: it.id, x: x0 - (it.bg ? 28 : 0), y: y0 - (it.bg ? 10 : 0), w: bw + (it.bg ? 56 : 0), h: bh + (it.bg ? 20 : 0) });
    }
    drawBorder(x, W, H, D.bd);
    return { cv, boxes, W, H };
  }
  const isPhoto = D => D.bg && D.bg.t === 'img' && D.bg.img;
  async function toBlob(D) { const r = await renderD(D), ph = isPhoto(D); return new Promise(res => r.cv.toBlob(res, ph ? 'image/jpeg' : 'image/png', .92)); }
  const fname = D => (String(D.name || 'poster').replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 30) || 'poster') + (isPhoto(D) ? '.jpg' : '.png');
  function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 4000); }

  /* ---------- بھیجنے کی کھڑکی (گروپ / فرد — فون کا شیئر مینیو) ---------- */
  /* HD#462: Promo (Promotional Ads) میں اشتہار — صرف مالک؛ وہاں کنٹیکٹس / گروپس / واٹس ایپ والا وہی بھیجنے کا نظام */
  const canPromo = () => { try { return !!(window.PBTPromoAddPoster && typeof Store !== 'undefined' && Store.isOwner && Store.isOwner()); } catch (e) { return false; } };
  function shareDlg(D, parent) {
    const bp = toBlob(D), L = document.createElement('div'), bs = c => 'border:0;border-radius:12px;padding:12px;font:17px Noori,system-ui,sans-serif;color:#fff;background:' + c;
    L.style.cssText = 'position:absolute;inset:0;z-index:9;background:rgba(15,23,42,.65);display:flex;align-items:flex-end;justify-content:center';
    L.innerHTML = '<div style="background:#fff;border-radius:18px 18px 0 0;width:100%;max-width:520px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;direction:rtl"><b style="font-size:18px">📤 پوسٹر بھیجیں</b><div style="font-size:14px;color:#475569">ساتھ لکھنے کا پیغام (چاہیں تو):</div><textarea rows="2" style="width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:8px;font:17px Noori,system-ui,sans-serif;direction:rtl"></textarea>'
      + (canPromo() ? '<button data-s="promo" style="' + bs('#0f766e') + '">📣 Promo میں اشتہار بنائیں — کنٹیکٹس / گروپس کو باری باری بھیجیں</button>' : '') + '<button data-s="share" style="' + bs('#16a34a') + '">📤 واٹس ایپ / دوسری ایپ میں بھیجیں — گروپ یا فرد خود چنیں</button><button data-s="copy" style="' + bs('#2563eb') + '">📋 تصویر کاپی کریں (پھر چیٹ میں پیسٹ)</button><button data-s="save" style="' + bs('#7c3aed') + '">⬇️ فون میں محفوظ کریں</button><button data-s="close" style="' + bs('#64748b') + '">✕ بند</button><div data-s-note style="font-size:14px;color:#b45309;min-height:18px"></div></div>';
    parent.appendChild(L);
    const note = t => { const n = L.querySelector('[data-s-note]'); if (n) n.textContent = t || ''; };
    L.addEventListener('click', async e => {
      if (e.target === L) { L.remove(); return; }
      const b = e.target.closest('[data-s]'); if (!b) return; const a = b.dataset.s;
      if (a === 'close') { L.remove(); return; }
      const blob = await bp; if (!blob) { note('⚠️ تصویر نہ بن سکی'); return; }
      const name = fname(D), file = new File([blob], name, { type: blob.type }), cap = (L.querySelector('textarea').value || '').trim();
      if (a === 'save') { download(blob, name); note('✅ تصویر فون میں محفوظ ہو گئی'); return; }
      if (a === 'promo') { const ed = document.getElementById('pbtMk'), ls = document.getElementById('pbtMkList'); L.remove(); if (ed && ed._pm) ed._pm.close(); else if (ed) ed.remove(); if (ls) ls.remove(); try { if (!window.PBTPromoAddPoster(file, D.name || '')) note('⚠️ Promo نہیں کھل سکا'); } catch (er) {} return; }
      if (a === 'copy') { try { await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]); note('✅ کاپی ہو گئی — اب واٹس ایپ چیٹ میں پیسٹ کر دیں'); } catch (er) { note('⚠️ کاپی نہ ہو سکی — «فون میں محفوظ» دبا کر بھیج دیں'); } return; }
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share(cap ? { files: [file], text: cap } : { files: [file] }); L.remove(); } catch (er) { if (!er || er.name !== 'AbortError') note('⚠️ شیئر نہ ہو سکا — «فون میں محفوظ» دبا کر واٹس ایپ سے بھیج دیں'); }
      } else { download(blob, name); note('اس فون میں براہ راست شیئر نہیں — تصویر محفوظ کر دی، واٹس ایپ سے خود بھیج دیں'); }
    });
  }

  /* ---------- ایڈیٹر (HD#462: سادہ — پوسٹر پر دبائیں اور لکھیں) ---------- */
  function open(D0) {
    const old = document.getElementById('pbtMk'); if (old) old.remove();
    let D = D0 ? JSON.parse(JSON.stringify(D0)) : newD();
    if (!D.bd) D.bd = { t: 'none', c: '#0f172a', w: 10 };
    if (!D.nid) D.nid = D.items.reduce((m, i) => Math.max(m, i.id), 0) + 1;
    let sel = null, edit = null, sheet = '', res = null, busy = false, again = false, closed = false, drag = null, rs = null;
    const ov = document.createElement('div'); ov.id = 'pbtMk';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483640;background:#334155;display:flex;flex-direction:column;direction:rtl;font-family:Noori,system-ui,sans-serif;color:#0f172a';
    const tb = bg => 'flex:1;min-width:0;border:0;border-radius:12px;padding:8px 2px;font:14px Noori,system-ui,sans-serif;color:#fff;line-height:1.3;background:' + bg;
    ov.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:7px 10px;background:#1e293b;color:#fff"><b style="font-size:16px;white-space:nowrap">🖼 پوسٹر</b><input id="mkName" placeholder="پوسٹر کا نام" style="flex:1;min-width:0;border:0;border-radius:8px;padding:5px 8px;font:15px Noori,system-ui,sans-serif;direction:rtl"><span id="mkMsg" style="font-size:12px;color:#fde68a;max-width:40%"></span></div>'
      + '<div id="mkPrev" style="flex:1;min-height:120px;position:relative;display:flex;align-items:center;justify-content:center;padding:8px;overflow:hidden">'
      + '<div id="mkWrap" style="position:relative;width:100px;height:100px;box-shadow:0 4px 18px rgba(0,0,0,.35)"><canvas id="mkCv" style="width:100%;height:100%;display:block;background:#fff;touch-action:none;cursor:text"></canvas>'
      + '<div id="mkHint" style="position:absolute;inset:0;display:none;align-items:center;justify-content:center;text-align:center;padding:20px;color:#94a3b8;font-size:18px;pointer-events:none;line-height:1.9">👆 پوسٹر پر جہاں دبائیں<br>وہیں لکھیں</div>'
      + '<div id="mkSel" style="position:absolute;border:2px dashed #2563eb;border-radius:4px;pointer-events:none;display:none"></div>'
      + '<div id="mkHd" title="کونے سے چھوٹا بڑا" style="position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#2563eb;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);display:none;touch-action:none;cursor:nwse-resize;z-index:3"></div>'
      + '<textarea id="mkTa" dir="auto" rows="1" style="position:absolute;display:none;margin:0;padding:0;border:2px dashed #2563eb;outline:0;background:rgba(255,255,255,.0);resize:none;overflow:hidden;text-align:center;z-index:2;box-sizing:content-box"></textarea></div>'
      + '<div id="mkTb" style="position:absolute;display:none;z-index:4;background:#0f172a;border-radius:12px;padding:4px;gap:3px;box-shadow:0 4px 14px rgba(0,0,0,.4);flex-wrap:wrap;justify-content:center"></div></div>'
      + '<div id="mkSheet" style="display:none;background:#fff;border-radius:16px 16px 0 0;max-height:42vh;overflow:auto;padding:8px 10px"></div>'
      + '<div style="background:#f8fafc;padding:6px 8px 8px;display:flex;flex-direction:column;gap:6px;border-top:1px solid #cbd5e1">'
      + '<div style="display:flex;gap:5px"><button data-a="write" style="' + tb('#0f766e') + '">✍️<br>لکھیں</button><button data-a="img" style="' + tb('#0369a1') + '">🖼<br>تصویر</button><button data-a="paste" style="' + tb('#1d4ed8') + '">📋<br>پیسٹ</button><button data-a="bg" style="' + tb('#7c3aed') + '">🌈<br>پس منظر</button><button data-a="bd" style="' + tb('#9d174d') + '">🔲<br>بارڈر</button><button data-a="sz" style="' + tb('#475569') + '">📐<br>سائز</button></div>'
      + '<div style="display:flex;gap:5px"><button data-a="save" style="' + tb('#16a34a') + '">💾 محفوظ</button><button data-a="send" style="' + tb('#2563eb') + '">📤 بھیجیں</button><button data-a="dl" style="' + tb('#7c3aed') + '">⬇️ تصویر</button><button data-a="list" style="' + tb('#0f766e') + '">📂 میرے</button><button data-a="close" style="' + tb('#64748b') + '">✕ بند</button></div></div>';
    document.body.appendChild(ov);
    const $ = id => ov.querySelector('#' + id), cv = $('mkCv'), wrapEl = $('mkWrap'), ta = $('mkTa');
    $('mkName').value = D.name || '';
    const msg = t => { const m = $('mkMsg'); if (!m) return; m.textContent = t || ''; if (t) setTimeout(() => { if ($('mkMsg') && $('mkMsg').textContent === t) $('mkMsg').textContent = ''; }, 3500); };
    const item = id => D.items.find(i => i.id === id);
    const autoCol = () => (D.bg.t === 'img' || lum(D.bg.c1) < .6) ? '#ffffff' : '#0f172a';
    const lab = t => '<div style="font-size:14px;color:#475569;margin:6px 0 3px">' + t + '</div>';
    const chip = (a, t, on) => '<button data-c="' + a + '" style="border:0;border-radius:10px;padding:7px 10px;font:15px Noori,system-ui,sans-serif;background:' + (on ? '#2563eb' : '#e2e8f0') + ';color:' + (on ? '#fff' : '#0f172a') + '">' + t + '</button>';
    const sw = (a, c, on) => '<button data-c="' + a + '" aria-label="' + c + '" style="width:36px;height:36px;border-radius:50%;border:' + (on ? '3px solid #2563eb' : '2px solid #cbd5e1') + ';background:' + c + '"></button>';
    const tbB = (a, t, x) => '<button data-c="' + a + '" style="border:0;border-radius:9px;min-width:38px;height:38px;padding:0 7px;font:16px Noori,system-ui,sans-serif;background:#1e293b;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' + (x || '') + '">' + t + '</button>';
    const scale = () => res ? wrapEl.clientWidth / res.W : 1;

    async function draw() {
      if (busy) { again = true; return; } busy = true;
      try { do { again = false; res = await renderD(D, edit); cv.width = res.W; cv.height = res.H; cv.getContext('2d').drawImage(res.cv, 0, 0); } while (again); } catch (e) { msg('⚠️ پوسٹر بنانے میں مسئلہ'); }
      busy = false; fit(); ui();
    }
    function fit() { if (!res) return; const P = $('mkPrev'); if (!P) return; const s = Math.min((P.clientWidth - 16) / res.W, (P.clientHeight - 16) / res.H); if (s > 0) { wrapEl.style.width = Math.floor(res.W * s) + 'px'; wrapEl.style.height = Math.floor(res.H * s) + 'px'; } placeTa(); placeUi(); }
    /* منتخب چیز: ڈبہ + کونا + چھوٹی پٹی */
    function ui() {
      $('mkHint').style.display = (!D.items.length && edit == null) ? 'flex' : 'none';
      const it = item(sel), T = $('mkTb');
      if (!it || edit != null) { T.style.display = 'none'; T.dataset.k = ''; }
      else {
        const key = it.id + ':' + it.k + ':' + it.f + ':' + it.c + ':' + it.bg + ':' + (it.rb || 0);
        if (T.dataset.k !== key) {
          T.dataset.k = key;
          if (it.k === 'i') T.innerHTML = tbB('act:crop', '✂️ کاٹیں') + tbB('sh:rb', '🪄 پیچھا ہٹائیں') + (it.cr || it.rb ? tbB('act:orig', '↩️ اصل') : '') + tbB('act:up', '⬆️', 'font-size:14px') + tbB('act:dup', '📑') + tbB('act:del', '🗑', 'background:#b91c1c');
          else {
            const f = fmap(it.f);
            T.innerHTML = tbB('act:font', esc(f.n) + ' ▾', 'max-width:118px;font-family:' + esc(f.fam) + ';font-size:' + (f.en ? 15 : 17) + 'px') + tbB('act:szm', 'A−', 'font:bold 14px system-ui') + tbB('act:szp', 'A+', 'font:bold 17px system-ui')
              + tbB('sh:col', '<span style="display:inline-block;width:20px;height:20px;border-radius:50%;vertical-align:middle;border:2px solid #fff;background:' + esc(it.c || '#000') + '"></span>')
              + tbB('sh:tbg', '<span style="display:inline-block;width:22px;height:18px;border-radius:5px;vertical-align:middle;border:2px solid #fff;background:' + (it.bg ? esc(it.bg) : 'repeating-linear-gradient(45deg,#fff 0 4px,#cbd5e1 4px 8px)') + '"></span>')
              + tbB('act:edit', '✏️') + tbB('act:dup', '📑') + tbB('act:del', '🗑', 'background:#b91c1c');
          }
        }
        T.style.display = 'flex';
      }
      placeUi();
    }
    function placeUi() {
      const s = $('mkSel'), h = $('mkHd'), T = $('mkTb'), b = res && sel != null && res.boxes.find(z => z.id === sel);
      if (!b || edit != null) { s.style.display = 'none'; h.style.display = 'none'; if (edit == null) T.style.display = 'none'; return; }
      const p = 8; s.style.display = 'block'; s.style.left = ((b.x - p) / res.W * 100) + '%'; s.style.top = ((b.y - p) / res.H * 100) + '%'; s.style.width = ((b.w + 2 * p) / res.W * 100) + '%'; s.style.height = ((b.h + 2 * p) / res.H * 100) + '%';
      h.style.display = 'block'; h.style.left = ((b.x + b.w + p) / res.W * 100) + '%'; h.style.top = ((b.y + b.h + p) / res.H * 100) + '%';
      if (T.style.display === 'none') return;
      const P = $('mkPrev'), k = scale(), wl = wrapEl.offsetLeft, wt = wrapEl.offsetTop, tw = T.offsetWidth, th = T.offsetHeight;
      let top = wt + (b.y - p) * k - th - 8; if (top < 2) top = wt + (b.y + b.h + p) * k + 18; if (top + th > P.clientHeight - 2) top = Math.max(2, P.clientHeight - th - 2);
      let left = wl + (b.x + b.w / 2) * k - tw / 2; left = clamp(left, 4, Math.max(4, P.clientWidth - tw - 4));
      T.style.top = top + 'px'; T.style.left = left + 'px';
    }
    let ro = null; try { ro = new ResizeObserver(fit); ro.observe($('mkPrev')); } catch (e) {}
    const onPaste = e => pasteEv(e), onKey = e => keyEv(e);
    const close = () => { closed = true; if (ro) ro.disconnect(); document.removeEventListener('paste', onPaste); document.removeEventListener('keydown', onKey); ov.remove(); };

    /* لکھنا — پوسٹر پر ہی */
    function placeTa() {
      const it = item(edit); if (!it || !res) { ta.style.display = 'none'; return; }
      const k = scale(), f = fmap(it.f), rtl = ARW.test(it.t || '') || !it.t, mw = it.mw || .84;
      ta.style.display = 'block';
      ta.style.fontFamily = f.fam; ta.style.fontWeight = (f.en && !rtl) ? 'bold' : 'normal'; ta.style.fontSize = (it.s * k) + 'px'; ta.style.lineHeight = lhOf(f, rtl);
      ta.style.color = it.c || '#000'; ta.style.background = it.bg || 'rgba(255,255,255,0)'; ta.style.textAlign = it.al === 'r' ? 'right' : it.al === 'l' ? 'left' : 'center';
      ta.style.width = (mw * res.W * k) + 'px'; ta.style.left = ((it.x - mw / 2) * res.W * k) + 'px';
      ta.style.height = 'auto'; ta.style.height = Math.max(it.s * k * 1.3, ta.scrollHeight) + 'px';
      ta.style.top = (it.y * res.H * k - ta.offsetHeight / 2) + 'px';
    }
    function startEdit(id) {
      const it = item(id); if (!it || it.k !== 't') return;
      edit = id; sel = id; closeSheet(); ta.value = it.t || ''; draw(); placeTa();
      setTimeout(() => { try { ta.focus(); const n = ta.value.length; ta.setSelectionRange(n, n); } catch (e) {} placeTa(); }, 30);
    }
    function endEdit() {
      if (edit == null) return; const it = item(edit); edit = null; ta.style.display = 'none'; try { ta.blur(); } catch (e) {}
      if (it) { it.t = ta.value.replace(/\s+$/, ''); if (!it.t.trim()) { D.items = D.items.filter(z => z !== it); sel = null; } }
      draw();
    }
    ta.addEventListener('input', () => { const it = item(edit); if (it) { it.t = ta.value; placeTa(); } });
    ta.addEventListener('blur', () => { setTimeout(() => { if (edit != null && document.activeElement !== ta && !ov.querySelector('#pbtMkFont')) endEdit(); }, 120); });
    function addText(x, y, t) {
      const n = D.nid++, mw = clamp(2 * Math.min(x, 1 - x), .3, .84);
      D.items.push({ id: n, k: 't', t: t || '', f: (item(sel) && item(sel).k === 't' && item(sel).f) || 'noorik', s: 64, c: autoCol(), x, y, al: 'c', sh: 0, bg: '', mw });
      sel = n; startEdit(n); return n;
    }

    /* پوسٹر پر ٹچ: خالی جگہ = نئی لکھائی؛ چیز = چنیں / گھسیٹیں؛ چنی ہوئی لکھائی دوبارہ = لکھیں */
    const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * cv.width, y: (e.clientY - r.top) / r.height * cv.height }; };
    cv.addEventListener('pointerdown', e => {
      if (!res) return;
      if (edit != null) { endEdit(); drag = { skip: 1 }; return; }
      const p = pt(e); let hit = null;
      for (let i = res.boxes.length - 1; i >= 0; i--) { const b = res.boxes[i]; if (p.x >= b.x - 14 && p.x <= b.x + b.w + 14 && p.y >= b.y - 14 && p.y <= b.y + b.h + 14) { hit = b; break; } }
      if (hit) { const it = item(hit.id); drag = { id: hit.id, was: sel === hit.id, dx: p.x - it.x * res.W, dy: p.y - it.y * res.H, cx: e.clientX, cy: e.clientY, mv: 0 }; sel = hit.id; try { cv.setPointerCapture(e.pointerId); } catch (er) {} closeSheet(); ui(); }
      else drag = { none: 1, p, cx: e.clientX, cy: e.clientY, mv: 0 };
    });
    cv.addEventListener('pointermove', e => {
      if (!drag || drag.skip) return; if (Math.abs(e.clientX - drag.cx) + Math.abs(e.clientY - drag.cy) > 6) drag.mv = 1;
      if (!drag.id || !drag.mv) return; const p = pt(e), it = item(drag.id); if (!it) return;
      it.x = clamp((p.x - drag.dx) / res.W, 0, 1); it.y = clamp((p.y - drag.dy) / res.H, 0, 1); draw();
    });
    const up = () => {
      const d = drag; drag = null; if (!d || d.skip || d.mv) return;
      if (d.id) { const it = item(d.id); if (d.was && it && it.k === 't') startEdit(d.id); return; }
      if (sel != null || sheet) { sel = null; closeSheet(); ui(); return; }
      addText(clamp(d.p.x / res.W, .05, .95), clamp(d.p.y / res.H, .04, .96));
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { drag = null; });
    /* کونے سے چھوٹا بڑا */
    const hd = $('mkHd');
    hd.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation(); const it = item(sel); if (!it || !res) return;
      const r = cv.getBoundingClientRect(), cx = r.left + it.x * r.width, cy = r.top + it.y * r.height;
      rs = { it, cx, cy, d0: Math.max(10, Math.hypot(e.clientX - cx, e.clientY - cy)), s0: it.s, mw0: it.mw || .84, w0: it.w }; try { hd.setPointerCapture(e.pointerId); } catch (er) {}
    });
    hd.addEventListener('pointermove', e => {
      if (!rs) return; const q = Math.hypot(e.clientX - rs.cx, e.clientY - rs.cy) / rs.d0, it = rs.it;
      if (it.k === 'i') it.w = clamp(rs.w0 * q, .03, 1.6); else { it.s = clamp(Math.round(rs.s0 * q), 12, 420); it.mw = clamp(rs.mw0 * q, .15, 1); }
      draw();
    });
    const hdUp = () => { rs = null; }; hd.addEventListener('pointerup', hdUp); hd.addEventListener('pointercancel', hdUp);

    /* تصویر / اسکرین شاٹ */
    async function addImage(blob) {
      try {
        msg('⏳ تصویر لگ رہی ہے…');
        const src = await readImg(blob, 1400, blob.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', .9);
        const im = await loadImg(src), n = D.nid++, ar = im ? im.height / im.width : 1, S = SZ[D.sz] || SZ.p;
        const w = clamp(Math.min(.6, .6 * (S[1] / S[0]) / ar), .15, .6);
        D.items.push({ id: n, k: 'i', src, o: src, w, x: .5, y: .5 });
        sel = n; edit = null; closeSheet(); msg('✅ تصویر لگ گئی — انگلی سے جگہ، کونے سے سائز'); draw();
      } catch (er) { msg('⚠️ تصویر نہ کھل سکی'); }
    }
    function pickFile(cb) { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) cb(f); }; inp.click(); }
    async function pasteBtn() {
      try {
        if (!navigator.clipboard || !navigator.clipboard.read) throw new Error('x');
        const cs = await navigator.clipboard.read();
        for (const ci of cs) {
          const t = ci.types.find(z => /^image\//.test(z)); if (t) { await addImage(await ci.getType(t)); return; }
          if (ci.types.includes('text/plain')) { const s = await (await ci.getType('text/plain')).text(); if (s.trim()) { addText(.5, .5, s.trim()); return; } }
        }
        msg('📋 کاپی میں کچھ نہیں ملا');
      } catch (er) { msg('⚠️ پیسٹ کی اجازت نہیں ملی — «🖼 تصویر» سے فائل چنیں'); }
    }
    function pasteEv(e) {
      if (closed || edit != null || document.getElementById('pbtMkCrop')) return; const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') ) return;
      const cd = e.clipboardData; if (!cd) return;
      const f = Array.from(cd.items || []).find(i => i.kind === 'file' && /^image\//.test(i.type));
      if (f) { e.preventDefault(); const b = f.getAsFile(); if (b) addImage(b); return; }
      const s = cd.getData('text/plain'); if (s && s.trim()) { e.preventDefault(); addText(.5, .5, s.trim()); }
    }
    function keyEv(e) {
      if (closed) return;
      if (e.key === 'Escape') { if (edit != null) endEdit(); else { sel = null; closeSheet(); ui(); } return; }
      const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && sel != null) { e.preventDefault(); D.items = D.items.filter(z => z.id !== sel); sel = null; draw(); }
    }
    document.addEventListener('paste', onPaste); document.addEventListener('keydown', onKey);
    $('mkPrev').addEventListener('dragover', e => e.preventDefault());
    $('mkPrev').addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer && Array.from(e.dataTransfer.files || []).find(z => /^image\//.test(z.type)); if (f) addImage(f); });

    /* ✂️ کاٹنا (crop) */
    async function cropDlg(it) {
      if (!it.o) it.o = it.src; const im = await loadImg(it.o); if (!im) return;
      let r = Object.assign({ x: 0, y: 0, w: 1, h: 1 }, it.cr || {}), op = null;
      const L = document.createElement('div'); L.id = 'pbtMkCrop';
      L.style.cssText = 'position:absolute;inset:0;z-index:8;background:#0f172a;display:flex;flex-direction:column';
      const bs = c => 'flex:1;border:0;border-radius:12px;padding:11px 4px;font:16px Noori,system-ui,sans-serif;color:#fff;background:' + c;
      L.innerHTML = '<div style="color:#fff;padding:8px 12px;font-size:15px">✂️ کونے گھسیٹ کر جتنا حصہ رکھنا ہے وہ چنیں</div><div id="mkCa" style="flex:1;display:flex;align-items:center;justify-content:center;padding:14px;overflow:hidden"><div id="mkCb" style="position:relative;touch-action:none"><img src="' + it.o + '" style="display:block;width:100%;height:100%;pointer-events:none"><div id="mkCr" style="position:absolute;border:2px solid #facc15;box-shadow:0 0 0 2000px rgba(0,0,0,.55);touch-action:none;cursor:move"></div></div></div>'
        + '<div style="display:flex;gap:6px;padding:8px 10px 10px"><button data-k="ok" style="' + bs('#16a34a') + '">✔ کاٹ دیں</button><button data-k="all" style="' + bs('#475569') + '">↺ پوری</button><button data-k="no" style="' + bs('#64748b') + '">✕ رہنے دیں</button></div>';
      ov.appendChild(L);
      const A = L.querySelector('#mkCa'), Bx = L.querySelector('#mkCb'), Cr = L.querySelector('#mkCr');
      ['nw', 'ne', 'sw', 'se'].forEach(c => { const h = document.createElement('div'); h.dataset.h = c; h.style.cssText = 'position:absolute;width:26px;height:26px;margin:-13px;border-radius:50%;background:#facc15;border:3px solid #fff;touch-action:none;' + (c[0] === 'n' ? 'top:0;' : 'top:100%;') + (c[1] === 'w' ? 'left:0' : 'left:100%'); Cr.appendChild(h); });
      const sizeB = () => { const s = Math.min((A.clientWidth - 28) / im.width, (A.clientHeight - 28) / im.height); Bx.style.width = Math.floor(im.width * s) + 'px'; Bx.style.height = Math.floor(im.height * s) + 'px'; };
      const paint = () => { Cr.style.left = r.x * 100 + '%'; Cr.style.top = r.y * 100 + '%'; Cr.style.width = r.w * 100 + '%'; Cr.style.height = r.h * 100 + '%'; };
      sizeB(); paint(); setTimeout(() => { sizeB(); paint(); }, 50);
      Bx.addEventListener('pointerdown', e => { const h = e.target.dataset && e.target.dataset.h; if (!h && e.target !== Cr) return; e.preventDefault(); op = { h: h || 'mv', sx: e.clientX, sy: e.clientY, r0: Object.assign({}, r) }; try { Bx.setPointerCapture(e.pointerId); } catch (er) {} });
      Bx.addEventListener('pointermove', e => {
        if (!op) return; const bw = Bx.clientWidth, bh = Bx.clientHeight, dx = (e.clientX - op.sx) / bw, dy = (e.clientY - op.sy) / bh, o = op.r0, mn = .05;
        if (op.h === 'mv') { r.x = clamp(o.x + dx, 0, 1 - o.w); r.y = clamp(o.y + dy, 0, 1 - o.h); }
        else {
          let x1 = o.x, y1 = o.y, x2 = o.x + o.w, y2 = o.y + o.h;
          if (op.h[1] === 'w') x1 = clamp(o.x + dx, 0, x2 - mn); else x2 = clamp(x2 + dx, x1 + mn, 1);
          if (op.h[0] === 'n') y1 = clamp(o.y + dy, 0, y2 - mn); else y2 = clamp(y2 + dy, y1 + mn, 1);
          r = { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
        }
        paint();
      });
      Bx.addEventListener('pointerup', () => { op = null; });
      L.addEventListener('click', async e => {
        const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
        if (k === 'all') { r = { x: 0, y: 0, w: 1, h: 1 }; paint(); return; }
        L.remove(); if (k !== 'ok') return;
        const oc = it.cr || { w: 1 }, full = r.w > .995 && r.h > .995;
        it.w = clamp(it.w * r.w / (oc.w || 1), .03, 1.6); it.cr = full ? null : r; if (!it.cr) delete it.cr;
        msg('⏳ …'); await procImg(it); msg('✅ کٹ گئی'); draw();
      });
    }

    /* نیچے کا چھوٹا ڈبہ (پس منظر / بارڈر / سائز / رنگ) */
    function closeSheet() { sheet = ''; const s = $('mkSheet'); if (s) { s.style.display = 'none'; s.innerHTML = ''; } }
    function openSheet(k) { if (sheet === k) { closeSheet(); return; } sheet = k; renderSheet(); }
    function renderSheet() {
      const s = $('mkSheet'); if (!sheet) { closeSheet(); return; }
      const it = item(sel), hdr = t => '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px"><b style="flex:1;font-size:16px">' + t + '</b><button data-c="sh:x" style="border:0;background:#e2e8f0;border-radius:10px;padding:5px 12px;font:15px Noori,system-ui">✕</button></div>';
      let h = '';
      if (sheet === 'col' && it) h = hdr('🎨 لکھائی کا رنگ') + '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' + COLS.map(c => sw('col:' + c, c, (it.c || '').toLowerCase() === c)).join('') + '<input data-f="col" type="color" value="' + esc(it.c || '#000000') + '" style="width:44px;height:38px;border:0;background:none"></div>';
      else if (sheet === 'tbg' && it) h = hdr('🟦 لکھائی کے پیچھے رنگ') + '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' + chip('tbg:', '✕ بغیر', !it.bg) + COLS.map(c => sw('tbg:' + c, c, (it.bg || '').toLowerCase() === c)).join('') + '<input data-f="tbg" type="color" value="' + esc(it.bg || '#fef3c7') + '" style="width:44px;height:38px;border:0;background:none"></div>';
      else if (sheet === 'rb' && it) h = hdr('🪄 تصویر کا پیچھے والا ایک رنگ ہٹائیں') + '<div style="font-size:13px;color:#64748b;margin-bottom:6px">اسکرین شاٹ یا سادہ (ایک رنگ والے) پیچھے کے لیے — کم ہٹے تو «زیادہ» دبائیں</div><div style="display:flex;gap:6px;flex-wrap:wrap">' + chip('rb:1', 'ہلکا', it.rb === 1) + chip('rb:2', 'درمیانہ', it.rb === 2) + chip('rb:3', 'زیادہ', it.rb === 3) + chip('rb:0', '↩️ واپس لائیں', !it.rb) + '</div>';
      else if (sheet === 'bg') {
        const b = D.bg;
        h = hdr('🌈 پس منظر') + lab('سادہ رنگ') + '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' + COLS.map(c => sw('bgc:' + c, c, b.t === 'solid' && (b.c1 || '').toLowerCase() === c)).join('') + '<input data-g="c1" type="color" value="' + esc(b.c1 || '#ffffff') + '" style="width:44px;height:38px;border:0;background:none"></div>'
          + lab('رنگوں کا میل') + '<div style="display:flex;gap:6px;flex-wrap:wrap">' + PRE.map((p, i) => '<button data-c="pre:' + i + '" style="width:40px;height:40px;border-radius:10px;border:' + (b.t === 'grad' && b.c1 === p[0] && b.c2 === p[1] ? '3px solid #2563eb' : '2px solid #cbd5e1') + ';background:linear-gradient(180deg,' + p[0] + ',' + p[1] + ')"></button>').join('') + '</div>'
          + (b.t === 'grad' ? '<div style="display:flex;gap:5px;margin-top:6px;flex-wrap:wrap">' + chip('dir:v', '⬇️ اوپر سے نیچے', (b.dir || 'v') === 'v') + chip('dir:d', '↘️ ترچھا', b.dir === 'd') + chip('dir:h', '⬅️ دائیں بائیں', b.dir === 'h') + '</div>' : '')
          + lab('تصویر') + '<div style="display:flex;gap:6px;flex-wrap:wrap">' + chip('act:pickbg', b.t === 'img' && b.img ? '📷 دوسری تصویر' : '📷 اپنی تصویر لگائیں', b.t === 'img') + (b.img && b.t === 'img' ? chip('act:rmbg', '✕ تصویر ہٹائیں', 0) : '') + '</div>'
          + (b.t === 'img' && b.img ? lab('🌑 تصویر پر ہلکا اندھیرا: <b id="mkDv">' + (b.dim || 0) + '</b>') + '<input data-g="dim" type="range" min="0" max="80" value="' + (b.dim || 0) + '" style="width:100%">' : '');
      }
      else if (sheet === 'bd') {
        const b = D.bd;
        h = hdr('🔲 بارڈر (18)') + '<div id="mkBdG" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:6px">' + BORDERS.map(z => '<button data-c="bd:' + z[0] + '" style="border:' + ((b.t || 'none') === z[0] ? '3px solid #2563eb' : '1px solid #cbd5e1') + ';border-radius:10px;background:#fff;padding:3px 2px;font:12px Noori,system-ui;display:flex;flex-direction:column;align-items:center;gap:1px"><canvas data-bdt="' + z[0] + '" width="54" height="66" style="width:40px;height:49px"></canvas>' + z[1] + '</button>').join('') + '</div>'
          + lab('رنگ') + '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' + COLS.map(c => sw('bdc:' + c, c, (b.c || '').toLowerCase() === c)).join('') + '<input data-g="bdc" type="color" value="' + esc(b.c || '#0f172a') + '" style="width:44px;height:38px;border:0;background:none"></div>'
          + lab('موٹائی: <b id="mkBv">' + (b.w || 10) + '</b>') + '<input data-g="bdw" type="range" min="4" max="30" value="' + (b.w || 10) + '" style="width:100%">';
      }
      else if (sheet === 'sz') h = hdr('📐 پوسٹر کا سائز') + '<div style="display:flex;gap:5px;flex-wrap:wrap">' + Object.keys(SZ).map(k => chip('sz:' + k, SZ[k][2], D.sz === k)).join('') + '</div>' + lab('🆕 نیا') + chip('act:new', '🆕 سب ہٹا کر نیا خالی صفحہ', 0);
      else { closeSheet(); return; }
      s.innerHTML = h; s.style.display = 'block';
      if (sheet === 'bd') s.querySelectorAll('canvas[data-bdt]').forEach(c => { const x = c.getContext('2d'), k = c.width / 1080; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.save(); x.scale(k, k); drawBorder(x, 1080, 1320, { t: c.dataset.bdt, c: D.bd.c && lum(D.bd.c) < .9 ? D.bd.c : '#0f172a', w: 20 }); x.restore(); });
    }

    /* فونٹ چننا — ہر فونٹ کا نام اسی فونٹ میں */
    async function pickFont(cur, done) {
      msg('⏳ فونٹ لوڈ ہو رہے ہیں…'); await loadAll(); await prep(D); msg('');
      const L = document.createElement('div'); L.id = 'pbtMkFont'; L.style.cssText = 'position:absolute;inset:0;z-index:7;background:rgba(15,23,42,.6);display:flex;align-items:flex-end;justify-content:center';
      const row = f => '<div data-k="' + esc(f.k) + '" style="padding:10px 16px;border-bottom:1px solid #e2e8f0;font-family:' + esc(f.fam) + ';font-size:' + (f.en ? 22 : 28) + 'px;direction:' + (f.en ? 'ltr;text-align:left' : 'rtl') + ';background:' + (f.k === cur ? '#dbeafe' : '#fff') + '">' + (f.k === cur ? '✔ ' : '') + esc(f.n) + '</div>';
      L.innerHTML = '<div style="background:#fff;border-radius:18px 18px 0 0;width:100%;max-width:520px;max-height:72vh;overflow:auto"><div style="padding:10px 16px;font:bold 17px Noori,system-ui;background:#f1f5f9">🔤 فونٹ چنیں — نام اسی فونٹ میں لکھا ہے</div><div style="padding:6px 16px;font:14px Noori,system-ui;color:#64748b">اردو فونٹ</div>' + fonts().filter(f => !f.en).map(row).join('') + '<div style="padding:6px 16px;font:14px Noori,system-ui;color:#64748b">انگلش / ہندسے</div>' + fonts().filter(f => f.en).map(row).join('') + '<div data-k="" style="padding:12px;text-align:center;font:17px Noori,system-ui;color:#b91c1c">✕ بند</div></div>';
      ov.appendChild(L);
      L.addEventListener('click', e => { const r = e.target.closest('[data-k]'); if (!r && e.target !== L) return; L.remove(); if (r && r.dataset.k) done(r.dataset.k); });
    }

    /* بٹن */
    ov.addEventListener('click', async e => {
      const ab = e.target.closest('[data-a]'), b = e.target.closest('[data-c]');
      if (ab) { await bottom(ab.dataset.a); return; }
      if (!b || !ov.contains(b) || b.closest('#pbtMkFont,#pbtMkCrop')) return;
      const c = b.dataset.c, i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), it = item(sel);
      if (k === 'sh') { if (v === 'x') closeSheet(); else openSheet(v); return; }
      if (k === 'col' && it) { it.c = v; renderSheet(); draw(); return; }
      if (k === 'tbg' && it) { it.bg = v; renderSheet(); draw(); return; }
      if (k === 'rb' && it) { it.rb = +v; msg('⏳ …'); const r = await procImg(it); msg(+v ? (r && r.gone > .01 ? '✅ پیچھا ہٹ گیا' : '⚠️ کم ہٹا — «زیادہ» دبائیں') : '✅ اصل پیچھا واپس'); renderSheet(); draw(); return; }
      if (k === 'bgc') { D.bg.t = 'solid'; D.bg.c1 = v; renderSheet(); draw(); return; }
      if (k === 'pre') { D.bg.c1 = PRE[+v][0]; D.bg.c2 = PRE[+v][1]; D.bg.t = 'grad'; renderSheet(); draw(); return; }
      if (k === 'dir') { D.bg.dir = v; renderSheet(); draw(); return; }
      if (k === 'bd') { D.bd.t = v; if (v !== 'none' && D.bd.c && lum(D.bd.c) > .9 && lum(D.bg.c1) > .8 && D.bg.t !== 'img') D.bd.c = '#0f172a'; renderSheet(); draw(); return; }
      if (k === 'bdc') { D.bd.c = v; if (D.bd.t === 'none') D.bd.t = 'solid'; renderSheet(); draw(); return; }
      if (k === 'sz') { D.sz = v; renderSheet(); draw(); return; }
      if (k !== 'act') return;
      if (v === 'font' && it) { pickFont(it.f, fk => { it.f = fk; draw(); }); return; }
      if ((v === 'szm' || v === 'szp') && it) { it.s = clamp(Math.round(it.s * (v === 'szp' ? 1.12 : 1 / 1.12)), 12, 420); draw(); return; }
      if (v === 'edit' && it) { startEdit(it.id); return; }
      if (v === 'dup' && it) { const n = D.nid++, cp = JSON.parse(JSON.stringify(it)); cp.id = n; cp.y = clamp(cp.y + .06, 0, 1); cp.x = clamp(cp.x + .03, 0, 1); D.items.push(cp); sel = n; draw(); return; }
      if (v === 'del' && it) { D.items = D.items.filter(z => z.id !== sel); sel = null; closeSheet(); draw(); return; }
      if (v === 'up' && it) { D.items = D.items.filter(z => z !== it).concat([it]); draw(); msg('⬆️ سب سے اوپر'); return; }
      if (v === 'crop' && it && it.k === 'i') { closeSheet(); cropDlg(it); return; }
      if (v === 'orig' && it && it.k === 'i') { delete it.cr; it.rb = 0; await procImg(it); closeSheet(); draw(); return; }
      if (v === 'pickbg') { pickFile(async f => { try { msg('⏳ تصویر لگ رہی ہے…'); D.bg.img = await readImg(f, 1600, 'image/jpeg', .85); D.bg.t = 'img'; msg(''); renderSheet(); draw(); } catch (er) { msg('⚠️ تصویر نہ کھل سکی'); } }); return; }
      if (v === 'rmbg') { D.bg.img = ''; D.bg.t = 'solid'; renderSheet(); draw(); return; }
      if (v === 'new') { if (D.items.length && !confirm('موجودہ پوسٹر ہٹا کر نیا خالی صفحہ شروع کریں؟ (محفوظ نہ کیا ہو تو ضائع ہو جائے گا)')) return; D = newD(); sel = null; edit = null; $('mkName').value = ''; closeSheet(); draw(); return; }
    });
    ov.addEventListener('input', e => {
      const t = e.target, f = t.dataset.f, g = t.dataset.g, it = item(sel);
      if (g) {
        if (g === 'dim') { D.bg.dim = +t.value; const s = $('mkDv'); if (s) s.textContent = t.value; }
        else if (g === 'bdw') { D.bd.w = +t.value; const s = $('mkBv'); if (s) s.textContent = t.value; }
        else if (g === 'bdc') { D.bd.c = t.value; if (D.bd.t === 'none') D.bd.t = 'solid'; }
        else if (g === 'c1') { D.bg.t = 'solid'; D.bg.c1 = t.value; }
        draw(); return;
      }
      if (!f || !it) return;
      if (f === 'col') it.c = t.value; else if (f === 'tbg') it.bg = t.value;
      draw();
    });
    async function bottom(a) {
      if (a !== 'close' && edit != null) endEdit();
      D.name = ($('mkName').value || '').trim();
      if (a === 'close') { close(); return; }
      if (a === 'write') { const S = SZ[D.sz] || SZ.p; let y = .5; for (let tries = 0; tries < 8 && res && res.boxes.some(b => Math.abs(b.y + b.h / 2 - y * S[1]) < 80); tries++) y = clamp(y + .1, .08, .92); sel = null; addText(.5, y); return; }
      if (a === 'img') { pickFile(addImage); return; }
      if (a === 'paste') { pasteBtn(); return; }
      if (a === 'bg' || a === 'bd' || a === 'sz') { openSheet(a); return; }
      if (a === 'list') { openList(); return; }
      if (a === 'send') { shareDlg(D, ov); return; }
      if (a === 'dl') { msg('⏳ …'); const bl = await toBlob(D); if (bl) { download(bl, fname(D)); msg('✅ تصویر فون میں محفوظ'); } else msg('⚠️ تصویر نہ بن سکی'); return; }
      if (a === 'save') {
        msg('⏳ محفوظ ہو رہا ہے…');
        try {
          const first = D.items.find(z => z.k === 't' && String(z.t || '').trim());
          if (!D.name) { D.name = first ? String(first.t).replace(/\s+/g, ' ').slice(0, 24) : 'پوسٹر'; $('mkName').value = D.name; }
          const r = await renderD(D), tc = document.createElement('canvas'), s = 300 / r.W; tc.width = 300; tc.height = Math.round(r.H * s); tc.getContext('2d').drawImage(r.cv, 0, 0, tc.width, tc.height);
          if (!D.id) D.id = Date.now();
          const ok = await dbPut({ id: D.id, name: D.name, ts: Date.now(), d: JSON.parse(JSON.stringify(D)), th: tc.toDataURL('image/jpeg', .7) });
          msg(ok ? '✅ محفوظ — «میرے پوسٹر» میں ملے گا' : '⚠️ محفوظ نہ ہو سکا'); refreshCount();
        } catch (er) { msg('⚠️ محفوظ نہ ہو سکا'); }
      }
    }
    draw();
    loadAll().then(() => { if (!closed) draw(); });
    ov._pm = { get D() { return D; }, get sel() { return sel; }, get edit() { return edit; }, addImage, draw, close };
    return ov;
  }

  /* ---------- میرے محفوظ پوسٹر ---------- */
  async function openList() {
    const old = document.getElementById('pbtMkList'); if (old) old.remove();
    const L = document.createElement('div'); L.id = 'pbtMkList';
    L.style.cssText = 'position:fixed;inset:0;z-index:2147483641;background:#0f172a;display:flex;flex-direction:column;direction:rtl;font-family:Noori,system-ui,sans-serif;color:#0f172a';
    const bs = bg => 'border:0;border-radius:10px;padding:7px 10px;font:15px Noori,system-ui,sans-serif;color:#fff;background:' + bg;
    L.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:10px;background:#1e293b;color:#fff"><b style="flex:1;font-size:18px">📂 میرے محفوظ پوسٹر</b><button data-c="new" style="' + bs('#16a34a') + '">✨ نیا</button><button data-c="close" style="' + bs('#64748b') + '">✕ بند</button></div><div id="mkLs" style="flex:1;overflow:auto;padding:10px;display:grid;grid-template-columns:repeat(2,1fr);gap:10px;align-content:start"><div style="grid-column:1/-1;color:#cbd5e1;text-align:center;padding:20px">⏳ …</div></div>';
    document.body.appendChild(L);
    let recs = (await dbAll()).sort((a, b) => b.ts - a.ts);
    const paint = () => {
      L.querySelector('#mkLs').innerHTML = recs.length ? recs.map(r => '<div style="background:#fff;border-radius:14px;padding:8px;display:flex;flex-direction:column;gap:6px"><img src="' + esc(r.th) + '" style="width:100%;border-radius:10px;background:#e2e8f0"><b style="font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(r.name) + '</b><div style="font-size:12px;color:#64748b">' + new Date(r.ts).toLocaleDateString('en-GB') + '</div><div style="display:flex;gap:5px"><button data-c="open:' + r.id + '" style="' + bs('#2563eb') + ';flex:1">✏️ کھولیں</button><button data-c="share:' + r.id + '" style="' + bs('#16a34a') + ';flex:1">📤</button><button data-c="del:' + r.id + '" style="' + bs('#b91c1c') + '">🗑</button></div></div>').join('')
        : '<div style="grid-column:1/-1;color:#cbd5e1;text-align:center;padding:30px;font-size:17px">ابھی کوئی پوسٹر محفوظ نہیں — «✨ نیا» دبا کر بنائیں</div>';
    };
    paint();
    L.addEventListener('click', async e => {
      const b = e.target.closest('[data-c]'); if (!b) return; const c = b.dataset.c, i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = i < 0 ? '' : c.slice(i + 1), r = recs.find(z => String(z.id) === v);
      if (k === 'close') { L.remove(); return; }
      if (k === 'new') { L.remove(); open(); return; }
      if (k === 'open' && r) { L.remove(); open(r.d); return; }
      if (k === 'share' && r) { shareDlg(r.d, L); return; }
      if (k === 'del' && r) { if (!confirm('یہ پوسٹر ہمیشہ کے لیے ہٹا دیں؟')) return; await dbDel(r.id); recs = recs.filter(z => z !== r); paint(); refreshCount(); }
    });
    return L;
  }

  /* ---------- پروموشن والے صفحے پر بٹن ---------- */
  const PROMO = /پروموشن|پرموشن|promotion|promo/i;
  function barEl() {
    const d = document.createElement('div'); d.id = 'pbtMkBar';
    d.style.cssText = 'margin:10px 0;padding:12px;border-radius:16px;background:linear-gradient(135deg,#7c3aed,#2563eb);color:#fff;direction:rtl;box-shadow:0 4px 14px rgba(0,0,0,.18)';
    const bt = bg => 'border:0;border-radius:12px;padding:10px 14px;font:inherit;font-size:16px;color:#fff;background:' + bg;
    d.innerHTML = '<div style="font-size:18px;font-weight:bold;margin-bottom:4px">🖼 اپنا پوسٹر خود بنائیں</div><div style="font-size:14px;opacity:.92;margin-bottom:8px">خالی صفحہ — جہاں دبائیں وہیں لکھیں؛ تصویر / اسکرین شاٹ، پس منظر، بارڈر؛ محفوظ کریں اور گروپ یا کسی فرد کو بھیجیں</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button data-mk="new" style="' + bt('#16a34a') + '">✨ نیا پوسٹر بنائیں</button><button data-mk="list" style="' + bt('rgba(255,255,255,.22)') + '">📂 میرے محفوظ پوسٹر <span id="pbtMkCnt"></span></button></div>';
    d.addEventListener('click', e => { const b = e.target.closest('[data-mk]'); if (!b) return; e.stopPropagation(); if (b.dataset.mk === 'new') open(); else openList(); });
    return d;
  }
  const vis = el => !!(el && el.isConnected && el.getClientRects().length && el.offsetWidth > 0);
  function scan() {
    const cur = document.getElementById('pbtMkBar'); if (cur && vis(cur)) return;
    let host = null, before = null;
    const cands = Array.from(document.querySelectorAll('[id*="promo" i],[class*="promo" i]')).filter(el => vis(el) && el.offsetWidth > 200 && !el.closest('#pbtMk,#pbtMkList,#pbtPEd') && !/^(BUTTON|A|INPUT|SPAN|LABEL)$/.test(el.tagName));
    if (cands.length) { host = cands[0]; before = host.firstChild; }
    else {
      const hs = Array.from(document.querySelectorAll('h1,h2,h3,h4,.title,.ttl,.page-title,.pgt,[role="heading"]')).filter(el => vis(el) && !el.closest('#pbtMk,#pbtMkList,#pbtPEd,#pbtMkBar') && PROMO.test(el.textContent || '') && (el.textContent || '').trim().length < 50);
      if (hs.length && hs[0].parentElement) { host = hs[0].parentElement; before = hs[0].nextSibling; }
    }
    if (!host) return;
    if (cur) cur.remove();
    host.insertBefore(barEl(), before); refreshCount();
  }
  function mount(el) { if (!el) return; const c = document.getElementById('pbtMkBar'); if (c) c.remove(); el.appendChild(barEl()); refreshCount(); }
  let tm = null; const sched = () => { clearTimeout(tm); tm = setTimeout(() => { try { scan(); } catch (e) {} }, 350); };
  try { new MutationObserver(sched).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  document.addEventListener('DOMContentLoaded', sched); setInterval(sched, 3000); sched();
  window.PBTPosterMake = { open, list: openList, mount, scan };
})();
