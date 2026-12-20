/* HD#460 (مالک کا حکم): «اپنا پوسٹر خود بنائیں» — خالی صفحے سے پوسٹر بنانے کا اسٹوڈیو (پروموشن والے صفحے پر)
   عنوان / کئی لکھائیاں (فونٹ، سائز، رنگ، پس منظر، جگہ) / تصویر یا لوگو / پس منظر (رنگ، میل، اپنی تصویر) / بارڈر / سائز،
   محفوظ کرنا (فون میں، «میرے پوسٹر») اور بھیجنا (واٹس ایپ گروپ یا فرد — شیئر مینیو سے)۔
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
  const BORDERS = [['none', 'بغیر'], ['solid', 'سیدھی'], ['double', 'دوہری'], ['dashed', 'ڈیش'], ['dotted', 'نقطے'], ['ornate', 'سجاوٹی'], ['thick', 'موٹی گول']];
  const PRE = [['#0f766e', '#14532d'], ['#1d4ed8', '#0c1a4b'], ['#7c3aed', '#3b0764'], ['#be123c', '#4c0519'], ['#f59e0b', '#b45309'], ['#0ea5e9', '#0369a1'], ['#111827', '#374151'], ['#ffffff', '#e2e8f0'], ['#fde68a', '#fb923c'], ['#16a34a', '#bbf7d0'], ['#f472b6', '#9d174d'], ['#064e3b', '#facc15']];
  const newD = () => ({ v: 1, sz: 'p', name: '', bg: { t: 'grad', c1: '#0f766e', c2: '#14532d', dir: 'v', img: '', dim: 0 }, bd: { t: 'none', c: '#ffffff', w: 10 }, nid: 3,
    items: [{ id: 1, k: 't', t: 'عنوان یہاں لکھیں', f: 'noorik', s: 110, c: '#ffffff', x: .5, y: .15, al: 'c', sh: 1, bg: '', mw: .84 },
            { id: 2, k: 't', t: 'تفصیل یہاں لکھیں', f: 'noorik', s: 60, c: '#fef3c7', x: .5, y: .5, al: 'c', sh: 0, bg: '', mw: .84 }] });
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
      fr.onload = () => { const im = new Image(); im.onerror = () => rej(new Error('img')); im.onload = () => { const s = Math.min(1, maxPx / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL(type, q)); }; im.src = fr.result; };
      fr.readAsDataURL(file);
    });
  }
  function pathRR(x, X, Y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function rr(x, c, X, Y, w, h, r) { pathRR(x, X, Y, w, h, r); x.fillStyle = c; x.fill(); }
  function drawBorder(x, W, H, b) {
    if (!b || !b.t || b.t === 'none') return;
    const col = b.c || '#ffffff', w = b.w || 10, m = 24;
    x.save(); x.strokeStyle = col; x.fillStyle = col; x.lineJoin = 'round';
    const rect = (i, lw, r) => { x.lineWidth = lw; pathRR(x, m + i, m + i, W - 2 * (m + i), H - 2 * (m + i), r); x.stroke(); };
    if (b.t === 'solid') rect(w / 2, w, 30);
    else if (b.t === 'double') { rect(w * .25, w * .5, 32); rect(w * 1.5, w * .5, 22); }
    else if (b.t === 'dashed') { x.setLineDash([w * 3, w * 1.6]); rect(w / 2, w, 30); }
    else if (b.t === 'dotted') { x.lineCap = 'round'; x.setLineDash([0, w * 1.9]); rect(w / 2, w, 30); }
    else if (b.t === 'thick') { rect(w, w * 2, 52); x.globalAlpha = .7; rect(w * 2.6, Math.max(2, w * .3), 38); }
    else if (b.t === 'ornate') {
      rect(w * .2, w * .4, 30); rect(w * 1.7, w * .4, 22);
      const o = m + w * 1.7;
      [[o, o], [W - o, o], [o, H - o], [W - o, H - o]].forEach(p => { x.beginPath(); x.arc(p[0], p[1], w * 1.5, 0, 7); x.fill(); });
      [[W / 2, o], [W / 2, H - o], [o, H / 2], [W - o, H / 2]].forEach(p => { x.save(); x.translate(p[0], p[1]); x.rotate(Math.PI / 4); x.fillRect(-w * .9, -w * .9, w * 1.8, w * 1.8); x.restore(); });
    }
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
  async function renderD(D) {
    await prep(D);
    const S = SZ[D.sz] || SZ.p, W = S[0], H = S[1], cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), b = D.bg || {}, boxes = [];
    let drew = false;
    if (b.t === 'img' && b.img) { const im = await loadImg(b.img); if (im) { const s = Math.max(W / im.width, H / im.height); x.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s); drew = true; } }
    if (!drew) {
      if (b.t === 'solid' || (b.t === 'img')) { x.fillStyle = b.c1 || '#0f766e'; x.fillRect(0, 0, W, H); }
      else { const g = b.dir === 'h' ? x.createLinearGradient(0, 0, W, 0) : b.dir === 'd' ? x.createLinearGradient(0, 0, W, H) : x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, b.c1 || '#0f766e'); g.addColorStop(1, b.c2 || '#14532d'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    }
    if (b.dim > 0 && b.t === 'img') { x.fillStyle = 'rgba(0,0,0,' + (b.dim / 100) + ')'; x.fillRect(0, 0, W, H); }
    for (const it of D.items) {
      const cx = it.x * W, cy = it.y * H;
      if (it.k === 'i') {
        const im = await loadImg(it.src); if (!im) continue;
        const iw = it.w * W, ih = iw * im.height / im.width; x.drawImage(im, cx - iw / 2, cy - ih / 2, iw, ih); boxes.push({ id: it.id, x: cx - iw / 2, y: cy - ih / 2, w: iw, h: ih }); continue;
      }
      const f = fmap(it.f), rtl = ARW.test(it.t || ''), font = (f.en && !rtl ? 'bold ' : '') + it.s + 'px ' + f.fam;
      x.font = font; x.direction = rtl ? 'rtl' : 'ltr';
      const lines = wrap(x, it.t, W * (it.mw || .84)), lh = it.s * (f.en && !rtl ? 1.3 : 1.65), ws = lines.map(l => x.measureText(l).width), bw = Math.max(40, ...ws), bh = lines.length * lh, x0 = cx - bw / 2, y0 = cy - bh / 2;
      if (it.bg) rr(x, it.bg, x0 - 28, y0 - 10, bw + 56, bh + 20, 28);
      x.save(); x.font = font; x.direction = rtl ? 'rtl' : 'ltr'; x.fillStyle = it.c || '#fff'; x.textBaseline = 'middle';
      if (it.sh) { x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 12; x.shadowOffsetY = 4; }
      lines.forEach((l, i) => { const al = it.al || 'c'; x.textAlign = al === 'r' ? 'right' : al === 'l' ? 'left' : 'center'; x.fillText(l, al === 'r' ? x0 + bw : al === 'l' ? x0 : cx, y0 + lh * (i + .5)); });
      x.restore();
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
  function shareDlg(D, parent) {
    const bp = toBlob(D), L = document.createElement('div'), bs = c => 'border:0;border-radius:12px;padding:12px;font:17px Noori,system-ui,sans-serif;color:#fff;background:' + c;
    L.style.cssText = 'position:absolute;inset:0;z-index:9;background:rgba(15,23,42,.65);display:flex;align-items:flex-end;justify-content:center';
    L.innerHTML = '<div style="background:#fff;border-radius:18px 18px 0 0;width:100%;max-width:520px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;direction:rtl"><b style="font-size:18px">📤 پوسٹر بھیجیں</b><div style="font-size:14px;color:#475569">ساتھ لکھنے کا پیغام (چاہیں تو):</div><textarea rows="2" style="width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:8px;font:17px Noori,system-ui,sans-serif;direction:rtl"></textarea>'
      + '<button data-s="share" style="' + bs('#16a34a') + '">📤 واٹس ایپ / دوسری ایپ میں بھیجیں — گروپ یا فرد خود چنیں</button><button data-s="copy" style="' + bs('#2563eb') + '">📋 تصویر کاپی کریں (پھر چیٹ میں پیسٹ)</button><button data-s="save" style="' + bs('#7c3aed') + '">⬇️ فون میں محفوظ کریں</button><button data-s="close" style="' + bs('#64748b') + '">✕ بند</button><div data-s-note style="font-size:14px;color:#b45309;min-height:18px"></div></div>';
    parent.appendChild(L);
    const note = t => { const n = L.querySelector('[data-s-note]'); if (n) n.textContent = t || ''; };
    L.addEventListener('click', async e => {
      if (e.target === L) { L.remove(); return; }
      const b = e.target.closest('[data-s]'); if (!b) return; const a = b.dataset.s;
      if (a === 'close') { L.remove(); return; }
      const blob = await bp; if (!blob) { note('⚠️ تصویر نہ بن سکی'); return; }
      const name = fname(D), file = new File([blob], name, { type: blob.type }), cap = (L.querySelector('textarea').value || '').trim();
      if (a === 'save') { download(blob, name); note('✅ تصویر فون میں محفوظ ہو گئی'); return; }
      if (a === 'copy') { try { await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]); note('✅ کاپی ہو گئی — اب واٹس ایپ چیٹ میں پیسٹ کر دیں'); } catch (er) { note('⚠️ کاپی نہ ہو سکی — «فون میں محفوظ» دبا کر بھیج دیں'); } return; }
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share(cap ? { files: [file], text: cap } : { files: [file] }); L.remove(); } catch (er) { if (!er || er.name !== 'AbortError') note('⚠️ شیئر نہ ہو سکا — «فون میں محفوظ» دبا کر واٹس ایپ سے بھیج دیں'); }
      } else { download(blob, name); note('اس فون میں براہ راست شیئر نہیں — تصویر محفوظ کر دی، واٹس ایپ سے خود بھیج دیں'); }
    });
  }

  /* ---------- ایڈیٹر ---------- */
  function open(D0) {
    const old = document.getElementById('pbtMk'); if (old) old.remove();
    let D = D0 ? JSON.parse(JSON.stringify(D0)) : newD();
    let sel = D.items.length ? D.items[0].id : null, tab = 'text', res = null, busy = false, again = false, closed = false, drag = null;
    const ov = document.createElement('div'); ov.id = 'pbtMk';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483640;background:#0f172a;display:flex;flex-direction:column;direction:rtl;font-family:Noori,system-ui,sans-serif;color:#0f172a';
    const bs = bg => 'flex:1;min-width:70px;border:0;border-radius:12px;padding:9px 4px;font:15px Noori,system-ui,sans-serif;color:#fff;background:' + bg;
    ov.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:#1e293b;color:#fff"><b style="font-size:17px;white-space:nowrap">🖼 پوسٹر بنائیں</b><input id="mkName" placeholder="پوسٹر کا نام" style="flex:1;min-width:0;border:0;border-radius:8px;padding:6px 8px;font:15px Noori,system-ui,sans-serif;direction:rtl"><span id="mkMsg" style="font-size:12px;color:#fde68a;max-width:34%"></span></div>'
      + '<div id="mkPrev" style="flex:1;min-height:110px;display:flex;align-items:center;justify-content:center;padding:8px;overflow:hidden"><div id="mkWrap" style="position:relative;width:100px;height:100px"><canvas id="mkCv" style="width:100%;height:100%;display:block;border-radius:8px;background:#334155;touch-action:none"></canvas><div id="mkSel" style="position:absolute;border:3px dashed #f59e0b;background:rgba(245,158,11,.12);border-radius:6px;pointer-events:none;display:none"></div></div></div>'
      + '<div style="background:#f8fafc;border-radius:18px 18px 0 0;max-height:46vh;display:flex;flex-direction:column"><div id="mkTabs" style="display:flex;gap:5px;padding:8px 10px 0;flex-wrap:wrap"></div><div id="mkPanel" style="overflow:auto;padding:6px 12px;flex:1"></div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:6px;padding:6px 10px 10px;border-top:1px solid #e2e8f0"><button data-a="save" style="' + bs('#16a34a') + '">💾 محفوظ</button><button data-a="send" style="' + bs('#2563eb') + '">📤 بھیجیں</button><button data-a="dl" style="' + bs('#7c3aed') + '">⬇️ تصویر</button><button data-a="list" style="' + bs('#0f766e') + '">📂 میرے پوسٹر</button><button data-a="close" style="' + bs('#64748b') + '">✕ بند</button></div></div>';
    document.body.appendChild(ov);
    const $ = id => ov.querySelector('#' + id), cv = $('mkCv'), wrapEl = $('mkWrap');
    $('mkName').value = D.name || '';
    const msg = t => { const m = $('mkMsg'); if (!m) return; m.textContent = t || ''; if (t) setTimeout(() => { if ($('mkMsg') && $('mkMsg').textContent === t) $('mkMsg').textContent = ''; }, 3500); };
    const item = id => D.items.find(i => i.id === id);
    const autoCol = () => (D.bg.t === 'img' || lum(D.bg.c1) < .6) ? '#ffffff' : '#0f172a';
    const lab = t => '<div style="font-size:14px;color:#475569;margin:7px 0 3px">' + t + '</div>';
    const chip = (a, t, on) => '<button data-c="' + a + '" style="border:0;border-radius:10px;padding:7px 10px;font:15px Noori,system-ui,sans-serif;background:' + (on ? '#2563eb' : '#e2e8f0') + ';color:' + (on ? '#fff' : '#0f172a') + '">' + t + '</button>';
    const inpS = 'width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:8px;font:17px Noori,system-ui,sans-serif;direction:rtl';
    const sq = () => 'border:0;border-radius:10px;width:44px;height:40px;font:24px system-ui;background:#e2e8f0';
    const colIn = (f, v, a) => '<input ' + (a || 'data-f') + '="' + f + '" type="color" value="' + esc(v) + '" style="width:100%;height:38px;border:0;border-radius:10px;background:none">';

    async function draw() {
      if (busy) { again = true; return; } busy = true;
      try { do { again = false; res = await renderD(D); cv.width = res.W; cv.height = res.H; cv.getContext('2d').drawImage(res.cv, 0, 0); } while (again); } catch (e) { msg('⚠️ پوسٹر بنانے میں مسئلہ'); }
      busy = false; fit(); markSel();
    }
    function fit() { if (!res) return; const P = $('mkPrev'); if (!P) return; const s = Math.min((P.clientWidth - 16) / res.W, (P.clientHeight - 16) / res.H); if (s > 0) { wrapEl.style.width = Math.floor(res.W * s) + 'px'; wrapEl.style.height = Math.floor(res.H * s) + 'px'; } }
    function markSel() {
      const s = $('mkSel'); if (!s || !res) return; const b = sel != null && res.boxes.find(z => z.id === sel); if (!b) { s.style.display = 'none'; return; }
      const p = 8; s.style.display = 'block'; s.style.left = ((b.x - p) / res.W * 100) + '%'; s.style.top = ((b.y - p) / res.H * 100) + '%'; s.style.width = ((b.w + 2 * p) / res.W * 100) + '%'; s.style.height = ((b.h + 2 * p) / res.H * 100) + '%';
    }
    let ro = null; try { ro = new ResizeObserver(fit); ro.observe($('mkPrev')); } catch (e) {}
    const close = () => { closed = true; if (ro) ro.disconnect(); ov.remove(); };

    /* پوسٹر پر ٹچ / گھسیٹنا */
    const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * cv.width, y: (e.clientY - r.top) / r.height * cv.height }; };
    cv.addEventListener('pointerdown', e => {
      if (!res) return; const p = pt(e); let hit = null;
      for (let i = res.boxes.length - 1; i >= 0; i--) { const b = res.boxes[i]; if (p.x >= b.x - 14 && p.x <= b.x + b.w + 14 && p.y >= b.y - 14 && p.y <= b.y + b.h + 14) { hit = b; break; } }
      if (hit) { sel = hit.id; const it = item(sel); drag = { dx: p.x - it.x * res.W, dy: p.y - it.y * res.H }; try { cv.setPointerCapture(e.pointerId); } catch (er) {} tab = 'text'; }
      else { sel = null; drag = null; }
      markSel(); renderPanel();
    });
    cv.addEventListener('pointermove', e => { if (!drag || sel == null) return; const p = pt(e), it = item(sel); if (!it) return; it.x = clamp((p.x - drag.dx) / res.W, 0, 1); it.y = clamp((p.y - drag.dy) / res.H, 0, 1); draw(); });
    const up = () => { drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

    /* پینل */
    function renderTabs() { $('mkTabs').innerHTML = chip('tab:text', '✏️ لکھائی', tab === 'text') + chip('tab:bg', '🌈 پس منظر', tab === 'bg') + chip('tab:bd', '🖼 بارڈر', tab === 'bd') + chip('tab:sz', '📐 سائز / نیا', tab === 'sz'); }
    function renderPanel() { renderTabs(); const p = $('mkPanel'); p.innerHTML = tab === 'bg' ? bgHtml() : tab === 'bd' ? bdHtml() : tab === 'sz' ? szHtml() : textHtml(); }
    function textHtml() {
      let h = '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">' + D.items.map(it => chip('pick:' + it.id, it.k === 'i' ? '🖼 تصویر' : (esc(String(it.t || '').replace(/\n/g, ' ').slice(0, 9)) || '(خالی)'), it.id === sel)).join('') + chip('add:t', '➕ لکھائی', 0) + chip('add:i', '➕ تصویر / لوگو', 0) + '</div>';
      const it = item(sel);
      if (!it) return h + '<div style="padding:14px;text-align:center;color:#475569;font-size:16px">👆 پوسٹر پر کسی لکھائی کو دبائیں (انگلی سے گھسیٹ کر جگہ بدلیں) یا ➕ دبا کر نئی لکھائی ڈالیں</div>';
      if (it.k === 'i') h += lab('📏 تصویر کا سائز: <b id="mkSv">' + Math.round(it.w * 100) + '%</b>') + '<input data-f="iw" type="range" min="5" max="100" value="' + Math.round(it.w * 100) + '" style="width:100%">';
      else {
        const f = fmap(it.f);
        h += lab('📝 عبارت') + '<textarea data-f="text" rows="3" style="' + inpS + '">' + esc(it.t) + '</textarea>';
        h += lab('🔤 فونٹ') + '<button data-c="act:font" style="' + inpS + ';text-align:right;background:#fff;font-family:' + esc(f.fam) + ';font-size:22px">' + esc(f.n) + ' ▾</button>';
        h += lab('🔠 سائز: <b id="mkSv">' + it.s + '</b>') + '<div style="display:flex;gap:6px;align-items:center"><button data-c="act:szm" style="' + sq() + '">−</button><input data-f="size" type="range" min="16" max="260" value="' + it.s + '" style="flex:1"><button data-c="act:szp" style="' + sq() + '">+</button></div>';
        h += lab('↔️ لکھائی کی چوڑائی: <b id="mkWv">' + Math.round((it.mw || .84) * 100) + '%</b>') + '<input data-f="mw" type="range" min="25" max="100" value="' + Math.round((it.mw || .84) * 100) + '" style="width:100%">';
        h += lab('🎨 لکھائی کا رنگ') + colIn('col', it.c || '#ffffff');
        h += lab('🟦 لکھائی کا بیک گراؤنڈ') + '<div style="display:flex;gap:8px;align-items:center"><label style="display:flex;gap:6px;align-items:center;font-size:16px"><input data-f="bgon" type="checkbox" ' + (it.bg ? 'checked' : '') + '> لگائیں</label><input data-f="bg" type="color" value="' + esc(it.bg || '#fef3c7') + '" style="flex:1;height:38px;border:0;border-radius:10px;background:none"></div>';
        h += lab('↕️ ترتیب') + '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">' + chip('al:r', 'دائیں', it.al === 'r') + chip('al:c', 'درمیان', !it.al || it.al === 'c') + chip('al:l', 'بائیں', it.al === 'l') + '<label style="display:flex;gap:5px;align-items:center;font-size:15px"><input data-f="sh" type="checkbox" ' + (it.sh ? 'checked' : '') + '> سایہ</label></div>';
      }
      h += lab('📍 جگہ') + '<div style="display:flex;gap:6px;flex-wrap:wrap">' + chip('mv:u', '⬆️', 0) + chip('mv:d', '⬇️', 0) + chip('mv:r', '➡️', 0) + chip('mv:l', '⬅️', 0) + chip('mv:c', '🎯 درمیان', 0) + chip('act:dup', '📑 نقل', 0) + chip('act:del', '🗑 ہٹائیں', 0) + '</div>';
      return h;
    }
    function bgHtml() {
      const b = D.bg;
      let h = lab('🌈 پس منظر کی قسم') + '<div style="display:flex;gap:5px;flex-wrap:wrap">' + chip('bgt:grad', 'رنگوں کا میل', b.t === 'grad') + chip('bgt:solid', 'سادہ رنگ', b.t === 'solid') + chip('bgt:img', '📷 اپنی تصویر', b.t === 'img') + '</div>';
      if (b.t === 'img') {
        h += '<div style="display:flex;gap:6px;margin-top:8px">' + chip('act:pickbg', b.img ? '📷 دوسری تصویر چنیں' : '📷 تصویر چنیں', 0) + (b.img ? chip('act:rmbg', '✕ تصویر ہٹائیں', 0) : '') + '</div><input id="mkFileBg" data-file="bg" type="file" accept="image/*" style="display:none">';
        h += lab('🌑 تصویر پر ہلکا اندھیرا (لکھائی صاف نظر آئے): <b id="mkDv">' + (b.dim || 0) + '</b>') + '<input data-g="dim" type="range" min="0" max="80" value="' + (b.dim || 0) + '" style="width:100%">';
        if (!b.img) h += '<div style="font-size:14px;color:#64748b;margin-top:6px">تصویر چننے تک نیچے والا رنگ نظر آئے گا</div>';
      }
      h += '<div style="display:flex;gap:8px;margin-top:6px"><div style="flex:1"><div style="font-size:14px;color:#475569">' + (b.t === 'grad' ? 'اوپر کا رنگ' : 'رنگ') + '</div>' + colIn('c1', b.c1, 'data-g') + '</div>' + (b.t === 'grad' ? '<div style="flex:1"><div style="font-size:14px;color:#475569">نیچے کا رنگ</div>' + colIn('c2', b.c2, 'data-g') + '</div>' : '') + '</div>';
      if (b.t === 'grad') h += lab('↕️ رخ') + '<div style="display:flex;gap:5px">' + chip('dir:v', 'اوپر سے نیچے', (b.dir || 'v') === 'v') + chip('dir:d', 'ترچھا', b.dir === 'd') + chip('dir:h', 'دائیں بائیں', b.dir === 'h') + '</div>';
      h += lab('🎨 تیار رنگ — دبائیں') + '<div style="display:flex;gap:7px;flex-wrap:wrap">' + PRE.map((p, i) => '<button data-c="pre:' + i + '" style="width:44px;height:44px;border-radius:12px;border:2px solid #cbd5e1;background:linear-gradient(180deg,' + p[0] + ',' + p[1] + ')"></button>').join('') + '</div>';
      return h;
    }
    function bdHtml() {
      const b = D.bd;
      return lab('🖼 پوسٹر کی بارڈر') + '<div style="display:flex;gap:5px;flex-wrap:wrap">' + BORDERS.map(z => chip('bd:' + z[0], z[1], (b.t || 'none') === z[0])).join('') + '</div>'
        + '<div style="display:flex;gap:8px;margin-top:8px"><div style="flex:1"><div style="font-size:14px;color:#475569">بارڈر کا رنگ</div>' + colIn('bdc', b.c || '#ffffff', 'data-g') + '</div><div style="flex:1"><div style="font-size:14px;color:#475569">موٹائی: <b id="mkBv">' + (b.w || 10) + '</b></div><input data-g="bdw" type="range" min="4" max="30" value="' + (b.w || 10) + '" style="width:100%"></div></div>';
    }
    function szHtml() {
      return lab('📐 پوسٹر کا سائز') + '<div style="display:flex;gap:5px;flex-wrap:wrap">' + Object.keys(SZ).map(k => chip('sz:' + k, SZ[k][2], D.sz === k)).join('') + '</div>'
        + lab('🆕 نیا پوسٹر') + '<div>' + chip('act:new', '🆕 سب خالی کر کے نیا شروع کریں', 0) + '</div>';
    }
    async function pickFont(cur, done) {
      msg('⏳ فونٹ لوڈ ہو رہے ہیں…'); await loadAll(); await prep(D); msg('');
      const L = document.createElement('div'); L.style.cssText = 'position:absolute;inset:0;z-index:5;background:rgba(15,23,42,.6);display:flex;align-items:flex-end;justify-content:center';
      const row = f => '<div data-k="' + esc(f.k) + '" style="padding:10px 16px;border-bottom:1px solid #e2e8f0;font-family:' + esc(f.fam) + ';font-size:' + (f.en ? 22 : 28) + 'px;direction:' + (f.en ? 'ltr;text-align:left' : 'rtl') + ';background:' + (f.k === cur ? '#dbeafe' : '#fff') + '">' + (f.k === cur ? '✔ ' : '') + esc(f.n) + '</div>';
      L.innerHTML = '<div style="background:#fff;border-radius:18px 18px 0 0;width:100%;max-width:520px;max-height:72vh;overflow:auto"><div style="padding:10px 16px;font:bold 17px Noori,system-ui;background:#f1f5f9">🔤 فونٹ چنیں — نام اسی فونٹ میں لکھا ہے</div><div style="padding:6px 16px;font:14px Noori,system-ui;color:#64748b">اردو فونٹ</div>' + fonts().filter(f => !f.en).map(row).join('') + '<div style="padding:6px 16px;font:14px Noori,system-ui;color:#64748b">انگلش / ہندسے</div>' + fonts().filter(f => f.en).map(row).join('') + '<div data-k="" style="padding:12px;text-align:center;font:17px Noori,system-ui;color:#b91c1c">✕ بند</div></div>';
      ov.appendChild(L);
      L.addEventListener('click', e => { const r = e.target.closest('[data-k]'); if (!r && e.target !== L) return; L.remove(); if (r && r.dataset.k) done(r.dataset.k); });
    }
    function addText() { const n = D.nid++; D.items.push({ id: n, k: 't', t: 'نئی لکھائی', f: 'noorik', s: 64, c: autoCol(), x: .5, y: Math.min(.9, .3 + (n % 6) * .1), al: 'c', sh: 0, bg: '', mw: .84 }); sel = n; tab = 'text'; renderPanel(); draw(); }
    /* بٹن */
    ov.addEventListener('click', async e => {
      const ab = e.target.closest('[data-a]'), b = e.target.closest('[data-c]');
      if (ab) { await bottom(ab.dataset.a); return; }
      if (!b) return; const c = b.dataset.c, i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), it = item(sel);
      if (k === 'tab') { tab = v; renderPanel(); return; }
      if (k === 'pick') { sel = +v; markSel(); renderPanel(); return; }
      if (k === 'add') { if (v === 't') addText(); else { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; try { const src = await readImg(f, 700, 'image/png'); const n = D.nid++; D.items.push({ id: n, k: 'i', src, w: .3, x: .5, y: .5 }); sel = n; tab = 'text'; renderPanel(); draw(); } catch (er) { msg('⚠️ تصویر نہ کھل سکی'); } }; inp.click(); } return; }
      if (k === 'al' && it) { it.al = v; renderPanel(); draw(); return; }
      if (k === 'mv' && it) { const st = .01; if (v === 'u') it.y = clamp(it.y - st, 0, 1); else if (v === 'd') it.y = clamp(it.y + st, 0, 1); else if (v === 'l') it.x = clamp(it.x - st, 0, 1); else if (v === 'r') it.x = clamp(it.x + st, 0, 1); else it.x = .5; draw(); return; }
      if (k === 'bgt') { D.bg.t = v; renderPanel(); draw(); return; }
      if (k === 'dir') { D.bg.dir = v; renderPanel(); draw(); return; }
      if (k === 'pre') { D.bg.c1 = PRE[+v][0]; D.bg.c2 = PRE[+v][1]; if (D.bg.t === 'img') D.bg.t = 'grad'; renderPanel(); draw(); return; }
      if (k === 'bd') { D.bd.t = v; renderPanel(); draw(); return; }
      if (k === 'sz') { D.sz = v; renderPanel(); draw(); return; }
      if (k !== 'act') return;
      if (v === 'font' && it) { pickFont(it.f, fk => { it.f = fk; renderPanel(); draw(); }); return; }
      if ((v === 'szm' || v === 'szp') && it) { it.s = clamp(it.s + (v === 'szp' ? 4 : -4), 16, 260); renderPanel(); draw(); return; }
      if (v === 'dup' && it) { const n = D.nid++, c = JSON.parse(JSON.stringify(it)); c.id = n; c.y = clamp(c.y + .06, 0, 1); D.items.push(c); sel = n; renderPanel(); draw(); return; }
      if (v === 'del' && it) { D.items = D.items.filter(z => z.id !== sel); sel = null; renderPanel(); draw(); return; }
      if (v === 'pickbg') { const f = ov.querySelector('#mkFileBg'); if (f) f.click(); return; }
      if (v === 'rmbg') { D.bg.img = ''; renderPanel(); draw(); return; }
      if (v === 'new') { if (!confirm('موجودہ پوسٹر ہٹا کر نیا خالی پوسٹر شروع کریں؟ (محفوظ نہ کیا ہو تو ضائع ہو جائے گا)')) return; D = newD(); sel = 1; $('mkName').value = ''; tab = 'text'; renderPanel(); draw(); return; }
    });
    ov.addEventListener('change', async e => {
      const t = e.target; if (t.dataset.file !== 'bg') return; const f = t.files && t.files[0]; if (!f) return;
      try { msg('⏳ تصویر لگ رہی ہے…'); D.bg.img = await readImg(f, 1600, 'image/jpeg', .85); D.bg.t = 'img'; msg(''); renderPanel(); draw(); } catch (er) { msg('⚠️ تصویر نہ کھل سکی'); }
    });
    ov.addEventListener('input', e => {
      const t = e.target, f = t.dataset.f, g = t.dataset.g, it = item(sel);
      if (g) {
        if (g === 'dim') { D.bg.dim = +t.value; const s = $('mkDv'); if (s) s.textContent = t.value; }
        else if (g === 'bdw') { D.bd.w = +t.value; const s = $('mkBv'); if (s) s.textContent = t.value; }
        else if (g === 'bdc') D.bd.c = t.value; else D.bg[g] = t.value;
        draw(); return;
      }
      if (!f || !it) return;
      if (f === 'text') it.t = t.value;
      else if (f === 'size') { it.s = +t.value; const s = $('mkSv'); if (s) s.textContent = t.value; }
      else if (f === 'mw') { it.mw = +t.value / 100; const s = $('mkWv'); if (s) s.textContent = t.value + '%'; }
      else if (f === 'iw') { it.w = +t.value / 100; const s = $('mkSv'); if (s) s.textContent = t.value + '%'; }
      else if (f === 'col') it.c = t.value;
      else if (f === 'sh') it.sh = t.checked ? 1 : 0;
      else if (f === 'bgon') { it.bg = t.checked ? (ov.querySelector('[data-f="bg"]').value || '#fef3c7') : ''; }
      else if (f === 'bg') { it.bg = t.value; const cb = ov.querySelector('[data-f="bgon"]'); if (cb) cb.checked = true; }
      draw();
    });
    async function bottom(a) {
      D.name = ($('mkName').value || '').trim();
      if (a === 'close') { close(); return; }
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
    renderPanel(); draw();
    loadAll().then(() => { if (!closed) draw(); });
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
    d.innerHTML = '<div style="font-size:18px;font-weight:bold;margin-bottom:4px">🖼 اپنا پوسٹر خود بنائیں</div><div style="font-size:14px;opacity:.92;margin-bottom:8px">خالی صفحے سے — عنوان، لکھائی، پس منظر، بارڈر خود چنیں؛ محفوظ کریں اور گروپ یا کسی فرد کو بھیجیں</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button data-mk="new" style="' + bt('#16a34a') + '">✨ نیا پوسٹر بنائیں</button><button data-mk="list" style="' + bt('rgba(255,255,255,.22)') + '">📂 میرے محفوظ پوسٹر <span id="pbtMkCnt"></span></button></div>';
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

