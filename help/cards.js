/* 💳 HD#519 (ہیلپ ڈیسک #914، مالک کا حکم 24 دسمبر 2026 — مشورہ عمران صاحب): «نیا مسئلہ / مشورہ» کے دو بڑے بٹنوں کے نیچے خالی جگہ میں
   ہماری ایپس کے وزٹنگ کارڈ — ایک کے بعد ایک، فیڈ اِن / فیڈ آؤٹ، ہر کارڈ کا اپنا رنگ؛ ایپ کی زبان کچھ بھی ہو، ایک کارڈ اردو، اگلا انگلش — اگلے چکر میں الٹ (مالک کا حکم)۔ hdapp.js (newSec) → HDCards.html()۔
   نئی ایپ = CARDS میں ایک لائن (آئیکن APPS سے خود)۔ فروٹ منڈی (گاہک کی ذاتی ایپ) اور ARCHIVE والی ایپس یہاں کبھی نہیں؛
   قیمت / کمیشن / ادائیگی کا ذکر کبھی نہیں (یہ صفحہ پلے اسٹور ایپس کے اندر بھی کھلتا ہے)۔ */
(function () {
  'use strict';
  /* id · نام · رنگ (شروع، آخر، نمایاں) · عنوان [اردو، English] · 4 خوبیاں [نشان، اردو، English] */
  var CARDS = [
    { id: 'AIO', n: 'AIO POS', c: ['#0b3b52', '#0d9488', '#5eead4'], t: ['دکان کا مکمل حساب، ایک ایپ میں', 'Your whole shop in one app'],
      f: [['🧾', 'فوری بل اور پرنٹ', 'Fast bill & print'], ['📦', 'سٹاک اور منافع', 'Stock & profit'], ['📒', 'گاہک کا کھاتہ', 'Customer khata'], ['👥', 'ملازم، الگ PIN', 'Staff with own PIN']] },
    { id: 'MCS', n: 'My City Shines', c: ['#581c87', '#db2777', '#fbcfe8'], t: ['آپ کا شہر، آپ کی پہچان', 'Your city, your identity'],
      f: [['🏪', 'شہر کے کاروبار', 'Local businesses'], ['👨‍⚕️', 'ڈاکٹر اور سروسز', 'Doctors & services'], ['🪪', 'اپنا بزنس کارڈ', 'Business card'], ['📢', 'اپنا اشتہار', 'Your own ad']] },
    { id: 'hafiz-musab-app', n: 'Hifz Pro', c: ['#0f1f4d', '#1d4ed8', '#fde68a'], t: ['حفظِ قرآن کا بہترین ساتھی', 'Your Quran hifz companion'],
      f: [['🎧', 'پسند کے قاری', 'Choose your qari'], ['🔁', 'آیت بار بار سنیں', 'Repeat any ayah'], ['📖', 'اردو ترجمہ', 'Urdu translation'], ['🗓️', 'روز کا شیڈول', 'Daily schedule']] },
    { id: 'SM', n: 'Sabzi Mandi', c: ['#1a5c12', '#4d9a0c', '#d9f99d'], t: ['منڈی کا سارا حساب، آسان اردو میں', 'Complete mandi accounts'],
      f: [['🧾', 'گاہک کا بل', 'Customer bills'], ['🚚', 'بیوپاری اور چالان', 'Traders & challan'], ['📦', 'سٹاک اور بکنگ', 'Stock & booking'], ['💵', 'وصولی اور بقایا', 'Recovery & dues']] },
    { id: 'MA', n: 'Maktaba', c: ['#4a1c10', '#92400e', '#fcd34d'], t: ['علماء اور طلبہ کی ڈیجیٹل لائبریری', 'A digital library for scholars'],
      f: [['📚', 'کتابوں کی فہرست', 'Book catalogue'], ['🔍', 'فوری تلاش', 'Quick search'], ['📔', 'علمی ڈائری', 'Research diary'], ['⏰', 'میری مصروفیات', 'My engagements']] },
    { id: 'Hifz-progress', n: 'Madrasa', c: ['#064e3b', '#059669', '#a7f3d0'], t: ['مدرسے کا پورا نظام، موبائل پر', 'Run your madrasa on mobile'],
      f: [['✅', 'روزانہ حاضری', 'Daily attendance'], ['📈', 'حفظ کی پروگریس', 'Hifz progress'], ['📝', 'امتحانی رپورٹ', 'Exam reports'], ['👨‍👦', 'والدین کا لنک', 'Parents link']] },
    { id: 'DDL', n: 'Doodh Diary', c: ['#075985', '#0284c7', '#e0f2fe'], t: ['دودھ اور گھر کا روز کا کھاتہ', 'Daily milk & home khata'],
      f: [['🥛', 'روز کا اندراج', 'Daily entry'], ['🧮', 'مہینے کا حساب', 'Monthly total'], ['💰', 'ادائیگی اور بقایا', 'Payments & dues'], ['☁️', 'ڈرائیو بیک اپ', 'Drive backup']] },
    { id: 'MS', n: 'Medicine Record', c: ['#881337', '#e11d48', '#fecdd3'], t: ['گھر بھر کی دوائیں، ایک جگہ', 'Family medicines in one place'],
      f: [['💊', 'دوا، تصویر کے ساتھ', 'Medicine photos'], ['📋', 'ڈاکٹر کے نسخے', 'Prescriptions'], ['👤', 'مریض کا ریکارڈ', 'Patient record'], ['🔍', 'نام سے تلاش', 'Search by name']] },
    { id: 'Stylish-listing-', n: 'Shopping List', c: ['#7c2d12', '#d9480f', '#fed7aa'], t: ['سامان کی خوبصورت لسٹ، فوراً', 'Beautiful lists in seconds'],
      f: [['🛒', 'سامان کی لسٹ', 'Shopping list'], ['💰', 'پرائس لسٹ', 'Price list'], ['🎨', 'رنگین پوسٹر', 'Colourful poster'], ['📲', 'واٹس ایپ شیئر', 'WhatsApp share']] },
    { id: 'MT', n: 'Meter Tracker', c: ['#18181b', '#52525b', '#facc15'], t: ['میٹر کی ریڈنگ، ہر وقت نظر میں', 'All your readings in view'],
      f: [['⚡', 'کئی میٹر اکٹھے', 'Many meters'], ['📊', 'مکمل رپورٹ', 'Full report'], ['🔔', 'الرٹ', 'Alerts'], ['💾', 'خودکار بیک اپ', 'Auto backup']] },
    { id: 'AL', n: 'Mission Alarm', c: ['#0c1230', '#2b3470', '#ffc271'], t: ['اللہ کا ذکر کریں، تب الارم بند', 'Do your zikr, then it stops'],
      f: [['📿', 'اپنا ذکر، اپنی تعداد', 'Your zikr & count'], ['🎬', 'ویڈیو کا الارم', 'Video as alarm'], ['🎵', 'فون کی کوئی آڈیو', 'Any audio file'], ['✂️', 'پسند کا حصہ چنیں', 'Pick the part'], ['🎙️', 'اپنی آواز کا الارم', 'Your own voice'], ['➕', 'حساب / تصویر مشن', 'Sums or photo']] }
  ];
  var idx = -1, tm = 0, fx = 0, FXN = 6;
  /* ⏩ HD#521 (#925، مالک کا حکم): کارڈ کے نیچے «آہستہ» / «تیز» — پسند اسی فون میں محفوظ۔ ہر کارڈ نئے انداز (fx0–fx5) سے آتا ہے */
  var SPD = [10000, 7000, 4500, 3000, 2000], SK = 'pbthd_cardSpeed', sp = 2;
  try { var v0 = localStorage.getItem(SK); if (v0 !== null && SPD[+v0]) sp = +v0; } catch (e) {}
  function run() { clearInterval(tm); tm = setInterval(step, SPD[sp]); }
  function live() { return CARDS.filter(function (c) { try { return !(typeof isArc === 'function' && isArc(c.id)); } catch (e) { return true; } }); }
  function css() {
    if (document.getElementById('hdcCss')) return;
    var s = document.createElement('style'); s.id = 'hdcCss';
    s.textContent = `
.hdc{margin:0 0 14px;direction:rtl}
.hdcS{display:grid;position:relative;overflow-x:clip;margin:0 -14px;padding:0 14px}
.hdcC{grid-area:1/1;min-width:0;position:relative;overflow:hidden;overflow:clip;box-sizing:border-box;border-radius:20px;padding:14px 14px 13px;color:#fff;text-decoration:none;background:linear-gradient(135deg,var(--a),var(--b));box-shadow:0 8px 20px rgba(19,32,63,.22);display:flex;flex-direction:column;gap:11px;opacity:0;visibility:hidden;transform:scale(.94);transition:opacity .55s ease,transform .55s ease,visibility 0s .55s}
.hdcC.on{opacity:1;visibility:visible;transform:none;z-index:2;transition:none}
.hdcC.go{animation:.75s cubic-bezier(.2,.8,.25,1) both}
.hdcC.fx0{animation-name:hdc0}.hdcC.fx1{animation-name:hdc1}.hdcC.fx2{animation-name:hdc2}.hdcC.fx3{animation-name:hdc3}.hdcC.fx4{animation-name:hdc4}.hdcC.fx5{animation-name:hdc5}
@keyframes hdc0{from{opacity:0;transform:scale(.7)}}
@keyframes hdc1{from{opacity:0;transform:translateX(70%)}}
@keyframes hdc2{from{opacity:0;transform:perspective(900px) rotateY(88deg)}}
@keyframes hdc3{from{opacity:0;transform:translateY(45%)}}
@keyframes hdc4{from{clip-path:circle(0 at 50% 50%)}to{clip-path:circle(80% at 50% 50%)}}
@keyframes hdc5{from{opacity:0;transform:translateX(-70%) rotate(-5deg)}}
.hdcC.go .hdcH img{animation:hdcPop .6s .3s cubic-bezier(.3,1.7,.5,1) both}
.hdcC.go .hdcN{animation:hdcIn .45s .4s ease both}.hdcC.go .hdcT{animation:hdcIn .45s .5s ease both}
.hdcC.go .hdcF span{animation:hdcIn .4s .6s ease both}.hdcC.go .hdcF span:nth-child(2){animation-delay:.72s}.hdcC.go .hdcF span:nth-child(3){animation-delay:.84s}.hdcC.go .hdcF span:nth-child(4){animation-delay:.96s}
@keyframes hdcPop{from{opacity:0;transform:scale(.2) rotate(-25deg)}}
@keyframes hdcIn{from{opacity:0;transform:translateY(14px)}}
.hdcG{position:absolute;top:-20%;bottom:-20%;left:0;width:34%;z-index:3;pointer-events:none;opacity:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.38),transparent)}
.hdcC.go .hdcG{animation:hdcSh .8s 1.05s ease-in-out both}
@keyframes hdcSh{0%{opacity:1;transform:translateX(-130%) skewX(-18deg)}99%{opacity:1}100%{opacity:0;transform:translateX(330%) skewX(-18deg)}}
.hdcC:before,.hdcC:after{content:"";position:absolute;border-radius:50%;pointer-events:none}
.hdcC:before{width:190px;height:190px;left:-62px;top:-92px;background:rgba(255,255,255,.09)}
.hdcC:after{width:150px;height:150px;left:34px;top:-104px;border:1.5px solid rgba(255,255,255,.16)}
.hdcH{display:flex;align-items:center;gap:12px;position:relative;z-index:1}
.hdcH img{flex:none;width:62px;height:62px;border-radius:16px;object-fit:cover;background:#fff;border:2px solid rgba(255,255,255,.85);box-sizing:border-box;box-shadow:0 4px 12px rgba(0,0,0,.3)}
.hdcH>div{flex:1;min-width:0}
.hdcN{display:flex;align-items:center;gap:8px;direction:ltr;justify-content:flex-end}
.hdcN b{font:800 21px/1.25 system-ui,'Segoe UI',Roboto,Arial,sans-serif;letter-spacing:.2px;white-space:nowrap}
.hdcT{font:17px/1.85 NooriK,Noori,'Jameel Noori Nastaleeq',serif;color:var(--k)}
.hdcF{display:grid;grid-template-columns:1fr 1fr;gap:7px;position:relative;z-index:1}
.hdcF span{display:flex;align-items:center;gap:7px;min-width:0;padding:1px 9px;border-radius:11px;background:rgba(255,255,255,.14);font:15.5px/2 Noori,'Jameel Noori Nastaleeq',serif;white-space:nowrap}
.hdcF u{flex:none;text-decoration:none;font:15px/1 'Noto Color Emoji',system-ui,sans-serif}
.hdcA{position:relative;z-index:1;height:42px;display:flex;align-items:center;justify-content:center;border-radius:21px;background:#fff;color:var(--a);font:18px/1 Noori,'Jameel Noori Nastaleeq',serif;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.25)}
.hdcC.en .hdcA{font:800 14.5px/1 system-ui,'Segoe UI',Roboto,Arial,sans-serif}
.hdcC:active .hdcA{transform:scale(.97)}
.hdcC.go .hdcA{animation:hdcPop2 .5s 1.1s cubic-bezier(.3,1.7,.5,1) both}
@keyframes hdcPop2{from{opacity:0;transform:scale(.6)}}
.hdcR{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:9px}.hdcR.en{direction:ltr}
.hdcB{flex:none;min-width:76px;height:38px;padding:0 10px;border:1.5px solid #bcd9c6;border-radius:19px;background:#fff;color:#0e7a3c;font:16px/1 Noori,'Jameel Noori Nastaleeq',serif;white-space:nowrap;box-shadow:0 2px 6px rgba(19,32,63,.1)}
.hdcR.en .hdcB{font:700 13px/1 system-ui,'Segoe UI',Roboto,Arial,sans-serif}
.hdcB:active{transform:scale(.95)}.hdcB[disabled]{opacity:.4}
.hdcD{display:flex;justify-content:center;gap:5px}
.hdcD i{width:6px;height:6px;border-radius:6px;background:#cbd5d0;transition:width .5s,background .5s}
.hdcD i.on{width:18px;background:#0e7a3c}
.hdcC.en{direction:ltr;text-align:left}.hdcC.en .hdcN{justify-content:flex-start}.hdcC.en:before{left:auto;right:-62px}.hdcC.en:after{left:auto;right:34px}
.hdcC.en .hdcT{font:600 13.5px/1.5 system-ui,'Segoe UI',Roboto,Arial,sans-serif}
.hdcC.en .hdcF span{font:600 12.5px/1.3 system-ui,'Segoe UI',Roboto,Arial,sans-serif;padding:9px 9px}
@media(max-width:400px){.hdcC.en .hdcF span{font-size:11.5px;padding:9px 7px;gap:6px}.hdcN{gap:6px}.hdcN b{font-size:19px}}
@media(max-width:356px){.hdcD{gap:3px}.hdcC.en .hdcF span{font-size:10.5px;padding:9px 5px;gap:4px}.hdcN b{font-size:18px}.hdcF span{font-size:14px;padding:1px 6px;gap:5px}}
/* HD#597: 6 خوبیاں (مشن الارم) پتلی لائنوں میں، تاکہ کارڈ باقی سب کے برابر رہے */
.hdcF.six{gap:4px 7px}.hdcF.six span,.hdcC.en .hdcF.six span{padding:0 8px;height:20.5px;line-height:20.5px}.hdcF.six span{font-size:14.5px}.hdcF.six u{font-size:13px}
@media(prefers-reduced-motion:reduce){.hdcC,.hdcC.on{transform:none}.hdcC.go,.hdcC.go *{animation:none!important}}`;
    document.head.appendChild(s);
  }
  function card(c, on, e) {
    var a = appOf(c.id), k = act(c.id);
    return `<a class="hdcC${e ? ' en' : ''}${on}" href="${esc(k.u)}" target="_blank" rel="noopener" data-hdk="${k.k}" data-hid="${esc(c.id)}" style="--a:${c.c[0]};--b:${c.c[1]};--k:${c.c[2]}"><i class="hdcG"></i><div class="hdcH"><img src="${esc(a.img || '')}" alt=""><div><div class="hdcN"><b>${esc(c.n)}</b></div><div class="hdcT">${esc(c.t[e ? 1 : 0])}</div></div></div>
      <div class="hdcF${c.f.length > 4 ? ' six' : ''}">${c.f.map(function (x) { return `<span><u>${x[0]}</u>${esc(x[e ? 2 : 1])}</span>`; }).join('')}</div><div class="hdcA">${cta(k, c.id, e)}</div></a>`;
  }
  /* 📲 HD#521 (مالک کا حکم): کارڈ دبائیں تو ایپ — پلے اسٹور والی: Google Play؛ باقی: اینڈرائیڈ پر سیدھی APK؛ کمپیوٹر / آئی فون / بغیر APK: ویب۔
     لنک صرف APKS (app.js) سے۔ پلے اسٹور ایپ کے اندر کھلے ہیلپ ڈیسک میں APK نہیں، ویب لنک (گوگل کی پالیسی — Other Apps بھی یہی کرتا ہے) */
  var CTA = {
    play: ['▶ Google Play سے انسٹال کریں', '▶ Install from Google Play'],
    apk: ['⬇️ ایپ ڈاؤن لوڈ کریں', '⬇️ Download the app'],
    web: ['🌐 ایپ کھولیں', '🌐 Open the app']
  };
  /* HD#594: اصل اینڈرائیڈ ایپ (مشن الارم) کے بٹن پر ورژن بھی؛ نمبر بعد میں آئے تو کھلے کارڈ پر بھی لگ جائے */
  function cta(k, id, e) { var v = k.k === 'apk' && APKS[id].ver; return CTA[k.k][e ? 1 : 0] + (v ? '<bdi style="margin-inline-start:8px">' + esc(v) + '</bdi>' : ''); }
  window.hdCardVer = function (id) { var k = act(id); document.querySelectorAll('#hdCards a[data-hid="' + id + '"]').forEach(function (l) { l.href = k.u; l.querySelector('.hdcA').innerHTML = cta(k, id, l.classList.contains('en')); }); };
  function act(id) {
    var k = APKS[id] || {}, host = new URLSearchParams(location.search).get('app') || '';
    if (k.play) return { k: 'play', u: k.play };
    if (k.apk && /android/i.test(navigator.userAgent) && !(APKS[host] && APKS[host].play)) return { k: 'apk', u: (host !== id && k.dl) || k.apk };
    return { k: 'web', u: k.web || k.apk || '#' };
  }
  /* صفحہ بیچ میں دوبارہ بنے تو وہی کارڈ سامنے رہے؛ پہلی بار کھلی ہوئی ایپ کے اگلے کارڈ سے شروع (وہ ایپ تو بندے کے پاس ہے) */
  function html(appId) {
    css(); var L = live(); if (!L.length) return '';
    var first = idx < 0; if (first) idx = L.findIndex(function (c) { return c.id === appId; }) + 1;
    var N = L.length, S = L.concat(L); var en = LANG === 'en'; idx %= S.length;   // S = دو چکر: دوسرے میں زبان الٹ
    if (!tm) run();
    return `<div class="hdc" id="hdCards"><div class="hdcS">${S.map(function (c, k) { return card(c, k === idx ? (first ? ' on go fx0' : ' on') : '', (k + (k < N ? 0 : N + 1)) % 2 === 1); }).join('')}</div><div class="hdcR${en ? ' en' : ''}">${spBtn(-1, en)}<div class="hdcD" aria-hidden="true">${L.map(function (c, k) { return `<i${k === idx % N ? ' class="on"' : ''}></i>`; }).join('')}</div>${spBtn(1, en)}</div></div>`;
  }
  function atEnd(d) { return d < 0 ? sp === 0 : sp === SPD.length - 1; }
  function spBtn(d, en) { return `<button type="button" class="hdcB" data-hdc="${d}"${atEnd(d) ? ' disabled' : ''}>${d < 0 ? '🐢 ' + (en ? 'Slow' : 'آہستہ') : '🐇 ' + (en ? 'Fast' : 'تیز')}</button>`; }
  document.addEventListener('click', function (ev) {
    var l = ev.target && ev.target.closest && ev.target.closest('a[data-hdk]');
    if (l) {
      if (l.dataset.hdk === 'apk') toast(LANG === 'en' ? '⬇️ Downloading — then open the file and tap Install' : '⬇️ ڈاؤن لوڈ شروع — پھر فائل کھول کر Install دبائیں', 5000);
      try { if (window.PBTApp && PBTApp.openExternal) { ev.preventDefault(); PBTApp.openExternal(l.href); } } catch (e) {}
      return;
    }
    var b = ev.target && ev.target.closest && ev.target.closest('[data-hdc]'); if (!b || b.disabled) return;
    sp = Math.max(0, Math.min(SPD.length - 1, sp + (+b.dataset.hdc)));
    try { localStorage.setItem(SK, String(sp)); } catch (e) {}
    document.querySelectorAll('#hdCards [data-hdc]').forEach(function (x) { x.disabled = atEnd(+x.dataset.hdc); });
    var t = SPD[sp] / 1000; toast(LANG === 'en' ? 'Each card: ' + t + ' seconds' : 'ہر کارڈ ' + t + ' سیکنڈ', 1500);
    step(); run();   // دباتے ہی اگلا کارڈ، پھر نئی رفتار
  });

  function step() {
    var o = document.getElementById('hdCards'); if (!o) { clearInterval(tm); tm = 0; return; }   // صفحہ بند — ٹائمر بھی بند
    if (document.hidden) return;
    var C = o.querySelectorAll('.hdcC'), D = o.querySelectorAll('.hdcD i'); if (C.length < 2) return;
    idx = (idx + 1) % C.length;
    fx = (fx + 1) % FXN;
    C.forEach(function (x, k) { x.className = x.className.replace(/ (on|go|fx\d)\b/g, '') + (k === idx ? ' on go fx' + fx : ''); });
    D.forEach(function (x, k) { x.classList.toggle('on', k === idx % D.length); });
  }
  window.HDCards = { html: html };
})();
