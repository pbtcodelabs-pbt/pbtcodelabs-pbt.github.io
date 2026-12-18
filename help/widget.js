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
  try { if (location.hostname === 'pbtcodelabs-pbt.github.io') { var tw = (document.referrer || '').match(/^android-app:\/\/([\w.]+)/), TH = {'com.pbtcodelabs.aiopos':'/AIO/','com.pbtcodelabs.mycityshines':'/MCS/','com.pbtcodelabs.pbtportal':'/agent/','com.pbtcodelabs.aioposdirect':'/AIO-POS-DIRECT/','com.pbtcodelabs.ggkhatabook':'/DG/','com.pbtcodelabs.ggdirect':'/DG/','com.pbtcodelabs.dgkhata':'/DG/','com.pbtcodelabs.sm':'/SM/','com.pbtcodelabs.ma':'/MA/','com.pbtcodelabs.ddl':'/DDL/','io.github.pbtcodelabs_pbt.twa':'/hafiz-musab-app/'};
    if (tw && TH[tw[1]]) { var tp = location.pathname.toLowerCase(), th = TH[tw[1]].toLowerCase(); if (tp.indexOf(th) !== 0 && tp.indexOf('/help/') !== 0) { location.replace(TH[tw[1]] + 'index.html'); return; } } } } catch (e) {}
  if (window.PBTHelp) return;
  var S = document.currentScript;
  var BASE = (S && S.src) ? S.src.replace(/widget\.js(\?.*)?$/, '') : 'https://pbtcodelabs-pbt.github.io/help/';
  var CFG = { app: (S && S.getAttribute('data-app')) || '', ver: (S && S.getAttribute('data-ver')) || '', phone: '', name: '', lang: '' };
  var ov = null, pushed = false;

  var CSS = ''
    + '.pbthd-ov{position:fixed;inset:0;z-index:2147483600;background:rgba(10,18,40,.6);display:flex;align-items:flex-end;justify-content:center;animation:pbthdF .2s}'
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
    /* Help Desk بٹن (HD0311TU027 / HD0311TU028): پیلا، ابھرا 3D، لمبا — «Help Desk» + نیچے «مسائل و تجاویز» (مالک کا چنا نام نمبر 1) — ہر ایپ کے 🆘 کی جگہ خود */
    + '.pbthd-sos{display:inline-flex;align-items:center;gap:4px;height:30px;padding:0 7px 0 4px;border-radius:15px;box-sizing:border-box;position:relative;'
    + 'background:linear-gradient(180deg,#fff59d 0%,#facc15 45%,#f59e0b 100%);color:#3b2300 !important;border:1px solid #b45309;'
    + 'box-shadow:inset 0 1px 0 rgba(255,255,255,.85),inset 0 -2px 0 rgba(180,83,9,.35),0 3px 0 #b45309,0 4px 8px rgba(0,0,0,.28);'
    + 'animation:pbthdSos 2.6s ease-in-out infinite;vertical-align:middle;direction:ltr;white-space:nowrap;text-shadow:0 1px 0 rgba(255,255,255,.55);line-height:1;cursor:pointer}'
    + '.pbthd-sos:active{transform:translateY(2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.85),0 1px 0 #b45309,0 2px 4px rgba(0,0,0,.25)}'
    + '.pbthd-ic{width:22px;height:22px;border-radius:50%;flex:none;display:inline-flex;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#4b3200,#1c1200);'
    + 'color:#fde047 !important;font:900 14px/1 Arial,Helvetica,sans-serif;text-shadow:none;box-shadow:0 1px 2px rgba(0,0,0,.4)}'
    + '.pbthd-tx{display:inline-flex;flex-direction:column;align-items:flex-start;gap:2px}'
    + '.pbthd-tx b{font:900 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.2px;color:#2a1800 !important}'
    + '.pbthd-tx i{position:relative;display:block;height:11px;overflow:hidden;font-style:normal}'
    + '.pbthd-tx em{display:block;font:700 8px/10px Arial,Helvetica,sans-serif;font-style:normal;color:#5b3a00 !important;white-space:nowrap}'
    + '.pbthd-tx em.e{font-size:7.5px;letter-spacing:-.15px}'
    + '.pbthd-tx em.u{font:700 9.5px/10px "Noori","Jameel Noori Nastaleeq",Tahoma,Arial,sans-serif;direction:rtl}'
    /* تنگ پٹی (فون پر صفحہ چوڑا ہو جائے): پہلے نیچے کی لائن چھپے، پھر صرف گول نشان */
    + '.pbthd-sos.pbthd-mini,.pbthd-sos.pbthd-help{height:28px;padding-right:7px;gap:3px}.pbthd-mini .pbthd-tx i,.pbthd-help .pbthd-tx i{display:none}.pbthd-mini .pbthd-tx b{font-size:11px}'
    + '.pbthd-help .pbthd-tx b{font-size:0}.pbthd-help .pbthd-tx b:after{content:"Help";font-size:11.5px}'
    + '.pbthd-sos.pbthd-tiny{padding:0 3px;gap:0}.pbthd-tiny .pbthd-tx{display:none}'
    + '@keyframes pbthdSos{50%{box-shadow:inset 0 1px 0 rgba(255,255,255,.85),inset 0 -2px 0 rgba(180,83,9,.35),0 3px 0 #b45309,0 0 0 4px rgba(250,204,21,.35),0 4px 10px rgba(0,0,0,.28)}}'
    + '.pbthd-host{background:transparent !important;background-image:none !important;box-shadow:none !important;border:0 !important;width:auto !important;min-width:0 !important;max-width:none !important;height:auto !important;min-height:0 !important;padding:0 2px !important;overflow:visible !important;display:inline-flex !important;align-items:center;justify-content:center;outline:0 !important}'
    + '.pbthd-wrap{background:transparent !important;background-image:none !important;box-shadow:none !important;border:0 !important;padding:0 !important;width:auto !important;height:auto !important;min-width:0 !important;min-height:0 !important;transform:none !important;overflow:visible !important;display:inline-flex !important;align-items:center;justify-content:center}'
    + '.pbthd-solo>:not(.pbthd-wrap):not(.pbthd-sos){display:none !important}.pbthd-solo{display:flex !important;width:100% !important;margin-left:auto !important;margin-right:auto !important}'
    + '.pbthd-sos[data-ok]{transform:none !important;margin:0 !important;font-size:inherit}.pbthd-sos[data-ok]:active{transform:translateY(2px) !important}'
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
      + '<iframe allow="camera; microphone; clipboard-read; clipboard-write" title="PBT Help Desk"></iframe></div>';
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
    b.innerHTML = '<img src="' + BASE + 'icons/icon-192.png" alt=""><span>PBT Help Desk<small>اپنا مسئلہ یا مشورہ یہاں بتائیں</small></span>';
    b.onclick = function () { open(o); };
    return b;
  }
  function mount() {
    var els = document.querySelectorAll('[data-pbthd-btn]');
    for (var k = 0; k < els.length; k++) if (!els[k].firstChild) els[k].appendChild(button());
    if (S && S.getAttribute('data-float') === '1' && !document.querySelector('.pbthd-tab')) {
      var t = document.createElement('button'); t.type = 'button'; t.className = 'pbthd-tab'; t.title = 'PBT Help Desk';
      t.innerHTML = SOS_HTML;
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
  // انگریزی (بین الاقوامی) ایپس میں نیچے کی لائن انگریزی — HD0311TU029 (مالک کا حکم)
  var EN_APPS = { AIO: 1, 'AIO-POS-DIRECT': 1, FFPOS: 1, DG: 1, MT: 1 };
  var SOS_CAP = EN_APPS[CFG.app] ? '<em class="e">Report problems &amp; issues</em>' : '<em class="u">مسائل و تجاویز</em>';
  var SOS_TITLE = EN_APPS[CFG.app] ? 'Help Desk — Report problems & issues' : 'Help Desk — مسائل و تجاویز';
  var SOS_HTML = '<span class="pbthd-ic">?</span><span class="pbthd-tx"><b>Help Desk</b><i>' + SOS_CAP + '</i></span>';
  var SOS_SEL = '[onclick*="elpDesk"],[data-nav-id="22"],.pbthd-host';
  /* HD0412FR298 (مالک کا حکم — «ہر ایپ میں Help Desk کا بٹن ایک جیسا»): بٹن کے اندر Help Desk کے سوا کچھ نہ لکھا ہو تو باہر کا ڈبہ (کالا / لمبا پس منظر، چھوٹا بڑا) ہٹ کر صرف یہی ایک پیلا بٹن؛ ایپ کی اپنی کلاس / سائز (scale) بھی نہیں */
  function bare(t) { try { return String(t || '').replace(/[\s\u200d\uFE0F\u2022\u00b7|\-–—:]/g, '').replace(/\p{Extended_Pictographic}/gu, ''); } catch (e) { return String(t || '').trim(); } }
  function sos() {
    var hosts = document.querySelectorAll(SOS_SEL), added = 0;
    // HD0511TH047: ایپ میں پہلے سے رکھا پیلا «Help Desk» (بغیر widget کے بھی پیلا، `pbthd-sos` + inline style) — یہاں اصل انداز میں
    var pre = document.querySelectorAll('.pbthd-sos:not([data-ok])');
    for (var q0 = 0; q0 < pre.length; q0++) { var sp = pre[q0]; sp.removeAttribute('style'); sp.className = 'pbthd-sos'; sp.innerHTML = SOS_HTML; sp.title = SOS_TITLE; sp.setAttribute('data-ok', '1'); var hh = sp.closest('button,a,[onclick],[data-nav-id="22"],.pbthd-host') || sp.closest(SOS_SEL) || sp.parentElement; if (hh) { var only0 = hh.cloneNode(true), q1 = only0.querySelector('.pbthd-sos'); if (q1) q1.remove(); var bt = bare(only0.textContent), solo = bt && bt.length <= 60 && /^(PBTHelpDesk|HelpDesk|Help|ہیلپڈیسک|مدد|مسائلوتجاویز|مسائل|تجاویز|اپنامسئلہیامشورہیہاںبتائیں|اپنامسئلہیامشورہبتائیں|مسئلہبتائیں|مددکےلیے|Reportproblems(&|and)?issues|Reportaproblem|Support|مددومشورہ)+$/i.test(bt); if (hh !== document.body && (!bt || solo)) { hh.classList.add('pbthd-host'); if (solo) hh.classList.add('pbthd-solo'); for (var wp = sp.parentElement; wp && wp !== hh; wp = wp.parentElement) wp.classList.add('pbthd-wrap'); } watch(hh.parentElement); watch(hh.parentElement && hh.parentElement.parentElement); } added = 1; }
    for (var k = 0; k < hosts.length; k++) {
      var h = hosts[k];
      if (h.querySelector('.pbthd-sos') || h.textContent.indexOf('\uD83C\uDD98') < 0) continue;
      var w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT, null), n, list = [];
      while ((n = w.nextNode())) if (n.nodeValue.indexOf('\uD83C\uDD98') >= 0) list.push(n);
      list.forEach(function (tn) {
        var parts = tn.nodeValue.split('\uD83C\uDD98'), f = document.createDocumentFragment();
        parts.forEach(function (p, i) {
          if (i) { var b = document.createElement('span'); b.className = 'pbthd-sos'; b.setAttribute('data-ok', '1'); b.title = SOS_TITLE; b.innerHTML = SOS_HTML; f.appendChild(b); }
          if (p) f.appendChild(document.createTextNode(p));
        });
        tn.parentNode.replaceChild(f, tn);
      });
      var only = h.cloneNode(true), q = only.querySelector('.pbthd-sos'); if (q) q.remove();
      if (h.tagName === 'BUTTON' && !only.textContent.trim()) h.classList.add('pbthd-host');
      added = 1; watch(h.parentElement); watch(h.parentElement && h.parentElement.parentElement);
    }
    if (added) fit();
  }
  // صفحہ دائیں بائیں سرکنے لگے (پٹی میں جگہ کم) تو بٹن خود چھوٹا
  function fit() {
    var de = document.documentElement, all = document.querySelectorAll('.pbthd-sos');
    if (!all.length) return;
    var over = function () {                          // صفحے اور پٹی (5 درجے اوپر تک) کی زائد چوڑائی کا جوڑ
      var t = Math.max(0, de.scrollWidth - de.clientWidth);
      for (var i = 0; i < all.length; i++) {
        var e = all[i].parentElement;
        for (var d = 0; e && d < 5 && e !== document.body; d++, e = e.parentElement)
          if (e.clientWidth) t += Math.max(0, e.scrollWidth - e.clientWidth);
      }
      return t;
    };
    var set = function (c) { for (var i = 0; i < all.length; i++) { all[i].classList.remove('pbthd-mini', 'pbthd-help', 'pbthd-tiny'); if (c) all[i].classList.add(c); } };
    fitAt = Date.now();
    set(''); // #86 (مالک کا حکم): بٹن کبھی چھوٹا / «?» نہیں — ہر ایپ میں ایک ہی پورا «? Help Desk» + نیچے کی لائن؛ جگہ ایپ بناتی ہے
  }
  var sosT = 0, fitAt = 0, fitT = 0, ro = null;
  // چھپی پٹی بعد میں کھلے (ہوم، مینیو) تب بھی ناپ کر چھوٹا/بڑا
  try { ro = new ResizeObserver(function () { if (Date.now() - fitAt < 400) return; clearTimeout(fitT); fitT = setTimeout(fit, 120); }); } catch (e) {}
  function watch(el) { if (ro && el && !el.pbthdRo) { el.pbthdRo = 1; ro.observe(el); } }
  try { window.addEventListener('resize', function () { clearTimeout(sosT); sosT = setTimeout(fit, 150); }); } catch (e) {}
  try { new MutationObserver(function () { clearTimeout(sosT); sosT = setTimeout(sos, 120); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  // ایپ کی اپنی پٹی میں رکھا بٹن: <button onclick="openHelpDesk()">🆘</button> — یہ خود گول SOS بن جاتا ہے اور ہیلپ ڈیسک کھولتا ہے
  if (typeof window.openHelpDesk !== 'function') window.openHelpDesk = function (o) { open(o); };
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
  var WATCH = { FM: 1, SM: 1, AIO: 1, 'AIO-POS-DIRECT': 1, MCS: 1, DG: 1, DDL: 1, 'Hifz-progress': 1, 'hafiz-musab-app': 1, MA: 1, MS: 1, 'Stylish-listing-': 1, MT: 1, 'PBT-Portal': 1, PalmEarn: 1, 'urdu-fonts-studio': 1 };   /* HD#400 (مالک کا حکم، 15 دسمبر 2026): باقی سب ایپس بھی AWC میں (الماری والی AB / FFPOS نہیں) */   /* 🛰️ HD#380 / HD#381 AWC: نگرانی والی ایپس — نیچے دیکھیں (نئی ایپ یہاں + app.js کے AW_APPS میں) */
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
  var AWN = { FM: 'فروٹ منڈی', SM: 'سبزی منڈی', AIO: 'AIO POS', 'AIO-POS-DIRECT': 'AIO Direct', MCS: 'My City Shines', DG: 'جی جی کھاتہ بک', DDL: 'دودھ ڈائری', 'Hifz-progress': 'مدرسہ', 'hafiz-musab-app': 'حفظ پرو', MA: 'مکتبہ', MS: 'میڈیسن ریکارڈ', 'Stylish-listing-': 'سامان لسٹ', MT: 'میٹر ٹریکر', 'PBT-Portal': 'MCS Agent پورٹل', PalmEarn: 'پام ارن', 'urdu-fonts-studio': 'اردو فونٹس اسٹوڈیو' };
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
  var PLAY = { AIO: 'com.pbtcodelabs.aiopos', FFPOS: 'com.pbtcodelabs.ffpos', MCS: 'com.pbtcodelabs.mycityshines', DG: 'com.pbtcodelabs.ggkhatabook', 'hafiz-musab-app': 'io.github.pbtcodelabs_pbt.twa' };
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
      + '<div style="margin-top:20px"><button type="button" id="pbthdCtlHd" style="background:#facc15;color:#1f2937;border:0;border-radius:999px;padding:8px 18px;font:800 14px Arial,sans-serif">? Help Desk</button></div></div>';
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
    var SEL = '#smDriveDot,#dgDriveDot,#maDriveDot,#md222h,button#fmBk588,#homeBackupChip,#driveChip', K = 'pbthd_drvTip', pass = false;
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
