/* HD0412FR292 (مالک کا حکم — «فروٹ منڈی کے گاہک کو AIO POS کا انگلش پیغام کیوں»):
   پیکج / ٹرائل کی یاد دہانی — ہر ایپ کا اپنا نام، اپنا آئیکن، اپنا رنگ اور خوبصورت پوسٹر (تصویر)؛
   اردو ایپس (سبزی منڈی، فروٹ منڈی، مدرسہ، مکتبہ) پر پکا اردو، AIO / FFPOS پر انگلش۔
   حالتیں: ٹرائل باقی / ٹرائل ختم / پیکج ختم ہونے والا / پیکج ختم۔ نیچے «PBT CodeLabs»۔
   window.PBTRemind.open({app, name, aio, idn, st, mobile}) — پوسٹر + متن کا پیش نظارہ، پھر بھیجیں۔ */
(function () {
  'use strict';
  const BASE = 'https://pbtcodelabs-pbt.github.io/';
  const A = {
    SM: { v: 'sabzi-mandi', ur: 1, n: 'سبزی منڈی', ic: BASE + 'SM/icons/icon-512.png', c1: '#1e40af', c2: '#0b1f5c', rq: '📦 پیکج منگوائیں' },
    FM: { ur: 1, n: 'فروٹ منڈی', ic: BASE + 'FM/icons/icon-512.png', c1: '#15803d', c2: '#064e2b', rq: '📦 پیکج منگوائیں' },
    MD: { v: 'madrasa', ur: 1, n: 'مدرسہ مینجمنٹ', ic: BASE + 'Hifz-progress/icon-192.png', c1: '#047857', c2: '#053b2c', rq: '📦 پیکج و سبسکرپشن' },
    MA: { v: 'maktaba', ur: 1, n: 'میرا مکتبہ', ic: BASE + 'MA/icons/icon-512.png', c1: '#7c2d12', c2: '#3b1206', rq: '📩 پیکج منگوائیں' },
    /* پلے اسٹور ایپس: قیمت / باہر کی ادائیگی کا ذکر نہیں — صرف Google Play */
    MCS: { v: 'mcs-taaruf', ur: 1, n: 'مائی سٹی شائنز', ic: BASE + 'MCS/icons/icon-192.png', c1: '#7e22ce', c2: '#2e0a4f', play: 1,
      pst: 'ایپ میں My Portal پر سبز بٹن دبا کر Google Play سے سبسکرپشن لیں',
      ptl: 'Google Play سے سبسکرپشن لیتے ہی آپ کا کاروبار خود Approved ہو کر پورے پاکستان میں لوگوں کو نظر آئے گا۔' },
    AIO: { v: 'aio', ur: 0, n: 'AIO POS', ic: BASE + 'AIO/icon-512.png', c1: '#1e3a8a', c2: '#0b1640', play: 1 },
    FF: { ur: 0, n: 'FFPOS', ic: 'https://ffpos-pbt.github.io/icon-512.png', c1: '#b91c1c', c2: '#4c0808', play: 1 }
  };
  const p2 = n => String(n).padStart(2, '0');
  const dmy = ts => { const d = new Date(ts); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear(); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* 🎬 HD#545 (مالک کا حکم): خوش آمدید کے میسج میں اسی ایپ کی تعارفی ویڈیو کا صفحہ (help/v/) — ایپ کی ویڈیو نہ ہو (فروٹ منڈی) تو خالی */
  const vurl = app => { const v = (A[app] || {}).v; return v ? BASE + 'help/v/' + v + '.html' : ''; };
  const vline = (app, ur) => { const v = vurl(app); return v ? (ur ? '🎬 ایپ کا تعارف 1 منٹ میں دیکھیں:' : '🎬 See the app in 1 minute (Urdu video):') + '\n' + v : ''; };

  /* 🎁 HD#562 (مالک کا حکم، 28 دسمبر 2026): پیکج کی یاد دہانی میں «تحفہ پیکج» — دوست کو دعوت دیں، اس کے پہلے پیکج پر 30 دن مفت + «ابھی دعوت دیں» (help/v/dawat.html، ایپ کے ہوم والا ہی دعوتی میسج)۔
     صرف اسے جس نے پیکج لیا ہو (soon / exp): ٹرائل والے کو سرور دن نہیں دیتا (قانون 1️⃣1️⃣)، اس سے وعدہ نہیں۔ HD#563 (مالک کا حکم): مدرسہ، مکتبہ، سبزی منڈی تینوں میں ایک ہی عبارت */
  const GIFT = { MD: 'dawat', MA: 'dawat-ma', SM: 'dawat-sm' };   /* help/v/ کا صفحہ */
  function gift(o, k) {
    const g = GIFT[o.app], c = (/(\d{5})$/.exec(String(o.aio || '')) || [])[1];
    if (!g || !c || (k.t !== 'soon' && k.t !== 'exp')) return null;
    const url = BASE + 'help/v/' + g + '.html?c=' + c, t = '🎁 زبردست تحفہ پیکج 🎁', btn = '🤝 ابھی دعوت دیں';
    const b = 'پیکج خریدے بغیر 30 دن مفت چاہتے ہیں؟ کسی دوست یا عزیز کو ایپ کی دعوت دیں۔ جیسے ہی وہ اپنا پہلا پیکج لیں گے، آپ کی ایپ میں 30 دن مفت تحفے کے طور پر خود لگ جائیں گے۔';
    return { t, b, btn, sub: 'یہ بٹن ساتھ آئے میسج کے لنک میں ہے', url, text: ['━━━━━━━━━━', '*' + t + '*', b, '', '👇 *ابھی دعوت دیں* (تیار دعوتی میسج، بس دوست چنیں):', url, '━━━━━━━━━━'] };
  }

  /* حالت → کیا کہنا ہے */
  function kind(st, o) {
    if (o && o.welcome) return { t: 'hi', left: st && st.left, exp: st && st.exp, tr: !!(st && st.k === 'trial') };   /* HD#458 (#789): خوش آمدید */
    const k = st && st.k;
    if (k === 'trial') return { t: 'trial', left: st.left, exp: st.exp };
    if (k === 'act' || k === 'app') { const x = st.exp || (st.ent && st.ent.exp), z = t => new Date(t).setHours(0, 0, 0, 0); return { t: 'soon', left: st.left, exp: x, dd: x ? Math.round((z(x) - z(Date.now())) / 864e5) : st.left }; }   /* dd = تاریخ کے حساب سے دن: 0 آج، 1 کل */
    if (k === 'exp') return { t: 'exp', exp: st.exp || (st.ent && st.ent.exp) };
    return { t: 'tend', exp: st && st.exp };
  }
  function honor(name, ur) {
    const n = String(name || '').trim();
    if (!ur) return n ? 'Dear ' + n : 'Dear Customer';
    if (!n) return 'محترم صارف';
    return 'محترم ' + n + (/صاحب|صاحبہ|جناب|حافظ|قاری|مولانا|مفتی/.test(n) ? '' : ' صاحب');
  }
  /* پوسٹر اور پیغام دونوں ایک ہی متن سے */
  function content(o) {
    const a = A[o.app] || A.AIO, k = kind(o.st, o), ur = !!a.ur;
    if (ur && k.t === 'hi') {   /* HD#458 (#789): نئے سائن اپ کا خوش آمدید پوسٹر / پیغام */
      const status = 'خوش آمدید! ' + a.n + ' میں آپ کا استقبال ہے', date = k.tr && k.exp ? 'مفت ٹرائل کی آخری تاریخ: ' + dmy(k.exp) : '';
      const lead = 'ہماری ' + a.n + ' ایپ منتخب کرنے کا بہت شکریہ۔' + (k.tr && k.left > 0 ? ' آپ کا مفت ٹرائل ' + k.left + ' دن کا ہے — سارے فیچرز آزما کر دیکھیں۔' : '');
      const steps = ['ایپ کے سارے فیچرز بے فکر ہو کر استعمال کریں', 'کوئی مشکل یا مشورہ ہو تو ایپ کے «HELP» میں ہمیں لکھیں'];
      const tail = 'ہماری ٹیم ہر قدم پر آپ کے ساتھ ہے۔ آپ کا سارا ریکارڈ محفوظ رہے گا۔';
      return { ur, a, k, hi: honor(o.name, 1), status, date, lead, steps, tail, idl: '🆔 ' + o.idn + ': ' + o.aio, thanks: 'شکریہ 🌹',
        text: ['السلام علیکم 🌹', honor(o.name, 1) + '،', '', '📱 ' + a.n, '🎉 ' + status + '۔' + (date ? '\n📅 ' + date : ''), '', lead, '✅ ' + steps[0], '💬 ' + steps[1], ''].concat(vline(o.app, 1) ? [vline(o.app, 1), ''] : [], [tail, '🆔 ' + o.idn + ': ' + o.aio, '', 'شکریہ 🌹 — PBT CodeLabs']).join('\n') };
    }
    if (!ur && k.t === 'hi') {
      const status = 'Welcome to ' + a.n + '!', date = k.tr && k.exp ? 'Free trial ends: ' + dmy(k.exp) : '';
      const lead = 'Thank you for choosing ' + a.n + '.' + (k.tr && k.left > 0 ? ' Your free trial is ' + k.left + ' day' + (k.left === 1 ? '' : 's') + ' — explore every feature.' : '');
      const steps = ['Use all the features with confidence', 'Need help or have a suggestion? Tap «HELP» in the app'];
      const tail = 'Our team is with you every step of the way. Your data stays safe.';
      return { ur, a, k, hi: honor(o.name, 0), status, date, lead, steps, tail, idl: '🆔 ' + o.idn + ': ' + o.aio, thanks: 'Thank you 🙏',
        text: ['Hello 👋', honor(o.name, 0) + ',', '', '📱 ' + a.n, '🎉 ' + status + (date ? '\n📅 ' + date : ''), '', lead, '✅ ' + steps[0], '💬 ' + steps[1], ''].concat(vline(o.app, 0) ? [vline(o.app, 0), ''] : [], [tail, '🆔 ' + o.idn + ': ' + o.aio, '', 'Thank you 🙏 — PBT CodeLabs']).join('\n') };
    }
    if (ur) {
      const status = k.t === 'trial' ? 'آپ کے مفت ٹرائل کے ' + k.left + ' دن باقی ہیں'
        : k.t === 'soon' ? 'آپ کا پیکج ' + (k.dd === 0 ? 'آج' : k.dd === 1 ? 'کل' : k.left + ' دن میں') + ' ختم ہو رہا ہے'
        : k.t === 'exp' ? 'آپ کا پیکج ختم ہو چکا ہے'
        : 'آپ کا مفت ٹرائل ختم ہو چکا ہے';
      const date = k.exp ? (k.t === 'trial' || k.t === 'soon' ? 'آخری تاریخ: ' : 'ختم ہوا: ') + dmy(k.exp) : '';
      const lead = k.t === 'trial' ? 'امید ہے ' + a.n + ' ایپ آپ کو پسند آ رہی ہے۔ اپنا کام اور سروسز بغیر رکاوٹ جاری رکھنے کے لیے:'
        : k.t === 'soon' ? 'اگر آپ ' + a.n + ' ایپ کو پسند کر رہے ہیں تو اپنی سروسز بغیر کسی رکاوٹ اور تعطل کے جاری رکھنے کے لیے اپنا پیکج رینیو کر لیں:'
        : 'اپنا کام اور سروسز بغیر رکاوٹ جاری رکھنے کے لیے:';
      const steps = [a.play ? (k.t === 'soon' ? 'گوگل پلے اسٹور سے اپنا پیکج رینیو کر لیں' : a.pst || 'ایپ میں Google Play سے اپنا پیکج چنیں') : a.rq ? 'ایپ میں «' + a.rq + '» دبا کر پیکج کی درخواست بھیجیں' : 'پیکج لگوانے کے لیے اسی پیغام کا جواب دیں',
        a.play ? 'گوگل پلے سے پیکج لینے میں کوئی مشکل ہو تو اپنا مسئلہ ایپ کے «HELP» میں لکھ کر پوچھ لیں' : 'یا ایپ کے «HELP» میں ہم سے بات کریں'];
      const tail0 = a.play ? (a.ptl || 'Google Play سے پیکج لیتے ہی ایپ آپ کے موبائل پر خود چالو ہو جائے گی — آپ کا سارا ریکارڈ محفوظ رہے گا۔') : 'پیکج منگوانے پر ہمارے سسٹم سے آپ کی ' + o.idn + ' پر سبسکرپشن پیکج خود لگا دیا جائے گا اور آپ کے موبائل پر خود چالو ہو جائے گا۔';
      const tail = k.t === 'soon' && a.play ? '🎁 پریشان نہ ہوں: Google Play سے پیکج رینیو کریں گے تو آپ کے پچھلے بچے ہوئے ' + k.left + ' دن بھی ساتھ جمع ہو جائیں گے — آپ کا کوئی دن ضائع نہیں ہوگا۔ آپ کا سارا ریکارڈ محفوظ رہے گا۔' : k.t === 'soon' ? '🎁 اچھی خبر: ابھی نیا پیکج منگوا لیں گے تو آپ کے موجودہ پیکج کے بچے ہوئے ' + k.left + ' دن ضائع نہیں ہوں گے — نئے پیکج میں جمع ہو جائیں گے (مثلاً 30 دن کا پیکج + ' + k.left + ' دن = ' + (30 + k.left) + ' دن)۔ ' + tail0 : tail0;
      const gf = gift(o, k);
      return { gift: gf, ur, a, k, hi: honor(o.name, 1), status, date, lead, steps, tail, idl: '🆔 ' + o.idn + ': ' + o.aio, thanks: 'شکریہ 🌹',
        text: ['السلام علیکم 🌹', honor(o.name, 1) + '،', '', '📱 ' + a.n, '⏳ ' + status + '۔' + (date ? '\n📅 ' + date : ''), '', lead, '✅ ' + steps[0], '💬 ' + steps[1], '', tail].concat(gf ? ['', ...gf.text] : [], ['🆔 ' + o.idn + ': ' + o.aio, '', 'شکریہ 🌹 — PBT CodeLabs']).join('\n') };
    }
    const status = k.t === 'trial' ? 'Your free trial has ' + k.left + ' day' + (k.left === 1 ? '' : 's') + ' left'
      : k.t === 'soon' ? 'Your package expires ' + (k.dd === 0 ? 'today' : k.dd === 1 ? 'tomorrow' : 'in ' + k.left + ' days')
      : k.t === 'exp' ? 'Your package has expired' : 'Your free trial has ended';
    const date = k.exp ? (k.t === 'trial' || k.t === 'soon' ? 'Last date: ' : 'Ended on: ') + dmy(k.exp) : '';
    const lead = k.t === 'soon' ? 'If you like using ' + a.n + ', please renew your package so your services keep running without any interruption:' : 'To keep your work and services running without interruption:';
    const steps = a.play ? [k.t === 'soon' ? 'Renew your package from the Google Play Store' : 'Choose a package in the app (Google Play)', 'Need help with Google Play? Write your question in the app «HELP»'] : ['Request a package from the app or reply to this message', 'Need help? Tap «HELP» in the app'];
    const tail0 = a.play ? 'Your data stays safe — the app continues as soon as the package is active.' : 'Our system will switch it on for your ' + o.idn + ' — it starts on your phone automatically.';
    const tail = k.t === 'soon' && a.play ? '🎁 Do not worry: when you renew through Google Play, your remaining ' + k.left + ' day' + (k.left === 1 ? '' : 's') + ' are added too — no day is lost. Your data stays safe.' : k.t === 'soon' ? '🎁 Good news: if you renew now, the remaining ' + k.left + ' day' + (k.left === 1 ? '' : 's') + ' of your current package are NOT lost — they are added to your new package (e.g. 30-day package + ' + k.left + ' = ' + (30 + k.left) + ' days). ' + tail0 : tail0;
    return { ur, a, k, hi: honor(o.name, 0), status, date, lead, steps, tail, idl: '🆔 ' + o.idn + ': ' + o.aio, thanks: 'Thank you 🙏',
      text: ['Hello 👋', honor(o.name, 0) + ',', '', '📱 ' + a.n, '⏳ ' + status + '.' + (date ? '\n📅 ' + date : ''), '', lead, '✅ ' + steps[0], '💬 ' + steps[1], '', tail, '🆔 ' + o.idn + ': ' + o.aio, '', 'Thank you 🙏 — PBT CodeLabs'].join('\n') };
  }

  function img(src) { return new Promise(r => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); i.src = src; setTimeout(() => r(null), 6000); }); }
  function rr(x, c, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); if (c) { x.fillStyle = c; x.fill(); } }
  function wrap(x, t, w) { const out = []; let line = ''; String(t).split(/\s+/).forEach(wd => { const s = line ? line + ' ' + wd : wd; if (x.measureText(s).width > w && line) { out.push(line); line = wd; } else line = s; }); if (line) out.push(line); return out; }

  async function poster(o) {
    const C = content(o), a = C.a, W = 1080, UR = '"Jameel Noori Nastaleeq",Noori,serif', UK = '"PBTDig",NooriK,"Jameel Noori Nastaleeq Kasheeda",Noori,serif', EN = 'Arial,"Liberation Sans",Arimo,Helvetica,sans-serif';
    /* HD#456: پوسٹر میں سارے ہندسے (اردو کے اندر بھی) انگلش Arial میں — صرف 0-9 اور + - / : = کے لیے الگ فونٹ، باقی اردو کشیدہ نوری نستعلیق */
    try { if (!window.__pbtDig) { const ff = new FontFace('PBTDig', 'local("Arial"), local("Arimo"), local("Liberation Sans"), local("Helvetica"), local("Roboto")', { unicodeRange: 'U+0030-0039, U+002B, U+002D, U+002F, U+003A, U+003D' }); await ff.load(); document.fonts.add(ff); window.__pbtDig = 1; } } catch (e) {}
    try { await Promise.all([document.fonts.load('60px NooriK', 'ابج'), document.fonts.load('60px Noori', 'ابج')]); } catch (e) {}
    const F = (sz, k) => (C.ur ? '' : 'bold ') + sz + 'px ' + (C.ur ? UK : EN), cx = W / 2, cy = 380;
    /* کارڈ کا متن — پہلے ناپ (dry)، پھر اصل؛ کارڈ اور تصویر خود اتنی لمبی کہ کچھ باہر نہ جائے */
    function body(x, dry) {
      const T = (t, X, Y) => { if (!dry) x.fillText(t, X, Y); };
      x.direction = C.ur ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.textBaseline = 'middle';
      let y = cy + 72; x.fillStyle = a.c2; let hs = C.ur ? 58 : 46; x.font = F(hs, 1); while (x.measureText(C.hi).width > W - 220 && hs > 28) { hs -= 2; x.font = F(hs, 1); } T(C.hi, cx, y);
      y += 85; const red = C.k.t !== 'trial' && C.k.t !== 'hi', wel = C.k.t === 'hi'; x.font = F(C.ur ? 48 : 38);
      const sw = Math.min(W - 200, x.measureText(C.status).width + 90);
      if (!dry) rr(x, red ? '#fee2e2' : wel ? '#dcfce7' : '#fef3c7', cx - sw / 2, y - 48, sw, 96, 48); x.fillStyle = red ? '#b91c1c' : wel ? '#166534' : '#92400e'; T(C.status, cx, y + (C.ur ? 4 : 0));
      if (!C.date) y += 22; if (C.date) { y += 76; x.fillStyle = '#475569'; x.font = F(C.ur ? 36 : 30); T(C.date, cx, y); }
      y += 74; x.fillStyle = '#0f172a'; x.font = F(C.ur ? 40 : 32);
      wrap(x, C.lead, W - 240).forEach(l => { T(l, cx, y); y += C.ur ? 62 : 46; });
      y += 8; x.font = F(C.ur ? 38 : 31);
      C.steps.forEach((s, i) => { const ls = wrap(x, s, W - 300), bh = ls.length * (C.ur ? 60 : 44) + 26; if (!dry) rr(x, i ? '#e0f2fe' : '#dcfce7', 120, y - 36, W - 240, bh, 26);
        x.fillStyle = i ? '#075985' : '#166534'; ls.forEach((l, j) => T(l, cx, y + j * (C.ur ? 60 : 44) + 6)); y += bh + 16; });
      y += 18; x.fillStyle = a.c2; x.font = F(C.ur ? 42 : 30, 1); wrap(x, C.tail, W - 220).forEach(l => { T(l, cx, y); y += C.ur ? 66 : 42; });
      if (C.gift) {   /* 🎁 HD#562 */
        x.font = F(40); const gl = wrap(x, C.gift.b, W - 270), top = y - 22, gh = 96 + gl.length * 62 + 170;
        if (!dry) { rr(x, '#fffbeb', 100, top, W - 200, gh, 34); x.strokeStyle = '#d4af37'; x.lineWidth = 6; x.stroke(); }
        y = top + 58; x.fillStyle = '#b91c1c'; x.font = F(56, 1); T(C.gift.t, cx, y); y += 78;
        x.fillStyle = '#3f2d06'; x.font = F(40); gl.forEach(l => { T(l, cx, y); y += 62; });
        y += 22; if (!dry) rr(x, '#b91c1c', cx - 230, y - 46, 460, 92, 46); x.fillStyle = '#fff'; x.font = F(48, 1); T(C.gift.btn, cx, y);
        y += 76; x.fillStyle = '#92400e'; x.font = F(30); T(C.gift.sub, cx, y); y = top + gh + 40;
      }
      y += 6; x.direction = 'ltr'; x.fillStyle = a.c1; x.font = 'bold 34px ' + EN; T(o.idn + ': ' + o.aio, cx, y);
      return y + 50;
    }
    const m = document.createElement('canvas').getContext('2d'), cb = body(m, true), H = Math.max(1350, cb + 150);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    /* پس منظر */
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a.c1); g.addColorStop(1, a.c2); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalAlpha = .09; x.fillStyle = '#fff'; [[90, 120, 180], [990, 260, 240], [140, H - 100, 260], [1000, H - 170, 150]].forEach(c => { x.beginPath(); x.arc(c[0], c[1], c[2], 0, 7); x.fill(); }); x.globalAlpha = 1;
    { const rg = x.createRadialGradient(cx, 260, 40, cx, 260, 760); rg.addColorStop(0, 'rgba(255,255,255,.22)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = rg; x.fillRect(0, 0, W, H);
      x.save(); x.globalAlpha = .06; x.strokeStyle = '#fff'; x.lineWidth = 2; for (let d = -H; d < W; d += 46) { x.beginPath(); x.moveTo(d, 0); x.lineTo(d + H, H); x.stroke(); } x.restore(); }
    /* آئیکن + نام */
    const ic = await img(a.ic);
    x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 30; rr(x, '#fff', cx - 95, 44, 190, 190, 44); x.restore();
    if (ic) { x.save(); rr(x, null, cx - 86, 53, 172, 172, 38); x.clip(); x.drawImage(ic, cx - 86, 53, 172, 172); x.restore(); }
    else { x.fillStyle = a.c1; x.font = 'bold 80px ' + EN; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(a.n.slice(0, 2), cx, 139); }
    x.direction = C.ur ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#fff'; x.font = F(C.ur ? 80 : 60, 1); x.fillText(a.n, cx, 305);
    /* سفید کارڈ */
    x.save(); x.shadowColor = 'rgba(0,0,0,.3)'; x.shadowBlur = 40; rr(x, '#fff', 60, cy, W - 120, cb - cy, 44); x.restore();
    body(x, false);
    /* نیچے */
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 44px ' + EN; x.fillText('PBT CodeLabs', cx, H - 52);
    x.direction = C.ur ? 'rtl' : 'ltr'; x.globalAlpha = .85; x.font = F(C.ur ? 32 : 26); x.fillText(C.thanks, cx, H - 102); x.globalAlpha = 1;
    return { C, url: cv.toDataURL('image/png'), blob: await new Promise(r => cv.toBlob(r, 'image/png')) };
  }

  const waNum = m => { const d = String(m || '').replace(/\D/g, ''); return d.startsWith('92') ? d : d.startsWith('0') ? '92' + d.slice(1) : d.length === 10 ? '92' + d : d; };
  async function open(o) {
    let ov = document.getElementById('pbtRem'); if (ov) ov.remove();
    ov = document.createElement('div'); ov.id = 'pbtRem';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:rgba(15,23,42,.7);display:flex;align-items:center;justify-content:center;padding:12px;direction:rtl';
    ov.innerHTML = '<div style="background:#fff;border-radius:18px;max-width:440px;width:100%;max-height:96vh;overflow:auto;padding:12px;text-align:center;font-family:Noori,serif"><b style="font-size:20px">⏳ پوسٹر بن رہا ہے…</b></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
    /* HD#459: پوسٹر ایڈیٹر کی محفوظ تبدیلیوں کے ساتھ؛ ایڈیٹر نہ چلے تو پرانا پوسٹر ہی بنتا ہے */
    const mkP = async () => { try { if (window.PBTPosterEd) return await window.PBTPosterEd.poster(o); } catch (er) {} return poster(o); };
    let P = await mkP(), fn = (o.app || 'APP') + '-' + o.aio + '.png', file = new File([P.blob], fn, { type: 'image/png' }), n = waNum(o.mobile);
    const box = ov.firstChild, B = (id, lbl, bg) => '<button data-r="' + id + '" style="flex:1;min-width:120px;border:0;border-radius:12px;padding:11px 8px;font:16px Noori,system-ui,sans-serif;color:#fff;background:' + bg + '">' + lbl + '</button>';
    /* HD#524 (مالک کا حکم): اوپر چپکی پٹی — «📦 پیکجز» سے سیدھا اسی فہرست پر جہاں سے چلے تھے */
    const TB = (id, lbl, bg) => '<button data-r="' + id + '" style="border:0;border-radius:12px;padding:8px 16px;font:17px Noori,system-ui,sans-serif;color:#fff;background:' + bg + '">' + lbl + '</button>';
    box.innerHTML = '<div style="position:sticky;top:-12px;z-index:3;margin:-12px -12px 8px;padding:8px 12px;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.15);display:flex;justify-content:space-between;align-items:center">' + TB('pkgs', o.onPkg && !P.C.a.play ? '⚡ پیکج لگائیں' : '📦 پیکجز', '#1e293b') + TB('close', '✕', '#94a3b8') + '</div>'
      + '<b style="font-size:19px;display:block;margin-bottom:6px">💬 ' + esc(P.C.a.n) + ' — ' + (o.welcome ? 'خوش آمدید کا پوسٹر' : P.C.k.t === 'soon' || P.C.k.t === 'exp' ? '🔔 نئے پیکج کی یاد دہانی' : 'یاد دہانی کا پوسٹر') + '</b>'
      + (o.push ? '<button data-r="push" style="display:block;width:100%;border:0;border-radius:14px;padding:12px 8px;margin-bottom:4px;font:19px Noori,system-ui,sans-serif;color:#fff;background:#b91c1c">📲 ان کی ایپ میں یاد دہانی بھیجیں</button><small data-pt style="display:block;color:#166534;font-size:14px;margin-bottom:8px;line-height:1.9">' + (o.push.tag() || 'ان کی ایپ میں پیکجوں اور قیمتوں والا صفحہ کھلے گا، وہیں سے درخواست آپ کو آئے گی') + '</small>' : '')
      + '<img src="' + P.url + '" style="width:100%;border-radius:12px;box-shadow:0 4px 16px rgba(0,0,0,.2)">'
      + '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">' + B('share', '📤 پوسٹر + پیغام بھیجیں', '#16a34a') + B('wab', '💼 میسج: واٹس ایپ بزنس', '#0f766e') + B('wa', '💬 میسج: عام واٹس ایپ', '#0e7490') + (window.PBTPosterEd ? B('edit', '✏️ پوسٹر ایڈیٹ', '#7c3aed') : '') + B('save', '⬇️ تصویر محفوظ', '#475569') + B('close', '✕ بند', '#94a3b8') + '</div>'
      + '<details style="margin-top:8px;text-align:right"><summary style="cursor:pointer">📝 پیغام کا متن</summary><pre style="white-space:pre-wrap;font:15px Noori,system-ui;direction:' + (P.C.ur ? 'rtl' : 'ltr') + ';text-align:' + (P.C.ur ? 'right' : 'left') + '">' + esc(P.C.text) + '</pre></details>'
      + '<small style="display:block;color:#64748b;margin-top:6px">📤 پوسٹر کاپی ہو کر گاہک کی چیٹ کھلتی ہے (بزنس یا عام، آپ چنیں) — وہاں Paste کر کے بھیج دیں</small>';
    box.addEventListener('click', async e => {
      const b = e.target.closest('[data-r]'); if (!b) return; const r = b.dataset.r;
      if (r === 'close') { ov.remove(); return; }
      if (r === 'push') {   /* 🔔 HD#592 */
        if (o.push.today() && !confirm('آج یاد دہانی بھیجی جا چکی ہے (' + o.push.tag() + ')۔ کیا دوبارہ بھیجنی ہے؟')) return;
        const pt = box.querySelector('[data-pt]'); b.disabled = true; b.style.opacity = '.6'; pt.style.color = '#166534'; pt.textContent = '⏳ بھیجی جا رہی ہے…';
        try { await o.push.send(); pt.textContent = '✅ ' + o.push.tag() + ' — ایپ کھلی ہوئی تو 10 منٹ کے اندر، ورنہ ایپ کھولتے ہی سامنے آئے گی'; } catch (er) { pt.style.color = '#b91c1c'; pt.textContent = '⚠️ نہیں بھیجی گئی: ' + er.message; }
        b.disabled = false; b.style.opacity = ''; return;
      }
      if (r === 'pkgs') { ov.remove(); if (o.onPkg) { o.onPkg(); return; } if (!document.getElementById('aiOv') && !document.getElementById('licOv') && window.licOpen) window.licOpen(o.app); return; }   /* فہرست پیچھے ویسے ہی کھلی ہے؛ نہ ہو تو اسی ایپ کی کھلے */
      if (r === 'edit') { try { window.PBTPosterEd.edit(o, P, np => { P = np; file = new File([P.blob], fn, { type: 'image/png' }); const im = box.querySelector('img'); if (im) im.src = P.url; }); } catch (er) {} return; }   /* HD#459 */
      if (r === 'save') { const l = document.createElement('a'); l.href = P.url; l.download = fn; document.body.appendChild(l); l.click(); l.remove(); return; }
      if (r === 'wa' || r === 'wab') { try { if (o.onSend) o.onSend(P.C.text); } catch (er) {} if (window.PBTWaGo) { window.PBTWaGo(n, window.PBTRemTx ? window.PBTRemTx(P.C.text) : P.C.text, r === 'wab' ? 'com.whatsapp.w4b' : 'com.whatsapp'); return; } window.open('https://wa.me/' + (n || '') + '?text=' + encodeURIComponent(P.C.text), '_blank'); return; }
      if (r === 'share') {
        try { if (o.onSend) o.onSend(P.C.text); } catch (er) {}
        try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: P.C.text }); return; } } catch (er) { if (er && er.name === 'AbortError') return; }
        const l = document.createElement('a'); l.href = P.url; l.download = fn; document.body.appendChild(l); l.click(); l.remove();
        window.open('https://wa.me/' + (n || '') + '?text=' + encodeURIComponent(P.C.text), '_blank');
      }
    });
  }
  /* HD#524 (مالک کا حکم — «بیک سے پوری ایپ بند ہو جاتی ہے»): پیکجز کا صفحہ، پوسٹر اور پوسٹر ایڈیٹر اب فون کے بیک سے ایک ایک کر کے بند ہوتے ہیں
     (ایڈیٹر → پوسٹر → پیکجز → ہیلپ ڈیسک)۔ ہر کھلی تہہ کا history میں ایک خانہ؛ ✕ سے بند ہو تو خانہ خود واپس۔ */
  const LAY = [['aiOv', 'licOv'], ['pbtRem', 'pbtAtt'], ['pbtPEd']];
  const layEl = i => LAY[i].map(id => document.getElementById(id)).find(Boolean);
  const layN = () => LAY.filter((x, i) => layEl(i)).length;
  let depth = 0, layT = 0;
  function laySync() {
    const n = layN();
    try {
      if (n > depth) while (depth < n) { depth++; history.pushState({ pbtLay: depth }, ''); }
      else if (n < depth) { const d = depth - n, mine = history.state && history.state.pbtLay === depth; depth = n; if (mine) history.go(-d); }
    } catch (e) {}
  }
  new MutationObserver(() => { clearTimeout(layT); layT = setTimeout(laySync, 60); }).observe(document.body || document.documentElement, { childList: true });
  window.addEventListener('popstate', e => {
    const to = (e.state && e.state.pbtLay) || 0; if (to >= depth) return;
    depth = to;
    for (let i = LAY.length - 1; i >= 0 && layN() > to; i--) { const el = layEl(i); if (!el) continue; const c = el.querySelector('[data-a="cancel"]'); if (i === 2 && c) c.click(); if (el.isConnected) el.remove(); if (i === 0) document.body.style.overflow = ''; }
  });
  window.PBTRemind = { dawat: (app, id) => { const c = (/(\d{5})$/.exec(String(id || '')) || [])[1]; return GIFT[app] && c ? BASE + 'help/v/' + GIFT[app] + '.html?c=' + c : ''; }, vurl, open, poster, content, icon: k => (A[k] || {}).ic || '' };
})();
