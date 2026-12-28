/* HD#459 (مالک کا حکم): پوسٹر ایڈیٹر — ہر پوسٹر (خوش آمدید / ٹرائل / یاد دہانی) کے لیے
   فونٹ (نمونے کے ساتھ)، سائز، رنگ، پس منظر، بارڈر، ہر لائن / ہر لفظ الگ، درمیان کی عبارت بدلنا،
   اور آخری تبدیلی یاد رکھنا۔ remind.js کا پرانا پوسٹر بطور بیک اپ جوں کا توں موجود ہے۔
   window.PBTPosterEd = { poster(o, S), edit(o, P, apply), load(o) } */
(function () {
  'use strict';
  if (window.PBTPosterEd) return;
  const W = 1080, CY = 380;
  const EN = 'Arial,"Liberation Sans",Arimo,Helvetica,sans-serif';
  const UK = '"PBTDig",NooriK,"Jameel Noori Nastaleeq Kasheeda",Noori,serif';
  const mkf = k => '"PBF_' + k + '",Arial,NooriK,Noori,serif';
  /* فونٹس: ur = اردو، en = انگلش/ہندسے۔ file = پوسٹر ایڈیٹر کی اپنی فائل pf-<key>.js */
  const FONTS = [
    { k: 'noorik', n: 'نوری نستعلیق کشیدہ', fam: UK },
    { k: 'noori', n: 'نوری نستعلیق', fam: '"Jameel Noori Nastaleeq",Noori,serif' },
    { k: 'khushkhati', n: 'جمیل خوشخطی', fam: mkf('khushkhati'), file: 1 },
    { k: 'nafees', n: 'نفیس نسخ', fam: mkf('nafees'), file: 1 },
    { k: 'akram', n: 'اکرم یونیکوڈ', fam: mkf('akram'), file: 1 },
    { k: 'alqalam', n: 'القلم خاور', fam: mkf('alqalam'), file: 1 },
    { k: 'almas', n: 'سمیر الماس', fam: mkf('almas'), file: 1 },
    { k: 'alfars', n: 'الفارس ابان', fam: mkf('alfars'), file: 1 },
    { k: 'thuluth', n: 'ثلث', fam: mkf('thuluth'), file: 1 },
    { k: 'gandhara', n: 'گندھارا ثلث', fam: mkf('gandhara'), file: 1 },
    { k: 'ptruled', n: 'سادہ موٹا (لکیر دار)', fam: mkf('ptruled'), file: 1 },
    { k: 'arial', n: 'Arial', fam: EN, en: 1 },
    { k: 'georgia', n: 'Georgia', fam: 'Georgia,"Times New Roman",serif', en: 1 },
    { k: 'times', n: 'Times New Roman', fam: '"Times New Roman",Times,"Liberation Serif",serif', en: 1 },
    { k: 'verdana', n: 'Verdana', fam: 'Verdana,"DejaVu Sans",sans-serif', en: 1 },
    { k: 'trebuchet', n: 'Trebuchet MS', fam: '"Trebuchet MS","Segoe UI",sans-serif', en: 1 },
    { k: 'courier', n: 'Courier New', fam: '"Courier New",Courier,"Liberation Mono",monospace', en: 1 }
  ];
  const FM = {}; FONTS.forEach(f => { FM[f.k] = f; });
  const LBL = { name: 'ایپ کا نام', hi: 'سلام / گاہک کا نام', status: 'بڑی پٹی (حالت)', date: 'تاریخ', lead: 'درمیان کی عبارت', st0: 'پہلا نکتہ', st1: 'دوسرا نکتہ', tail: 'آخری عبارت', gt: 'تحفہ پیکج کا عنوان', gb: 'تحفہ پیکج کی عبارت', gn: '«ابھی دعوت دیں» بٹن', gs: 'بٹن کے نیچے کی لائن', idl: 'ID لائن', brand: 'PBT CodeLabs', thanks: 'شکریہ' };
  const BORDERS = [['none', 'بغیر'], ['solid', 'سیدھی'], ['double', 'دوہری'], ['dashed', 'ڈیش'], ['dotted', 'نقطے'], ['ornate', 'سجاوٹی'], ['thick', 'موٹی گول']];

  /* ---------- فونٹ فائلیں ---------- */
  const FP = {};
  function loadFont(k) {
    const f = FM[k]; if (!f || !f.file) return Promise.resolve();
    if (FP[k]) return FP[k];
    return FP[k] = new Promise(res => { const s = document.createElement('script'); s.src = 'pf-' + k + '.js'; s.onload = () => res(); s.onerror = () => res(); document.head.appendChild(s); setTimeout(res, 20000); })
      .then(async () => {
        const b = window.__pbtPF && window.__pbtPF[k]; if (!b) return;
        try { const bin = atob(b), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); const ff = new FontFace('PBF_' + k, u.buffer); await ff.load(); document.fonts.add(ff); } catch (e) {}
      });
  }
  const loadAllFonts = () => Promise.all(FONTS.filter(f => f.file).map(f => loadFont(f.k)));
  function usedFonts(S) { const u = {}; Object.keys(S.e || {}).forEach(id => { const e = S.e[id]; if (e.f) u[e.f] = 1; Object.keys(e.w || {}).forEach(i => { if (e.w[i].f) u[e.w[i].f] = 1; }); }); return Object.keys(u); }

  /* ---------- رنگ ---------- */
  function hex2rgb(h) { h = String(h || '#000').replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
  function hsl2rgb(h, s, l) { if (!s) { const v = Math.round(l * 255); return [v, v, v]; } const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = t => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255)]; }
  function adj(hex, l, s) { l = +l || 0; s = +s || 0; if (!l && !s) return hex; const c = hex2rgb(hex), t = rgb2hsl(c[0], c[1], c[2]); const r = hsl2rgb(t[0], Math.max(0, Math.min(1, t[1] * (1 + s / 100))), Math.max(0, Math.min(1, t[2] + l / 100))); return 'rgb(' + r.join(',') + ')'; }
  function toHex(c) { if (/^#[0-9a-f]{6}$/i.test(c)) return c; if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + c.slice(1).replace(/./g, '$&$&'); const m = String(c).match(/(\d+)\D+(\d+)\D+(\d+)/); return m ? '#' + [1, 2, 3].map(i => (+m[i]).toString(16).padStart(2, '0')).join('') : '#000000'; }

  /* ---------- محفوظ شدہ انداز ---------- */
  const SK = 'pbtPosterStyle_', TK = 'pbtPosterText_';
  const jget = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const PSET = kt => ['hi', 'status', 'date', 'idl'].concat(kt === 'soon' ? ['tail'] : []);   /* ہر بندے کی اپنی عبارت — اگلے بندے پر نہیں جاتی */
  const kindOf = o => window.PBTRemind.content(o).k.t;
  function load(o) {
    const kt = kindOf(o), S = { g: {}, e: {} }, all = jget(SK + 'all'), k = jget(SK + kt), t = jget(TK + kt + '_' + (o.app || 'APP'));
    if (all && all.g) Object.assign(S.g, all.g);
    if (k) { if (k.g) Object.assign(S.g, k.g); if (k.e) Object.keys(k.e).forEach(id => { S.e[id] = Object.assign({}, k.e[id]); }); }
    if (t) Object.keys(t).forEach(id => { S.e[id] = Object.assign(S.e[id] || {}, t[id]); });
    PSET(kt).forEach(id => { const e = S.e[id]; if (e && e.ta !== o.aio) { delete e.t; delete e.w; delete e.hide; delete e.ta; } });
    return S;
  }
  function clean(e) { const r = {}; Object.keys(e).forEach(k => { if (e[k] != null && e[k] !== '' && !(k === 'w' && !Object.keys(e[k]).length)) r[k] = e[k]; }); return r; }
  function save(o, S, allDesign) {
    const kt = kindOf(o), st = {}, tx = {};
    Object.keys(S.e).forEach(id => {
      const e = S.e[id], a = {}, b = {};
      ['f', 's', 'c', 'bg', 'nb'].forEach(p => { if (e[p] != null && e[p] !== '') a[p] = e[p]; });
      ['t', 'w', 'hide'].forEach(p => { if (e[p] != null && e[p] !== '' && !(p === 'w' && !Object.keys(e.w).length)) b[p] = e[p]; });
      if (Object.keys(a).length) st[id] = a;
      if (Object.keys(b).length) { if (PSET(kt).indexOf(id) >= 0) b.ta = o.aio; tx[id] = b; }
    });
    let ok = true;
    if (allDesign) { ok = jset(SK + 'all', { g: S.g }) && ok; ok = jset(SK + kt, { e: st }) && ok; }
    else ok = jset(SK + kt, { g: S.g, e: st }) && ok;
    ok = jset(TK + kt + '_' + (o.app || 'APP'), tx) && ok;
    return ok;
  }
  function wipe(o) { const kt = kindOf(o); try { localStorage.removeItem(SK + kt); localStorage.removeItem(TK + kt + '_' + (o.app || 'APP')); } catch (e) {} }

  /* ---------- پوسٹر بنانا ---------- */
  const IC = {};
  const img = src => IC[src] || (IC[src] = new Promise(r => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); i.src = src; setTimeout(() => r(null), 6000); }));
  function pathRR(x, X, Y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function rr(x, c, X, Y, w, h, r) { pathRR(x, X, Y, w, h, r); if (c) { x.fillStyle = c; x.fill(); } }
  const LTRW = /[A-Za-z0-9]/, ARW = /[\u0600-\u06FF]/;
  function tokenize(t) { const out = []; String(t == null ? '' : t).split('\n').forEach((ln, i) => { if (i) out.push({ nl: 1 }); ln.split(/\s+/).filter(Boolean).forEach(w => out.push({ t: w })); }); return out; }
  function fstr(sz, fk, ur, defEn) {
    const f = fk && FM[fk];
    if (f) return (f.en && !ur ? 'bold ' : '') + sz + 'px ' + f.fam;
    if (defEn) return 'bold ' + sz + 'px ' + EN;
    return (ur ? '' : 'bold ') + sz + 'px ' + (ur ? UK : EN);
  }

  async function render(o, S) {
    const R = window.PBTRemind, C = R.content(o), a = C.a, ur = !!C.ur, g = S.g || {}, kt = C.k.t;
    try { if (!window.__pbtDig) { const ff = new FontFace('PBTDig', 'local("Arial"), local("Arimo"), local("Liberation Sans"), local("Helvetica"), local("Roboto")', { unicodeRange: 'U+0030-0039, U+002B, U+002D, U+002F, U+003A, U+003D' }); await ff.load(); document.fonts.add(ff); window.__pbtDig = 1; } } catch (e) {}
    try { await Promise.all([document.fonts.load('60px NooriK', 'ابج'), document.fonts.load('60px Noori', 'ابج')]); } catch (e) {}
    await Promise.all(usedFonts(S).map(loadFont));
    const red = kt !== 'trial' && kt !== 'hi', wel = kt === 'hi', cx = W / 2, cy = CY;
    const DEF = {
      name: { sz: ur ? 80 : 60, col: '#ffffff' }, hi: { sz: ur ? 58 : 46, col: a.c2 },
      status: { sz: ur ? 48 : 38, col: red ? '#b91c1c' : wel ? '#166534' : '#92400e', bg: red ? '#fee2e2' : wel ? '#dcfce7' : '#fef3c7' },
      date: { sz: ur ? 36 : 30, col: '#475569' }, lead: { sz: ur ? 40 : 32, col: '#0f172a' },
      st0: { sz: ur ? 38 : 31, col: '#166534', bg: '#dcfce7' }, st1: { sz: ur ? 38 : 31, col: '#075985', bg: '#e0f2fe' },
      tail: { sz: ur ? 42 : 30, col: a.c2 }, idl: { sz: 34, col: a.c1, en: 1 }, brand: { sz: 44, col: '#ffffff', en: 1 }, thanks: { sz: ur ? 32 : 26, col: '#ffffff', alpha: .85 }
    };
    if (C.gift) Object.assign(DEF, { gt: { sz: 56, col: '#b91c1c' }, gb: { sz: 40, col: '#3f2d06' }, gn: { sz: 48, col: '#ffffff', bg: '#b91c1c' }, gs: { sz: 30, col: '#92400e' } });   /* 🎁 HD#562 */
    const LHR = { gb: 62 / 40,  lead: ur ? 62 / 40 : 46 / 32, st0: ur ? 60 / 38 : 44 / 31, st1: ur ? 60 / 38 : 44 / 31, tail: ur ? 66 / 42 : 42 / 30 };
    const TXT = { name: a.n, hi: C.hi, status: C.status, date: C.date || '', lead: C.lead, st0: C.steps[0], st1: C.steps[1], tail: C.tail, idl: o.idn + ': ' + o.aio, brand: 'PBT CodeLabs', thanks: C.thanks };
    if (C.gift) Object.assign(TXT, { gt: C.gift.t, gb: C.gift.b, gn: C.gift.btn, gs: C.gift.sub });
    const lhr = id => LHR[id] || 1.4;
    const eff = id => {
      const e = (S.e && S.e[id]) || {}, d = DEF[id];
      return { t: e.hide ? '' : (e.t != null && e.t !== '' ? e.t : TXT[id]), sz: e.s || d.sz, szSet: !!e.s, f: e.f || null, col: e.c || d.col, bg: e.nb ? null : (e.bg || d.bg || null), w: e.w || {} };
    };
    const INFO = {}, HIT = {};
    const hasWS = E => Object.keys(E.w).some(i => E.w[i].s);

    /* لفظ بہ لفظ ترتیب (ہر لفظ کا اپنا سائز / رنگ / فونٹ / پس منظر) */
    function lay(x, id, E, maxW) {
      const def = DEF[id], rtl = ur && !def.en, toks = tokenize(E.t);
      x.font = fstr(E.sz, E.f, ur, def.en); x.direction = rtl ? 'rtl' : 'ltr';
      const sp = x.measureText(' ').width || E.sz * .25;
      const words = []; let wi = 0;
      toks.forEach(t => {
        if (t.nl) { words.push({ nl: 1 }); return; }
        const ov = E.w[wi] || {}, sz = ov.s || E.sz, f = ov.f || E.f, font = fstr(sz, f, ur, def.en);
        x.font = font; x.direction = rtl ? 'rtl' : 'ltr';
        words.push({ t: t.t, i: wi, sz, font, col: ov.c || E.col, bg: ov.nb ? null : (ov.bg || null), w: x.measureText(t.t).width, ltr: LTRW.test(t.t) && !ARW.test(t.t) }); wi++;
      });
      const lines = []; let cur = { ws: [], w: 0 };
      const push = () => { lines.push(cur); cur = { ws: [], w: 0 }; };
      words.forEach(w => {
        if (w.nl) { push(); return; }
        const add = cur.ws.length ? sp : 0;
        if (cur.ws.length && cur.w + add + w.w > maxW) { push(); cur.ws.push(w); cur.w = w.w; return; }
        cur.ws.push(w); cur.w += add + w.w;
      });
      if (cur.ws.length || !lines.length) lines.push(cur);
      const ratio = lhr(id), defLh = ratio * def.sz;
      lines.forEach(l => { const m = Math.max(E.sz, ...l.ws.map(w => w.sz)); l.lh = ratio * m; l.sp = sp; });
      const nonEmpty = lines.some(l => l.ws.length);
      return { id, E, rtl, lines: nonEmpty ? lines : [], defLh, empty: !nonEmpty, h: lines.reduce((s, l) => s + l.lh, 0), mw: Math.max(0, ...lines.map(l => l.w)) };
    }
    const gr = L => L.empty ? 0 : (L.lines[0].lh - L.defLh) / 2;
    const ex = L => L.empty ? 0 : L.lines.slice(1).reduce((s, l) => s + l.lh, 0);
    const visual = (ws, rtl) => { if (!rtl) return ws.slice(); const gs = []; ws.forEach(w => { const l = gs[gs.length - 1]; if (w.ltr && l && l.ltr) l.ws.push(w); else gs.push({ ltr: w.ltr, ws: [w] }); }); return gs.reverse().reduce((r, q) => r.concat(q.ws), []); };
    /* لائنیں چھاپنا — c0 = پہلی لائن کا مرکز؛ واپسی: آخری لائن کا مرکز */
    function put(x, L, c0, dry, o2) {
      o2 = o2 || {};
      if (L.empty) return c0;
      const cs = [c0]; for (let j = 1; j < L.lines.length; j++) cs.push(cs[j - 1] + (L.lines[j - 1].lh + L.lines[j].lh) / 2);
      const top = cs[0] - L.lines[0].lh / 2, bot = cs[cs.length - 1] + L.lines[L.lines.length - 1].lh / 2;
      if (!dry) {
        if (L.E.bg && !o2.noBg) rr(x, L.E.bg, cx - L.mw / 2 - 30, top - 8, L.mw + 60, bot - top + 16, 28);
        const box = { x: cx - L.mw / 2, y: top, w: L.mw, h: bot - top, words: [] };
        x.save(); if (o2.alpha) x.globalAlpha = o2.alpha;
        x.textAlign = 'left'; x.textBaseline = 'middle';
        L.lines.forEach((l, j) => {
          let px = cx - l.w / 2;
          visual(l.ws, L.rtl).forEach(w => {
            if (w.bg) rr(x, w.bg, px - 10, cs[j] - w.sz * .66, w.w + 20, w.sz * 1.32, 16);
            x.font = w.font; x.fillStyle = w.col; x.direction = w.ltr ? 'ltr' : (L.rtl ? 'rtl' : 'ltr');
            x.fillText(w.t, px, cs[j] + (o2.dy || 0));
            box.words.push({ i: w.i, x: px, y: cs[j] - l.lh / 2, w: w.w, h: l.lh });
            px += w.w + l.sp;
          });
        });
        x.restore();
        HIT[L.id] = box;
      }
      return cs[cs.length - 1];
    }
    const lastLh = L => L.empty ? 0 : L.lines[L.lines.length - 1].lh;

    /* کارڈ کا متن — پہلے ناپ (dry)، پھر اصل */
    function body(x, dry) {
      let y = cy + 72;
      const eH = eff('hi'); let hsz = eH.sz;
      if (!eH.szSet && !hasWS(eH) && eH.t) { x.font = fstr(hsz, eH.f, ur, 0); x.direction = ur ? 'rtl' : 'ltr'; while (x.measureText(eH.t).width > W - 220 && hsz > 28) { hsz -= 2; x.font = fstr(hsz, eH.f, ur, 0); } }
      const Lh = lay(x, 'hi', Object.assign({}, eH, { sz: hsz }), W - 160); Lh.defLh = lhr('hi') * DEF.hi.sz; Lh.lines.forEach(l => { l.lh = lhr('hi') * Math.max(eH.szSet ? eH.sz : DEF.hi.sz, ...l.ws.map(w => w.sz)); });
      Lh.h = Lh.lines.reduce((s, l) => s + l.lh, 0);
      put(x, Lh, y, dry);
      /* بڑی پٹی */
      const eS = eff('status'), Ls = lay(x, 'status', eS, W - 290), ph = Math.max(96 * eS.sz / DEF.status.sz, Ls.lines.length > 1 ? Ls.h + 36 : 0), gP = (ph - 96) / 2;
      y += 85 + gr(Lh) + ex(Lh) + gP;
      if (!Ls.empty || eS.bg) {
        const sw = Math.min(W - 200, Ls.mw + 90);
        if (!dry && eS.bg) rr(x, eS.bg, cx - sw / 2, y - ph / 2, sw, ph, Math.min(48, ph / 2));
        if (!Ls.empty) { put(x, Ls, y + (ur ? 4 : 0) - (Ls.h - Ls.lines[0].lh) / 2, dry, { noBg: 1 }); if (!dry && HIT.status) { HIT.status.x = cx - sw / 2; HIT.status.y = y - ph / 2; HIT.status.w = sw; HIT.status.h = ph; } }
      }
      /* تاریخ */
      const eD = eff('date'), Ld = lay(x, 'date', eD, W - 160), Lead = lay(x, 'lead', eff('lead'), W - 240);
      if (!Ld.empty) { y += 76 + gP + gr(Ld); put(x, Ld, y, dry); y += 74 + ex(Ld) + gr(Ld) + gr(Lead); }
      else y += 22 + 74 + gP + gr(Lead);
      /* درمیان کی عبارت */
      if (!Lead.empty) { const cl = put(x, Lead, y, dry); y = cl + lastLh(Lead); }
      y += 8;
      /* دو نکتے (رنگین ڈبے) */
      ['st0', 'st1'].forEach(id => {
        const E = eff(id), L = lay(x, id, E, W - 300); if (L.empty) return;
        const bh = L.h + 26, top = y - 36;
        if (!dry && E.bg) rr(x, E.bg, 120, top, W - 240, bh, 26);
        const cl = put(x, L, top + 42 + gr(L), dry, { noBg: 1 });
        if (!dry && HIT[id]) { HIT[id].x = 120; HIT[id].y = top; HIT[id].w = W - 240; HIT[id].h = bh; }
        y += bh + 16;
      });
      y += 18;
      /* آخری عبارت */
      const Lt = lay(x, 'tail', eff('tail'), W - 220);
      if (!Lt.empty) { const cl = put(x, Lt, y + gr(Lt), dry); y = cl + lastLh(Lt) + gr(Lt) * 0; }
      /* 🎁 HD#562: تحفہ پیکج کا سنہری ڈبہ — چاروں لائنیں ایڈیٹر میں بدلی / چھپائی جا سکتی ہیں؛ سب چھپی ہوں تو ڈبہ نہیں */
      if (C.gift) {
        const G = ['gt', 'gb', 'gn', 'gs'].map(id => lay(x, id, eff(id), W - 270)).filter(L => !L.empty);
        if (G.length) {
          const padOf = L => L.id === 'gn' ? 14 : 0, gh = 36 + G.reduce((s, L) => s + L.h + 2 * padOf(L) + 6, 0), top = y - 22;
          if (!dry) { const q = x.createLinearGradient(0, top, 0, top + gh); q.addColorStop(0, '#fffbeb'); q.addColorStop(1, '#fde68a'); rr(x, q, 100, top, W - 200, gh, 34); x.strokeStyle = '#d4af37'; x.lineWidth = 6; x.stroke(); }
          let gy = top + 18;
          G.forEach(L => {
            const pd = padOf(L), h = L.h + 2 * pd;
            if (!dry && L.id === 'gn' && L.E.bg) { const bw = Math.min(W - 260, L.mw + 130); x.save(); x.shadowColor = 'rgba(127,29,29,.45)'; x.shadowBlur = 14; x.shadowOffsetY = 6; rr(x, L.E.bg, cx - bw / 2, gy, bw, h, h / 2); x.restore(); x.strokeStyle = '#fde047'; x.lineWidth = 5; pathRR(x, cx - bw / 2, gy, bw, h, h / 2); x.stroke(); }
            put(x, L, gy + pd + L.lines[0].lh / 2, dry, { noBg: L.id === 'gn', dy: L.id === 'gn' ? 3 : 0 });
            gy += h + 6;
          });
          y = top + gh + 40;
        }
      }
      y += 6;
      const Li = lay(x, 'idl', eff('idl'), W - 160);
      if (!Li.empty) { put(x, Li, y + gr(Li), dry); y += gr(Li) + ex(Li); }
      return y + 50;
    }

    const m = document.createElement('canvas').getContext('2d'), cb = body(m, true), bdw0 = g.bdw || 10, ext = !g.bd || g.bd === 'none' ? 0 : 24 + bdw0 * ({ solid: 1, dashed: 1, dotted: 1, double: 1.75, thick: 2.75, ornate: 3 }[g.bd] || 1), ty = Math.max(0, Math.round(ext + 10 - 34)), H = Math.max(1350, cb + 150) + 2 * ty;
    Object.keys(HIT).forEach(k => delete HIT[k]);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    /* پس منظر */
    const c1 = adj(g.c1 || a.c1, g.l, g.s), c2 = adj(g.c2 || a.c2, g.l, g.s);
    const gg = x.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, c1); gg.addColorStop(1, c2); x.fillStyle = gg; x.fillRect(0, 0, W, H);
    if (g.pat !== 0) {
      x.globalAlpha = .09; x.fillStyle = '#fff'; [[90, 120, 180], [990, 260, 240], [140, H - 100, 260], [1000, H - 170, 150]].forEach(c => { x.beginPath(); x.arc(c[0], c[1], c[2], 0, 7); x.fill(); }); x.globalAlpha = 1;
      const rg = x.createRadialGradient(cx, 260, 40, cx, 260, 760); rg.addColorStop(0, 'rgba(255,255,255,.22)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = rg; x.fillRect(0, 0, W, H);
      x.save(); x.globalAlpha = .06; x.strokeStyle = '#fff'; x.lineWidth = 2; for (let d = -H; d < W; d += 46) { x.beginPath(); x.moveTo(d, 0); x.lineTo(d + H, H); x.stroke(); } x.restore();
    }
    /* آئیکن + نام */
    x.save(); x.translate(0, ty);
    const ic = await img(a.ic);
    x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 30; rr(x, '#fff', cx - 95, 44, 190, 190, 44); x.restore();
    if (ic) { x.save(); rr(x, null, cx - 86, 53, 172, 172, 38); x.clip(); x.drawImage(ic, cx - 86, 53, 172, 172); x.restore(); }
    else { x.fillStyle = a.c1; x.font = 'bold 80px ' + EN; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(a.n.slice(0, 2), cx, 139); }
    { const L = lay(x, 'name', eff('name'), W - 160); put(x, L, 305 + gr(L), false); }
    /* سفید کارڈ */
    x.save(); x.shadowColor = 'rgba(0,0,0,.3)'; x.shadowBlur = 40; rr(x, g.card || '#fff', 60, cy, W - 120, cb - cy, 44); x.restore();
    if (g.cbd) { x.save(); x.strokeStyle = g.cbd; x.lineWidth = 6; pathRR(x, 72, cy + 12, W - 144, cb - cy - 24, 34); x.stroke(); x.restore(); }
    body(x, false);
    /* نیچے */
    { const Lb = lay(x, 'brand', eff('brand'), W - 160); put(x, Lb, H - 52 - 2 * ty, false);
      const Lt2 = lay(x, 'thanks', eff('thanks'), W - 160); put(x, Lt2, H - 102 - 2 * ty, false, { alpha: DEF.thanks.alpha }); }
    x.restore();
    Object.keys(HIT).forEach(k => { HIT[k].y += ty; HIT[k].words.forEach(w => { w.y += ty; }); });
    /* بارڈر */
    drawBorder(x, H, g);
    /* UI کے لیے معلومات */
    Object.keys(DEF).forEach(id => {
      const E = eff(id), e = (S.e && S.e[id]) || {}, L = lay(m, id, E, W);
      INFO[id] = { id, label: LBL[id], defText: TXT[id], text: E.t, hidden: !!e.hide, sz: E.sz, defSz: DEF[id].sz, col: E.col, defCol: DEF[id].col, bg: E.bg, defBg: DEF[id].bg || null, f: E.f, defF: DEF[id].en ? 'arial' : (ur ? 'noorik' : 'arial'), words: [].concat.apply([], L.lines.map(l => l.ws.map(w => ({ i: w.i, t: w.t })))) };
    });
    return { C, cv, W, H, hits: HIT, info: INFO, a, ur, kt };
  }
  function drawBorder(x, H, g) {
    if (!g.bd || g.bd === 'none') return;
    const col = g.bdc || '#ffffff', w = g.bdw || 10, m = 24;
    x.save(); x.strokeStyle = col; x.fillStyle = col; x.lineJoin = 'round';
    const rect = (i, lw, r) => { x.lineWidth = lw; pathRR(x, m + i, m + i, W - 2 * (m + i), H - 2 * (m + i), r); x.stroke(); };
    if (g.bd === 'solid') rect(w / 2, w, 30);
    else if (g.bd === 'double') { rect(w * .25, w * .5, 32); rect(w * 1.5, w * .5, 22); }
    else if (g.bd === 'dashed') { x.setLineDash([w * 3, w * 1.6]); rect(w / 2, w, 30); }
    else if (g.bd === 'dotted') { x.lineCap = 'round'; x.setLineDash([0, w * 1.9]); rect(w / 2, w, 30); }
    else if (g.bd === 'thick') { rect(w, w * 2, 52); x.globalAlpha = .7; rect(w * 2.6, Math.max(2, w * .3), 38); }
    else if (g.bd === 'ornate') {
      rect(w * .2, w * .4, 30); rect(w * 1.7, w * .4, 22);
      const o = m + w * 1.7, pts = [[o, o], [W - o, o], [o, H - o], [W - o, H - o]];
      pts.forEach(p => { x.beginPath(); x.arc(p[0], p[1], w * 1.5, 0, 7); x.fill(); });
      [[W / 2, o], [W / 2, H - o], [o, H / 2], [W - o, H / 2]].forEach(p => { x.save(); x.translate(p[0], p[1]); x.rotate(Math.PI / 4); x.fillRect(-w * .9, -w * .9, w * 1.8, w * 1.8); x.restore(); });
    }
    x.restore();
  }
  async function exportP(r, S) {
    const url = r.cv.toDataURL('image/png'), blob = await new Promise(res => r.cv.toBlob(res, 'image/png'));
    return { C: r.C, url, blob, S, hits: r.hits };
  }
  async function poster(o, S) { S = S || load(o); const r = await render(o, S); return exportP(r, S); }

  /* ---------- ایڈیٹر ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function edit(o, P, apply) {
    const old = document.getElementById('pbtPEd'); if (old) old.remove();
    let S = JSON.parse(JSON.stringify((P && P.S) || load(o))); S.g = S.g || {}; S.e = S.e || {};
    const S0 = JSON.stringify(S);
    let res = null, sel = { id: null, w: null }, tab = 'text', busy = false, again = false, closed = false;
    const ov = document.createElement('div'); ov.id = 'pbtPEd';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483640;background:#0f172a;display:flex;flex-direction:column;direction:rtl;font-family:Noori,system-ui,sans-serif;color:#0f172a';
    ov.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:#1e293b;color:#fff"><b style="flex:1;font-size:18px">✏️ پوسٹر ایڈٹ</b><span id="pedMsg" style="font-size:13px;color:#fde68a"></span></div>'
      + '<div id="pedPrev" style="flex:1;overflow:auto;padding:8px;min-height:120px"><div id="pedWrap" style="position:relative;max-width:520px;margin:0 auto"><canvas id="pedCv" style="width:100%;display:block;border-radius:12px;background:#334155"></canvas><div id="pedSel" style="position:absolute;border:3px dashed #f59e0b;background:rgba(245,158,11,.12);border-radius:8px;pointer-events:none;display:none"></div></div><div style="text-align:center;color:#94a3b8;font-size:13px;margin-top:6px">👆 پوسٹر پر کسی لفظ یا لائن کو دبائیں</div></div>'
      + '<div style="background:#f8fafc;border-radius:18px 18px 0 0;max-height:47vh;display:flex;flex-direction:column"><div id="pedTabs" style="display:flex;gap:6px;padding:8px 10px 0"></div><div id="pedPanel" style="overflow:auto;padding:8px 12px 6px;flex:1"></div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:6px;padding:6px 10px 10px;border-top:1px solid #e2e8f0"><button data-a="save" style="' + bs('#16a34a') + '">💾 محفوظ کریں</button><button data-a="once" style="' + bs('#2563eb') + '">✔ صرف اس بار</button><button data-a="cancel" style="' + bs('#64748b') + '">✕ منسوخ</button><button data-a="wipe" style="' + bs('#b91c1c') + '">🗑 محفوظ ہٹائیں</button></div></div>';
    document.body.appendChild(ov);
    function bs(bg) { return 'flex:1;min-width:84px;border:0;border-radius:12px;padding:9px 6px;font:15px Noori,system-ui,sans-serif;color:#fff;background:' + bg; }
    const $ = id => ov.querySelector('#' + id), cv = $('pedCv'), msg = t => { $('pedMsg').textContent = t || ''; if (t) setTimeout(() => { if ($('pedMsg') && $('pedMsg').textContent === t) $('pedMsg').textContent = ''; }, 3500); };
    const ent = id => (S.e[id] = S.e[id] || {});
    function prune(id) { const e = S.e[id]; if (!e) return; if (e.w) { Object.keys(e.w).forEach(i => { if (!Object.keys(e.w[i]).length) delete e.w[i]; }); if (!Object.keys(e.w).length) delete e.w; } Object.keys(e).forEach(k => { if (e[k] == null || e[k] === '') delete e[k]; }); if (!Object.keys(e).length) delete S.e[id]; }

    let needPanel = false;
    async function redraw(skip) {
      if (!skip) needPanel = true;
      if (busy) { again = true; return; }
      busy = true;
      try { do { again = false; res = await render(o, S); cv.width = res.W; cv.height = res.H; cv.getContext('2d').drawImage(res.cv, 0, 0); window.PBTPosterEd.last = res; } while (again); } catch (e) { msg('⚠️ پوسٹر بنانے میں مسئلہ'); }
      busy = false; markSel(); if (!closed && needPanel) { needPanel = false; renderPanel(); }
    }
    function markSel() {
      const s = $('pedSel'); if (!s || !res) return; const b = sel.id && res.hits[sel.id]; if (!b) { s.style.display = 'none'; return; }
      let r = b; if (sel.w != null) { const w = b.words.find(z => z.i === sel.w); if (w) r = w; }
      const p = 8; s.style.display = 'block'; s.style.left = ((r.x - p) / res.W * 100) + '%'; s.style.top = ((r.y - p) / res.H * 100) + '%'; s.style.width = ((r.w + 2 * p) / res.W * 100) + '%'; s.style.height = ((r.h + 2 * p) / res.H * 100) + '%';
    }
    /* پوسٹر پر ٹچ → لفظ / لائن چننا */
    cv.addEventListener('click', e => {
      if (!res) return; const rc = cv.getBoundingClientRect(), px = (e.clientX - rc.left) / rc.width * res.W, py = (e.clientY - rc.top) / rc.height * res.H, pad = 14;
      let best = null, ba = 1e12;
      Object.keys(res.hits).forEach(id => { const b = res.hits[id]; if (px >= b.x - pad && px <= b.x + b.w + pad && py >= b.y - pad && py <= b.y + b.h + pad) { const ar = b.w * b.h; if (ar < ba) { ba = ar; best = id; } } });
      if (!best) { sel = { id: null, w: null }; tab = 'design'; markSel(); renderPanel(); return; }
      const b = res.hits[best]; let wi = null; b.words.forEach(w => { if (px >= w.x - 8 && px <= w.x + w.w + 8 && py >= w.y && py <= w.y + w.h) wi = w.i; });
      const same = sel.id === best; sel = { id: best, w: same && wi != null ? wi : null, tw: wi }; tab = 'text'; markSel(); renderPanel();
    });

    /* پینل */
    const lab = t => '<div style="font-size:14px;color:#475569;margin:8px 0 3px">' + t + '</div>';
    const chip = (a, t, on) => '<button data-c="' + a + '" style="border:0;border-radius:10px;padding:7px 11px;font:15px Noori,system-ui,sans-serif;background:' + (on ? '#2563eb' : '#e2e8f0') + ';color:' + (on ? '#fff' : '#0f172a') + '">' + t + '</button>';
    const inpS = 'width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:8px;font:17px Noori,system-ui,sans-serif;direction:rtl';
    function renderTabs() { $('pedTabs').innerHTML = chip('tab:text', '✏️ لکھائی', tab === 'text') + chip('tab:design', '🎨 پوسٹر کا ڈیزائن', tab === 'design'); }
    function curTarget() {   /* جس پر تبدیلی لگنی ہے: پوری لائن یا ایک لفظ */
      const e = ent(sel.id); if (sel.w != null) { e.w = e.w || {}; return e.w[sel.w] = e.w[sel.w] || {}; } return e;
    }
    function renderPanel() {
      renderTabs(); const p = $('pedPanel'); if (!res) { p.innerHTML = '<div style="padding:14px;text-align:center">⏳ …</div>'; return; }
      if (tab === 'design') { p.innerHTML = designHtml(); return; }
      if (!sel.id) { p.innerHTML = '<div style="padding:14px;text-align:center;color:#475569;font-size:17px">👆 پوسٹر پر جس لکھائی کو بدلنا ہے اسے دبائیں<br><small>پوری لائن بدلنی ہو تو لائن پر، صرف ایک لفظ ہو تو اسی لفظ پر دبائیں</small></div>'; return; }
      const I = res.info[sel.id], e = S.e[sel.id] || {}, wmode = sel.w != null, wd = wmode ? ((e.w && e.w[sel.w]) || {}) : null;
      const winfo = wmode ? I.words.find(z => z.i === sel.w) : null;
      const sz = wmode ? (wd.s || I.sz) : I.sz, col = wmode ? (wd.c || I.col) : I.col, bgv = wmode ? (wd.nb ? null : (wd.bg || null)) : I.bg, fk = (wmode ? (wd.f || I.f) : I.f) || I.defF;
      let h = '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><b style="font-size:17px">منتخب: ' + esc(I.label) + '</b>' + chip('scope:line', 'پوری لائن', !wmode) + (sel.tw != null || wmode ? chip('scope:word', 'صرف لفظ «' + esc((winfo || I.words.find(z => z.i === (sel.tw != null ? sel.tw : sel.w)) || { t: '' }).t) + '»', wmode) : '') + '</div>';
      if (!wmode) h += lab('📝 عبارت (جو لکھنا ہو لکھیں)') + '<textarea data-keep="1" data-f="text" rows="3" style="' + inpS + '">' + esc(I.hidden ? '' : I.text) + '</textarea><div style="display:flex;gap:6px;margin-top:4px">' + chip('act:deftext', '↩ اصل عبارت', 0) + chip('act:hide', I.hidden ? '👁 لائن دکھائیں' : '🙈 لائن چھپائیں', I.hidden) + '</div>';
      h += lab('🔤 فونٹ') + '<button data-c="act:font" style="' + inpS + ';text-align:right;background:#fff;font-family:' + esc(FM[fk] ? FM[fk].fam : 'inherit') + ';font-size:22px">' + esc((FM[fk] || { n: fk }).n) + ' ▾</button>';
      h += lab('🔠 سائز: <b id="pedSzV">' + sz + '</b>') + '<div style="display:flex;gap:6px;align-items:center"><button data-c="act:szm" style="' + sq() + '">−</button><input data-f="size" type="range" min="14" max="170" step="1" value="' + sz + '" style="flex:1"><button data-c="act:szp" style="' + sq() + '">+</button></div>';
      h += lab('🎨 لکھائی کا رنگ') + '<input data-f="col" type="color" value="' + toHex(col) + '" style="width:100%;height:38px;border:0;border-radius:10px;background:none">';
      h += lab('🟦 لکھائی کا بیک گراؤنڈ') + '<div style="display:flex;gap:8px;align-items:center"><label style="display:flex;gap:6px;align-items:center;font-size:16px"><input data-f="bgon" type="checkbox" ' + (bgv ? 'checked' : '') + '> لگائیں</label><input data-f="bg" type="color" value="' + toHex(bgv || I.defBg || '#fef3c7') + '" style="flex:1;height:38px;border:0;border-radius:10px;background:none"></div>';
      h += '<div style="margin-top:8px">' + chip('act:resetsel', wmode ? '↩ اس لفظ کو اصل حالت پر' : '↩ اس لائن کو اصل حالت پر', 0) + '</div>';
      p.innerHTML = h;
    }
    function sq() { return 'border:0;border-radius:10px;width:44px;height:40px;font:24px system-ui;background:#e2e8f0'; }
    function designHtml() {
      const g = S.g, a = res.a;
      const cc = (id, t, v) => '<div style="flex:1"><div style="font-size:14px;color:#475569">' + t + '</div><input data-g="' + id + '" type="color" value="' + toHex(v) + '" style="width:100%;height:38px;border:0;border-radius:10px;background:none"></div>';
      let h = lab('🌈 پوسٹر کے پس منظر کے رنگ') + '<div style="display:flex;gap:8px">' + cc('c1', 'اوپر کا رنگ', g.c1 || a.c1) + cc('c2', 'نیچے کا رنگ', g.c2 || a.c2) + '</div>';
      h += lab('☀️ ہلکا ◀ ▶ گہرا: <b>' + (g.l ? -g.l : 0) + '</b>') + '<input data-g="l" type="range" min="-45" max="45" value="' + (-(g.l || 0)) + '" style="width:100%">';
      h += lab('🎚 پھیکا ◀ ▶ تیز رنگ: <b>' + (g.s || 0) + '</b>') + '<input data-g="s" type="range" min="-100" max="100" value="' + (g.s || 0) + '" style="width:100%">';
      h += '<label style="display:flex;gap:6px;align-items:center;font-size:16px;margin-top:6px"><input data-g="pat" type="checkbox" ' + (g.pat === 0 ? '' : 'checked') + '> پس منظر کے گول / لکیروں والے ڈیزائن</label>';
      h += lab('🪪 سفید کارڈ') + '<div style="display:flex;gap:8px;align-items:end">' + cc('card', 'کارڈ کا رنگ', g.card || '#ffffff') + '<label style="display:flex;gap:5px;align-items:center;font-size:15px;white-space:nowrap"><input data-g="cbdon" type="checkbox" ' + (g.cbd ? 'checked' : '') + '> کارڈ پر لکیر</label>' + cc('cbd', 'لکیر کا رنگ', g.cbd || '#cbd5e1') + '</div>';
      h += lab('🖼 پوسٹر کی بارڈر') + '<div style="display:flex;gap:5px;flex-wrap:wrap">' + BORDERS.map(b => chip('bd:' + b[0], b[1], (g.bd || 'none') === b[0])).join('') + '</div>';
      h += '<div style="display:flex;gap:8px;align-items:end">' + cc('bdc', 'بارڈر کا رنگ', g.bdc || '#ffffff') + '<div style="flex:1"><div style="font-size:14px;color:#475569">موٹائی: <b>' + (g.bdw || 10) + '</b></div><input data-g="bdw" type="range" min="4" max="30" value="' + (g.bdw || 10) + '" style="width:100%"></div></div>';
      h += '<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">' + chip('act:resetdesign', '↩ ڈیزائن اصل حالت پر', 0) + chip('act:saveall', '💾 یہ ڈیزائن سب پوسٹروں کے لیے', 0) + '</div>';
      return h;
    }
    /* فونٹ منتخب کرنے کی فہرست — ہر نام اپنے ہی فونٹ میں */
    async function pickFont(cur, done) {
      msg('⏳ فونٹ لوڈ ہو رہے ہیں…'); await loadAllFonts(); msg('');
      const L = document.createElement('div'); L.style.cssText = 'position:absolute;inset:0;z-index:5;background:rgba(15,23,42,.6);display:flex;align-items:flex-end;justify-content:center';
      const row = f => '<div data-k="' + f.k + '" style="padding:10px 16px;border-bottom:1px solid #e2e8f0;font-family:' + esc(f.fam) + ';font-size:' + (f.en ? 22 : 28) + 'px;direction:' + (f.en ? 'ltr;text-align:left' : 'rtl') + ';background:' + (f.k === cur ? '#dbeafe' : '#fff') + '">' + (f.k === cur ? '✔ ' : '') + esc(f.n) + '</div>';
      L.innerHTML = '<div style="background:#fff;border-radius:18px 18px 0 0;width:100%;max-width:520px;max-height:72vh;overflow:auto"><div style="padding:10px 16px;font:bold 17px Noori,system-ui;background:#f1f5f9">🔤 فونٹ چنیں — نام اسی فونٹ میں لکھا ہے</div><div style="padding:6px 16px;font:14px Noori,system-ui;color:#64748b">اردو فونٹ</div>'
        + FONTS.filter(f => !f.en).map(row).join('') + '<div style="padding:6px 16px;font:14px Noori,system-ui;color:#64748b">انگلش / ہندسے</div>' + FONTS.filter(f => f.en).map(row).join('') + '<div data-k="" style="padding:12px;text-align:center;font:17px Noori,system-ui;color:#b91c1c">✕ بند</div></div>';
      ov.appendChild(L);
      L.addEventListener('click', e => { const r = e.target.closest('[data-k]'); if (!r && e.target !== L) return; L.remove(); if (r && r.dataset.k) done(r.dataset.k); });
    }
    /* پینل کے بٹن */
    ov.addEventListener('click', async e => {
      const b = e.target.closest('[data-c]'), ab = e.target.closest('[data-a]');
      if (ab) { await bottom(ab.dataset.a); return; }
      if (!b) return; const c = b.dataset.c, i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
      if (k === 'tab') { tab = v; renderPanel(); return; }
      if (k === 'scope') { if (v === 'word') { sel.w = sel.tw != null ? sel.tw : sel.w; } else sel.w = null; markSel(); renderPanel(); return; }
      if (k === 'bd') { S.g.bd = v === 'none' ? '' : v; redraw(); return; }
      if (k !== 'act') return;
      if (v === 'font') { const I = res.info[sel.id], wm = sel.w != null, t = wm ? ((S.e[sel.id] && S.e[sel.id].w && S.e[sel.id].w[sel.w]) || {}) : (S.e[sel.id] || {}); pickFont((t.f || I.f) || I.defF, fk => { const tg = curTarget(); tg.f = fk; redraw(); }); return; }
      if (v === 'szm' || v === 'szp') { const I = res.info[sel.id], tg = curTarget(); tg.s = Math.max(14, Math.min(170, (tg.s || I.sz) + (v === 'szp' ? 2 : -2))); redraw(); return; }
      if (v === 'deftext') { const e2 = ent(sel.id); delete e2.t; delete e2.hide; prune(sel.id); redraw(); return; }
      if (v === 'hide') { const e2 = ent(sel.id); if (e2.hide) delete e2.hide; else e2.hide = 1; prune(sel.id); redraw(); return; }
      if (v === 'resetsel') { if (sel.w != null) { const e2 = ent(sel.id); if (e2.w) delete e2.w[sel.w]; } else delete S.e[sel.id]; if (S.e[sel.id]) prune(sel.id); redraw(); return; }
      if (v === 'resetdesign') { S.g = {}; redraw(); return; }
      if (v === 'saveall') { const ok = save(o, S, true); msg(ok ? '✅ ڈیزائن سب پوسٹروں کے لیے محفوظ' : '⚠️ محفوظ نہ ہو سکا'); return; }
    });
    ov.addEventListener('input', e => {
      const t = e.target, f = t.dataset.f, gk = t.dataset.g; if (!res) return;
      if (gk) {
        if (gk === 'l') S.g.l = -(+t.value); else if (gk === 's') S.g.s = +t.value; else if (gk === 'bdw') S.g.bdw = +t.value;
        else if (gk === 'pat') S.g.pat = t.checked ? 1 : 0; else if (gk === 'cbdon') { if (t.checked) S.g.cbd = S.g.cbd || '#cbd5e1'; else delete S.g.cbd; }
        else if (gk === 'cbd') S.g.cbd = t.value; else S.g[gk] = t.value;
        const lb = (gk === 'l' || gk === 's' || gk === 'bdw') && t.previousElementSibling && t.previousElementSibling.querySelector('b'); if (lb) lb.textContent = t.value;
        redraw(true); return;
      }
      if (!f || !sel.id) return;
      if (f === 'text') { const e2 = ent(sel.id); const v = t.value; if (v === '' ) { delete e2.t; e2.hide = 1; } else { delete e2.hide; if (v === res.info[sel.id].defText) delete e2.t; else e2.t = v; } if (!e2.t && !e2.hide) prune(sel.id); }
      else if (f === 'size') { curTarget().s = +t.value; const sv = $('pedSzV'); if (sv) sv.textContent = t.value; }
      else if (f === 'col') curTarget().c = t.value;
      else if (f === 'bgon') { const tg = curTarget(); const I = res.info[sel.id], bgc = ov.querySelector('[data-f="bg"]').value; if (t.checked) { delete tg.nb; tg.bg = bgc; } else { tg.nb = 1; delete tg.bg; } }
      else if (f === 'bg') { const tg = curTarget(); tg.bg = t.value; delete tg.nb; const cb = ov.querySelector('[data-f="bgon"]'); if (cb) cb.checked = true; }
      redraw(true);
    });
    async function bottom(a) {
      if (a === 'cancel') { closed = true; ov.remove(); return; }
      if (a === 'wipe') { if (!confirm('اس قسم کے پوسٹر کی محفوظ تبدیلیاں ہٹا دیں؟ (پوسٹر اصل حالت پر آ جائے گا)')) return; wipe(o); S = { g: {}, e: {} }; sel = { id: null, w: null }; msg('🗑 محفوظ تبدیلیاں ہٹ گئیں'); redraw(); return; }
      msg('⏳ …'); let r2; try { r2 = await render(o, S); } catch (er) { msg('⚠️ مسئلہ'); return; }
      const np = await exportP(r2, JSON.parse(JSON.stringify(S)));
      if (a === 'save') { const ok = save(o, S, false); try { alert(ok ? '✅ محفوظ ہو گیا — اگلی بار اسی قسم کا پوسٹر اسی انداز میں کھلے گا' : '⚠️ محفوظ نہ ہو سکا (اس بار کے لیے پوسٹر بدل دیا ہے)'); } catch (e3) {} }
      closed = true; ov.remove(); try { apply(np); } catch (er) {}
    }
    renderTabs(); $('pedPanel').innerHTML = '<div style="padding:14px;text-align:center">⏳ پوسٹر اور فونٹ لوڈ ہو رہے ہیں…</div>';
    loadAllFonts().then(() => {}); redraw();
    return ov;
  }
  window.PBTPosterEd = { poster, edit, load, render, FONTS, loadFont, loadAllFonts };   /* HD#460: فونٹ لسٹ کی کوٹیشن غلطی ٹھیک؛ پوسٹر اسٹوڈیو کے لیے فونٹ لوڈر */
})();
