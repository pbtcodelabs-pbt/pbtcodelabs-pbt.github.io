/* 💳 HD#517 (ہیلپ ڈیسک #914، مالک کا حکم 24 دسمبر 2026 — مشورہ عمران صاحب): «نیا مسئلہ / مشورہ» کے دو بڑے بٹنوں کے نیچے خالی جگہ میں
   ہماری ایپس کے وزٹنگ کارڈ — ایک کے بعد ایک، فیڈ اِن / فیڈ آؤٹ، ہر کارڈ کا اپنا رنگ؛ ایپ کی زبان کچھ بھی ہو، ایک کارڈ اردو، اگلا انگلش — اگلے چکر میں الٹ (مالک کا حکم)۔ hdapp.js (newSec) → HDCards.html()۔
   نئی ایپ = CARDS میں ایک لائن (آئیکن APPS سے خود)۔ فروٹ منڈی (گاہک کی ذاتی ایپ)، ARCHIVE والی ایپس اور AIO Direct یہاں کبھی نہیں؛
   قیمت / کمیشن / ادائیگی کا ذکر کبھی نہیں (یہ صفحہ پلے اسٹور ایپس کے اندر بھی کھلتا ہے)۔ */
(function () {
  'use strict';
  /* id · نام · p=پلے اسٹور · رنگ (شروع، آخر، نمایاں) · عنوان [اردو، English] · 4 خوبیاں [نشان، اردو، English] */
  var CARDS = [
    { id: 'AIO', n: 'AIO POS', p: 1, c: ['#0b3b52', '#0d9488', '#5eead4'], t: ['دکان کا مکمل حساب، ایک ایپ میں', 'Your whole shop in one app'],
      f: [['🧾', 'فوری بل اور پرنٹ', 'Fast bill & print'], ['📦', 'سٹاک اور منافع', 'Stock & profit'], ['📒', 'گاہک کا کھاتہ', 'Customer khata'], ['👥', 'ملازم، الگ PIN', 'Staff with own PIN']] },
    { id: 'MCS', n: 'My City Shines', p: 1, c: ['#581c87', '#db2777', '#fbcfe8'], t: ['آپ کا شہر، آپ کی پہچان', 'Your city, your identity'],
      f: [['🏪', 'شہر کے کاروبار', 'Local businesses'], ['👨‍⚕️', 'ڈاکٹر اور سروسز', 'Doctors & services'], ['🪪', 'اپنا بزنس کارڈ', 'Business card'], ['📢', 'اپنا اشتہار', 'Your own ad']] },
    { id: 'hafiz-musab-app', n: 'Hifz Pro', p: 1, c: ['#0f1f4d', '#1d4ed8', '#fde68a'], t: ['حفظِ قرآن کا بہترین ساتھی', 'Your Quran hifz companion'],
      f: [['🎧', 'پسند کے قاری', 'Choose your qari'], ['🔁', 'آیت بار بار سنیں', 'Repeat any ayah'], ['📖', 'اردو ترجمہ', 'Urdu translation'], ['🗓️', 'روز کا شیڈول', 'Daily schedule']] },
    { id: 'SM', n: 'Sabzi Mandi', c: ['#1a5c12', '#4d9a0c', '#d9f99d'], t: ['منڈی کا سارا حساب، آسان اردو میں', 'Complete mandi accounts'],
      f: [['🧾', 'گاہک کا بل', 'Customer bills'], ['🚚', 'بیوپاری اور چالان', 'Traders & challan'], ['📦', 'سٹاک اور بکنگ', 'Stock & booking'], ['💵', 'وصولی اور بقایا', 'Recovery & dues']] },
    { id: 'MA', n: 'Maktaba', c: ['#4a1c10', '#92400e', '#fcd34d'], t: ['علماء اور طلبہ کی ڈیجیٹل لائبریری', 'A digital library for scholars'],
      f: [['📚', 'کتابوں کی فہرست', 'Book catalogue'], ['🔍', 'فوری تلاش', 'Quick search'], ['📔', 'علمی ڈائری', 'Research diary'], ['⏰', 'میری مصروفیات', 'My engagements']] },
    { id: 'Hifz-progress', n: 'Madrasa', c: ['#064e3b', '#059669', '#a7f3d0'], t: ['مدرسے کا پورا نظام، موبائل پر', 'Run your madrasa on mobile'],
      f: [['✅', 'روزانہ حاضری', 'Daily attendance'], ['📈', 'حفظ کی پروگریس', 'Hifz progress'], ['📝', 'امتحانی رپورٹ', 'Exam reports'], ['👨‍👦', 'والدین کا لنک', 'Parents link']] },
    { id: 'DDL', n: 'Doodh Diary', c: ['#075985', '#0284c7', '#e0f2fe'], t: ['دودھ اور گھر کا روز کا کھاتہ', 'Daily milk & home khata'],
      f: [['🥛', 'روز کا اندراج', 'Daily entry'], ['🧮', 'مہینے کا حساب', 'Monthly total'], ['💰', 'ادائیگی اور بقایا', 'Payments & dues'], ['☁️', 'ڈرائیو بیک اپ', 'Drive backup']] },
    { id: 'MS', n: 'Medicine Record', c: ['#881337', '#e11d48', '#fecdd3'], t: ['گھر بھر کی دوائیں، ایک جگہ', "Your family's medicines in one place"],
      f: [['💊', 'دوا، تصویر کے ساتھ', 'Medicine photos'], ['📋', 'ڈاکٹر کے نسخے', 'Prescriptions'], ['👤', 'مریض کا ریکارڈ', 'Patient record'], ['🔍', 'نام سے تلاش', 'Search by name']] },
    { id: 'Stylish-listing-', n: 'Shopping List', c: ['#7c2d12', '#d9480f', '#fed7aa'], t: ['سامان کی خوبصورت لسٹ، فوراً', 'Beautiful lists in seconds'],
      f: [['🛒', 'سامان کی لسٹ', 'Shopping list'], ['💰', 'پرائس لسٹ', 'Price list'], ['🎨', 'رنگین پوسٹر', 'Colourful poster'], ['📲', 'واٹس ایپ شیئر', 'WhatsApp share']] },
    { id: 'MT', n: 'Meter Tracker', c: ['#18181b', '#52525b', '#facc15'], t: ['میٹر کی ریڈنگ، ہر وقت نظر میں', 'Your meter readings, always in view'],
      f: [['⚡', 'کئی میٹر اکٹھے', 'Many meters'], ['📊', 'مکمل رپورٹ', 'Full report'], ['🔔', 'الرٹ', 'Alerts'], ['💾', 'خودکار بیک اپ', 'Auto backup']] },
    { id: 'urdu-fonts-studio', n: 'Urdu Fonts', c: ['#312e81', '#7c3aed', '#ddd6fe'], t: ['خوبصورت اردو لکھیں، پوسٹر بنائیں', 'Write and design in Urdu'],
      f: [['✒️', 'دلکش اردو فونٹ', 'Lovely Urdu fonts'], ['🎨', 'رنگ اور بارڈر', 'Colours & borders'], ['🖼️', 'تصویر اور پوسٹر', 'Image & poster'], ['📄', 'PDF کتاب', 'PDF book']] }
  ];
  var HOLD = 4500, idx = -1, tm = 0;
  function live() { return CARDS.filter(function (c) { try { return !(typeof isArc === 'function' && isArc(c.id)); } catch (e) { return true; } }); }
  function css() {
    if (document.getElementById('hdcCss')) return;
    var s = document.createElement('style'); s.id = 'hdcCss';
    s.textContent = `
.hdc{margin:0 0 14px;direction:rtl}
.hdcS{display:grid;position:relative}
.hdcC{grid-area:1/1;min-width:0;position:relative;overflow:hidden;box-sizing:border-box;border-radius:20px;padding:14px 14px 13px;color:#fff;background:linear-gradient(135deg,var(--a),var(--b));box-shadow:0 8px 20px rgba(19,32,63,.22);display:flex;flex-direction:column;gap:11px;opacity:0;visibility:hidden;transform:scale(.975);transition:opacity .9s ease,transform .9s ease,visibility 0s .9s}
.hdcC.on{opacity:1;visibility:visible;transform:none;transition:opacity .9s ease,transform .9s ease,visibility 0s}
.hdcC:before,.hdcC:after{content:"";position:absolute;border-radius:50%;pointer-events:none}
.hdcC:before{width:190px;height:190px;left:-62px;top:-92px;background:rgba(255,255,255,.09)}
.hdcC:after{width:150px;height:150px;left:34px;top:-104px;border:1.5px solid rgba(255,255,255,.16)}
.hdcH{display:flex;align-items:center;gap:12px;position:relative;z-index:1}
.hdcH img{flex:none;width:62px;height:62px;border-radius:16px;object-fit:cover;background:#fff;border:2px solid rgba(255,255,255,.85);box-sizing:border-box;box-shadow:0 4px 12px rgba(0,0,0,.3)}
.hdcH>div{flex:1;min-width:0}
.hdcN{display:flex;align-items:center;gap:8px;direction:ltr;justify-content:flex-end}
.hdcN b{font:800 21px/1.25 system-ui,'Segoe UI',Roboto,Arial,sans-serif;letter-spacing:.2px;white-space:nowrap}
.hdcN i{flex:none;font:700 10.5px/1 system-ui,Arial,sans-serif;padding:4px 7px;border-radius:20px;background:rgba(255,255,255,.18);white-space:nowrap}
.hdcT{font:17px/1.85 NooriK,Noori,'Jameel Noori Nastaleeq',serif;color:var(--k)}
.hdcF{display:grid;grid-template-columns:1fr 1fr;gap:7px;position:relative;z-index:1}
.hdcF span{display:flex;align-items:center;gap:7px;min-width:0;padding:1px 9px;border-radius:11px;background:rgba(255,255,255,.14);font:15.5px/2 Noori,'Jameel Noori Nastaleeq',serif;white-space:nowrap}
.hdcF u{flex:none;text-decoration:none;font:15px/1 'Noto Color Emoji',system-ui,sans-serif}
.hdcD{display:flex;justify-content:center;gap:5px;margin-top:9px}
.hdcD i{width:6px;height:6px;border-radius:6px;background:#cbd5d0;transition:width .5s,background .5s}
.hdcD i.on{width:18px;background:#0e7a3c}
.hdcC.en{direction:ltr;text-align:left}.hdcC.en .hdcN{justify-content:flex-start}.hdcC.en:before{left:auto;right:-62px}.hdcC.en:after{left:auto;right:34px}
.hdcC.en .hdcT{font:600 13.5px/1.5 system-ui,'Segoe UI',Roboto,Arial,sans-serif}
.hdcC.en .hdcF span{font:600 12.5px/1.3 system-ui,'Segoe UI',Roboto,Arial,sans-serif;padding:9px 9px}
@media(max-width:400px){.hdcC.en .hdcF span{font-size:11.5px;padding:9px 7px;gap:6px}.hdcN{gap:6px}.hdcN b{font-size:19px}.hdcN i{font-size:9.5px;padding:4px 6px}}
@media(max-width:356px){.hdcC.en .hdcF span{font-size:10.5px;padding:9px 5px;gap:4px}.hdcN b{font-size:18px}.hdcF span{font-size:14px;padding:1px 6px;gap:5px}.hdcN i{display:none}}
@media(prefers-reduced-motion:reduce){.hdcC,.hdcC.on{transform:none}}`;
    document.head.appendChild(s);
  }
  function card(c, on, e) {
    var a = appOf(c.id);
    return `<div class="hdcC${e ? ' en' : ''}${on ? ' on' : ''}" style="--a:${c.c[0]};--b:${c.c[1]};--k:${c.c[2]}"><div class="hdcH"><img src="${esc(a.img || '')}" alt=""><div><div class="hdcN">${c.p && !e ? '<i>▶ Google Play</i>' : ''}<b>${esc(c.n)}</b>${c.p && e ? '<i>▶ Google Play</i>' : ''}</div><div class="hdcT">${esc(c.t[e ? 1 : 0])}</div></div></div>
      <div class="hdcF">${c.f.map(function (x) { return `<span><u>${x[0]}</u>${esc(x[e ? 2 : 1])}</span>`; }).join('')}</div></div>`;
  }
  /* صفحہ بیچ میں دوبارہ بنے تو وہی کارڈ سامنے رہے؛ پہلی بار کھلی ہوئی ایپ کے اگلے کارڈ سے شروع (وہ ایپ تو بندے کے پاس ہے) */
  function html(appId) {
    css(); var L = live(); if (!L.length) return '';
    if (idx < 0) idx = L.findIndex(function (c) { return c.id === appId; }) + 1;
    var N = L.length, S = L.concat(L); idx %= S.length;   // S = دو چکر: دوسرے میں زبان الٹ
    if (!tm) tm = setInterval(step, HOLD);
    return `<div class="hdc" id="hdCards" aria-hidden="true"><div class="hdcS">${S.map(function (c, k) { return card(c, k === idx, (k + (k < N ? 0 : N + 1)) % 2 === 1); }).join('')}</div><div class="hdcD">${L.map(function (c, k) { return `<i${k === idx % N ? ' class="on"' : ''}></i>`; }).join('')}</div></div>`;
  }
  function step() {
    var o = document.getElementById('hdCards'); if (!o) { clearInterval(tm); tm = 0; return; }   // صفحہ بند — ٹائمر بھی بند
    if (document.hidden) return;
    var C = o.querySelectorAll('.hdcC'), D = o.querySelectorAll('.hdcD i'); if (C.length < 2) return;
    idx = (idx + 1) % C.length;
    C.forEach(function (x, k) { x.classList.toggle('on', k === idx); });
    D.forEach(function (x, k) { x.classList.toggle('on', k === idx % D.length); });
  }
  window.HDCards = { html: html };
})();
