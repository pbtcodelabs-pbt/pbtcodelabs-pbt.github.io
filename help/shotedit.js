/* HD0212WE263 (ہیلپ ڈیسک #522 — گاہک کی درخواست): اسکرین شاٹ ایڈیٹر + بڑا دیکھنا — سب ایپس کے ہیلپ ڈیسک میں ایک جیسا
   • ہلکا ٹچ کبھی بند نہیں کرتا — بند صرف بڑے «✕ بند» / «✓ محفوظ» بٹن سے
   • اوزار: ✏️ قلم · 🖍️ ہائی لائٹر · ⭕ گول · ▭ ڈبہ · ➜ تیر · رنگ (6) · موٹائی · ↩ واپس · 🗑 سب صاف
   PBTShotEdit.edit(src, onSave)  — ایڈٹ (محفوظ پر نئی JPEG dataURL)
   PBTShotEdit.view(src)          — صرف بڑا دیکھنا (دو انگلیوں سے زوم) */
(function () {
  'use strict';
  if (window.PBTShotEdit) return;
  var COLORS = ['#ef4444', '#2563eb', '#16a34a', '#facc15', '#111827', '#ffffff'];
  var MAXSIDE = 1600, ov = null;
  var UR = function () { return (document.documentElement.lang || 'ur') !== 'en'; };
  var L = function (u, e) { return UR() ? u : e; };

  function css() {
    if (document.getElementById('pbtSEcss')) return;
    var s = document.createElement('style'); s.id = 'pbtSEcss';
    s.textContent = ''
      + '#pbtSE{position:fixed;inset:0;z-index:2147483000;background:#0b1220;display:flex;flex-direction:column;direction:ltr;font-family:system-ui,Roboto,Arial,sans-serif;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}'
      + '#pbtSE .bar{flex:none;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top,0px)) 10px 8px;background:#111a2e;color:#fff}'
      + '#pbtSE .bar.bt{padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));flex-wrap:wrap;justify-content:center}'
      + '#pbtSE .ttl{flex:1;text-align:center;font-weight:800;font-size:15px}'
      + '#pbtSE .bg{min-width:92px;height:46px;border-radius:12px;border:0;font-weight:800;font-size:16px;cursor:pointer;color:#fff;padding:0 14px}'
      + '#pbtSE .bg.x{background:#475569}#pbtSE .bg.ok{background:#16a34a}'
      + '#pbtSE .stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:6px}'
      + '#pbtSE canvas{max-width:100%;max-height:100%;touch-action:none;background:#fff;border-radius:6px;box-shadow:0 2px 14px rgba(0,0,0,.5)}'
      + '#pbtSE .vs{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y pinch-zoom;display:flex;padding:6px}'
      + '#pbtSE .vs img{margin:auto;max-width:100%;max-height:100%;border-radius:6px;pointer-events:none}'
      + '#pbtSE .tl{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;width:100%}'
      + '#pbtSE .tb{width:50px;height:46px;border-radius:12px;border:2px solid transparent;background:#1f2b45;color:#fff;font-size:21px;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}'
      + '#pbtSE .tb.on{border-color:#facc15;background:#334155}'
      + '#pbtSE .tb:disabled{opacity:.35}'
      + '#pbtSE .cl{width:38px;height:38px;border-radius:50%;border:3px solid #1f2b45;cursor:pointer;padding:0}'
      + '#pbtSE .cl.on{border-color:#fff;transform:scale(1.15)}'
      + '#pbtSE .sz{font-weight:800;font-size:15px;width:auto;padding:0 12px}'
      + '#pbtSE .hint{color:#94a3b8;font-size:12.5px;text-align:center;width:100%}';
    document.head.appendChild(s);
  }

  function close() { if (ov) { ov.remove(); ov = null; } document.documentElement.style.overscrollBehavior = ''; }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function shell(title, withTools) {
    css(); close();
    ov = mk('div'); ov.id = 'pbtSE'; ov.setAttribute('dir', 'ltr');
    ['click', 'pointerdown', 'touchstart'].forEach(function (t) { ov.addEventListener(t, function (e) { e.stopPropagation(); }); });
    document.body.appendChild(ov);
    return ov;
  }

  /* ---------- صرف دیکھنا ---------- */
  function view(src) {
    if (!src) return;
    shell();
    var bar = mk('div', 'bar'), x = mk('button', 'bg x', '✕ ' + L('بند', 'Close'));
    x.type = 'button'; x.onclick = close;
    bar.appendChild(x); bar.appendChild(mk('div', 'ttl', '🖼️')); ov.appendChild(bar);
    var vs = mk('div', 'vs'), im = new Image(); im.src = src; vs.appendChild(im); ov.appendChild(vs);
    var h = mk('div', 'bar bt'); h.appendChild(mk('div', 'hint', L('دو انگلیوں سے بڑا کریں — تصویر پر ٹچ سے کچھ بند نہیں ہوتا', 'Pinch to zoom — touching the picture never closes it'))); ov.appendChild(h);
  }

  /* ---------- ایڈٹ ---------- */
  function edit(src, onSave) {
    if (!src) return;
    shell();
    var tool = 'pen', color = COLORS[0], size = 2, strokes = [], cur = null, W = 0, H = 0, base = null;
    var cv = mk('canvas'), cx = cv.getContext('2d');

    var bar = mk('div', 'bar');
    var bx = mk('button', 'bg x', '✕ ' + L('منسوخ', 'Cancel')), bo = mk('button', 'bg ok', '✓ ' + L('محفوظ', 'Save'));
    bx.type = bo.type = 'button';
    bar.appendChild(bx); bar.appendChild(mk('div', 'ttl', '✏️ ' + L('اسکرین شاٹ ایڈٹ', 'Edit screenshot'))); bar.appendChild(bo);
    ov.appendChild(bar);
    var stage = mk('div', 'stage'); stage.appendChild(cv); ov.appendChild(stage);

    var bt = mk('div', 'bar bt'), tl = mk('div', 'tl'), tl2 = mk('div', 'tl');
    var TOOLS = [['pen', '✏️', L('قلم', 'Pen')], ['mark', '🖍️', L('ہائی لائٹر', 'Highlighter')], ['circle', '⭕', L('گول', 'Circle')], ['rect', '▭', L('ڈبہ', 'Box')], ['arrow', '➜', L('تیر', 'Arrow')]];
    var tbtn = {};
    TOOLS.forEach(function (t) { var b = mk('button', 'tb' + (t[0] === tool ? ' on' : ''), t[1]); b.type = 'button'; b.title = t[2]; b.setAttribute('aria-label', t[2]);
      b.onclick = function () { tool = t[0]; for (var k in tbtn) tbtn[k].classList.toggle('on', k === tool); }; tbtn[t[0]] = b; tl.appendChild(b); });
    var bz = mk('button', 'tb sz', ''); bz.type = 'button';
    var szTxt = function () { bz.textContent = ['', L('باریک', 'Thin'), L('درمیانہ', 'Medium'), L('موٹا', 'Thick')][size]; };
    bz.onclick = function () { size = size % 3 + 1; szTxt(); }; szTxt(); tl.appendChild(bz);
    var bu = mk('button', 'tb', '↩'), bc = mk('button', 'tb', '🗑'); bu.type = bc.type = 'button';
    bu.title = L('واپس', 'Undo'); bc.title = L('سب صاف', 'Clear all');
    tl.appendChild(bu); tl.appendChild(bc);
    var cbtn = [];
    COLORS.forEach(function (c) { var b = mk('button', 'cl' + (c === color ? ' on' : '')); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', c);
      b.onclick = function () { color = c; cbtn.forEach(function (x) { x.classList.toggle('on', x === b); }); }; cbtn.push(b); tl2.appendChild(b); });
    bt.appendChild(tl); bt.appendChild(tl2); ov.appendChild(bt);

    function sync() { bu.disabled = bc.disabled = !strokes.length; }
    var lw = function (mult) { return Math.max(3, Math.round(Math.max(W, H) / 260)) * size * (mult || 1); };

    function drawStroke(s) {
      cx.save(); cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = s.color; cx.fillStyle = s.color;
      var p = s.pts, a = p[0], b = p[p.length - 1];
      if (s.tool === 'mark') { cx.globalAlpha = .38; cx.lineCap = 'butt'; cx.lineWidth = s.w * 4.5; }
      else cx.lineWidth = s.w;
      cx.beginPath();
      if (s.tool === 'pen' || s.tool === 'mark') {
        cx.moveTo(a[0], a[1]);
        if (p.length === 1) cx.lineTo(a[0] + .1, a[1] + .1);
        for (var i = 1; i < p.length; i++) cx.lineTo(p[i][0], p[i][1]);
        cx.stroke();
      } else if (s.tool === 'rect') {
        cx.rect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); cx.stroke();
      } else if (s.tool === 'circle') {
        var rx = Math.abs(b[0] - a[0]) / 2, ry = Math.abs(b[1] - a[1]) / 2;
        cx.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(rx, 1), Math.max(ry, 1), 0, 0, Math.PI * 2); cx.stroke();
      } else if (s.tool === 'arrow') {
        var ang = Math.atan2(b[1] - a[1], b[0] - a[0]), hl = Math.max(s.w * 5, 22);
        cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke();
        cx.beginPath(); cx.moveTo(b[0], b[1]);
        cx.lineTo(b[0] - hl * Math.cos(ang - .45), b[1] - hl * Math.sin(ang - .45));
        cx.lineTo(b[0] - hl * Math.cos(ang + .45), b[1] - hl * Math.sin(ang + .45));
        cx.closePath(); cx.fill();
      }
      cx.restore();
    }
    function paint() { cx.clearRect(0, 0, W, H); if (base) cx.drawImage(base, 0, 0, W, H); strokes.forEach(drawStroke); if (cur) drawStroke(cur); }

    var img = new Image();
    img.onload = function () {
      var k = Math.min(1, MAXSIDE / Math.max(img.naturalWidth, img.naturalHeight));
      W = Math.max(1, Math.round(img.naturalWidth * k)); H = Math.max(1, Math.round(img.naturalHeight * k));
      cv.width = W; cv.height = H; base = img; paint(); sync();
    };
    img.onerror = function () { close(); };
    img.src = src;

    var pt = function (e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    cv.addEventListener('pointerdown', function (e) {
      if (!base || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      cur = { tool: tool, color: color, w: lw(), pts: [pt(e)] }; paint();
    });
    cv.addEventListener('pointermove', function (e) {
      if (!cur) return; e.preventDefault();
      var p = pt(e);
      if (cur.tool === 'pen' || cur.tool === 'mark') cur.pts.push(p); else cur.pts[1] = p;
      paint();
    });
    var end = function (e) {
      if (!cur) return;
      var s = cur; cur = null;
      var a = s.pts[0], b = s.pts[s.pts.length - 1], free = s.tool === 'pen' || s.tool === 'mark';
      if (free || (Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]) > 6)) strokes.push(s);
      paint(); sync();
    };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    bu.onclick = function () { strokes.pop(); paint(); sync(); };
    bc.onclick = function () { if (strokes.length && confirm(L('ساری لکیریں / نشان صاف کریں؟', 'Clear all marks?'))) { strokes = []; paint(); sync(); } };
    bx.onclick = function () { if (strokes.length && !confirm(L('نشان محفوظ نہیں ہوں گے — منسوخ کریں؟', 'Marks will not be saved — cancel?'))) return; close(); };
    bo.onclick = function () {
      if (!base) return;
      var out = null;
      try { cur = null; paint(); out = cv.toDataURL('image/jpeg', .86); } catch (x) {}
      close();
      if (out && typeof onSave === 'function') { try { onSave(out); } catch (x) { console.warn(x); } }
    };
  }

  window.PBTShotEdit = { edit: edit, view: view, close: close };
})();
