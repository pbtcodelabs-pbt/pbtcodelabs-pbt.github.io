/* PBT Help Desk — ہر ایپ میں لگنے والا مشترک بٹن / پاپ اپ
   ایپ میں ایک لائن:
     <script src="https://pbtcodelabs-pbt.github.io/help/widget.js" data-app="SM" defer></script>
   پھر:
     PBTHelp.open({ ver: APP_VERSION, phone: '0300…', name: '…', lang: 'ur' })   // پاپ اپ کھولیں
     PBTHelp.button({ ver: APP_VERSION })   // تیار بٹن (آئیکن + «PBT Help Desk») — مینو میں appendChild کریں
     <div data-pbthd-btn></div>             // یہاں بٹن خود لگ جاتا ہے
   ہیلپ ڈیسک ایپ کے اندر ہی کھلتا ہے (iframe)؛ فون کا «پیچھے» بٹن پاپ اپ بند کرتا ہے۔ */
(function () {
  'use strict';
  /* 🧭 ایپ کا تالا (HD#391، PBT-PLAN قدم 3 — «ایپس ایک دوسرے کے اندر کھلتی ہیں»): سب ایپس ایک ہی پتے pbtcodelabs-pbt.github.io پر ہیں؛
     پرانی پلے اسٹور / TWA ایپ (جس کا لنک پکڑنا پوری ویب سائٹ کا تھا) کسی دوسری ایپ کا لنک اپنے اندر کھول لیتی تھی۔ اب TWA کے اندر (referrer = android-app://پیکج)
     کسی اور ایپ کا صفحہ کھلے تو فوراً اسی ایپ کے اپنے فولڈر پر واپس۔ ہیلپ ڈیسک (/help/) ہر ایپ میں کھلتا ہے۔ یہی فہرست جڑ کی index.html کے «گھر کا تالا» میں بھی۔ */
  try { if (location.hostname === 'pbtcodelabs-pbt.github.io') { var tw = (document.referrer || '').match(/^android-app:\/\/([\w.]+)/), TH = {'com.pbtcodelabs.aiopos':'/AIO/','com.pbtcodelabs.mycityshines':'/MCS/','com.pbtcodelabs.pbtportal':'/agent/','com.pbtcodelabs.aioposdirect':'/AIO-POS-DIRECT/','com.pbtcodelabs.sm':'/SM/','com.pbtcodelabs.ma':'/MA/','com.pbtcodelabs.ddl':'/DDL/','io.github.pbtcodelabs_pbt.twa':'/hafiz-musab-app/'};
    if (tw && TH[tw[1]]) { var tp = location.pathname.toLowerCase(), th = TH[tw[1]].toLowerCase(); if (tp.indexOf(th) !== 0 && tp.indexOf('/help/') !== 0) { var tg = TH[tw[1]] + 'index.html';
      /* HD#469: AIO کا نیا گھر — جس فون کا ڈیٹا منتقل ہو چکا (aioHomeDone) وہ نئے پتے پر؛ باقی پرانے /AIO/ پر (ڈیٹا نہ ہلے) */
      try { if (tw[1] === 'com.pbtcodelabs.aiopos' && localStorage.getItem('aioHomeDone')) tg = 'https://pbt-aio-pos.pages.dev/'; } catch (e2) {}
      location.replace(tg); return; } } } } catch (e) {}
  if (window.PBTHelp) return;
  var S = document.currentScript;
  var BASE = (S && S.src) ? S.src.replace(/widget\.js(\?.*)?$/, '') : 'https://pbtcodelabs-pbt.github.io/help/';
  var CFG = { app: (S && S.getAttribute('data-app')) || '', ver: (S && S.getAttribute('data-ver')) || '', phone: '', name: '', lang: '' };
  var ov = null, pushed = false;

  var SOS_IMG = 'data:image/webp;base64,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';
  var CSS = ''
    + '.pbthd-ov{position:fixed;inset:0;z-index:2147483646;background:rgba(10,18,40,.6);display:flex;align-items:flex-end;justify-content:center;animation:pbthdF .2s}'
    + '.pbthd-box{position:relative;width:100%;height:100%;background:#f3f5fb;overflow:hidden;animation:pbthdU .25s ease}'
    + '.pbthd-box iframe{width:100%;height:100%;border:0;display:block;background:#f3f5fb}'
    + '.pbthd-x{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));inset-inline-end:8px;z-index:2;width:36px;height:36px;border-radius:50%;border:0;'
    + 'background:rgba(0,0,0,.35);color:#fff;font:700 17px Arial,sans-serif;cursor:pointer;display:none}'
    + '@media (min-width:700px){.pbthd-ov{align-items:center}.pbthd-box{width:min(760px,94vw);height:min(900px,92vh);border-radius:22px;box-shadow:0 20px 60px rgba(0,0,0,.4)}.pbthd-x{display:block}}'
    + '.pbthd-btn{display:inline-flex;align-items:center;gap:10px;border:0;border-radius:14px;padding:6px 14px 6px 8px;cursor:pointer;'
    + 'background:linear-gradient(135deg,#1e3a8a,#0f766e);color:#fff;font:700 15px system-ui,Arial,sans-serif;box-shadow:0 4px 0 #10245c;line-height:1.3}'
    + '.pbthd-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #10245c}'
    + '.pbthd-btn img{width:32px;height:32px;border-radius:9px;background:#fff}'
    + '.pbthd-btn small{display:block;font-weight:400;font-size:11.5px;opacity:.9}'
    + '@keyframes pbthdF{from{opacity:0}}@keyframes pbthdU{from{transform:translateY(40px);opacity:.5}}'
    /* 🎧 HD#567 (#1012، مالک کا حکم، 29 دسمبر 2026): گول ابھرا ہوا نیلا بٹن، باریک گولڈن کنارہ، گولڈن ہیڈ فون، اندر بڑا موٹا سفید «HELP»۔ «PBT» ختم، دوبارہ نہ لگائیں؛ ہیڈ فون اور گولڈن کنارہ نہ ہٹائیں۔ تصویر SOS_IMG میں ہے (144px webp) */
    + '.pbthd-sos{display:inline-block;width:42px;height:42px;flex:none;border-radius:50%;box-sizing:border-box;position:relative;vertical-align:middle;cursor:pointer;font-size:0;line-height:0;'
    + 'background:url(' + SOS_IMG + ') center/100% 100% no-repeat;box-shadow:0 0 0 1px rgba(255,255,255,.55),0 2px 6px rgba(10,22,80,.45);animation:pbthdSos 2.6s ease-in-out infinite}'
    + '.pbthd-sos:active{filter:brightness(1.15)}'
    + '@keyframes pbthdSos{50%{box-shadow:0 0 0 1px rgba(255,255,255,.55),0 0 0 4px rgba(250,204,21,.4),0 2px 6px rgba(10,22,80,.45)}}'
    + '.pbthd-host{background:transparent !important;background-image:none !important;box-shadow:none !important;border:0 !important;width:auto !important;min-width:0 !important;max-width:none !important;height:auto !important;min-height:0 !important;padding:0 2px !important;overflow:visible !important;display:inline-flex !important;align-items:center;justify-content:center;outline:0 !important}'
    + '.pbthd-wrap{background:transparent !important;background-image:none !important;box-shadow:none !important;border:0 !important;padding:0 !important;width:auto !important;height:auto !important;min-width:0 !important;min-height:0 !important;transform:none !important;overflow:visible !important;display:inline-flex !important;align-items:center;justify-content:center}'
    + '.pbthd-solo>:not(.pbthd-wrap):not(.pbthd-sos){display:none !important}.pbthd-solo{display:flex !important;width:100% !important;margin-left:auto !important;margin-right:auto !important}'
    + '.pbthd-sos[data-ok]{transform:none !important;margin:0 !important}'
    /* کنارے والی پٹی (data-float): بائیں کنارے پر، درمیان میں، آدھی باہر */
    + '.pbthd-tab{position:fixed;left:0;top:46%;z-index:2147483000;border:0;cursor:pointer;padding:8px 6px 8px 4px;border-radius:0 16px 16px 0;'
    + 'background:linear-gradient(135deg,#1e3a8a,#0f766e);box-shadow:0 4px 14px rgba(0,0,0,.3);display:flex;flex-direction:column;align-items:center;gap:3px;'
    + 'color:#fff;font:700 10px/1.2 Arial,sans-serif;opacity:.95}'
    + '.pbthd-tab:active{transform:scale(.95)}'
    + '@media print{.pbthd-tab{display:none !important}}';
  function css() {
    if (document.getElementById('pbthdCss')) return;
    var st = document.createElement('style'); st.id = 'pbthdCss'; st.textContent = CSS; document.head.appendChild(st);
  }
  function url(o) {
    var q = ['embed=1'];
    ['app', 'ver', 'phone', 'name', 'lang', 'text', 'type'].forEach(function (k) {
      if (o[k]) q.push((k === 'ver' ? 'v' : k) + '=' + encodeURIComponent(o[k]));
    });
    // HD0411WE038: پہلے سے لکھا پیغام (text) ہو تو سیدھا فارم
    // HD2311MO171: type 'chat' = سیدھا «💬 سوال پوچھیں» کی چیٹ
    // HD2511WE188 (مالک کا حکم — «ہر ایپ میں یکساں»): ہر ایپ سے ہمیشہ ایپ کا صفحہ — «➕ اپنا مسئلہ یا مشورہ بتائیں» + «💬 سوال پوچھیں / رہنمائی (چیٹ)» دونوں؛
    //   پہلے سے لکھا پیغام (text) ہو تو بھی یہی صفحہ، اور فارم کھولنے پر وہی پیغام خود لکھا ملتا ہے (فارم `text` URL سے پڑھتا ہے)۔
    //   صرف اکاؤنٹ / اشتہار کی درخواست (خود بھیجی جاتی ہے) سیدھی فارم پر۔
    var t = String(o.text || ''), req = o.type === 'acct' || (/(^|\n)\s*UID\s*:/i.test(t) && /(^|\n)\s*(Gmail|Mobile)/i.test(t)) || /📢\s*Ad request|Account sign-in request/i.test(t);
    return BASE + '?' + q.join('&') + (o.app ? (o.type === 'chat' ? '#/chat/' : req ? '#/new/' : '#/app/') + encodeURIComponent(o.app) : '#/');
  }
  function open(o) {
    o = Object.assign({}, CFG, o || {});
    if (ov) return;
    css();
    ov = document.createElement('div'); ov.className = 'pbthd-ov';
    ov.innerHTML = '<div class="pbthd-box"><button class="pbthd-x" type="button" aria-label="close">✕</button>'
      + '<iframe allow="camera; microphone; clipboard-read; clipboard-write" title="HELP"></iframe></div>';
    ov.querySelector('iframe').src = url(o);
    ov.querySelector('.pbthd-x').onclick = close;
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.body.appendChild(ov);
    try { history.pushState({ pbthd: 1 }, ''); pushed = true; } catch (e) {}
  }
  function close(fromPop) {
    if (!ov) return;
    ov.remove(); ov = null;
    if (pushed && fromPop !== true) { pushed = false; try { history.back(); } catch (e) {} }
    pushed = false;
  }
  window.addEventListener('popstate', function () { if (ov) close(true); });
  window.addEventListener('message', function (e) { if (e.data && e.data.pbthd === 'close') close(); });
  function button(o) {
    css();
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pbthd-btn';
    b.innerHTML = '<img src="' + BASE + 'icons/icon-192.png" alt=""><span>HELP<small>اپنا مسئلہ یا مشورہ یہاں بتائیں</small></span>';
    b.onclick = function () { open(o); };
    return b;
  }
  function mount() {
    var els = document.querySelectorAll('[data-pbthd-btn]');
    for (var k = 0; k < els.length; k++) if (!els[k].firstChild) els[k].appendChild(button());
    if (S && S.getAttribute('data-float') === '1' && !document.querySelector('.pbthd-tab')) {
      var t = document.createElement('button'); t.type = 'button'; t.className = 'pbthd-tab'; t.title = 'HELP';
      t.innerHTML = '<span class="pbthd-sos" data-ok="1"></span>';
      // انگلی سے اوپر نیچے سرکائیں (ہر ایپ اپنی جگہ یاد رکھے)؛ ہلکا سا چھونا = کھولیں
      var key = 'pbthd_tabY_' + (CFG.app || location.pathname), moved = false, y0 = 0, t0 = 0;
      try { var sv = parseFloat(localStorage.getItem(key)); if (sv >= 5 && sv <= 90) t.style.top = sv + '%'; } catch (e) {}
      t.addEventListener('pointerdown', function (e) { moved = false; y0 = e.clientY; t0 = t.getBoundingClientRect().top; try { t.setPointerCapture(e.pointerId); } catch (x) {} });
      t.addEventListener('pointermove', function (e) {
        if (!e.buttons && e.pointerType === 'mouse') return;
        if (Math.abs(e.clientY - y0) > 6) moved = true;
        if (moved) { var top = Math.min(innerHeight - 70, Math.max(10, t0 + e.clientY - y0)); t.style.top = (top / innerHeight * 100) + '%'; }
      });
      t.addEventListener('pointerup', function () { if (moved) { try { localStorage.setItem(key, parseFloat(t.style.top)); } catch (e) {} } });
      t.onclick = function (e) { if (moved) { e.preventDefault(); moved = false; return; } open(); };
      t.style.touchAction = 'none';
      document.body.appendChild(t);
    }
    sos();
  }
  /* ایپ کے ہر 🆘 (ہیلپ ڈیسک والے بٹن میں) کو گول «SOS» نشان سے بدلیں — مینیو دوبارہ بنے تب بھی */
  var EN_APPS = { AIO: 1, 'AIO-POS-DIRECT': 1, FFPOS: 1, DG: 1, MT: 1 };
  var SOS_TITLE = EN_APPS[CFG.app] ? 'HELP — Report problems & issues' : 'HELP — مسائل و تجاویز';
  function sosName(e) { e.title = SOS_TITLE; e.setAttribute('role', 'img'); e.setAttribute('aria-label', SOS_TITLE); }
  var SOS_SEL = '[onclick*="elpDesk"],[data-nav-id="22"],.pbthd-host';
  /* HD0412FR298 (مالک کا حکم — «ہر ایپ میں Help Desk کا بٹن ایک جیسا»): بٹن کے اندر Help Desk کے سوا کچھ نہ لکھا ہو تو باہر کا ڈبہ (کالا / لمبا پس منظر، چھوٹا بڑا) ہٹ کر صرف یہی ایک پیلا بٹن؛ ایپ کی اپنی کلاس / سائز (scale) بھی نہیں */
  function bare(t) { try { return String(t || '').replace(/[\s\u200d\uFE0F\u2022\u00b7|\-–—:]/g, '').replace(/\p{Extended_Pictographic}/gu, ''); } catch (e) { return String(t || '').trim(); } }
  function sos() {
    var hosts = document.querySelectorAll(SOS_SEL);
    // HD0511TH047: ایپ میں پہلے سے رکھا پیلا «Help Desk» (بغیر widget کے بھی پیلا، `pbthd-sos` + inline style) — یہاں اصل انداز میں
    var pre = document.querySelectorAll('.pbthd-sos:not([data-ok])');
    for (var q0 = 0; q0 < pre.length; q0++) { var sp = pre[q0]; sp.removeAttribute('style'); sp.className = 'pbthd-sos'; sp.innerHTML = ''; sosName(sp); sp.setAttribute('data-ok', '1'); var hh = sp.closest('button,a,[onclick],[data-nav-id="22"],.pbthd-host') || sp.closest(SOS_SEL) || sp.parentElement; if (hh) { var only0 = hh.cloneNode(true), q1 = only0.querySelector('.pbthd-sos'); if (q1) q1.remove(); var bt = bare(only0.textContent), solo = bt && bt.length <= 60 && /^(PBTHelpDesk|HelpDesk|Help|ہیلپڈیسک|مدد|مسائلوتجاویز|مسائل|تجاویز|اپنامسئلہیامشورہیہاںبتائیں|اپنامسئلہیامشورہبتائیں|مسئلہبتائیں|مددکےلیے|Reportproblems(&|and)?issues|Reportaproblem|Support|مددومشورہ)+$/i.test(bt); if (hh !== document.body && (!bt || solo)) { hh.classList.add('pbthd-host'); if (solo) hh.classList.add('pbthd-solo'); for (var wp = sp.parentElement; wp && wp !== hh; wp = wp.parentElement) wp.classList.add('pbthd-wrap'); } } }
    for (var k = 0; k < hosts.length; k++) {
      var h = hosts[k];
      if (h.querySelector('.pbthd-sos') || h.textContent.indexOf('\uD83C\uDD98') < 0) continue;
      var w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT, null), n, list = [];
      while ((n = w.nextNode())) if (n.nodeValue.indexOf('\uD83C\uDD98') >= 0) list.push(n);
      list.forEach(function (tn) {
        var parts = tn.nodeValue.split('\uD83C\uDD98'), f = document.createDocumentFragment();
        parts.forEach(function (p, i) {
          if (i) { var b = document.createElement('span'); b.className = 'pbthd-sos'; b.setAttribute('data-ok', '1'); sosName(b); f.appendChild(b); }
          if (p) f.appendChild(document.createTextNode(p));
        });
        tn.parentNode.replaceChild(f, tn);
      });
      var only = h.cloneNode(true), q = only.querySelector('.pbthd-sos'); if (q) q.remove();
      if (h.tagName === 'BUTTON' && !only.textContent.trim()) h.classList.add('pbthd-host');
      
    }
    try { xtra(); } catch (e) {}
  }
  var sosT = 0;
  try { new MutationObserver(function () { clearTimeout(sosT); sosT = setTimeout(sos, 120); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  // ایپ کی اپنی پٹی میں رکھا بٹن: <button onclick="openHelpDesk()">🆘</button> — یہ خود گول SOS بن جاتا ہے اور ہیلپ ڈیسک کھولتا ہے
  if (typeof window.openHelpDesk !== 'function') window.openHelpDesk = function (o) { open(o); };
  /* ===== HD#466 (مالک کے احکام 6️⃣ اور 7️⃣، 20 دسمبر 2026): ہر ایپ میں 🔗 شیئر (اینڈرائیڈ والا نشان) + 📱 «Other Apps» — جگہ / انداز HD#496 والا (نیچے) =====
     ہر ایپ میں یہی widget.js لگا ہے — اس لیے ہر ایپ کے ہوم / سائن اپ پر (جہاں Help Desk بٹن ہے) دونوں خود۔ عنوان صرف «Other Apps» (کمپنی کا نام نہیں)۔
     لنک: پلے اسٹور ایپس کا Google Play، باقی سب کی سیدھی APK (HD#578، نیچے)؛ قیمت کبھی نہیں۔ فروٹ منڈی (گاہک کی ذاتی ایپ) اور ARCHIVE والی ایپس فہرست میں نہیں۔
     HD#496 سے ہر ایپ میں یہی ایک فہرست۔ ایپ چاہے تو data-share="url" سے اپنا شیئر لنک دے، data-noxtra="1" سے دونوں بٹن بند۔ */
  var PLAYU = 'https://play.google.com/store/apps/details?id=', GH = 'https://pbtcodelabs-pbt.github.io/', IMG = GH + 'img/', GHR = 'https://github.com/pbtcodelabs-pbt/';
  /* 🏷️ HD#573 (مالک کی منظوری، 30 دسمبر 2026): آئیکن پر لیبل — l: 'f' = FREE (پوری ایپ ہمیشہ مفت)، 'n' = FREE PLAN (مفت بھی، پوری سہولت پیکج پر)، 't' = FREE TRIAL (7 دن)۔
     «PAID» / «SUBSCRIBE» کبھی نہیں۔ مفت ایپ پر پیکج لگے تو l اسی دن بدلیں۔ پلے اسٹور والی ایپس (PLAY_APP) کے اندر صرف سبز FREE (گوگل پالیسی کی احتیاط)۔ */
  var OA_LB = { f: 'FREE', n: 'FREE PLAN', t: 'FREE TRIAL' }, PLAY_APP = { AIO: 1, MCS: 1, 'hafiz-musab-app': 1, FFPOS: 1, DG: 1 }[CFG.app];
  function oaLb(a) { return a.l && (a.l === 'f' || !PLAY_APP) ? '<i class="l' + a.l + '">' + OA_LB[a.l] + '</i>' : ''; }
  /* 📲 HD#578 (مالک کا حکم، 30 دسمبر 2026): پلے اسٹور والی ایپ (p) = Google Play؛ باقی ہر ایپ (k) ٹچ کرتے ہی تازہ APK ڈاؤن لوڈ، ویب نہیں۔
     ویب صرف جہاں APK چل نہیں سکتی (کمپیوٹر / آئی فون) اور پلے اسٹور والی ایپس (PLAY_APP) کے اندر (گوگل APK بانٹنے والی ایپ ہٹا دیتا ہے)۔ نئی ایپ: k لازمی، اور ہیلپ ڈیسک کے APKS میں بھی */
  var OA_APK = /android/i.test(navigator.userAgent) && !PLAY_APP, OA_BT = { p: '▶ Google Play', k: '⬇️ Download', w: '🌐 Open' };
  function oaGo(a) { return a.p ? 'p' : a.k && OA_APK ? 'k' : 'w'; }
  function oaA(a, c, h) { var g = oaGo(a); return '<a class="' + c + ' ' + g + '" href="' + (g === 'k' ? a.k + '" data-apk' : a.u + '" target="_blank" rel="noopener"') + '>' + h + '</a>'; }
  function shLink(a) { return a.k && !PLAY_APP ? a.k : a.u; }
  var OA = [
    /* HD#585 (مالک کا حکم، 1 جنوری 2027): ہمیشہ مفت۔ ویب ایپ نہیں، صرف APK — اس لیے na: پلے اسٹور والی ایپس (PLAY_APP) کے اندر نہیں دکھتی (گوگل کی پالیسی)؛ Google Play پر آئے تو p + پلے لنک، na ہٹا دیں */
    /* HD#588 (مالک کا حکم، 1 جنوری 2027): فہرست میں سب سے اوپر؛ نیچے تھی تو نظر ہی نہیں آتی تھی */
    { id: 'AL', l: 'f', n: 'Mission Alarm', d: 'Stops after your zikr. Any video or your own voice as alarm', i: 'al.webp', u: GH + 'help/al.html', k: GHR + 'pbtcodelabs-pbt.github.io/releases/download/apk-missionalarm/MissionAlarm.apk', na: 1, over: 1, kt: '⬇️ FREE<br>Download', j: 'MissionAlarm' },
    { id: 'AIO', l: 'n', n: 'AIO POS', d: 'Billing & POS for every shop', i: 'aio.webp', u: PLAYU + 'com.pbtcodelabs.aiopos', p: 1 },
    { id: 'MCS', l: 'n', n: 'My City Shines', d: 'Your city — businesses, places & people', i: 'mcs.webp', u: PLAYU + 'com.pbtcodelabs.mycityshines', p: 1 },
    { id: 'hafiz-musab-app', l: 'f', n: 'Hifz Pro', d: 'Quran hifz — listen, repeat, revise', i: 'hifzpro.webp', u: PLAYU + 'io.github.pbtcodelabs_pbt.twa', p: 1 },
    { id: 'SM', l: 't', n: 'Sabzi Mandi', d: 'Billing & khata for vegetable-market traders', i: 'sm.webp', u: 'https://pbt-sabzi-mandi.pages.dev/', k: GHR + 'SM/releases/download/sm-webview-apk/SabziMandi.apk' },
    { id: 'MA', l: 't', n: 'Maktaba', d: 'Library — books, issue & return', i: 'ma.webp', u: 'https://pbt-maktaba.pages.dev/', k: GHR + 'pbtcodelabs-pbt.github.io/releases/download/apk-maktaba/Maktaba.apk' },
    { id: 'Hifz-progress', l: 't', n: 'Madrasa', d: 'Students, hifz progress & attendance', i: 'hifz.webp', u: GH + 'Hifz-progress/', k: GHR + 'Hifz-progress/releases/download/madrasa-apk/Madrasa.apk' },
    { id: 'DDL', l: 'f', n: 'Doodh Diary', d: 'Daily milk record & monthly bill', i: 'ddl.webp', u: GH + 'DDL/', k: GHR + 'pbtcodelabs-pbt.github.io/releases/download/apk-doodhdiary/DoodhDiary.apk' },
    { id: 'MS', l: 'f', n: 'Medicine Record', d: 'Medicines & reminders for the family', i: 'ms.svg', u: GH + 'MR/', k: GHR + 'pbtcodelabs-pbt.github.io/releases/download/apk-medicineshelf/MedicineShelf.apk' },
    { id: 'Stylish-listing-', l: 'f', n: 'Shopping List', d: 'Make & share your shopping list', i: 'list.webp', u: GH + 'Stylish-listing-/', k: GHR + 'pbtcodelabs-pbt.github.io/releases/download/apk-shoppinglist/ShoppingList.apk' },
    { id: 'MT', l: 'f', n: 'Meter Tracker', d: 'Electricity & gas meter readings', i: 'mt.webp', u: GH + 'MT/', k: GHR + 'pbtcodelabs-pbt.github.io/releases/download/apk-metertracker/MeterTracker.apk' }
  ];
  /* 🔢 HD#594 (عبدالحفیظ صاحب کا حکم، 2 جنوری 2027): اصل اینڈرائیڈ ایپ (j) کے ڈاؤن لوڈ بٹن پر «AL#009»، اور اتری ہوئی فائل کے نام میں بھی ورژن (MissionAlarm-AL009.apk)۔
     نمبر اور لنک help/apk/<نام>.json سے، جو ہر ریلیز پر خود بنتی ہے (.github/apkinfo.py)۔ نہ ملے تو پرانا لنک ویسا ہی چلتا ہے */
  function apkVer(j, cb) { try { fetch(GH + 'help/apk/' + j + '.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) { if (d.v && /^https:\/\/github\.com\/pbtcodelabs-pbt\//.test(d.apk || '')) cb(String(d.v), d.apk, d.share); }).catch(function () {}); } catch (e) {} }
  window.PBTApkVer = apkVer;
  var SHARE_U = { FM: 'https://fm-saddam-mandi.web.app/' };
  /* 🎧 HD#559 (مالک کا حکم، 28 دسمبر 2026): ہیلپ کا ایک ہی بٹن، ہر ایپ میں ایک ہی جگہ — اسی کنارے کی پٹی میں تیسرا، شیئر اور Other Apps کے برابر سائز کا۔ ایپ کے ہوم / لاگ اِن پر الگ ہیلپ آئیکن دوبارہ نہ لگائیں۔
     HD#572 (مالک کا حکم، 30 دسمبر 2026): My City Shines میں بھی یہی، کارٹون ختم۔ نہیں: بند / الماری والی ایپس */
  var HP_OK = !{ AB: 1, FFPOS: 1, DG: 1, 'AIO-POS-DIRECT': 1 }[CFG.app];
  var OA_OK = true, SH_OK = CFG.app !== 'FM';   /* HD#467 (مالک کا حکم، 20 دسمبر 2026): فروٹ منڈی (گاہک کی ذاتی ایپ) کسی کو شیئر نہیں کرنی — وہاں شیئر بٹن نہیں، صرف «Other Apps» (فروٹ منڈی خود کسی فہرست میں نہیں، NOPROMO) */
  var XSV_SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/></g><path d="M8.6 10.7l6.8-4M8.6 13.3l6.8 4" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
  var XSV_APPS = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="9" height="9" rx="2.5" fill="#ef4444"/><rect x="13" y="2" width="9" height="9" rx="2.5" fill="#facc15"/><rect x="2" y="13" width="9" height="9" rx="2.5" fill="#22c55e"/><rect x="13" y="13" width="9" height="9" rx="2.5" fill="#3b82f6"/></svg>';
  CSS += '#pbtMoreBtn,.gsbHomeIcons .gsbBtn[onclick^="shareAppLink"],#topbarShareBtn,.hbcIconsRow .hbcChatBtn[onclick^="shareAppLink"],#lock-screen .gg049 [data-k="sh"],#loginScreen .hdl570 .sh,#loginScreen .hdl333 .sh{display:none !important}'
    + '.pbthd-edge .pbthd-xb{display:flex !important;align-items:center;justify-content:center;width:36px !important;height:36px !important;min-width:0 !important;min-height:0 !important;margin:0 !important;padding:0 !important;border-radius:50% !important;box-sizing:border-box;cursor:pointer;'
    + 'color:#0f766e !important;-webkit-tap-highlight-color:transparent}'
    /* 📏 HD#576 (مالک کا پکا حکم، 30 دسمبر 2026): تینوں بٹن موبائل کے عین درمیان، دائیں کنارے کے ساتھ لگے، ہر چیز کے اوپر؛ پیچھے کوئی پٹی / رنگ نہیں؛ ان کے لیے کسی ایپ کا کوئی بٹن، آئیکن یا خانہ نہ سکڑے نہ ہٹے۔ بٹن ابھرے ہوئے، دبانے پر نیچے جاتے ہیں */
    + '.pbthd-edge{position:fixed;right:2px;top:50%;transform:translateY(-50%);z-index:2147483647;display:flex;flex-direction:column;gap:9px;direction:ltr;pointer-events:none}.pbthd-edge .pbthd-xb{pointer-events:auto}'
    + '.pbthd-edge .pbthd-xb{border:0 !important;background:radial-gradient(circle at 34% 24%,#fff 0 32%,#edf2f7 66%,#d3dde8 100%) !important;box-shadow:0 3px 0 #9fb0c2,0 6px 8px rgba(15,40,70,.32),inset 0 1.5px 1px #fff,inset 0 -2px 3px rgba(15,40,70,.14) !important;transition:transform .09s ease-out,box-shadow .09s ease-out;touch-action:manipulation}'
    + '.pbthd-edge .pbthd-xb.hp{background:#0c1a52 url(' + SOS_IMG + ') center/100% 100% no-repeat !important;box-shadow:0 3px 0 #8a5a12,0 6px 8px rgba(15,40,70,.38),inset 0 1.5px 1px rgba(255,255,255,.5) !important}'
    + '.pbthd-edge .pbthd-xb:active{transform:translateY(3px) scale(.97);box-shadow:0 0 0 #9fb0c2,0 1px 3px rgba(15,40,70,.4),inset 0 2px 4px rgba(15,40,70,.3) !important}'
    + '.pbthd-edge .pbthd-xb svg{width:20px !important;height:20px !important;display:block;flex:none;filter:drop-shadow(0 1px .6px rgba(15,40,70,.35))}'
    + '.pbthd-sh{position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,.55);display:flex;align-items:flex-end;justify-content:center;animation:pbthdF .2s;direction:ltr}'
    + '.pbthd-shb{width:100%;max-width:480px;max-height:86vh;overflow:auto;background:#fff;border-radius:20px 20px 0 0;padding:14px 14px calc(18px + env(safe-area-inset-bottom,0px));box-sizing:border-box;font:14px/1.35 "Segoe UI",system-ui,Arial,sans-serif;color:#0f172a;animation:pbthdU .25s ease;text-align:left}'
    + '@media (min-width:700px){.pbthd-sh{align-items:center}.pbthd-shb{border-radius:20px}}'
    + '.pbthd-shh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.pbthd-shh b{font-size:17px}'
    + '.pbthd-shh button{border:0;background:#f1f5f9;border-radius:10px;width:36px;height:36px;font-size:15px;cursor:pointer;flex:none}'
    + '.pbthd-oa{display:flex;align-items:center;gap:10px;padding:9px;border:1.5px solid #e2e8f0;border-radius:14px;margin-top:8px}'
    + '.pbthd-oa img{width:44px;height:44px;border-radius:11px;flex:none;object-fit:cover;background:#f1f5f9}'
    + '.pbthd-oi{position:relative;flex:none;width:56px;height:54px}.pbthd-oi img{display:block;margin:0 auto}'
    + '.pbthd-oi i{position:absolute;max-width:none !important;width:max-content;left:50%;bottom:0;transform:translateX(-50%);font:800 8.5px/1 Arial,sans-serif;letter-spacing:.2px;padding:3px 5px;border-radius:99px;border:1.5px solid #fff;color:#fff;white-space:nowrap;direction:ltr;box-shadow:0 1px 3px rgba(0,0,0,.35)}'
    + '.pbthd-oi .lf{background:#16a34a;font-size:10px;padding:3px 9px}.pbthd-oi .ln{background:#2563eb}.pbthd-oi .lt{background:#facc15;color:#1f2937}'
    + '.pbthd-oa span{flex:1;min-width:0;display:flex;flex-direction:column}.pbthd-oa span b{font-size:15px}.pbthd-oa span small{font-size:12px;color:#475569}'
    + '.pbthd-oa .pbthd-ot{flex:1;min-width:0;display:flex;align-items:center;gap:10px;color:inherit;text-decoration:none;-webkit-tap-highlight-color:transparent}.pbthd-oa.dl{border-color:#16a34a;background:#f0fdf4}.pbthd-oa.dl small{color:#166534;font-weight:700}'
    + '.pbthd-oa .pbthd-ob,.pbthd-sha{flex:none;padding:9px 10px;border-radius:10px;background:#2563eb;color:#fff !important;font:800 12.5px Arial,sans-serif;text-decoration:none;white-space:nowrap;border:0;cursor:pointer}'
    + '.pbthd-oa{flex-wrap:wrap}.pbthd-oa .pbthd-ob{text-align:center;line-height:1.3}.pbthd-ovr{flex:0 0 100%;font-size:12px;font-weight:600;color:#166534;background:#f0fdf4;border-radius:10px;padding:5px 9px;box-sizing:border-box}.pbthd-ovr.u{direction:rtl;text-align:right;font:400 15px/1.9 "Jameel Noori Nastaleeq","Noori","JNKasheeda","Noto Nastaliq Urdu",serif}'
    + '.pbthd-oa .pbthd-ob.p{background:#16a34a}.pbthd-oa .pbthd-ob.k{background:#0f766e}.pbthd-oas{flex:none;width:38px;height:38px;border-radius:10px;border:1.5px solid #cbd5e1;background:#fff;color:#0f172a;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.pbthd-oas svg{width:20px;height:20px}'
    + '.pbthd-shr{display:flex;gap:8px;margin-top:10px}.pbthd-shr .pbthd-sha{flex:1;text-align:center;padding:12px 8px;font-size:14px}.pbthd-sha.w{background:#16a34a}'
    + '.pbthd-shu{margin-top:6px;padding:9px 10px;background:#f1f5f9;border-radius:10px;font:12.5px/1.3 monospace;word-break:break-all;color:#334155}'
    + '.pbthd-sw{position:sticky;bottom:calc(-18px - env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:10px;width:100%;margin:12px 0 0;padding:11px 12px;border:0;border-radius:16px;box-sizing:border-box;cursor:pointer;text-align:left;background:linear-gradient(135deg,#1e3a8a,#0f766e);color:#fff;box-shadow:0 -8px 14px rgba(255,255,255,.9),0 4px 12px rgba(15,23,42,.3)}'
    + '.pbthd-sw>i{font-style:normal;font-size:28px;flex:none}.pbthd-sw>span{flex:1;min-width:0}.pbthd-sw b{display:block;font:800 15px/1.3 "Segoe UI",Arial,sans-serif}.pbthd-sw small{display:block;font:500 12.5px/1.45 "Segoe UI",Arial,sans-serif;opacity:.95}'
    + '.pbthd-sw small.u{direction:rtl;text-align:right;font:400 16px/1.75 "Jameel Noori Nastaleeq","Noori","JNKasheeda","Noto Nastaliq Urdu",serif}.pbthd-sw em{flex:none;font:800 12.5px Arial,sans-serif;background:#facc15;color:#1f2937;border-radius:10px;padding:9px 10px}'
    + '@media print{.pbthd-sh,.pbthd-edge{display:none !important}}';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sameApp(a) { var c = String(CFG.app || '').toLowerCase(); return a.id.toLowerCase() === c || (c === 'ms' && a.id === 'MS'); }
  function myEntry() { for (var i = 0; i < OA.length; i++) if (sameApp(OA[i])) return OA[i]; return null; }
  function shareUrl() {
    var a = S && S.getAttribute('data-share'); if (a) return a;
    var m = myEntry(); if (m) return shLink(m);
    if (SHARE_U[CFG.app]) return SHARE_U[CFG.app];
    try { return location.origin + location.pathname.replace(/index\.html$/i, ''); } catch (e) { return location.href; }
  }
  function sheet(html) {
    var o = document.createElement('div'); o.className = 'pbthd-sh'; o.setAttribute('data-noen', ''); o.setAttribute('translate', 'no');
    o.innerHTML = '<div class="pbthd-shb">' + html + '</div>';
    o.addEventListener('click', function (e) { if (e.target === o || (e.target.closest && e.target.closest('[data-x]'))) o.remove(); });
    css(); document.body.appendChild(o); return o;
  }
  /* HD#585 (مالک کا حکم): پہلے سے لگی ایپ ڈیلیٹ نہ کریں، نئی اسی کے اوپر لگتی ہے (ایک ہی پکی چابی، ڈیٹا محفوظ) */
  function OVER() { return '<div class="pbthd-ovr' + (EN_APPS[CFG.app] ? '">Already installed? Do not delete it. Just download and install over it.' : ' u">پہلے سے لگی ہو تو ڈیلیٹ نہ کریں، بس ڈاؤن لوڈ کر کے انسٹال کریں، نئی اسی کے اوپر لگ جائے گی') + '</div>'; }
  function others() {
    /* data-self (صرف help/al.html): مشن الارم اصل اینڈرائیڈ ایپ ہے، اس کی اپنی فہرست میں وہ خود بھی، تاکہ عام بندہ تازہ APK وہیں سے لے (عبدالحفیظ صاحب کا حکم، 2 جنوری 2027) */
    var me = S && S.hasAttribute('data-self'), L = OA.filter(function (a) { return (me || !sameApp(a)) && !(a.na && PLAY_APP); });
    var o = sheet('<div class="pbthd-shh"><b>📱 Other Apps</b><button type="button" data-x aria-label="Close">✖</button></div>'
      + L.map(function (a) {
        return '<div class="pbthd-oa">' + oaA(a, 'pbthd-ot', '<div class="pbthd-oi"><img src="' + IMG + a.i + '" alt="" loading="lazy">' + oaLb(a) + '</div><span><b>' + esc(a.n) + '</b><small>' + esc(a.d) + '</small></span>')
          + oaA(a, 'pbthd-ob', oaGo(a) === 'k' && a.kt || OA_BT[oaGo(a)])
          + (SH_OK ? '<button type="button" class="pbthd-oas" data-oas="' + esc(shLink(a)) + '" data-oan="' + esc(a.n) + '" title="Share" aria-label="Share">' + XSV_SHARE + '</button>' : '') + (a.over && oaGo(a) === 'k' ? OVER() : '') + '</div>';
      }).join('')
      /* 💼 HD#496 (مالک کا حکم، #853): اپنی ضرورت کا سافٹ ویئر بنوانے کا اشتہار → ہیلپ ڈیسک کا الگ فارم (help/soft.js) → مالک کے «تجاویز» ← «💼 سافٹ ویئر»۔ قیمت کبھی نہیں (گوگل پالیسی) */
      + '<button type="button" class="pbthd-sw" data-sw><i>💼</i><span><b>Need your own software?</b>' + (EN_APPS[CFG.app] ? '<small>For your business — on PC or Android, made the way you want. Tell us what you need.</small>' : '<small class="u">اپنے کاروبار یا ضرورت کے لیے کمپیوٹر / موبائل کا سافٹ ویئر بنوائیں — تفصیل ہمیں بھیجیں</small>') + '</span><em>' + (EN_APPS[CFG.app] ? 'Tell us' : 'لکھیں ›') + '</em></button>');
    if (o) [].forEach.call(o.querySelectorAll('[data-apk]'), function (l) { l.addEventListener('click', function () {
      var w = l.closest('.pbthd-oa'); w.classList.add('dl');
      var s = w.querySelector('small'), en = EN_APPS[CFG.app]; s.dir = en ? 'ltr' : 'rtl'; s.textContent = en ? 'Downloading… open the file and tap Install' : 'ڈاؤن لوڈ شروع، فائل کھول کر Install دبائیں';
    }); });
    if (o) L.forEach(function (a, i) { if (a.j && oaGo(a) === 'k') apkVer(a.j, function (v, u, sh) {
      var w = o.querySelectorAll('.pbthd-oa')[i], sb = w.querySelector('[data-oas]'); if (sh && sb) sb.setAttribute('data-oat', sh); w.querySelector('.pbthd-ob').innerHTML = a.kt + '<br>' + esc(v);
      /* AL#009 سے مشن الارم کے اندر اسی پکے لنک پر ٹچ = ایپ کے اندر اپڈیٹ (Hub.java) */
      if (!(sameApp(a) && +CFG.ver.replace(/^.*#/, '') >= 9)) [].forEach.call(w.querySelectorAll('[data-apk]'), function (l) { l.href = u; });
    }); });
    if (o) o.querySelector('[data-sw]').onclick = function (e) { e.stopPropagation(); o.remove(); open({ type: 'soft', text: '' }); };
    /* 🔗 HD#479 (مالک کا حکم، ہیلپ ڈیسک #805): ہر دوسری ایپ کے ساتھ شیئر — اسی ایپ کا Google Play / APK لنک (HD#578) کسی کو بھیجیں؛ فروٹ منڈی میں نہیں (HD#467، SH_OK) */
    if (o) [].forEach.call(o.querySelectorAll('[data-oas]'), function (bt) { bt.onclick = function (e) { e.preventDefault(); shareLink(bt.getAttribute('data-oas'), bt.getAttribute('data-oan'), bt.getAttribute('data-oat')); }; });
  }
  function appName() { var m = myEntry(); if (m) return m.n; var t = String(document.title || '').split(/[|—–-]/)[0].trim(); return t || 'App'; }
  function share() { shareLink(shareUrl(), appName()); }
  function shareLink(u, n, full) {   /* full = ایپ کا اپنا پورا پیغام، لنک اسی میں (HD#595، مشن الارم) */
    var txt = full || n + ' — ' + u;
    if (navigator.share) { navigator.share(full ? { title: n, text: full } : { title: n, text: n, url: u }).catch(function (e) { if (!e || e.name !== 'AbortError') fallback(); }); return; }
    fallback();
    function fallback() {
      var o = sheet('<div class="pbthd-shh"><b>' + XSV_SHARE.replace('<svg', '<svg width="18" height="18" style="vertical-align:-3px"') + ' Share</b><button type="button" data-x aria-label="Close">✖</button></div>'
        + '<div class="pbthd-shu">' + esc(u) + '</div><div class="pbthd-shr"><a class="pbthd-sha w" href="https://api.whatsapp.com/send?text=' + encodeURIComponent(txt) + '" target="_blank" rel="noopener">WhatsApp</a>'
        + '<button type="button" class="pbthd-sha" data-cp>Copy link</button></div>');
      var cp = o.querySelector('[data-cp]');
      cp.onclick = function () {
        var ok = function () { cp.textContent = '✓ Copied'; };
        try { navigator.clipboard.writeText(u).then(ok, function () { old(); }); } catch (e) { old(); }
        function old() { try { var ta = document.createElement('textarea'); ta.value = u; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); ok(); } catch (x) {} }
      };
    }
  }
  /* ===== HD#496 (مالک کا پکا حکم، 22 دسمبر 2026، #853): شیئر + Other Apps ہر ایپ میں ایک ہی انداز — صرف دائیں کنارے کی سفید پٹی (My City Shines جیسی)،
     ہوم پیج پر (HD#497 سے لاگ اِن / سائن اپ پر بھی)۔ Help Desk بٹن کے ساتھ والے چھوٹے بٹن، «Other Apps» کی لمبی پٹی (#pbtMoreBtn) اور ہوم پر ایپ کا اپنا الگ شیئر بٹن ختم (دوبارہ نہ لگائیں)۔
     ہوم کی پہچان HOME میں (ایپ کا id → عنصر)؛ جو ایپ یہاں نہیں (ایک ہی صفحے والی) وہاں پورا صفحہ ہوم ہے۔ لاگ اِن / پاپ اپ / اندر کا صفحہ ہوم کو ڈھانپ لے تو پٹی خود غائب۔ */
  var HOME = { AIO: '#screen-home', 'AIO-POS-DIRECT': '#screen-home', SM: '#screen-home', FM: '#screen-home', MCS: '#screen-home', DDL: '#homeScreen', MS: '#home',
    'Hifz-progress': '#jmaDash .x62,#homeScreen', 'hafiz-musab-app': '#welcomeOverlay', DG: '#app', 'Stylish-listing-': '#tab-list', MA: function () { return document.querySelector('main.page .doors'); },
    'PBT-Portal': function () { return !document.querySelector('.v2wrap:not(.v2login)') || document.querySelector('.v2nav button:first-child.on'); } };   // لاگ اِن کے صفحے یا پہلا ٹیب (Home)
  /* ایپ کا اپنا مکمل شیئر (پوسٹر + پیغام + صحیح لنک) ہو تو پٹی کا بٹن وہی کھولے */
  var NATIVE = { AIO: 'shareAppLink', 'AIO-POS-DIRECT': 'shareAppLink', SM: 'shareAppLink', MCS: 'openPromoText', MA: 'MA_APPSHARE', 'Hifz-progress': 'jmaShareApp', 'hafiz-musab-app': 'hfzSharePoster' };
  /* ===== HD#497 (مالک کا پکا حکم، 22 دسمبر 2026، #854): یہی پٹی لاگ اِن اور سائن اپ کے صفحے پر بھی — ہوم، لاگ اِن، سائن اپ کے سوا کہیں نہیں۔
     HD#577 (مالک کا پکا حکم، 30 دسمبر 2026): ایپ شیئر اور HELP کا بٹن پوری ایپ میں صرف یہی — سیٹنگ، مائی اکاؤنٹ، مینیو کہیں نہیں؛ اسی لیے پیکج بند والے صفحے پر بھی یہی بٹن (گاہک وہاں مدد لے سکے)۔
     AUTH = ایپ کا id → لاگ اِن / سائن اپ کا عنصر (یا فنکشن جو عنصر دے؛ ایپ کے اندر سے کھلا «میری معلومات» والا وہی ڈبہ شمار نہیں) */
  var Q = function (q) { return document.querySelector(q); };
  function aioAuth() { return window._aioIdCanClose === false ? '#loginScreen,#aioIdModal' : '#loginScreen'; }
  var AUTH = { AIO: aioAuth, MA: '#maAccOv,#licOv', 'AIO-POS-DIRECT': aioAuth, SM: '#loginScreen,#smRegOverlay,#ownerGate,#subscriptionGateScreen', FM: '#loginScreen,#ownerGate,#subscriptionGateScreen', DG: '#lock-screen',
    MCS: function () { var m = null; try { m = window.uaMe && window.uaMe(); } catch (e) {} return m || window.__uaInvMode ? '' : '#uaOv'; },
    'Hifz-progress': function () { var h = Q('#md28su h3'); return '#jm52,#jmaLogin,#lockScreen' + (h && h.textContent.indexOf('✏') < 0 ? ',#md28su' : ''); } };
  function onAuth() { var a = AUTH[CFG.app]; if (typeof a === 'function') a = a(); return !!a && onTop(a); }
  function shareTap() {
    if (onAuth()) { share(); return; }   // لاگ اِن سے پہلے ایپ کا اپنا پوسٹر (دکان کا نام) نہیں — صرف لنک
    var f = NATIVE[CFG.app] && window[NATIVE[CFG.app]];
    if (typeof f === 'function') { try { f(); return; } catch (e) {} }
    share();
  }
  function onHome() {
    var h = HOME[CFG.app]; if (typeof h === 'function') h = h() ? (CFG.app === 'MA' ? 'main.page' : 'body') : ''; else if (!h) h = 'body';
    return !!h && onTop(h);
  }
  function onTop(h) {
    if (!document.querySelector(h)) return false;
    var shown = [].filter.call(document.querySelectorAll(h), function (e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; });
    if (!shown.length) return false;
    var W = innerWidth, H = innerHeight, ys = [.12, .3, .5, .7, .85], xs = [.5, .15];
    for (var i = 0; i < ys.length; i++) for (var j = 0; j < xs.length; j++) {
      var t = document.elementFromPoint(W * xs[j], H * ys[i]);
      if (t && shown.some(function (e) { return t.contains(e); })) return true;   // ہوم چھوٹا ہو تو نیچے کی خالی جگہ بھی ہوم ہی
      for (var n = t; n; n = n.parentElement) {
        if (n.matches(h)) return true;
        if (n === document.body) break;
        var r = n.getBoundingClientRect();   // ہوم کے اوپر کھلا پورا صفحہ / پردہ
        if (r.width >= W * .9 && r.height >= H * .9 && /fixed|absolute/.test(getComputedStyle(n).position)) return false;
      }
    }
    return false;
  }
  /* کی بورڈ کھلا ہو (چھوٹی اسکرین + لکھنے کا خانہ) تو پٹی خانے کے اوپر نہ آئے */
  function typing() { var a = document.activeElement; return !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && innerHeight < 480; }
  var edge = null, edgeT = 0;
  function xtra() { edgeSoon(); }
  function edgeSoon() { clearTimeout(edgeT); edgeT = setTimeout(edgeChk, 250); }
  function edgeChk() {
    if (S && S.getAttribute('data-noxtra') === '1') return;
    if (!document.body) return;
    if (!edge) {
      css(); edge = document.createElement('div'); edge.className = 'pbthd-edge'; edge.setAttribute('data-noen', ''); edge.setAttribute('translate', 'no'); edge.style.display = 'none';
      edge.innerHTML = (SH_OK ? '<button type="button" class="pbthd-xb sh" title="Share" aria-label="Share">' + XSV_SHARE + '</button>' : '')
        + (OA_OK ? '<button type="button" class="pbthd-xb oa" title="Other Apps" aria-label="Other Apps">' + XSV_APPS + '</button>' : '')
        + (HP_OK ? '<button type="button" class="pbthd-xb hp" title="' + SOS_TITLE + '" aria-label="' + SOS_TITLE + '"></button>' : '');
      if (SH_OK) edge.querySelector('.sh').onclick = shareTap; if (OA_OK) edge.querySelector('.oa').onclick = others; if (HP_OK) edge.querySelector('.hp').onclick = function () { window.openHelpDesk(); };
      document.body.appendChild(edge);
    }
    edge.style.setProperty('top', '50%', 'important');
    var need = false, au = false; try { au = onAuth(); need = !document.querySelector('.pbthd-ov,.pbthd-sh') && !typing() && (onHome() || au); } catch (e) {}
    try {   // لاگ اِن کا پرانا الگ «Share app» خانہ (AIO) — اب شیئر صرف پٹی میں
      [].forEach.call(document.querySelectorAll('#loginTiles button'), function (b) { var i = b.querySelector('i'); if (i && i.textContent === '📤' && b.style.display !== 'none') b.style.display = 'none'; });
    } catch (e) {}
    var d = need ? '' : 'none'; if (edge.style.display !== d) edge.style.display = d;
    if (need && !au && CFG.app === 'MCS' && !edge._kept) {   /* HD#574: بٹنوں کی نقل فون میں — اگلی بار My City Shines انہیں کھلتے ہی، نیٹ کے بغیر بھی دکھاتی ہے؛ اصل آتے ہی نقل ہٹ جاتی ہے */
      edge._kept = 1; [].forEach.call(document.querySelectorAll('.pbthd-kept'), function (x) { x.remove(); });
      try { var kc = (CSS.match(/\.pbthd-edge[^{}]*\{[^{}]*\}/g) || []).filter(function (r) { return r.indexOf('display:none') < 0; }).join(''), kh = '<div class="pbthd-kept"><style>' + kc + '</style></div>' + edge.outerHTML.replace('class="pbthd-edge', 'class="pbthd-kept pbthd-edge'); if (localStorage.getItem('pbthd_strip') !== kh) localStorage.setItem('pbthd_strip', kh); } catch (e) {}
    }
  }
  try { document.addEventListener('click', edgeSoon, true); window.addEventListener('popstate', edgeSoon); } catch (e) {}
  try { window.addEventListener('scroll', edgeSoon, { passive: true }); window.addEventListener('resize', edgeSoon); window.addEventListener('hashchange', edgeSoon); setInterval(edgeChk, 1500); } catch (e) {}
  try { window.PBTHelp_share = shareTap; window.PBTHelp_others = others; } catch (e) {}
  /* ===== HD0412FR308 (مالک کا حکم): 🐞 خودکار کریش لاگر + 🎛️ ریموٹ کنٹرول (Maintenance / Force Update) =====
     ہر ایپ میں یہی widget.js لگا ہے — اس لیے کسی ایپ میں الگ کوڈ نہیں چاہیے۔
     کریش: window.onerror + unhandledrejection → چھپا iframe help/crash.html → «نئے مسائل» میں [AUTO-CRASH]۔
     سپام سے بچاؤ: ایک ہی غلطی (دستخط) اس فون سے 24 گھنٹے میں ایک بار، فون سے دن میں زیادہ سے زیادہ 5، ایک کھلنے میں 3۔
     ایپ چاہے تو window.PBT_CRASH_INFO = () => ({ name, phone, id }) دے؛ ورنہ smIdMe / fmIdMe / mdIdMe / ggIdMe اور ہیلپ ڈیسک کھولتے وقت کا نام / فون۔ */
  function verNow() {
    var v = CFG.ver || '';
    if (!v) { try { v = window.APP_UPD_OLD || ''; } catch (e) {} }
    if (!v) { try { v = APP_BUILD_VERSION; } catch (e) {} }
    if (!v) { try { v = APP_VERSION; } catch (e) {} }
    if (!v) { try { v = window.V || ''; } catch (e) {} }
    return String(v || '');
  }
  var WHO_K = 'pbthd_who_' + (CFG.app || 'x');
  function who() {
    var o = {};
    try { o = JSON.parse(localStorage.getItem(WHO_K) || '{}') || {}; } catch (e) {}
    try { var f = window.smIdMe || window.fmIdMe || window.mdIdMe || window.ggIdMe; var m = f && f(); if (m) { o.id = o.id || m.id || ''; o.name = o.name || m.name || m.shop || m.mad || ''; o.phone = o.phone || m.phone || m.mob || ''; } } catch (e) {}
    try { var st = (typeof AppState !== 'undefined' && AppState.settings) || null; if (st) { o.name = o.name || st.businessName || st.ownerName || ''; o.phone = o.phone || st.businessPhone || ''; } } catch (e) {}
    try { if (typeof window.PBT_CRASH_INFO === 'function') Object.assign(o, window.PBT_CRASH_INFO() || {}); } catch (e) {}
    return o;
  }
  function rememberWho(o) { try { if (o && (o.name || o.phone)) localStorage.setItem(WHO_K, JSON.stringify({ name: o.name || '', phone: o.phone || '' })); } catch (e) {} }
  function devModel() {
    var u = navigator.userAgent || '', m = /Android [\d.]+; ([^;)]+?)(?: Build|\))/.exec(u), b = /(Chrome|Firefox|SamsungBrowser|Edg|Safari)\/([\d]+)/.exec(u);
    var w = /; wv\)/.test(u) ? ' (WebView/APK)' : (window.matchMedia && matchMedia('(display-mode: standalone)').matches ? ' (TWA/PWA)' : '');
    return ((m ? m[1].trim() : (/iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Windows/.test(u) ? 'Windows PC' : /CrOS/.test(u) ? 'Chromebook' : /Mac/.test(u) ? 'Mac' : 'Device')) + ' · ' + (b ? b[1] + ' ' + b[2] : 'Browser') + w).slice(0, 120);
  }
  function hsh(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  var WATCH = { FM: 1, SM: 1, AIO: 1, MCS: 1, DDL: 1, 'Hifz-progress': 1, 'hafiz-musab-app': 1, MA: 1, MS: 1, 'Stylish-listing-': 1, MT: 1, 'PBT-Portal': 1, PalmEarn: 1 };   /* HD#400 (مالک کا حکم، 15 دسمبر 2026): باقی سب ایپس بھی AWC میں (الماری والی AB / FFPOS نہیں) */   /* 🛰️ HD#380 / HD#381 AWC: نگرانی والی ایپس — نیچے دیکھیں (نئی ایپ یہاں + app.js کے AW_APPS میں) */
  var CR_K = 'pbthd_crash', crSess = 0, crQ = [], crFrame = null, crReady = false;
  var NOISE = /^Script error\.?$|ResizeObserver loop|Non-Error promise rejection|chrome-extension:|moz-extension:|safari-extension:|AbortError|The user aborted|NotAllowedError|Load failed|Failed to fetch|NetworkError|cancelled|Network request failed|play\.google\.com\/billing|PaymentRequest|webkit-masked-url/i;
  function crSend(p) {
    if (!crFrame) {
      crFrame = document.createElement('iframe'); crFrame.src = BASE + 'crash.html'; crFrame.title = 'pbthd-crash'; crFrame.setAttribute('aria-hidden', 'true');
      crFrame.style.cssText = 'position:fixed;width:1px;height:1px;left:-9px;top:-9px;opacity:0;border:0;pointer-events:none';
      (document.body || document.documentElement).appendChild(crFrame);
    }
    crQ.push(p); if (crReady) crFlush();
  }
  function crFlush() { while (crQ.length) { try { crFrame.contentWindow.postMessage({ pbthdCrash: crQ.shift() }, '*'); } catch (e) { break; } } }
  window.addEventListener('message', function (e) { if (e.data && e.data.pbthdCrashReady && crFrame && e.source === crFrame.contentWindow) { crReady = true; crFlush(); } });
  /* 🛰️ HD#384 (مالک کا حکم، 13 دسمبر 2026): AWC کی ہر خبر کے اوپر صاف اردو جملہ (📝) + اسکرین کی خبروں (کریش، خرابی کا پیغام، رکا بل) کے ساتھ
     اسی لمحے کی اسکرین کی تصویر — help/h2c.min.js (html2canvas 1.4.1، MIT)، صرف دکھتا حصہ، چھوٹا JPEG، ایک فون سے دن میں زیادہ سے زیادہ 4؛ تصویر صرف مالک دیکھتا ہے (blobs اصول)۔ */
  var AWN = { FM: 'فروٹ منڈی', SM: 'سبزی منڈی', AIO: 'AIO POS', MCS: 'My City Shines', DDL: 'دودھ ڈائری', 'Hifz-progress': 'مدرسہ', 'hafiz-musab-app': 'حفظ پرو', MA: 'مکتبہ', MS: 'میڈیسن ریکارڈ', 'Stylish-listing-': 'سامان لسٹ', MT: 'میٹر ٹریکر', 'PBT-Portal': 'MCS Agent پورٹل', PalmEarn: 'پام ارن' };
  var SHOT_K = 'pbthd_awshot', h2cP = null;
  function shotOk() { try { var d = JSON.parse(localStorage.getItem(SHOT_K) || '{}') || {}, day = new Date().toDateString(); if (d.day !== day) d = { day: day, n: 0 }; if (d.n >= 4) return false; d.n++; localStorage.setItem(SHOT_K, JSON.stringify(d)); return true; } catch (e) { return false; } }
  function h2c() { if (window.html2canvas) return Promise.resolve(window.html2canvas); if (!h2cP) h2cP = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = BASE + 'h2c.min.js'; s.onload = function () { window.html2canvas ? res(window.html2canvas) : rej(); }; s.onerror = rej; document.head.appendChild(s); }); return h2cP; }
  function snap() {
    return new Promise(function (res) {
      var done = false, fin = function (v) { if (!done) { done = true; res(v || ''); } };
      setTimeout(fin, 9000);
      setTimeout(function () {
        h2c().then(function (H) {
          var sc = Math.min(1, 540 / Math.max(1, innerWidth));
          return H(document.body, { x: scrollX, y: scrollY, width: innerWidth, height: innerHeight, windowWidth: innerWidth, windowHeight: innerHeight, scale: sc, logging: false, useCORS: true, backgroundColor: '#ffffff',
            ignoreElements: function (el) { return el.tagName === 'IFRAME' || el.tagName === 'VIDEO'; } });
        }).then(function (c) { var u = ''; try { u = c.toDataURL('image/jpeg', 0.6); } catch (e) {} fin(u.length > 100 && u.length < 900000 ? u : ''); }).catch(function () { fin(''); });
      }, 350);   /* پاپ اپ پوری طرح نظر آ جائے */
    });
  }
  function urLine(app, msg, w, ur) {
    if (ur) return String(ur).slice(0, 400);
    var a = AWN[app] || app, who2 = w.name ? '«' + w.name + '»' : 'ایک صارف', m = String(msg || '');
    if (/^⚠️ APP-ALERT: /.test(m)) return a + ' میں ' + who2 + ' کے فون پر ایپ نے یہ خرابی کا پیغام دکھایا: «' + m.replace(/^⚠️ APP-ALERT: /, '').slice(0, 160) + '»';
    if (/^🐞 CONSOLE-ERROR: /.test(m)) return a + ' میں ' + who2 + ' کے فون پر ایپ کے اندر ایک غلطی ہوئی (گاہک کو نظر نہیں آئی): ' + m.replace(/^🐞 CONSOLE-ERROR: /, '').slice(0, 140);
    if (/^Unhandled promise/.test(m)) return a + ' میں ' + who2 + ' کے فون پر کوئی کام ادھورا رہ گیا (پیچھے کی غلطی): ' + m.replace(/^Unhandled promise: /, '').slice(0, 140);
    return a + ' میں ' + who2 + ' کے فون پر ایپ میں کوڈ کی غلطی (کریش) آئی — ہو سکتا ہے کوئی بٹن / صفحہ کام نہ کرے: ' + m.slice(0, 140);
  }
  function crash(msg, file, line, col, stack, opt) {
    try {
      if (!/^https:/.test(location.protocol) || /localhost|127\.0\.0\.1/.test(location.hostname) || /[?&]nocrash=1/.test(location.search)) return;
      msg = String(msg || '').slice(0, 600); file = String(file || ''); stack = String(stack || '').slice(0, 3500);
      if (!msg || NOISE.test(msg) || NOISE.test(file) || NOISE.test(stack.slice(0, 200))) return;
      if (/\/help\/(crash\.html|widget\.js)/.test(file)) return;
      var app = CFG.app || 'other', ver = verNow(), W = !!WATCH[app];
      if (crSess >= (W ? 6 : 3)) return;
      var sig = hsh(app + '|' + msg.replace(/\d+/g, '#') + '|' + file.replace(/\?.*$/, '') + '|' + (line || ''));
      var now = Date.now(), d = {}; try { d = JSON.parse(localStorage.getItem(CR_K) || '{}') || {}; } catch (e) {}
      var day = new Date().toDateString(); if (d.day !== day) d = { day: day, n: 0, s: {} };
      Object.keys(d.s || {}).forEach(function (k) { if (now - d.s[k] > 864e5) delete d.s[k]; });
      if (d.s[sig] || d.n >= (W ? 15 : 5)) return;
      d.s[sig] = now; d.n++; crSess++; try { localStorage.setItem(CR_K, JSON.stringify(d)); } catch (e) {}
      var w = who(), fl = file.replace(/^https?:\/\/[^/]+/, '').replace(/\?.*$/, '') || '(inline)';
      opt = opt || {};
      /* 📼 HD#478 / FM#645 (مالک کا پکا حکم، 21 دسمبر 2026 — «ہر کریش رپورٹ میں بلیک باکس کی گڑبڑ والی لائنیں خود، بٹن نہیں»):
         ایپ window.PBT_BBOX_BAD دے (فروٹ منڈی) تو اس فون کی آج کی گڑبڑ والی لائنیں ہر AUTO-CRASH کے «🧵 Stack» کے آخر میں */
      try { var BD = window.PBT_BBOX_BAD; if (W && typeof BD === 'function') { var bd = String(BD() || '').slice(0, 1800); if (bd) stack = stack.slice(0, Math.max(0, 3500 - bd.length - 2)) + '\n\n' + bd; } } catch (e) {}
      var p = { app: app, ver: ver, name: w.name || '', phone: w.phone || '', id: w.id || '', dev: devModel(), msg: msg, file: fl + (line ? ':' + line + (col ? ':' + col : '') : ''),
        stack: stack, url: location.href.replace(/[?#].*$/, '').slice(0, 200), sig: sig, lang: EN_APPS[app] ? 'en' : 'ur' };
      if (W) p.ur = urLine(app, msg, w, opt.ur);
      /* 📼 HD#432 / AIO#313 (مالک کا حکم): ایپ کا «بلیک باکس» ہو (window.PBT_BBOX) تو آخری 500 حرکتیں اسی ٹکٹ کے ساتھ — crash.html سرور /bbox کو دیتا ہے (فون کی اپنی دکان 3 دن لائیو) */
      try { var BX = window.PBT_BBOX; if (W && BX && typeof BX.tail === 'function') { var bt = BX.tail(500, msg); if (bt && bt.shop && bt.lines && bt.lines.length) p.bb = bt; } } catch (e) {}
      var wantShot = W && opt.shot !== false && (opt.shot === true || !/^(🐞 CONSOLE-ERROR|🩺 DATA-CHECK|📦 BOX)/.test(msg));
      if (wantShot && shotOk()) snap().then(function (u) { if (u) p.shot = u; crSend(p); }); else crSend(p);
    } catch (e) {}
  }
  window.addEventListener('error', function (e) {
    if (!e || (e.target && e.target !== window && e.target.tagName)) return;   // تصویر / فائل نہ ملنا کریش نہیں
    crash(e.message || (e.error && e.error.message), e.filename, e.lineno, e.colno, e.error && e.error.stack);
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason; if (!r) return;
    crash('Unhandled promise: ' + (r.message || String(r)), (r.fileName || ''), r.lineNumber || 0, 0, r.stack || '');
  });
  /* 🛰️ HD#380 (مالک کا حکم، 13 دسمبر 2026 — «کوئی بھی خرابی ہو، گاہک کے بتانے سے پہلے ہمیں ہیلپ ڈیسک میں پتہ چلے»):
     نگرانی والی ایپس (WATCH — ابھی فروٹ منڈی، سبزی منڈی؛ کامیاب ہو تو باقی ایپس بھی یہاں جوڑیں) میں کریش کے علاوہ:
     (1) ایپ کا ہر «خرابی» والا پیغام (alert میں مسئلہ / Error / نہیں ہو سکا / ناکام…) — خالی خانہ / ایڈمن کی اجازت / انٹرنیٹ والے عام پیغام نہیں؛
     (2) ہر console.error (ایپ کے اندر پکڑی گئی غلطیاں جو پہلے چپ چاپ دب جاتی تھیں)۔ گاہک کو کچھ نظر نہیں آتا؛ ایک ہی خرابی فون سے دن میں ایک بار۔ */
  if (WATCH[CFG.app]) {
    var BAD = /مسئلہ ہوا|مسئلہ آ|خرابی|غلطی|ناکام|نہیں ہو سک|نہیں ہوسک|نہیں مل سک|محفوظ نہیں|error|failed|failure|problem|could not|couldn't|unable|exception/i;
    var OKMSG = /لکھیں|چنیں|منتخب کریں|صرف ایڈمن|اجازت|انٹرنیٹ|internet|offline|PIN|please (enter|select)|براہ کرم|پہلے سے موجود|deactivated|Sharing isn|شیئرنگ سپورٹ|permission was not granted|PDF library|Google services/i;
    var _al = window.alert;
    window.alert = function (m) {
      try { var s = String(m == null ? '' : m); if (BAD.test(s) && !OKMSG.test(s)) { var st = ''; try { st = (new Error()).stack || ''; } catch (e) {} crash('⚠️ APP-ALERT: ' + s.replace(/\s+/g, ' ').slice(0, 400), '', 0, 0, st); } } catch (e) {}
      return _al.apply(this, arguments);
    };
    var _ce = console.error;
    console.error = function () {
      try {
        var a = [].slice.call(arguments), err = null, txt = a.map(function (x) { if (x && x.stack && x.message) { err = err || x; return x.message; } try { return typeof x === 'string' ? x : JSON.stringify(x); } catch (e) { return String(x); } }).join(' ').replace(/\s+/g, ' ').slice(0, 400);
        var st = (err && err.stack) || ''; if (!st) { try { st = (new Error()).stack || ''; } catch (e) {} }
        if (txt && !/widget\.js|crash\.html/.test(st.split('\n').slice(0, 3).join(' '))) crash('🐞 CONSOLE-ERROR: ' + txt, '', 0, 0, st);
      } catch (e) {}
      return _ce.apply(this, arguments);
    };
  }

  /* 🎛️ ریموٹ کنٹرول: ہیلپ ڈیسک «⚙️ ← 🎛️ ریموٹ کنٹرول» → meta/cfg.ctl[ایپ] = { maint, mmsg, force, minVer } (سب کے لیے صرف پڑھنا) */
  var CTL_URL = 'https://firestore.googleapis.com/v1/projects/pbt-help-desk/databases/(default)/documents/meta/cfg?mask.fieldPaths=ctl';
  function fsVal(v) {
    if (!v) return null; if ('booleanValue' in v) return v.booleanValue; if ('stringValue' in v) return v.stringValue;
    if ('integerValue' in v) return +v.integerValue; if ('doubleValue' in v) return v.doubleValue;
    if (v.mapValue) { var o = {}, f = v.mapValue.fields || {}; Object.keys(f).forEach(function (k) { o[k] = fsVal(f[k]); }); return o; }
    return null;
  }
  var serial = function (v) { var m = /(\d{3,})\D*$/.exec(String(v || '')); return m ? parseInt(m[1].slice(-3), 10) : -1; };
  var PLAY = { AIO: 'com.pbtcodelabs.aiopos', FFPOS: 'com.pbtcodelabs.ffpos', MCS: 'com.pbtcodelabs.mycityshines', 'hafiz-musab-app': 'io.github.pbtcodelabs_pbt.twa' };
  function ctlShow(kind, c) {
    var old = document.getElementById('pbthdCtl'); if (old) { if (old.getAttribute('data-k') === kind) return; old.remove(); }
    if (!kind) return;
    var en = !!EN_APPS[CFG.app], el = document.createElement('div'); el.id = 'pbthdCtl'; el.setAttribute('data-k', kind);
    el.style.cssText = 'position:fixed;inset:0;z-index:2147483590;background:linear-gradient(160deg,#0f172a,#1e3a8a);color:#fff;display:flex;align-items:center;justify-content:center;padding:20px;font-family:' + (en ? 'Arial,sans-serif' : "'Jameel Noori Nastaleeq','Noori Nastaleeq','Noto Nastaliq Urdu',serif") + ';direction:' + (en ? 'ltr' : 'rtl') + ';text-align:center';
    var t = kind === 'maint'
      ? (en ? ['🛠️', 'Under maintenance', 'We are improving the app. Please open it again in a little while.'] : ['🛠️', 'ایپ میں بہتری کا کام جاری ہے', 'تھوڑی دیر بعد دوبارہ کھولیں — آپ کا سارا ڈیٹا محفوظ ہے۔'])
      : (en ? ['⬆️', 'Update required', 'A new version is required to continue. Please update now.'] : ['⬆️', 'نئی اپڈیٹ ضروری ہے', 'آگے چلانے کے لیے ایپ کی نئی اپڈیٹ لگائیں — ڈیٹا محفوظ رہے گا۔']);
    var msg = kind === 'maint' && c.mmsg ? '<p style="font-size:17px;line-height:1.9;margin:6px 0 0;opacity:.95">' + String(c.mmsg).replace(/[<>&]/g, '') + '</p>' : '';
    var btn = kind === 'force' ? '<button type="button" id="pbthdCtlUp" style="margin-top:18px;background:#22c55e;color:#fff;border:0;border-radius:14px;padding:12px 26px;font:800 18px Arial,sans-serif;box-shadow:0 4px 0 #15803d">' + (en ? 'Update now' : 'ابھی اپڈیٹ کریں') + '</button>' : '';
    el.innerHTML = '<div style="max-width:420px"><div style="font-size:64px;line-height:1">' + t[0] + '</div><h2 style="font-size:26px;margin:14px 0 6px">' + t[1] + '</h2><p style="font-size:17px;line-height:1.9;margin:0;opacity:.9">' + t[2] + '</p>' + msg + btn
      + '<div style="margin-top:20px"><button type="button" id="pbthdCtlHd" title="Help Desk" style="background:none;border:0;padding:0"><span class="pbthd-sos" data-ok="1" style="width:56px;height:56px;border-radius:14px"></span></button></div></div>';
    (document.body || document.documentElement).appendChild(el);
    var hd = el.querySelector('#pbthdCtlHd'); if (hd) hd.onclick = function () { open(); };
    var up = el.querySelector('#pbthdCtlUp');
    if (up) up.onclick = function () {
      var pk = PLAY[CFG.app], isTwa = /android/i.test(navigator.userAgent) && document.referrer.indexOf('android-app://') === 0;
      if (pk && (isTwa || /[?&]src=play/.test(location.search))) { location.href = 'market://details?id=' + pk; return; }
      try { navigator.serviceWorker && navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }).catch(function () {}); } catch (e) {}
      setTimeout(function () { location.replace(location.pathname + '?u=' + Date.now() + location.hash); }, 600);
    };
  }
  function ctlCheck() {
    if (!CFG.app || /[?&]nomaint=1/.test(location.search) || !window.fetch) return;
    try { if (sessionStorage.getItem('pbthd_nomaint')) return; } catch (e) {}
    fetch(CTL_URL, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var all = j && j.fields && fsVal(j.fields.ctl) || {}, c = all[CFG.app] || {};
      var v = verNow(), need = c.force && c.minVer && serial(v) >= 0 && serial(c.minVer) > serial(v);
      ctlShow(c.maint ? 'maint' : need ? 'force' : '', c);
    }).catch(function () {});
  }
  try { if (/[?&]nomaint=1/.test(location.search)) sessionStorage.setItem('pbthd_nomaint', '1'); } catch (e) {}
  setTimeout(ctlCheck, 1500); setInterval(ctlCheck, 10 * 60e3);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') ctlCheck(); });

  var open0 = open; open = function (o) { rememberWho(Object.assign({}, CFG, o || {})); return open0(o); };
  /* ===== 💬 HD#545 (مالک کی منظوری، ماسٹر پلان «یکساں نظام»): مدرسہ، مکتبہ، سبزی منڈی — ٹرائل کے چوتھے دن «ایپ کیسی لگی؟»، اور ٹرائل ختم ہونے پر نرم دعوت۔
     ایک ہی بار، صرف مفت ٹرائل والے کو (پیکج والے / ملازم کو کبھی نہیں)۔ جواب ہیلپ ڈیسک کے فارم میں لکھا ہوا کھلتا ہے، بھیجتا گاہک خود ہے۔ پلے اسٹور ایپس اور فروٹ منڈی میں نہیں۔
     TR = ایپ کا id → {l: ٹرائل کے باقی دن (0 یا کم = ختم)، n: نام، p: موبائل، pk: پیکج کا صفحہ} یا null */
  var DAY = 864e5;
  function jg(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function ymd(v) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(v || '')); return m ? new Date(+m[1], m[2] - 1, +m[3]).getTime() : 0; }
  function dl(end) { var d = new Date(); d.setHours(0, 0, 0, 0); return Math.round((end - d.getTime()) / DAY); }
  var TR = {
    MA: function () {   /* MA_LIC صرف maktaba.html میں — اس لیے محفوظ ریکارڈ سے، ہوم پر بھی چلے */
      var s = jg('maktaba-aziz-lic') || {}, a = jg('maAccV1') || {}, t = s.trial || '';
      try { t = t || localStorage.getItem('maktaba-aziz-trial') || ''; } catch (e) {}
      if (s.blk || s.exp || !a.name || !ymd(t)) return null;
      return { l: dl(ymd(t)) + 7, n: a.name, p: a.mobile, pk: function () { if (window.MA_LIC) MA_LIC.gate(); else location.href = 'maktaba.html?buy=1'; } };
    },
    'Hifz-progress': function () {
      var m = jg('jamia_mdid_v1') || {}, t = jg('jamia_trial_v4'), a = jg('jamia_act_v4');
      if (!m.id || !t || !t.start || (a && a.expiry)) return null;
      return { l: Math.ceil((t.start + 7 * DAY - Date.now()) / DAY), n: m.per, p: m.mob, pk: window.mdPkgOpen };
    },
    SM: function () {
      var s = null; try { s = AppState.currentRole === 'admin' || onTop('#subscriptionGateScreen') ? AppState.settings : null; } catch (e) {}   // eslint-disable-line no-undef
      if (!s || !s.smRegistered || s.smJoinedAsStaff || !s.isOnFreeTrial || !ymd(s.subscriptionExpiry)) return null;
      return { l: dl(ymd(s.subscriptionExpiry)), n: s.ownerName, p: s.businessPhone, pk: window.smPkgOpen };
    }
  };
  function trChk() {
    try {
      if (!TR[CFG.app] || ov || onAuth() || document.visibilityState !== 'visible' || document.getElementById('pbtTr') || typing()) return;
      var x = TR[CFG.app](); if (!x) return;
      var end = x.l <= 0, K = 'pbt_tr_' + CFG.app + (end ? '_end' : '_d4');
      if (end ? x.l < -10 : x.l > 4 || x.l < 2) return;   // چوتھا دن = 4 باقی (یا اس کے بعد پہلی بار کھولے)؛ ختم ہوئے 10 دن سے زیادہ پرانے کو نہیں
      if (localStorage.getItem(K) || (!end && !onHome())) return;
      trShow(x, end, K);
    } catch (e) {}
  }
  function trShow(x, end, K) {
    var B = 'display:block;width:100%;margin:8px 0 0;border:0;border-radius:14px;padding:7px 8px;font:inherit;font-size:19px;cursor:pointer;';
    var o = document.createElement('div'); o.id = 'pbtTr'; o.dir = 'rtl';
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box';
    o.innerHTML = '<div style="width:100%;max-width:380px;box-sizing:border-box;background:#fff;border-radius:20px;padding:14px 16px;text-align:center;color:#1f2937;line-height:2;box-shadow:0 14px 40px rgba(0,0,0,.35);font-family:\'Jameel Noori Nastaleeq\',\'JameelNooriNastaleeq\',\'JNN\',\'Noto Nastaliq Urdu\',serif">'
      + (end
        ? '<div style="font-size:24px;color:#0b5a44">آپ کا مفت ہفتہ مکمل ہوا 🌹</div><div style="font-size:18px">ایپ چلانے کا شکریہ۔ پسند آئی ہو تو پیکج لے کر کام جاری رکھیں۔ آپ کا سارا ریکارڈ محفوظ ہے۔</div>'
          + '<button type="button" data-t="pk" style="' + B + 'background:#0f766e;color:#fff">📦 پیکج دیکھیں</button><button type="button" data-t="کوئی کمی رہ گئی" style="' + B + 'background:#f1f5f9;color:#334155">کوئی کمی رہ گئی؟ ہمیں بتائیں</button>'
        : '<div style="font-size:24px;color:#0b5a44">ایپ کیسی لگی؟</div><div style="font-size:18px">آپ کی رائے سے ہم اسے اور بہتر بنائیں گے</div>'
          + '<button type="button" data-t="😊 بہت اچھی" style="' + B + 'background:#dcfce7;color:#14532d">😊 بہت اچھی</button><button type="button" data-t="🙂 ٹھیک ہے" style="' + B + 'background:#fef9c3;color:#713f12">🙂 ٹھیک ہے</button><button type="button" data-t="😟 مشکل لگی" style="' + B + 'background:#fee2e2;color:#7f1d1d">😟 مشکل لگی</button>')
      + '<button type="button" data-t="" style="' + B + 'background:none;color:#64748b;font-size:16px">بند کریں</button></div>';
    try { localStorage.setItem(K, String(Date.now())); } catch (e) {}
    o.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]'); if (e.target !== o && !b) return;
      var t = b ? b.getAttribute('data-t') : ''; o.remove(); if (!t) return;
      if (t === 'pk') { if (typeof x.pk === 'function') x.pk(); return; }
      window.PBTHelp.open({ phone: x.p || '', name: x.n || '', lang: 'ur', text: (end ? '💬 ٹرائل کے بعد — ' : '💬 ایپ کیسی لگی: ') + t + '\n' });
    });
    document.body.appendChild(o);
  }
  if (TR[CFG.app]) { setTimeout(trChk, 12000); setInterval(trChk, 30000); }

  /* ☁️ HD#553: گوگل ڈرائیو بیک اپ کی یاد دہانی — ایپ `window.PBT_BK` رکھے تو `bk.js` خود (سب ایپس کا ایک ہی انداز) */
  (function bk(t) { if (window.PBT_BK) { var j = document.createElement('script'); j.src = BASE + 'bk.js?v=2'; document.head.appendChild(j); } else if (t < 15) setTimeout(function () { bk(t + 1); }, 1000); })(0);

  window.PBTHelp = {
    open: open, close: close, button: button,
    config: function (o) { Object.assign(CFG, o || {}); },
    crash: function (err, extra) { crash((err && err.message) || String(err), extra && extra.file, 0, 0, err && err.stack, { ur: extra && extra.ur, shot: extra && extra.shot }); },   /* ایپ خود بھی بھیج سکے؛ HD#384: extra.ur = اردو جملہ، extra.shot = تصویر ہاں / نہیں */
    ctl: ctlCheck
  };
  css();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  /* ☁️ HD#404 (مالک کا حکم، 16 دسمبر 2026 — «سادہ گاہک کو گوگل ڈرائیو کا پتہ ہی نہیں»): ہر ایپ کا گول گوگل ڈرائیو نشان پہلی بار دبانے پر
     چھوٹا اردو ڈبہ — بیک اپ کیا ہے، Gmail چاہیے، «📲 Google Drive انسٹال کریں» (پلے اسٹور) + «☁️ بیک اپ شروع کریں»۔
     «شروع کریں» کے بعد اس فون پر دوبارہ نہیں (pbthd_drvTip)؛ پھر نشان سیدھا بیک اپ۔ ایپس کا اپنا کوڈ نہیں بدلا — یہیں سے سب ایپس میں۔ */
  (function () {
    var SEL = '#smDriveDot,#dgDriveDot,#maDriveDot:not([data-home]),#md222h,button#fmBk588,#homeBackupChip,#driveChip', K = 'pbthd_drvTip', pass = false;
    var PLAY = 'https://play.google.com/store/apps/details?id=com.google.android.apps.docs';
    function seen() { try { return localStorage.getItem(K) === '1'; } catch (e) { return true; } }
    function ext(u) { try { if (window.PBTApp && PBTApp.openExternal) { PBTApp.openExternal(u); return; } } catch (e) {} try { window.open(u, '_blank') || (location.href = u); } catch (e) { location.href = u; } }
    function sheet(btn) {
      var o = document.createElement('div');
      o.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:rgba(15,23,42,.6);display:flex;align-items:flex-end;justify-content:center';
      o.innerHTML = '<div dir="rtl" style="width:calc(100% - 20px);max-width:420px;background:#fff;border-radius:18px;margin-bottom:12px;padding:12px 14px 14px;box-sizing:border-box;font-family:\'Jameel Noori Nastaleeq\',\'Noto Nastaliq Urdu\',serif;color:#1f2937;line-height:1.9;box-shadow:0 10px 30px rgba(0,0,0,.35)">'
        + '<div style="text-align:center;font-size:21px;font-weight:700;color:#1a73e8">☁️ گوگل ڈرائیو بیک اپ</div>'
        + '<div style="font-size:16px">✅ آپ کا سارا ریکارڈ آپ کے <b>اپنے</b> گوگل ڈرائیو میں محفوظ ہوگا — فون گم، خراب یا تبدیل ہو جائے تب بھی سب واپس۔</div>'
        + '<div style="font-size:16px">📧 ضرورت صرف ایک: فون میں <b>Gmail (گوگل اکاؤنٹ)</b>۔</div>'
        + '<div style="font-size:16px">📲 اپنی بیک اپ فائلیں دیکھنے کے لیے <b>Google Drive</b> ایپ مفت انسٹال کر لیں (پہلے سے ہو تو ٹھیک ہے)۔</div>'
        + '<div style="display:grid;gap:8px;margin-top:8px">'
        + '<button type="button" data-d="play" style="border:0;border-radius:14px;padding:9px;background:#e8f0fe;color:#1967d2;font:inherit;font-size:17px;cursor:pointer">📲 Google Drive انسٹال کریں (پلے اسٹور)</button>'
        + '<button type="button" data-d="go" style="border:0;border-radius:14px;padding:9px;background:#1a73e8;color:#fff;font:inherit;font-size:18px;cursor:pointer">☁️ بیک اپ شروع کریں</button>'
        + '<button type="button" data-d="x" style="border:0;background:none;color:#6b7280;font:inherit;font-size:15px;cursor:pointer">بعد میں</button></div></div>';
      o.addEventListener('click', function (e) {
        var b = e.target.closest('[data-d]'); if (e.target === o) { o.remove(); return; } if (!b) return;
        var a = b.getAttribute('data-d');
        if (a === 'play') { ext(PLAY); return; }
        o.remove();
        if (a === 'go') { try { localStorage.setItem(K, '1'); } catch (x) {} pass = true; try { btn.click(); } finally { pass = false; } }
      });
      document.body.appendChild(o);
    }
    document.addEventListener('click', function (e) {
      if (pass || seen()) return;
      var b = e.target && e.target.closest && e.target.closest(SEL); if (!b) return;
      e.preventDefault(); e.stopImmediatePropagation(); sheet(b);
    }, true);
  })();
})();
