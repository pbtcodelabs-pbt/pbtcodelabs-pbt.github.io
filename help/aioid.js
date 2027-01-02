/* HD2111SA142 (مالک کا حکم): مالک کی تفصیل میں جڑے ملازم کی سرخ کیپسول لائنیں۔
   HD2011FR138 (مالک کا حکم): فہرست کے اوپر چار بٹن — ✅ پیکج والی IDs (دن باقی)، 🎁 ٹرائل پر (دن باقی)، 🗂️ ٹرائل ختم / فالتو (ڈیلیٹ + پیغام)، 📥 کل ڈاؤن لوڈ؛ پیغام کا بٹن صرف اکیلی ID پر، فالتو (ڈپلیکیٹ) پر صرف ڈیلیٹ۔
   HD2011FR135 (مالک کا حکم — الجھن ختم): فہرست اور تفصیل ایک ہی حساب سے — ہر ID کی ایک لائن «ID + کیفیت»؛ جس ID پر پیکج وہ ✅ + دن باقی؛ ٹرائل والی 🎁 + دن باقی؛ ٹرائل ختم 🚫؛ اسی بندے کی فالتو ID پر ہٹانے کا بٹن؛ ٹرائل ختم بندے کو واٹس ایپ پیغام؛ سرخ ڈبہ صرف تب جب بندے کا کوئی پیکج ہی نہ ہو۔
   PBT Help Desk — HD2011FR133 (مالک کا حکم): AIO ID کی نئی سکرین — ہر ID کی حالت (پیکج / ٹرائل / ختم)، ID کیسے بنی، اسی بندے کی باقی IDs،
   سرور میں اس بندے کے سب پیکج (کون سی ID کے فون پر چل رہا ہے)، پیکج کی فہرست چھپی ہوئی (چیک باکس)، ہر تبدیلی پر ڈویلپر پاس ورڈ، ایکٹیویٹ پر اینیمیشن۔
   lic.js کے بعد لگتی ہے؛ My City Shines کی سکرین اور پیکج بنانے / بدلنے کی پرانی سکرین جوں کی توں۔ لاگ اِن کا طریقہ، سرور اور قیمتوں کی کلیدیں وہی۔ */
(function () {
  'use strict';
  const OLD = window.licOpen;
  if (typeof OLD !== 'function') return;
  const API = 'https://aio-pos-verify.pbtcodelabs.workers.dev/entadmin';
  const TD = () => 7;   /* ⚠️ مفت ٹرائل کے دن — ID بننے کی تاریخ سے؛ سب ایپس 7 دن (MD#262 مدرسہ، MA#190 مکتبہ — مالک کا حکم) */
  const TABS = [['MCS', 'My City Shines'], ['SM', 'سبزی منڈی'], ['MD', 'مدرسہ'], ['FM', 'فروٹ منڈی'], ['MA', 'مکتبہ'], ['AIO', 'AIO POS'], ['FF', 'FFPOS']];   /* MD2311MO028 (مالک کا حکم): مدرسہ سافٹ ویئر بھی MD ID پر — سبزی منڈی جیسا */   /* HD2211SU163 (مالک کا حکم): سبزی منڈی بھی SM ID پر */
  window.PBT_ACT_TABS = TABS;
  /* HD0412FR298: ARCHIVE والی ایپ یہاں کی قطار میں نہیں (app.js hdArchived) */
  window.PBT_TAB_ARC = k => { try { const m = { MD: 'Hifz-progress', FF: 'FFPOS' }; return !!(window.hdArchived && window.hdArchived().includes(m[k] || k)); } catch (e) { return false; } };   /* HD0412FR297: My City Shines والی سکرین بھی یہی آئیکن قطار دکھائے */
  const IDN = () => APP === 'SM' ? 'SM ID' : APP === 'MD' ? 'MD ID' : APP === 'FM' ? 'FM ID' : APP === 'MA' ? 'MA ID' : APP === 'FF' ? 'FF ID' : 'AIO ID';
  const PNM = () => APP === 'FF' ? 'FFPOS' : 'AIO POS';   /* HD0212WE279: پلے اسٹور ایپس کا نام پیغاموں میں */
  let SFIND = null, RC = null, REFL = null;   /* 🤝 HD#481: مدرسہ ریفرل کی فہرست (سرور mdreflist) */   /* HD2411TU173: دکان کی بحالی (SM) */
  let APP = 'AIO', AIDS = [], ENTS = [], PK = [], PRICE = {}, AQ = '', SHOW = 40, SEL = null, APK = '', SHOWPK = false, BUSY = false, MSG = '', OK = true, RES = null, SHARE = '', GRP = {}, FIL = 'act', FILAUTO = true, ST = {}, DROPON = false, ORD = 'new';   /* HD2611TH193 (مالک کا حکم): کھلتے ہی ڈیفالٹ «✅ پیکج» — جو چل رہے ہیں، کم دن والے سب سے اوپر */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const p2 = n => String(n).padStart(2, '0');
  const dmy = ts => { if (!ts) return '—'; const d = new Date(ts); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear(); };
  const hm = ts => { if (!ts) return ''; const d = new Date(ts); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
  const pn = v => String(v == null ? '' : v).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const m10 = v => String(v || '').replace(/\D/g, '').slice(-10);
  const aPh = m => String(m || '').replace(/^92/, '0');
  const dayLeft = ts => Math.ceil((ts - Date.now()) / 864e5);
  const pkKey = () => APP === 'AIO' ? 'lic_pk' : 'lic_pk_' + APP;

  /* HD2211SU165 (مالک کا حکم): پیغام کب بھیجا — ٹرائل / ٹرائل ختم والے کو واٹس ایپ پیغام دبانے پر تاریخ محفوظ؛ فہرست اور تفصیل میں «📨 پیغام بھیجا جا چکا: تاریخ»۔
     وہی خانہ جو My City Shines میں (lic_sendlog + کلاؤڈ licSendLog)، کنجی = ایپ|ID */
  let SLOG = {};
  function slLoad() {
    try { SLOG = JSON.parse(localStorage.getItem('lic_sendlog') || '{}') || {}; } catch (e) { SLOG = {}; }
    try { const c = window.CFG || (typeof CFG !== 'undefined' ? CFG : null); if (c && c.licSendLog) for (const k in c.licSendLog) { const a = SLOG[k] || [], b = Array.isArray(c.licSendLog[k]) ? c.licSendLog[k] : []; SLOG[k] = [...new Set(a.concat(b))].sort((x, y) => x - y).slice(-60); } } catch (e) {}
  }
  function slAdd(k) {
    slLoad(); (SLOG[k] = SLOG[k] || []).push(Date.now()); SLOG[k] = SLOG[k].slice(-60);
    try { localStorage.setItem('lic_sendlog', JSON.stringify(SLOG)); } catch (e) {}
    try { if (window.Store && Store.setCfg) Store.setCfg({ licSendLog: SLOG }); } catch (e) {}
    try { tkDraw(); } catch (e) {}   /* HD#529: پیغام جاتے ہی نام چلتی پٹی سے ہٹے */
  }
  /* 🔔 HD#592 (عبدالحفیظ صاحب کا حکم، 2 جنوری 2027): «نئے پیکج کی یاد دہانی» — ایپ کے اندر والا پوسٹر (سرور `aioremind`)۔ ابھی صرف سبزی منڈی؛ باقی ایپس ان کے دیکھنے کے بعد یہیں جوڑیں۔
     پلے اسٹور ایپس (MCS، AIO، FFPOS) یہاں کبھی نہیں: وہاں صرف Google Play کی یاد دہانی والا پیغام */
  const REM_APPS = ['SM'], REMT = '🔔 نئے پیکج کی یاد دہانی';
  const remTag = r => !r ? '' : (t => (r.seen ? '👁️ دیکھ لی ' : '📲 بھیجی ') + '\u2066' + dmy(t) + ' ' + hm(t) + '\u2069')(r.seen || r.at);
  function remPush(ap, x) {
    if (!REM_APPS.includes(ap)) return null;
    return { tag: () => remTag(x.rem), today: () => !!x.rem && d0(x.rem.at) === d0(Date.now()), send: async () => {
      const r = await call({ op: 'aioremind', app: ap, aio: x.aio }); x.rem = r.rem;
      const a = APP === ap && AIDS.find(z => z.aio === x.aio); if (a) a.rem = r.rem; slAdd(ap + '|' + x.aio); if (document.getElementById('aiOv')) draw(); } };
  }
  const d0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  /* HD2311MO170 (مالک کا حکم): گاہک نے ایپ میں جو پیکج چنا (سرور want) — فہرست میں نظر، تفصیل کھولیں تو پہلے سے چنا */
  function wantTag(w){ if(!w || !w.pkg) return ''; const p = PK.find(x => x.id === w.pkg), pr = PRICE[w.pkg] || (p && p.price) || '';
    return '<div class="aSub" style="margin-top:3px;font-weight:800;color:#7c2d12;background:#ffedd5;border-radius:8px;padding:2px 8px;display:inline-block">📩 گاہک نے مانگا: ' + esc(p ? p.name : w.pkg) + ((w.amt || pr) ? ' · ' + Number(String(w.amt || pr).replace(/,/g, '')).toLocaleString('en-US') + ' روپے' : '') + (w.at ? ' · ' + dmy(w.at) : '') + '</div>'; }
  /* HD0212WE276 (مالک کا حکم — صدام / سبزی منڈی): اسی گاہک کی رعایتی قیمت (سرور `disc` — صرف مالک دیکھتا ہے؛ ایپ میں سب کو پوری قیمت)؛
     ایکٹیو پر وصولی یہی، اصل قیمت ریکارڈ (`full`) میں — پیغام / مبارکباد میں «اصل قیمت · رعایت · وصول» */
  const fullOf = id => Number(String(PRICE[id] || ((PK.find(x => x.id === id) || {}).price) || '').replace(/[^0-9]/g, '')) || 0;
  function discOf(w, id) { const d = w && w.disc; const v = d && d[id]; return v > 0 ? Number(v) : 0; }
  function discHTML(w) {
    if (!(APP === 'SM' || APP === 'FM')) return '';
    const act = PK.filter(p => p.active !== false), d = w.disc || {}, n = Object.keys(d).length;
    const open = !!(SEL && SEL.discOpen);
    return '<div class="aBox" style="border:1.5px solid #a78bfa;background:#f5f3ff">'
      + '<div class="aRow" style="justify-content:space-between"><b>🏷️ اس گاہک کی خاص قیمت' + (n ? ' (' + n + ')' : '') + '</b><button class="aBtn" data-a="dtoggle">' + (open ? '▲ چھپائیں' : '▼ کھولیں') + '</button></div>'
      + '<div class="aSub">صرف آپ کو نظر آتی ہے — ایپ میں ہر کسی کو پوری قیمت۔ ایکٹیو کرتے وقت وصولی یہی لکھی آئے گی اور پیغام میں «اصل قیمت · رعایت · وصول»۔</div>'
      + (open ? act.map(p => { const f = fullOf(p.id); return '<div class="aRow" style="flex-wrap:nowrap;margin-top:5px"><span style="flex:1;min-width:0;font-size:13px"><b>' + esc(p.name) + '</b><br><span class="aSub">اصل: ' + (f ? 'Rs ' + f.toLocaleString('en-US') : '—') + '</span></span><input type="text" inputmode="numeric" data-dc="' + esc(p.id) + '" value="' + esc(d[p.id] || '') + '" placeholder="خاص قیمت" style="width:96px;flex:0 0 96px;text-align:center;font-weight:800"></div>'; }).join('')
        + '<div class="aRow" style="margin-top:8px"><button class="aBtn pri" data-a="dsave" style="flex:1" ' + (BUSY ? 'disabled' : '') + '>💾 خاص قیمتیں محفوظ</button></div>' : '')
      + '<button class="aBtn grn" data-a="dlist" style="width:100%;margin-top:6px">📤 پیکجوں کی قیمتیں گاہک کو بھیجیں (واٹس ایپ)</button></div>';
  }
  /* HD#525: صرف اس ID کے سائن اپ کے بعد کے پیغام (My City Shines جیسا) */
  const sentL = aio => { const x = AIDS.find(z => z.aio === aio), t0 = (x && x.made) || 0; return (SLOG[APP + '|' + aio] || []).filter(t => t >= t0); };
  function slTag(aio, full) {
    const a = sentL(aio);
    if (!a.length) return '<div class="aSub" style="margin-top:3px;color:#64748b">📭 ابھی تک پیغام نہیں بھیجا</div>';
    const last = a[a.length - 1], d = Math.round((d0(Date.now()) - d0(last)) / 864e5);
    return '<div class="aSub" style="margin-top:3px;font-weight:800;color:' + (d <= 2 ? '#b45309' : '#15803d') + '">✅ 📨 پیغام بھیجا جا چکا: <b>' + dmy(last) + '</b> ' + hm(last) + ' (' + (d <= 0 ? 'آج' : d + ' دن پہلے') + ')' + (a.length > 1 ? ' · کل ' + a.length + ' بار' : '') + (d <= 0 ? ' · ✅ آج کا پیغام چلا گیا' : '') + (a.filter(t => d0(t) === d0(Date.now())).length ? ' · <b style="color:#b91c1c">آج ' + a.filter(t => d0(t) === d0(Date.now())).length + ' بار</b>' : '') + '</div>'
      + (full && a.length > 1 ? '<div class="aSub">' + a.slice().reverse().slice(0, 6).map((t, i) => (a.length - i) + '. ' + dmy(t) + ' ' + hm(t)).join(' · ') + '</div>' : '');
  }
  /* HD2211SU167 (مالک کا حکم — واٹس ایپ نمبر بند نہ ہو): ہر پیغام میں کم از کم ڈھائی منٹ کا وقفہ، اس فون سے روزانہ زیادہ سے زیادہ 5 —
     My City Shines کی دعوتی فہرست کے ساتھ ایک ہی گنتی (pbtWaSafeLog، اسی ویب سائٹ پر) */
  /* HD#458 (#789، مالک کا حکم): واٹس ایپ کا ٹائمر (ڈھائی منٹ) اور روزانہ 5 کی حد ختم — جب چاہیں بھیجیں۔
     «پیغام بھیجا گیا» کا نشان بٹن دبانے پر نہیں، واٹس ایپ سے واپس آ کر مالک کی تصدیق («ہاں، چلا گیا») پر لگتا ہے؛ پوسٹر نہ جائے تو SMS کا آپشن */
  function waSafe() { return true; }
  let PEND = null, PENDHID = false;
  function armSent(k, n, txt) { PEND = { k: k, n: n || '', txt: txt || '', t: Date.now(), sms: false }; PENDHID = false; }
  function armHref(k, href) { let n = '', t = ''; try { const m = String(href || '').match(/wa\.me\/(\d+)\?text=([^&]*)/); if (m) { n = m[1]; t = decodeURIComponent(m[2]); } } catch (e) {} armSent(k, n, t); }
  function askSent() {
    const p = PEND; if (!p) return; PEND = null; PENDHID = false;
    if (Date.now() - p.t > 30 * 60e3) return;
    if (confirm((p.sms ? '✉️ کیا SMS چلا گیا؟' : '💬 کیا واٹس ایپ پر پوسٹر / پیغام چلا گیا؟') + '\n\nOK = ہاں، چلا گیا ✅ (نشان لگ جائے گا)\nCancel = نہیں گیا')) { slAdd(p.k); say('✅ آج کا پیغام چلا گیا — اب اگلے بندے کو بھیجیں', true); setTimeout(draw, 300); return; }
    if (!p.sms && p.n && confirm('⚠️ اگر پوسٹر واٹس ایپ پر نہیں گیا تو صرف پیغام SMS سے بھیج دیں۔\n\nOK = SMS کھولیں\nCancel = ابھی نہیں')) { PEND = { k: p.k, n: p.n, txt: p.txt, t: Date.now(), sms: true }; PENDHID = false; try { location.href = 'sms:+' + p.n + '?body=' + encodeURIComponent(p.txt || ''); } catch (e) {} }
  }
  document.addEventListener('visibilitychange', () => { if (!PEND) return; if (document.hidden) { PENDHID = true; return; } if (PENDHID) setTimeout(askSent, 700); });
  function loadLocal() {
    slLoad();
    try { PRICE = JSON.parse(localStorage.getItem('lic_price') || '{}') || {}; } catch (e) { PRICE = {}; }
    try { const c = window.CFG || (typeof CFG !== 'undefined' ? CFG : null); if (c && c.licPrices) PRICE = Object.assign({}, c.licPrices, PRICE); } catch (e) {}
    try { PK = JSON.parse(localStorage.getItem(pkKey()) || '[]') || []; } catch (e) { PK = []; }
  }
  function savePrice(id, v) {
    PRICE[id] = pn(v).trim();
    try { localStorage.setItem('lic_price', JSON.stringify(PRICE)); } catch (e) {}
    try { if (window.Store && Store.setCfg) Store.setCfg({ licPrices: PRICE }); } catch (e) {}
  }

  function css() {
    if (document.getElementById('aiCss')) return;
    const s = document.createElement('style'); s.id = 'aiCss';
    s.textContent = `#aiOv{position:fixed;inset:0;z-index:9000;background:var(--bg,#f4f6fb);overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 0 90px}
#aiOv .aStk{position:sticky;top:0;z-index:6;background:var(--bg,#f4f6fb);box-shadow:0 3px 8px rgba(15,23,42,.22)}#aiOv .aSr{position:relative;padding:8px 12px;background:#fff;border-bottom:1px solid #e2e8f0}#aiOv .aSr input[type=text]{border:2px solid #0e7490;font-weight:700}#aiOv .aDrop{position:absolute;left:12px;right:12px;top:100%;margin-top:-4px;z-index:7;background:#fff;border:2px solid #0e7490;border-radius:12px;box-shadow:0 10px 24px rgba(15,23,42,.3);max-height:46vh;overflow-y:auto}#aiOv .aDr{display:flex;align-items:center;gap:8px;padding:9px 10px;border-bottom:1px solid #eef2f7;cursor:pointer}#aiOv .aDr:active{background:#ecfeff}#aiOv .aStk .aTop{position:static;display:flex;align-items:center;gap:8px;padding:12px 14px;background:#1e293b;color:#fff;font-weight:800;font-size:16px}
#aiOv .aTop b{flex:1}#aiOv .aX{background:#fff2;color:#fff;border:0;border-radius:10px;padding:8px 12px;font-size:16px}
#aiOv .aBox{background:#fff;border-radius:14px;margin:12px;padding:14px;box-shadow:0 1px 6px #0001}
#aiOv h3{margin:0 0 10px;font-size:15px}
#aiOv input[type=text]{width:100%;box-sizing:border-box;padding:11px;border:1.5px solid #dbe1ea;border-radius:10px;font-size:15px;background:#fff}
#aiOv .aBtn{border:0;border-radius:10px;padding:10px 14px;font-weight:800;font-size:14px;background:#e2e8f0;color:#0f172a}
#aiOv .aBtn.pri{background:#2563eb;color:#fff}#aiOv .aBtn.grn{background:#16a34a;color:#fff}#aiOv .aBtn.red{background:#fee2e2;color:#b91c1c}#aiOv .aBtn[disabled]{opacity:.5}
#aiOv .aRow{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
html:not([lang=en]) #aiOv,html:not([lang=en]) #aiOv :is(button,input,textarea,select,b,span,div,a,label,small,h3){font-family:Noori,'Jameel Noori Nastaleeq','Noto Nastaliq Urdu',serif}   /* HD2211SU166 (مالک کا حکم): پورا پینل نوری نستعلیق — ایریل نہیں */
#aiOv .aCode{font-family:monospace !important;font-size:17px;font-weight:900;letter-spacing:1px;direction:ltr;unicode-bidi:plaintext}
#aiOv .aItem{border:1px solid #e5e9f0;border-radius:12px;padding:10px;margin-top:8px}
#aiOv .aSub{font-size:12px;color:#64748b;margin-top:3px;line-height:1.7}
#aiOv .aBtn{padding:6px 10px;font-size:12px;border-radius:8px}#aiOv .aCap{display:flex;gap:6px;align-items:center;justify-content:space-between;flex-wrap:wrap;border-radius:14px;padding:4px 10px;margin-top:4px;font-size:12px;font-weight:700;line-height:1.5}#aiOv .aCap.u{background:#dcfce7;color:#166534}#aiOv .aCap.t{background:#e0f2fe;color:#075985}#aiOv .aCap.d{background:#f1f5f9;color:#475569}#aiOv .aCap.r{background:#fee2e2;color:#991b1b}#aiOv .aStf{background:#fee2e2;border:1.5px solid #fca5a5;border-radius:999px;padding:3px 10px;margin-top:4px;color:#991b1b;font-size:12px;font-weight:800;line-height:1.7}#aiOv .aStf .aCode{font-size:13px;color:#991b1b}#aiOv .aTag{display:inline-block;font-size:11px;font-weight:800;border-radius:20px;padding:2px 9px;white-space:nowrap}
#aiOv .aTag.u{background:#dcfce7;color:#166534}#aiOv .aTag.d{background:#fef3c7;color:#92400e}#aiOv .aTag.r{background:#fee2e2;color:#991b1b}#aiOv .aTag.t{background:#e0f2fe;color:#075985}
#aiOv .aMsg{margin:12px;padding:10px 12px;border-radius:10px;font-size:13px;font-weight:700}
#aiOv .aMsg.ok{background:#dcfce7;color:#166534}#aiOv .aMsg.bad{background:#fee2e2;color:#991b1b}
#aiOv .aTabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}#aiOv .aTabs::-webkit-scrollbar{display:none}#aiOv .aTabs button{flex:0 0 auto;width:62px;border:2px solid transparent;border-radius:14px;padding:4px 2px 3px;background:#f1f5f9;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10.5px;font-weight:800;line-height:1.25;color:#334155}#aiOv .aTabs img{width:40px;height:40px;border-radius:10px;object-fit:cover;box-shadow:0 1px 4px rgba(0,0,0,.25)}#aiOv .aItem.aC{padding:6px 8px!important;cursor:pointer;border:2px solid #7e22ce;border-radius:14px;margin-top:8px;position:relative;background:#fff}#aiOv .aItem.aC.aOn{background:#dcfce7;border-color:#15803d}#aiOv .pHd{display:flex;align-items:flex-start;gap:6px}#aiOv .pHd>div{flex:1;min-width:0}#aiOv .pDc{flex:0 0 auto;width:64px;margin:-1px 0 1px -3px;display:flex;flex-direction:column;align-items:center;gap:3px}#aiOv .pDy{width:64px;height:64px;box-sizing:border-box;border:3px solid #dc2626;border-radius:50%;background:#fff;color:#dc2626;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}#aiOv .pDy b{font:900 25px/1 Arial,sans-serif!important;direction:ltr}#aiOv .pDy b.s{font-size:21px!important}#aiOv .pDy small{font-size:11px;line-height:1;font-weight:800}#aiOv .pEx{width:100%;box-sizing:border-box;border-radius:20px;background:#dc2626;color:#fff;text-align:center;font:900 11px/18px Arial,sans-serif!important;direction:ltr;white-space:nowrap}#aiOv .pHd{height:86px}#aiOv .pRm{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:3px}#aiOv .pRm span{font-size:12px;color:#475569;min-width:0}#aiOv .pRm button{margin:0 0 0 -3px;padding:3px 10px;border:0;border-radius:20px;background:#b91c1c;color:#fff;font-size:13px;font-weight:800;line-height:1.7;white-space:nowrap}#aiOv .pR2{display:flex;align-items:center;justify-content:space-between;gap:4px;height:32px;margin-top:4px}#aiOv .pR2>span:first-child{flex:1;min-width:0;overflow:hidden;white-space:nowrap}#aiOv .pR2>span:last-child{display:flex;gap:4px;flex:0 0 auto}#aiOv .pR2 .aIc{box-sizing:border-box;width:32px;min-width:32px;height:30px;padding:0}#aiOv .pGo{display:block;width:100%;box-sizing:border-box;height:36px;margin:5px 0 0;padding:0 6px;border:0;border-radius:10px;background:#16a34a;color:#fff;font-family:inherit;font-weight:900;font-size:15px;line-height:36px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}#aiOv .pGo.w{background:#fef3c7;color:#92400e;font-size:12.5px}#aiOv .pL3{display:flex;align-items:center;gap:6px;height:22px;margin-top:2px;font-size:12px;color:#334155;white-space:nowrap}#aiOv .pL3 button{height:22px;padding:0 8px;border:1.5px solid #b45309;border-radius:8px;background:#fffbeb;color:#92400e;font-family:inherit;font-size:11.5px;font-weight:800;line-height:1;cursor:pointer}#aiOv .pPop{position:absolute;z-index:3;left:6px;right:6px;bottom:46px;min-height:36px;box-sizing:border-box;display:flex;align-items:center;gap:6px;padding:3px 6px;border:2px solid #b45309;border-radius:10px;background:#fffbeb;color:#7c2d12;box-shadow:0 4px 14px rgba(0,0,0,.28);font-size:12px}#aiOv .pPop>div{flex:1;min-width:0;text-align:center}#aiOv .pB2{display:flex;gap:6px;margin-top:4px}#aiOv .pB2 button{flex:1;height:30px;border:0;border-radius:8px;background:#fde68a;color:#7c2d12;font-family:inherit;font-size:13px;font-weight:800;line-height:1;cursor:pointer}#aiOv .pB2 button.g{background:#16a34a;color:#fff}#aiOv .pPop bdi{font:900 16px/1.4 Arial,sans-serif!important;direction:ltr}#aiOv .pPop bdi.c{letter-spacing:1px;color:#b91c1c}#aiOv .pPop>button{flex:0 0 auto;width:28px;height:28px;border:0;border-radius:8px;background:#fde68a;color:#7c2d12;font-weight:900;cursor:pointer}#aiOv .aNm{flex:1;min-width:0;display:flex;align-items:baseline;overflow:hidden;white-space:nowrap}#aiOv .pN{flex:0 0 auto;max-width:100%;overflow:hidden;text-overflow:ellipsis}#aiOv .pO{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:pre;color:#475569;font-size:13px}#aiOv .aTel{color:inherit;text-decoration:none;font-weight:800}#aiOv .aL2 .aTag{padding:0 8px}#aiOv .aL2{font-size:12px;color:#334155;line-height:1.6}#aiOv .aIc{border:1.5px solid #cbd5e1;background:#fff;border-radius:9px;width:32px;height:30px;padding:0;font-size:15px;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer}#aiOv .aIc.g{border-color:#86efac;background:#f0fdf4}#aiOv .aIc.r{border-color:#fca5a5;background:#fef2f2}
#aiOv .aTabs button.on{border-color:#1e293b;background:#fff;box-shadow:0 2px 8px rgba(15,23,42,.25)}
#aiOv .aFil{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 4px}#aiOv .aFil button{flex:1;border:0;border-radius:8px;padding:5px 2px;font-weight:800;font-size:12px;background:#e2e8f0;color:#0f172a;line-height:1.3;white-space:nowrap}#aiOv .aFil button b{font-size:12px;margin-inline-start:3px}#aiOv .aFil button.on{background:#1e293b;color:#fff}#aiOv .aTop{padding:7px 12px;font-size:14px}#aiOv .aBox{margin:5px;padding:7px;border-radius:10px}#aiOv .aMsg{margin:5px;padding:6px 9px;font-size:12px}#aiOv .aTabs{gap:4px}#aiOv .aTabs button{padding:5px 2px;font-size:12px;border-radius:8px}#aiOv .aItem{padding:5px 8px;margin-top:4px;border-radius:9px}#aiOv .aSub{margin-top:1px;line-height:1.45}#aiOv input[type=text]{padding:6px 9px;font-size:13px}#aiOv .aRow{gap:5px}
#aiOv .aBan{border-radius:14px;padding:12px;margin-bottom:10px;font-size:14px;line-height:1.8}
#aiOv .aBan b.big{display:block;font-size:17px}
#aiOv .aBan.u{background:#dcfce7;color:#14532d;border:2px solid #16a34a}#aiOv .aBan.t{background:#e0f2fe;color:#0c4a6e;border:2px solid #0284c7}
#aiOv .aBan.d{background:#fef3c7;color:#78350f;border:2px solid #f59e0b}#aiOv .aBan.r{background:#fee2e2;color:#7f1d1d;border:2px solid #dc2626}
#aiOv .aPk{display:flex;gap:8px;align-items:center;margin-top:6px}
#aiOv .aPk label{flex:1;display:flex;gap:8px;align-items:center;border:1px solid #e5e9f0;border-radius:12px;padding:10px}
#aiOv .aPk label.on{background:#ecfeff;border-color:#0e7490}
#aiOv .aPk input[type=checkbox]{width:22px;height:22px;flex:0 0 22px}
#aiOv .aPk input[type=text]{width:84px;flex:0 0 84px;text-align:center;font-weight:800}
#aiOv .aRes{position:relative;overflow:hidden;text-align:center;border-radius:16px;padding:18px 12px;margin-bottom:10px;background:linear-gradient(135deg,#dcfce7,#bbf7d0);border:2px solid #16a34a;color:#14532d;animation:aiPop .6s ease both}
#aiOv .aRes svg{width:64px;height:64px}#aiOv .aRes circle{fill:#16a34a}
#aiOv .aRes path{fill:none;stroke:#fff;stroke-width:6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:48;stroke-dashoffset:48;animation:aiTick .6s .35s ease forwards}
#aiOv .aRes b.big{display:block;font-size:19px;margin:6px 0}
#aiOv .aRes i{position:absolute;top:-10px;width:8px;height:12px;border-radius:2px;animation:aiConf 1.8s ease-out both}
@keyframes aiPop{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.05);opacity:1}100%{transform:scale(1)}}
@keyframes aiTick{to{stroke-dashoffset:0}}
@keyframes aiConf{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(190px) rotate(420deg);opacity:0}}
#aiPw{position:fixed;inset:0;z-index:9100;background:#0008;display:flex;align-items:center;justify-content:center;padding:18px}
#aiPw .pBox{background:#fff;border-radius:16px;padding:16px;width:100%;max-width:380px;box-shadow:0 8px 30px #0005}
#aiPw .pBox input{width:100%;box-sizing:border-box;padding:12px;border:1.5px solid #dbe1ea;border-radius:10px;font-size:16px}
#aiPw .aBtn{border:0;border-radius:10px;padding:11px 14px;font-weight:800;font-size:14px;background:#e2e8f0}#aiPw .aBtn.grn{background:#16a34a;color:#fff}
#aiPw .aiPe{color:#b91c1c;font-weight:800;font-size:13px;min-height:18px;margin-top:6px}
#aiOv .fmOne{margin-top:5px;padding:5px;border:2px solid #16a34a;border-radius:11px;background:#fff}#aiOv .fmOne .h{display:flex;justify-content:space-between;align-items:center;color:#166534}#aiOv .fmOne .h span{display:flex;gap:5px}#aiOv .fmOne .h button{border:0;border-radius:8px;background:#e2e8f0;color:#0f172a;padding:2px 10px;font:inherit;font-size:13px;font-weight:800}
#aiOv .fmOne .w,#aiOv .fmOne .g{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:4px}#aiOv .fmOne .g{grid-template-columns:repeat(auto-fit,minmax(70px,1fr))}#aiOv .fmOne .w button{border:1.5px solid #cbd5e1;border-radius:8px;background:#fff;color:#334155;padding:2px 0;font:inherit;font-size:13px;font-weight:800;white-space:nowrap}#aiOv .fmOne .w button.on{border-color:#b45309;background:#fef3c7;color:#7c2d12}
#aiOv .fmOne .g button,#aiOv .fmOne .g label{border:0;border-radius:9px;background:#16a34a;color:#fff;padding:3px 0;font:inherit;display:flex;flex-direction:column;align-items:center;min-width:0}#aiOv .fmOne .g label{background:#fef3c7;color:#7c2d12;padding:3px}#aiOv .fmOne .g span{font-size:14px;font-weight:800;white-space:nowrap}#aiOv .fmOne .g b{font:900 17px/1.3 Arial,sans-serif;color:#fef9c3}#aiOv .fmOne .g input{width:100%;box-sizing:border-box;text-align:center;font:800 15px Arial,sans-serif;padding:4px 0}
#aiPw.fmPay{overflow:auto}#aiPw.fmPay .pBox{margin:auto;text-align:center;color:#0f172a;font-size:16px;line-height:1.9}#aiPw.fmPay .t{font-weight:800}#aiPw.fmPay .p{font-weight:900;font-size:19px;color:#166534}
#aiPw.fmPay .pr{margin:8px 0;padding:6px;border:2px solid #f59e0b;border-radius:14px;background:#fffbeb;font-weight:800;color:#7c2d12}#aiPw.fmPay .pr>b{display:block;font:900 34px/1.3 Arial,sans-serif;color:#0f172a}#aiPw.fmPay .pr small{display:block;font-weight:400}#aiPw.fmPay .n{font-size:14px;color:#475569}
#aiPw.fmPay label{display:block;font-weight:800;margin-top:6px}#aiPw.fmPay label input{text-align:center;font:900 24px/1.3 Arial,sans-serif;border-color:#16a34a}#aiPw.fmPay .d input{font-size:18px;border-color:#dc2626}#aiPw.fmPay .l{margin-top:6px;font-weight:800;color:#166534}#aiPw.fmPay .l.r{color:#b91c1c}
#aiPw.fmPay .ok,#aiPw.fmPay .no{display:block;width:100%;border:0;border-radius:12px;font:inherit;font-weight:900;margin-top:9px;padding:10px}#aiPw.fmPay .ok{background:#16a34a;color:#fff;font-size:18px}#aiPw.fmPay .ok:disabled{opacity:.45}#aiPw.fmPay .no{background:#e2e8f0;color:#0f172a;padding:7px}
#aiPw.fmPay .q{font-weight:900;font-size:21px;color:#b45309}#aiPw.fmPay .two{border:3px solid #f59e0b}#aiPw.fmPay table{width:100%;border-collapse:collapse;margin-top:6px;text-align:start}#aiPw.fmPay td{padding:5px 4px;border-bottom:1px dashed #cbd5e1;font-weight:800}#aiPw.fmPay td:last-child{text-align:end;white-space:nowrap}#aiPw.fmPay td bdi{font:900 18px Arial,sans-serif}#aiPw.fmPay tr.g td{color:#166534}#aiPw.fmPay tr.r td{color:#b91c1c}`;
    document.head.appendChild(s);
  }

  async function call(body) {
    if (!window.Store || !Store.idToken) throw new Error('مالک کا لاگ اِن (فائربیس) ضروری ہے');
    body = Object.assign({ app: APP }, body);   /* HD#556: ایپ ابھی پکی — ٹوکن آنے تک ٹیب بدل جائے تو بھی درخواست اسی ایپ کی رہے */
    const tok = await Store.idToken();
    if (!tok) throw new Error('پہلے مالک کے طور پر لاگ اِن کریں');
    let r;
    try { r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(body) }); }
    catch (e) { throw new Error('انٹرنیٹ نہیں / سرور نہیں مل رہا'); }
    let j = {}; try { j = await r.json(); } catch (e) {}
    if (r.status === 403 || j.error === 'admin_only') throw new Error('سرور نے اس لاگ اِن کو ایڈمن نہیں مانا');
    if (j.ok === false || j.error) throw new Error(errText(j.reason || j.error));
    return j;
  }
  function errText(c) {
    const m = { no_copy: 'اس ID کی نقل ابھی نہیں بنی', mv_changed: 'اس دوران درخواست کسی اور فون سے آ گئی ہے — «🔄» دبا کر تصدیقی نمبر دوبارہ ملائیں', no_aio: 'یہ AIO ID نہیں ملی', bad_id: 'AIO ID لکھیں، مثلاً AIO12345', no_pkg: 'پیکج نہیں ملا / بند ہے', no_days: 'دن لکھیں یا لائف ٹائم چنیں', has_pkg: 'اس ID پر پیکج چل رہا ہے — پہلے معطل کریں، پھر ہٹائیں', not_ready: 'سرور تیار نہیں', not_ok: 'یہ ریفرل چالو حالت میں نہیں', no_ref: 'ریفرل نہیں ملا', bad_op: 'سرور پرانا ہے — نیا worker.js اپلوڈ کریں' };
    return m[c] || String(c || 'error');
  }

  /* HD2411TU173 (مالک کا حکم — «دکان اڑ جائے تو ہم SM ID سے واپس چالو کریں»): مالک کا فون اپنی دکان کا پتہ (موبائل + خفیہ کوڈ + ریکارڈ کی گنتی) SM ID پر بھیجتا ہے؛
     یہاں سے 6 ہندسوں کا وقتی کوڈ (24 گھنٹے، ایک بار، اسی موبائل کے ساتھ) → گاہک رجسٹریشن صفحے پر «🛟 … ہیلپ ڈیسک کا کوڈ لکھیں» → پوری دکان کلاؤڈ سے واپس */
  function shopRows(L){
    return (L || []).map(x => '<div class="aItem" style="background:#fffbeb;border-color:#fcd34d"><div class="aRow" style="flex-wrap:nowrap"><b style="flex:1;min-width:0">🏪 ' + esc(x.shop || 'دکان') + (x.owner ? ' — ' + esc(x.owner) : '') + '</b>'
      + '<span class="aTag ' + ((x.n || 0) > 0 ? 'g' : 'd') + '">' + ((x.n || 0) > 0 ? '📒 ' + x.n + ' ریکارڈ' : 'خالی؟') + '</span></div>'
      + '<div class="aSub" style="direction:ltr;text-align:right">📱 ' + esc(x.m) + ' · 🔐 ' + esc(String(x.c).slice(0, 4) + '-' + String(x.c).slice(4)) + (x.last ? ' · ' + dmy(x.last) : '') + (x.src ? ' · ' + esc(x.src) : '') + '</div>'
      + '<button class="aBtn grn" data-a="rpick" data-v="' + esc(x.m + '|' + x.c + '|' + (x.shop || '') + '|' + (x.owner || '')) + '" style="width:100%;margin-top:6px">📲 یہ دکان گاہک کے فون پر چالو کریں</button></div>').join('');
  }
  /* HD2411TU180 (مالک کا حکم): دکان بھیجنے کے بعد 10 منٹ تک ہر 15 سیکنڈ خاموشی سے دیکھیں — فون پر دکان کھل کر ریکارڈ آ جائے تو بڑی سبز اطلاع + آواز / تھرتھراہٹ */
  let RCW = 0;
  function rcWatch(){ clearTimeout(RCW); const R = RC; if (!R || !R.at) return; const m10 = String(R.m || '').replace(/\D/g, '').slice(-10);
    const tick = async () => { if (RC !== R || R.live || Date.now() - R.at > 600000) return;
      try { const r = await call({ op: 'shopwaits', app: 'SM', aio: SEL && SEL.who ? SEL.who.aio : '' }); if (RC !== R) return; R.list = r.list || [];
        const d = R.list.map(y => y.done).find(z => z && z.at >= R.at - 5000 && String(z.m || '').slice(-10) === m10);
        if (d) { R.live = d; try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {} try { const A = new (window.AudioContext || window.webkitAudioContext)(), o = A.createOscillator(); o.frequency.value = 880; o.connect(A.destination); o.start(); o.stop(A.currentTime + 0.35); } catch (e) {} }
        if (!BUSY) draw(); } catch (e) {}
      if (!R.live) RCW = setTimeout(tick, 15000); };
    RCW = setTimeout(tick, 15000); }
  /* HD2411TU181 (مالک کا حکم — «کوئی لسٹ نہیں آ رہی»): سبزی منڈی ٹیب پر انتظار والے فون پیغام پیسٹ کیے بغیر سیدھے سامنے (`WL`)؛ کسی فون پر «✅ اس فون پر چالو» → دکان کا پیغام پیسٹ → وہیں بھیج */
  /* HD2411TU186 (مالک کا حکم): «📩 پیکج کی درخواستیں» (گاہک نے ایپ سے مانگا — SM ID، نام، موبائل، پیکج، رقم) اور «⏳ پیسے باقی» (ادھار پر دیے پیکج) — فہرست کے اوپر ہمیشہ، اور ہر بار کھولنے پر ایک پاپ اپ */
  /* HD0412FR310 (مالک کا حکم — «پیکج دے دیا، پھر بھی درخواست کا پاپ اپ بار بار»): درخواست کے بعد پیکج لگ چکا ہو (`ent.lastAt` ≥ `want.at`) تو درخواست پوری — فہرست / پاپ اپ میں نہیں */
  /* 💰 HD#518 (مالک کا حکم، 24 دسمبر 2026): جس ایپ میں گاہک کو اکاؤنٹ نمبر ملتا ہے (سرور `McsStats.PAY` — MA، MD، SM) وہاں درخواست پر سیدھے دو بٹن: «پیسے مل گئے» / «ادھار» (HD#533، مالک کا پکا حکم، 25 دسمبر 2026: «میری طرف سے» / مفت پیکج بالکل ختم، دوبارہ نہ لگائیں)؛ گاہک کی اطلاع (`want.paid`) اوپر اور نمایاں */
  /* ⏳ HD#522 (مالک کا حکم، 24 دسمبر 2026): ادھار پیکج — الگ ٹیب «⏳ ادھار»، وعدے کی تاریخ (`due.by`)، گاہک کی ایپ میں خود یاد دہانی؛ «پیسے مل گئے» = شکریہ کا پیغام خود، «ابھی نہیں ملے» = نئی تاریخ */
  let PAYACC = null;
  const dueL = () => (AIDS || []).filter(x => x.ent && x.ent.due && x.ent.due.amt > 0);
  const isoD = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const byT = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; };
  const byLeft = s => s ? Math.round((new Date(s + 'T00:00:00') - new Date(isoD(new Date()) + 'T00:00:00')) / 864e5) : null;
  const byTx = s => { const n = byLeft(s); return n === null ? 'وعدے کی تاریخ نہیں لکھی' : '📅 وعدہ ' + byT(s) + (n > 0 ? ' — ' + n + ' دن باقی' : n === 0 ? ' — آج' : ' — ' + (-n) + ' دن اوپر ہو گئے'); };
  /* دن (3) یا تاریخ (27/12) → YYYY-MM-DD؛ منسوخ = null */
  function askBy(nm, amt) { const t = window.prompt('⏳ ادھار — ' + nm + '\nباقی: ' + Number(amt).toLocaleString('en-US') + ' روپے\n\nپیسے کتنے دن بعد دیں گے؟ (مثلاً 3)\nیا تاریخ لکھیں (مثلاً 27/12)', '3'); if (t === null) return null;
    const u = pn(t).trim(), now = new Date(); let d = null, m;
    if (/^\d{1,3}$/.test(u) && +u <= 365) d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (+u));
    else if ((m = /^(\d{1,2})[\/\-. ](\d{1,2})(?:[\/\-. ](\d{4}))?$/.exec(u))) { d = new Date(m[3] ? +m[3] : now.getFullYear(), m[2] - 1, +m[1]); if (d.getDate() !== +m[1] || d.getMonth() !== m[2] - 1) d = null; else if (!m[3] && isoD(d) < isoD(now)) d.setFullYear(d.getFullYear() + 1); }
    if (!d || isoD(d) < isoD(now)) { window.alert('⚠️ دن یا تاریخ سمجھ نہیں آئی — مثلاً 3 یا 27/12'); return askBy(nm, amt); } return isoD(d); }
  const dueTx = x => { const d = x.ent.due; return 'السلام علیکم ' + (x.name || '') + '!\n«' + ({ SM: 'سبزی منڈی', FM: 'فروٹ منڈی', MD: 'مدرسہ مینجمنٹ', MA: 'مکتبہ', FF: 'FFPOS' }[APP] || 'AIO POS') + '» کا پیکج چالو ہے۔\n\n⏳ باقی رقم: ' + Number(d.amt).toLocaleString('en-US') + ' روپے' + (d.by ? '\n📅 وعدہ: ' + byT(d.by) : '') + (PAYACC ? '\n\n💳 ' + PAYACC.co + ':\n' + PAYACC.no + '\nنام: ' + PAYACC.nm : '') + '\n\nبھیج کر ایپ میں «میں نے پیسے بھیج دیے» دبا دیں۔ شکریہ!'; };
  function dueHTML() { const D = dueL().sort((p, q) => { const a = p.ent.due, b = q.ent.due; return (b.paid ? 1 : 0) - (a.paid ? 1 : 0) || String(a.by || '9').localeCompare(String(b.by || '9')); });
    if (!D.length) return '<div class="aSub" style="margin-top:8px">✅ کوئی ادھار نہیں — سب کے پیسے مل چکے</div>';
    return '<div class="aBox" style="border:3px solid #dc2626;background:#fef2f2"><b style="font-size:17px;color:#991b1b">⏳ ادھار پیکج (' + D.length + ') — کل Rs ' + D.reduce((t, x) => t + (x.ent.due.amt || 0), 0).toLocaleString('en-US') + '</b>'
      + D.map(x => { const d = x.ent.due, n = byLeft(d.by), ph = waNum(x.mobile); return '<div style="margin-top:8px;padding:8px;border:1px solid #fca5a5;border-radius:12px;background:#fff"><div class="aRow" style="flex-wrap:nowrap"><b dir="ltr" data-a="pick" data-v="' + esc(x.aio) + '" style="color:#0369a1;font:900 17px Arial,sans-serif;text-decoration:underline;cursor:pointer">' + esc(x.aio) + '</b><b style="flex:1;min-width:0;margin-inline-start:8px">' + esc(nmT(x)) + '</b><b style="color:#b91c1c" dir="ltr">Rs ' + Number(d.amt).toLocaleString('en-US') + '</b></div>'
        + '<div class="aSub" style="color:#0f172a">📱 <span dir="ltr">' + esc(aPh(x.mobile) || '—') + '</span> · 📦 ' + esc(d.pkg || x.ent.pkg || '') + ' · دیا ' + dmy(d.at) + '</div><div style="font-weight:800;color:' + (n === null ? '#475569' : n > 0 ? '#166534' : '#b91c1c') + '">' + byTx(d.by) + '</div>' + paidTag(d)
        + '<div class="aRow" style="margin-top:6px;flex-wrap:nowrap"><button class="aBtn grn" data-a="dpay" data-v="' + esc(x.aio) + '" style="flex:1">✅ پیسے مل گئے</button><button class="aBtn" data-a="dby" data-v="' + esc(x.aio) + '" style="flex:1;border-color:#dc2626;color:#b91c1c">❌ ابھی نہیں ملے</button></div>'
        + (ph.length < 11 ? '' : '<div class="aRow" style="margin-top:6px;flex-wrap:nowrap"><a class="aBtn" data-a="tel" href="tel:+' + esc(ph) + '" style="flex:1;text-align:center;text-decoration:none;background:#dbeafe;color:#1d4ed8">📞 کال کریں</a><button class="aBtn" data-a="duewa" data-v="' + esc(x.aio) + '" style="flex:1;background:#dcfce7;color:#166534">💬 واٹس ایپ یاد دہانی</button></div>') + '</div>'; }).join('') + '</div>'; }
  const PAYAPP = () => APP === 'MA' || APP === 'MD' || APP === 'SM' || APP === 'FM';   /* HD#526 / SM#384: سبزی منڈی بھی · HD#528 / FM#654 (مالک کا حکم، 24 دسمبر 2026): فروٹ منڈی بھی (دعوت REFAPP میں نہیں) */
  const paidTag = w => w && w.paid && w.paid.at ? '<div style="margin-top:5px;padding:4px 9px;border-radius:10px;background:#dcfce7;border:1.5px solid #16a34a;color:#14532d;font-weight:800">💸 گاہک نے لکھا: پیسے بھیج دیے · ' + dmy(w.paid.at) + ' ' + hm(w.paid.at) + (w.paid.nm ? '<br>👤 بھیجنے والا: <bdi>' + esc(w.paid.nm) + '</bdi>' : '') + (w.paid.t4 ? '<br>🔢 ٹرانزیکشن کے آخری ہندسے: <b dir="ltr">' + esc(w.paid.t4) + '</b>' : '') + '<br><span style="font-weight:400">پہلے اپنے ایزی پیسہ میں رقم دیکھ لیں</span></div>' : '';
  const wantOpen = x => !!(x && x.want && x.want.pkg && !(x.ent && (x.ent.lastAt || 0) >= (x.want.at || 0)));
  /* HD0412FR310 (مالک کا حکم — «سرچ میں IDs نام کے ساتھ نیچے آئیں»): تلاش کے خانے میں لکھتے ہی سب IDs (ID — نام — موبائل) کی فہرست؛ چنتے ہی وہی ID کھل جائے */
  function qList(){ return '<datalist id="aiQL">' + (AIDS || []).slice(0, 400).map(x => '<option value="' + esc(x.aio + ' — ' + (x.name || '—') + (x.mobile ? ' — ' + aPh(x.mobile) : '')) + '"></option>').join('') + '</datalist>'; }
  /* MD#227 (مالک کا حکم — «نیا موبائل لیا تو سائن اپ نہیں، پرانا اکاؤنٹ واپس»): نئے فون نے پرانے موبائل نمبر سے درخواست دی — منظور کریں تو یہی ID، پیکج اور (دو موبائل والا) سارا ڈیٹا نئے فون پر */
  /* HD#514 (مالک کا حکم — «نمبر لکھا ہے مگر کال کا بٹن نہیں، پوچھوں کیسے کہ درخواست واقعی اسی نے بھیجی؟»): ہر درخواست پر 📞 کال + 💬 تصدیق کا تیار سوال؛ نمبر فون میں محفوظ ہونا ضروری نہیں */
  const askTx = (x, mv) => { const p = x.want && PK.find(y => y.id === x.want.pkg), nm = { SM: 'سبزی منڈی', FM: 'فروٹ منڈی', MD: 'مدرسہ مینجمنٹ', MA: 'مکتبہ', FF: 'FFPOS' }[APP] || 'AIO POS';
    return 'السلام علیکم!\n' + (mv ? 'کیا آپ نے نئے موبائل پر اپنا «' + nm + '» والا پرانا اکاؤنٹ واپس مانگا ہے؟' + (x.mv && x.mv.c ? '\nاگر ہاں، تو نئے موبائل پر لکھا 4 ہندسوں کا تصدیقی نمبر بھیج دیں۔' : '') : 'کیا آپ نے «' + nm + '» ایپ سے پیکج کی درخواست بھیجی ہے؟') + '\n\n🆔 ' + x.aio + '\n👤 ' + (x.name || '') + (!mv && p ? '\n📦 ' + p.name : '') + '\n\nبرائے مہربانی «ہاں» یا «نہیں» لکھ دیں۔'; };
  const askRow = (x, mv) => { const n = waNum(x.mobile); if (n.length < 11) return ''; const bs = 'flex:1;text-align:center;text-decoration:none;';
    return '<div class="aRow" style="margin-top:6px;flex-wrap:nowrap"><a class="aBtn" data-a="tel" href="tel:+' + esc(n) + '" style="' + bs + 'background:#dbeafe;color:#1d4ed8">📞 کال کریں</a><button class="aBtn" data-a="' + (mv ? 'askmv' : 'askrq') + '" data-v="' + esc(x.aio) + '" style="' + bs + 'background:#dcfce7;color:#166534">💬 واٹس ایپ پر پوچھیں</button></div>'; };
  /* 🛟 HD#560 / MD#287 (مالک کا حکم، 28 دسمبر 2026 — «موبائل نمبر سے ID، نام، دن خود آ جائیں؛ اسی کارڈ پر ڈیٹا، سبسکرپشن، پیکج»):
     سرور کی محفوظ نقل (صرف وقت + گنتی — متن یہاں کبھی نہیں آتا)۔ درخواست میں گاہک کے فون کے 4 ہندسے ملائے بغیر منظور نہیں */
  /* 📱 MD#293 (مالک کا حکم، 29 دسمبر 2026 — «پیکج کا فیصلہ صرف ہیلپ ڈیسک کرے، دن جوڑنے کا جگاڑ نہیں»): فون میں پیکج چل رہا ہے مگر یہاں درج نہیں */
  const pxOf = aio => { const x = APP === 'MD' && (AIDS || []).find(y => y.aio === aio); return x && x.px && x.px.exp > Date.now() ? x.px : null; };
  const pxLong = p => p.exp - Date.now() > 50 * 365 * 864e5;
  const pxBtns = aio => '<div class="aRow" style="margin-top:6px;flex-wrap:nowrap"><button class="aBtn grn" data-a="pxok" data-v="' + esc(aio) + '" style="flex:1">✅ درج کریں</button><button class="aBtn" data-a="pxno" data-v="' + esc(aio) + '" style="flex:1;border-color:#dc2626;color:#b91c1c">⛔ بند کریں</button></div>';
  const pxLine = p => '📱 فون میں پیکج چل رہا ہے: <b>' + (pxLong(p) ? 'لائف ٹائم' : dayLeft(p.exp) + ' دن باقی، ' + dmy(p.exp) + ' تک') + '</b>۔ یہاں درج نہیں';
  function pxHTML() { const L = (AIDS || []).filter(x => pxOf(x.aio)); if (!L.length) return '';
    return '<div class="aBox" style="border:3px solid #d97706;background:#fffbeb"><b style="font-size:17px;color:#92400e">📱 فون میں پیکج، یہاں درج نہیں (' + L.length + ')</b><div class="aSub">آپ کے فیصلے تک یہ فون چلتے رہیں گے</div>' + L.map(x => '<div style="margin-top:8px;padding:8px;border:1px solid #fcd34d;border-radius:12px;background:#fff"><div class="aRow" style="flex-wrap:nowrap"><b dir="ltr" data-a="pick" data-v="' + esc(x.aio) + '" style="color:#0369a1;font:900 17px Arial,sans-serif;text-decoration:underline;cursor:pointer">' + esc(x.aio) + '</b><b style="flex:1;min-width:0;margin-inline-start:8px">' + esc(nmT(x)) + '</b></div><div class="aSub" style="color:#0f172a">' + pxLine(x.px) + '</div>' + pxBtns(x.aio) + '</div>').join('') + '</div>'; }
  /* ختم کیا ہوا پیکج: نئے موبائل کی منظوری پر مالک کی مرضی */
  const endLeft = x => APP === 'MD' && x && x.ent && x.ent.revoked && (x.ent.leftDays > 0 || x.ent.leftDays === -1) ? x.ent.leftDays : 0;
  const leftT = n => n === -1 ? 'لائف ٹائم' : 'باقی ' + n + ' دن';
  const mvBtns = (x, tx) => endLeft(x) ? '<div class="aSub" style="color:#b91c1c;font-weight:800">⛔ اس کا پیکج آپ نے ختم کیا تھا (' + leftT(endLeft(x)) + ' محفوظ)</div><button class="aBtn grn" data-a="mvok" data-w="1" data-v="' + esc(x.aio) + '" style="width:100%;margin-top:6px">✅ منظور، ' + leftT(endLeft(x)) + ' کے ساتھ چلائیں</button><button class="aBtn" data-a="mvok" data-v="' + esc(x.aio) + '" style="width:100%;margin-top:6px">✅ منظور، بغیر پیکج</button>' : tx;
  const BKAPP = () => ['MD', 'MA', 'AIO'].includes(APP), BKN = () => APP === 'MA' ? 'اندراجات' : APP === 'AIO' ? 'ریکارڈ' : 'طلبہ';   /* HD#579 / AIO#325: AIO POS بھی (ریکارڈ = پراڈکٹ + گاہک + سپلائر + بل + وصولی + خرچ + ڈائری + آرڈر) */   /* HD#565 / MA#200: مکتبہ بھی (اندراجات = کتابیں + حوالے + مضامین + پروگرام + ڈائری) */
  const bkDt = t => '<bdi dir="ltr" style="font:700 12.5px Arial,sans-serif">' + dmy(t) + '&nbsp; ' + hm(t) + '</bdi>';
  const bkLine = b => b && b.bk ? '✅ آخری نقل: ' + bkDt(b.bk.at) + ' · <b>' + (b.bk.n || 0) + '</b> ' + BKN() +(b.bk.max > b.bk.n ? ' · سب سے بھری نقل میں <b>' + b.bk.max + '</b>' : '') : '⏳ اس ID کی پہلی نقل ابھی بننی ہے (نئی ایپ کھلتے ہی خود)';
  const codeBox = c => '<div style="margin-top:5px;padding:2px 9px;border:2px dashed #0284c7;border-radius:10px;text-align:center;color:#075985">🔢 رجسٹرڈ نمبر پر کال کر کے «تصدیقی نمبر» پوچھیں، یہی ہو تو منظور کریں:<br><b dir="ltr" style="font:900 26px Arial,sans-serif;letter-spacing:5px">' + esc(c) + '</b></div>';
  function bkHTML(w, e) {   /* تفصیل والے کارڈ پر */
    if (!BKAPP()) return ''; const x = Object.assign({}, AIDS.find(y => y.aio === w.aio) || {}, w), b = x.bk, q = b && b.ask, left = e && !e.life ? Math.max(0, Math.ceil(((e.exp || 0) - Date.now()) / 864e5)) : 0;
    const px = !e && pxOf(w.aio), sub = px ? pxLine(px) : !e ? '🎁 پیکج نہیں لگا' : e.revoked ? (e.leftDays > 0 ? '⛔ پیکج بند — ' + e.leftDays + ' دن باقی تھے' : '⛔ پیکج معطل ہے') : e.life ? '♾️ لائف ٹائم — نئے موبائل پر خود ساتھ جائے گا' : left ? '✅ ' + left + ' دن باقی — نئے موبائل پر خود ساتھ جائیں گے' : '⌛ پیکج ختم ' + dmy(e.exp);
    return '<div class="aBox" style="border:2px solid #16a34a;background:#f0fdf4;margin-top:8px"><b style="font-size:16px;color:#166534">🛟 ڈیٹا اور سبسکرپشن واپس</b><div class="aSub" style="color:#0f172a;font-size:13.5px">' + bkLine(b) + '</div>'
      + (x.mv && x.mv.at ? '<div class="aSub" style="color:#075985;font-weight:800">📲 نئے موبائل سے درخواست آئی ہوئی ہے</div>' + (x.mv.c ? codeBox(x.mv.c) : '') + askRow(x, 1) + mvBtns(x, '<button class="aBtn grn" data-a="mvok" data-v="' + esc(w.aio) + '" style="width:100%;margin-top:6px">✅ نمبر مل گیا — ID، دن' + (b && b.bk && x.mv.c ? ' اور ڈیٹا' : '') + ' نئے موبائل پر</button>')
        : q ? '<div class="aSub" style="color:#075985;font-weight:800">🛟 اسی موبائل سے ڈیٹا واپسی کی درخواست</div>' + codeBox(q.c) + askRow(x, 1) + '<div class="aRow" style="margin-top:6px;flex-wrap:nowrap"><button class="aBtn grn" data-a="bkok" data-v="' + esc(w.aio) + '" style="flex:1">✅ نمبر مل گیا — ڈیٹا واپس کریں</button><button class="aBtn" data-a="bkno" data-v="' + esc(w.aio) + '" style="border-color:#dc2626;color:#b91c1c">🗑️ رد</button></div>'
        : b && b.open ? '<div class="aMsg ok" style="margin:6px 0 0">✅ اجازت دے دی گئی — گاہک ایپ کھول کر «میرا ریکارڈ واپس لائیں» دبائے (30 دن تک)</div><button class="aBtn" data-a="bkno" data-v="' + esc(w.aio) + '" style="width:100%;margin-top:6px">✕ اجازت واپس لیں</button>'
        : (b && b.done ? '<div class="aSub" style="color:#166534;font-weight:800">✅ ' + bkDt(b.done.at) + ' کو <bdi>' + (b.done.n || 0) + '</bdi> ' + BKN() + ' کا ریکارڈ واپس لگا</div>' : '')
          + (b && b.bk ? '<button class="aBtn grn" data-a="bkok" data-v="' + esc(w.aio) + '" style="width:100%;margin-top:6px">🛟 ڈیٹا واپس کریں (اسی موبائل پر)</button>' : '') + (waNum(w.mobile).length < 11 ? '' : '<button class="aBtn" data-a="bkhow" data-v="' + esc(w.aio) + '" style="width:100%;margin-top:6px;background:#dcfce7;color:#166534">💬 نیا موبائل؟ گاہک کو طریقہ بھیجیں</button>'))
      + '<div style="margin-top:8px;padding-top:6px;border-top:1px dashed #86efac;font-weight:800;color:' + (e && (e.revoked || (!e.life && !left)) ? '#b91c1c' : px ? '#92400e' : '#166534') + '">' + sub + '</div>' + (px ? pxBtns(w.aio) : '')
      + (e && e.revoked ? (e.leftDays > 0 ? '<button class="aBtn grn" data-a="aadd" data-v="' + Number(e.leftDays) + '" style="width:100%;margin-top:6px">🔄 باقی ' + Number(e.leftDays) + ' دن واپس لگائیں</button>' : '<button class="aBtn grn" data-a="aop" data-op="unrevoke" data-id="' + esc(e.id) + '" style="width:100%;margin-top:6px">🔄 سبسکرپشن بحال کریں</button>') : '')
      + '</div>'; }
  function bkRqHTML() { const L = BKAPP() ? (AIDS || []).filter(x => x.bk && x.bk.ask && !(x.mv && x.mv.at)) : []; if (!L.length) return '';   /* فہرست کے اوپر */
    return '<div class="aBox" style="border:3px solid #16a34a;background:#f0fdf4"><b style="font-size:17px;color:#166534">🛟 ڈیٹا واپسی کی درخواستیں (' + L.length + ')</b>' + L.map(x => '<div style="margin-top:8px;padding:8px;border:1px solid #86efac;border-radius:12px;background:#fff"><div class="aRow" style="flex-wrap:nowrap"><b dir="ltr" data-a="pick" data-v="' + esc(x.aio) + '" style="color:#0369a1;font:900 17px Arial,sans-serif;text-decoration:underline;cursor:pointer">' + esc(x.aio) + '</b><b style="flex:1;min-width:0;margin-inline-start:8px">' + esc(nmT(x)) + '</b></div><div class="aSub" style="color:#0f172a">📱 <span dir="ltr">' + esc(aPh(x.mobile) || '—') + '</span> · 🕒 ' + dmy(x.bk.ask.at) + ' ' + hm(x.bk.ask.at) + '<br>' + bkLine(x.bk) + '</div>' + codeBox(x.bk.ask.c) + askRow(x, 1)
      + '<div class="aRow" style="margin-top:6px;flex-wrap:nowrap"><button class="aBtn grn" data-a="bkok" data-v="' + esc(x.aio) + '" style="flex:1">✅ نمبر مل گیا — ڈیٹا واپس کریں</button><button class="aBtn" data-a="bkno" data-v="' + esc(x.aio) + '" style="border-color:#dc2626;color:#b91c1c">🗑️ رد</button></div></div>').join('') + '</div>'; }
  function mvHTML(){ const M = (AIDS || []).filter(x => x.mv && x.mv.at); if (!M.length) return '';
    return '<div class="aBox" style="border:3px solid #0284c7;background:#f0f9ff"><b style="font-size:17px;color:#075985">📲 نیا موبائل — پرانا اکاؤنٹ واپس (' + M.length + ')</b><div class="aSub">گاہک نے نئے موبائل پر اپنا پرانا موبائل نمبر لکھ کر اکاؤنٹ واپس مانگا ہے۔ تصدیق کر لیں (فون کر کے) کہ یہ وہی گاہک ہے — منظور کرتے ہی یہی ID اور پیکج نئے موبائل پر، پرانا موبائل الگ۔</div>'
      + M.map(x => '<div style="margin-top:8px;padding:8px;border:1px solid #7dd3fc;border-radius:12px;background:#fff"><div class="aRow" style="flex-wrap:nowrap"><b dir="ltr" style="color:#0369a1;font:900 17px Arial,sans-serif">' + esc(x.aio) + '</b><b style="flex:1;min-width:0;margin-inline-start:8px">' + esc(nmT(x)) + '</b></div>'
        + '<div class="aSub" style="color:#0f172a">📱 <span dir="ltr">' + esc(aPh(x.mobile) || '—') + '</span>' + (x.ent ? ' · 📦 ' + esc(x.ent.pkg || '') + (x.ent.active ? ' ✅' : ' ⛔') : ' · پیکج نہیں') + ' · 🕒 ' + dmy(x.mv.at) + ' ' + hm(x.mv.at) + (x.mv.name ? ' · ' + esc(x.mv.name) : '') + (x.mv.idok ? ' · ✅ ID بھی درست لکھی' : '') + (BKAPP() ? '<br>' + bkLine(x.bk) : '') + '</div>'
        + (x.mv.c ? '<div style="margin-top:5px;padding:2px 9px;border:2px dashed #0284c7;border-radius:10px;text-align:center;color:#075985">🔢 گاہک سے اس کے فون پر لکھا «تصدیقی نمبر» پوچھیں، یہی ہو تو منظور کریں:<br><b dir="ltr" style="font:900 26px Arial,sans-serif;letter-spacing:5px">' + esc(x.mv.c) + '</b></div>' : '')
        + askRow(x, 1) + (endLeft(x) ? mvBtns(x, '') : '') + '<div class="aRow" style="margin-top:6px;flex-wrap:nowrap">' + (endLeft(x) ? '' : '<button class="aBtn grn" data-a="mvok" data-v="' + esc(x.aio) + '" style="flex:1">✅ منظور — نئے موبائل پر منتقل</button>') + '<button class="aBtn" data-a="mvdel" data-v="' + esc(x.aio) + '" style="border-color:#dc2626;color:#b91c1c" aria-label="رد">🗑️ رد</button></div></div>').join('') + '</div>'; }
  function rqHTML(){
    const R = (AIDS || []).filter(wantOpen);
    if (!R.length) return mvHTML();
    const amtOf = w => { const p = PK.find(x => x.id === w.pkg); return Number(String(w.amt || PRICE[w.pkg] || (p && p.price) || 0).replace(/[^0-9]/g, '')) || 0; };
    R.sort((p, q) => (q.want.paid ? 1 : 0) - (p.want.paid ? 1 : 0));   /* HD#518: پیسے بھیجنے کی اطلاع والے پہلے */
    let h = '';
    if (R.length) h += '<div class="aBox" style="border:3px solid #ea580c;background:#fff7ed"><b style="font-size:17px;color:#9a3412">📩 پیکج کی درخواستیں (' + R.length + ')</b><div class="aSub">گاہک نے ایپ سے پیکج مانگا ہے — پیسے وصول کر کے چالو کریں، فون خود چالو ہو جائے گا۔</div>'
      + R.map(x => { const p = PK.find(y => y.id === x.want.pkg), am = amtOf(x.want); return '<div style="margin-top:8px;padding:8px;border:1px solid #fdba74;border-radius:12px;background:#fff"><div class="aRow" style="flex-wrap:nowrap"><b dir="ltr" style="color:#0369a1;font:900 17px Arial,sans-serif">' + esc(x.aio) + '</b><b style="flex:1;min-width:0;margin-inline-start:8px">' + esc(nmT(x)) + '</b></div>'
        + '<div class="aSub" style="color:#0f172a">📱 <span dir="ltr">' + esc(aPh(x.mobile) || '—') + '</span> · 📦 ' + esc(p ? p.name : x.want.pkg) + ' · 💰 <b dir="ltr">Rs ' + am.toLocaleString('en-US') + '</b>' + (x.want.at ? ' · ' + dmy(x.want.at) + ' ' + hm(x.want.at) : '') + '</div>' + refBy(x.aio)
        + paidTag(x.want) + askRow(x) + (PAYAPP() ? '<div class="aRow" style="margin-top:6px;flex-wrap:nowrap"><button class="aBtn grn" data-a="rqgot" data-v="' + esc(x.aio) + '" style="flex:1 1 auto;padding-inline:6px;white-space:nowrap">💰 پیسے مل گئے</button><button class="aBtn" data-a="rqdue" data-v="' + esc(x.aio) + '" style="flex:1 1 auto;padding-inline:6px;white-space:nowrap;border-color:#dc2626;color:#b91c1c">⏳ ادھار</button></div>' : '') + '<div class="aRow" style="margin-top:6px;flex-wrap:nowrap"><button class="aBtn' + (PAYAPP() ? '' : ' grn') + '" data-a="rqopen" data-v="' + esc(x.aio) + '" style="flex:1">' + (PAYAPP() ? '👁️ تفصیل' : '💰 پیسے وصول کر کے چالو کریں') + '</button><button class="aBtn" data-a="rqdel" data-v="' + esc(x.aio) + '" style="border-color:#dc2626;color:#b91c1c" aria-label="درخواست حذف">🗑️ حذف</button></div></div>'; }).join('') + '</div>';
    return mvHTML() + h;
  }

  /* 🤝 HD#481 / MD#257 (مالک کا حکم، ہیلپ ڈیسک #823): مدرسہ ریفرل — ہر ریفرل کا کارڈ (کس نے کس کو بلایا، حالت، دن)، واٹس ایپ کا پوسٹر، اور «↩️ واپس»۔
     دن خود جڑتے ہیں (پہلا پیکج لگتے ہی سرور: بلانے والے کو ہر پیکج پر ایک مہینہ، نئے کو کچھ نہیں؛ کوئی حد نہیں — MD#262) — یہاں مالک کا کوئی بٹن ضروری نہیں */
  /* HD#517 (مالک کا حکم، 24 دسمبر 2026): یہی دعوت / ریفرل میرا مکتبہ (MA) پر بھی — الفاظ ایپ کے حساب سے */
  const REFAPP = () => APP === 'MD' || APP === 'MA' || APP === 'SM';   /* HD#526: سبزی منڈی بھی */
  const RFT = () => APP === 'MA' ? { app: 'میرا مکتبہ', pos: 'میرا مکتبہ', use: '«میرا مکتبہ»', more: 'مزید دوستوں کو دعوت دیں — ہر دوست پر ایک مہینہ مفت' }
    : APP === 'SM' ? { app: 'سبزی منڈی', pos: 'سبزی منڈی سافٹ ویئر', use: '«سبزی منڈی»', more: 'مزید دوستوں کو دعوت دیں — ہر دوست پر ایک مہینہ مفت' }
    : { app: 'مدرسہ', pos: 'مدرسہ مینجمنٹ ایپ', use: 'مدرسہ ایپ', more: 'مزید مدرسوں کو دعوت دیں — ہر مدرسے پر ایک مہینہ مفت' };
  const REF_WHY = { self: 'اپنی ID / اپنا فون / اپنا نمبر', old_mobile: 'اسی موبائل نمبر پر پہلے بھی ID رہی', no_ref: 'بلانے والی ID نہیں ملی', no_sub: 'بلانے والے نے ابھی تک کوئی پیکج نہیں لیا' };
  function refTag(x) {
    if (x.st === 'ok') return '<span class="aTag g">✅ +' + (x.days || 0) + ' دن' + (x.nd ? ' · نئے کو +' + x.nd : '') + '</span>';
    if (x.st === 'block') return '<span class="aTag d" title="' + esc(REF_WHY[x.why] || x.why || '') + '">⛔ روکا: ' + esc(REF_WHY[x.why] || x.why || '') + '</span>';
    if (x.st === 'undo') return '<span class="aTag d">↩️ واپس لیا</span>';
    return '<span class="aTag" style="background:#fef3c7;color:#92400e">⏳ پیکج کا انتظار</span>';
  }
  /* HD#546 (مالک کا پکا حکم، 25 دسمبر 2026): اوپر والا «🤝 دعوت / ریفرل» کا ڈبہ مکمل ختم، سب ایپس سے — دوبارہ نہ لگائیں۔ دعوت صرف بندے کے اپنے کارڈ کی ایک لائن میں (refBy)؛ پوسٹر اور واپسی ID کھولنے پر */
  /* 🤝 HD#502 (مالک کا حکم): ہر مدرسے کے کارڈ / درخواست / تفصیل پر — کس قاری صاحب کی دعوت سے آیا */
  function refBy(id, act) {
    const x = REFAPP() && (REFL || []).find(y => y.id === id); if (!x) return '';
    return '<div class="aSub" style="color:#78350f;background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:2px 8px;margin-top:4px">🤝 دعوت دی: <b>' + esc(x.refName || '—') + '</b> <b dir="ltr">' + esc(x.ref) + '</b> ' + refTag(x)
      + (act && x.st === 'ok' ? '<div class="aRow" style="margin:4px 0"><button class="aBtn" data-a="refpost" data-v="' + esc(x.id) + '">🖼️ دعوت دینے والے کو مبارکباد</button><button class="aBtn" data-a="refundo" data-v="' + esc(x.id) + '" style="color:#b91c1c">↩️ دن واپس لیں</button></div>' : '') + '</div>';
  }
  function refLine(ref) {
    if (!ref) return '';
    if (ref.st === 'ok') return ' · 🤝 دعوت: ' + (ref.refName || ref.ref) + ' کو +' + (ref.days || 0) + ' دن خود جڑ گئے';
    if (ref.st === 'hold') return ' · 🤝 دعوت: ' + (ref.refName || ref.ref) + ' کو 30 دن پوری رقم آنے پر خود ملیں گے';
    if (ref.st === 'block') return ' · ⛔ دعوت کے دن نہیں جڑے (' + (REF_WHY[ref.why] || ref.why || '') + ')';
    return '';
  }
  /* 🖼️ واٹس ایپ پوسٹر (1080×1350) — بلانے والے قاری صاحب کو مبارکباد */
  async function refPoster(x) {
    try { await Promise.all([document.fonts.load('80px NooriK'), document.fonts.load('48px Noori')]); } catch (e) {}
    const W = 1080, H = 1350, GOLD = '#d4af37', c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#065f46'); bg.addColorStop(0.5, '#064e3b'); bg.addColorStop(1, '#022c22'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const gl = g.createRadialGradient(W / 2, 260, 40, W / 2, 260, 700); gl.addColorStop(0, 'rgba(250,204,21,.22)'); gl.addColorStop(1, 'rgba(250,204,21,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
    /* ہلکا اسلامی ستارہ نقش (آٹھ کونوں کا) پورے پس منظر میں */
    g.save(); g.beginPath(); g.rect(60, 60, W - 120, H - 120); g.clip(); g.strokeStyle = 'rgba(212,175,55,.09)'; g.lineWidth = 2;
    for (let px = 0; px <= W; px += 120) for (let py = 0; py <= H; py += 120) { g.save(); g.translate(px, py); for (let k = 0; k < 2; k++) { g.rotate(k * Math.PI / 4); g.strokeRect(-34, -34, 68, 68); } g.restore(); }
    g.restore();
    /* سنہری فریم + کونوں کے نقش */
    g.strokeStyle = GOLD; g.lineWidth = 14; g.strokeRect(28, 28, W - 56, H - 56); g.lineWidth = 4; g.strokeRect(52, 52, W - 104, H - 104); g.lineWidth = 2; g.strokeRect(66, 66, W - 132, H - 132);
    const corner = (cx, cy, sx, sy) => { g.save(); g.translate(cx, cy); g.scale(sx, sy); g.strokeStyle = GOLD; g.fillStyle = GOLD; g.lineWidth = 4;
      g.beginPath(); g.arc(0, 0, 96, 0, Math.PI / 2); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 70, 0, Math.PI / 2); g.stroke();
      g.beginPath(); g.moveTo(40, 40); g.lineTo(52, 52); g.lineTo(40, 64); g.lineTo(28, 52); g.closePath(); g.fill();
      g.beginPath(); g.arc(108, 12, 6, 0, 7); g.fill(); g.beginPath(); g.arc(12, 108, 6, 0, 7); g.fill(); g.restore(); };
    corner(66, 66, 1, 1); corner(W - 66, 66, -1, 1); corner(66, H - 66, 1, -1); corner(W - 66, H - 66, -1, -1);
    g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const fit = (t, font, size, max) => { let z = size; do { g.font = font.replace('$', z); z -= 2; } while (g.measureText(t).width > max && z > 12); };
    const tx = (t, y, font, size, col, max) => { fit(t, font, size, max || W - 220); g.fillStyle = col; g.fillText(t, W / 2, y); };
    const rr = (x0, y0, w, h, r) => { g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x0 + w, y0, x0 + w, y0 + h, r); g.arcTo(x0 + w, y0 + h, x0, y0 + h, r); g.arcTo(x0, y0 + h, x0, y0, r); g.arcTo(x0, y0, x0 + w, y0, r); g.closePath(); };
    const divider = (y, hw) => { g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 - hw, y); g.lineTo(W / 2 - 26, y); g.moveTo(W / 2 + 26, y); g.lineTo(W / 2 + hw, y); g.stroke();
      g.fillStyle = GOLD; g.beginPath(); g.moveTo(W / 2, y - 14); g.lineTo(W / 2 + 14, y); g.lineTo(W / 2, y + 14); g.lineTo(W / 2 - 14, y); g.closePath(); g.fill(); };
    g.font = '130px serif'; g.fillStyle = '#fff'; g.fillText('🤝', W / 2, 175);
    g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
    const tg = g.createLinearGradient(0, 255, 0, 365); tg.addColorStop(0, '#fde68a'); tg.addColorStop(1, '#d4af37');
    tx('دعوت کا انعام', 310, "$px NooriK, Noori, serif", 118, tg, W - 260); g.restore();
    divider(388, 240);
    tx(RFT().pos, 438, "$px NooriK, Noori, serif", 52, '#d1fae5');
    g.fillStyle = '#fffbeb'; rr(110, 485, W - 220, 430, 36); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke(); g.strokeStyle = 'rgba(6,95,70,.45)'; g.lineWidth = 2; rr(124, 499, W - 248, 402, 26); g.stroke();
    /* لمبا نام: پہلے چھوٹا ہو کر سمائے، پھر بھی نہ سمائے تو دو سطروں میں */
    const nm = (t, y, size, col) => { const mx = W - 290, ft = "$px NooriK, Noori, serif"; fit(t, ft, size, mx); if (g.measureText(t).width <= mx && parseInt(g.font, 10) >= 46) { g.fillStyle = col; g.fillText(t, W / 2, y); return; }
      const w = t.split(' '); let bi = 1, bd = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; bi = i; } }
      tx(w.slice(0, bi).join(' '), y - 30, ft, 52, col, mx); tx(w.slice(bi).join(' '), y + 30, ft, 52, col, mx); };
    nm('«' + (x.refName || x.ref) + '»', 578, 70, '#065f46');
    tx('کی دعوت پر', 672, "$px Noori, serif", 46, '#64748b');
    nm('«' + (x.newName || x.id) + '»', 762, 66, '#0f766e');
    tx('نے ' + RFT().use + ' استعمال کرنا شروع کر دی', 858, "$px Noori, serif", 46, '#334155', W - 290);
    /* «+15 دن تحفہ» — ایک ہی گروپ، درمیان میں، صحیح ترتیب */
    const num = '+' + (x.days || 30), lab = 'دن تحفہ';
    g.direction = 'ltr'; g.font = '900 90px Arial, sans-serif'; const nw = g.measureText(num).width;
    g.direction = 'rtl'; g.font = '62px NooriK, Noori, serif'; const lw = g.measureText(lab).width;
    const gap = 26, tot = nw + gap + lw, pw = Math.min(W - 200, tot + 150), px0 = (W - pw) / 2, py0 = 955;
    const pg2 = g.createLinearGradient(0, py0, 0, py0 + 130); pg2.addColorStop(0, '#fde68a'); pg2.addColorStop(1, '#c9a227');
    g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.fillStyle = pg2; rr(px0, py0, pw, 130, 65); g.fill(); g.restore();
    g.strokeStyle = '#fff7cc'; g.lineWidth = 3; rr(px0 + 8, py0 + 8, pw - 16, 114, 57); g.stroke();
    const sx0 = (W - tot) / 2; g.textBaseline = 'middle'; g.fillStyle = '#064e3b';
    g.textAlign = 'left'; g.direction = 'rtl'; g.font = '62px NooriK, Noori, serif'; g.fillText(lab, sx0, py0 + 70);
    g.direction = 'ltr'; g.font = '900 90px Arial, sans-serif'; g.fillText(num, sx0 + lw + gap, py0 + 66);
    g.textAlign = 'center'; g.direction = 'rtl';
    if (x.refExp) { const dl = 'نئی ختم ہونے کی تاریخ: ' + dmy(x.refExp); g.fillStyle = 'rgba(255,255,255,.08)'; rr(190, 1098, W - 380, 72, 36); g.fill(); g.strokeStyle = 'rgba(212,175,55,.6)'; g.lineWidth = 2; g.stroke(); tx('📅 ' + dl, 1135, "$px Noori, serif", 44, '#ecfdf5', W - 440); }
    tx('جزاک اللہ خیراً', 1210, "$px NooriK, Noori, serif", 58, '#facc15');
    tx(RFT().more, 1260, "$px Noori, serif", 34, '#fde68a', W - 400);
    return await new Promise(res => c.toBlob(b => res(b), 'image/png'));
  }
  function refMsg(x) { return 'السلام علیکم و رحمۃ اللہ و برکاتہ\n\n🤝 مبارک ہو! «' + (x.newName || x.id) + '» نے آپ کی دعوت پر ' + RFT().use + ' استعمال کرنا شروع کی اور پہلا پیکج لیا۔\nان کی محبت میں *' + (x.days || 30) + ' دن* آپ کی ' + IDN() + ' میں جوڑ دیے گئے ہیں۔' + (x.refExp ? '\n📅 نئی ختم ہونے کی تاریخ: ' + dmy(x.refExp) : '') + '\n\nجزاک اللہ خیراً — ' + RFT().more + '۔'; }
  /* 🎉 HD#563 (مالک کا حکم): دوست کا پہلا پیکج لگتے / پوری رقم آتے ہی مالک کے سامنے مبارکباد خود کھلے — کس کے اکاؤنٹ میں 30 دن گئے، اور ایک ٹچ میں اسے پوسٹر */
  function refPop(ref, nid) { try { if (!ref || ref.st !== 'ok' || !ref.days) return; const x = (REFL || []).find(y => y.id === nid && y.st === 'ok'); if (x) refPostOpen(x, true); } catch (e) {} }
  /* پیکج لینے والے کے پیغام میں: کس کی دعوت سے آیا + وہ بھی دعوت دے کر 30 دن لے (تینوں ایپس میں ایک عبارت) */
  function refTail(w) {
    if (!REFAPP() || !w) return '';
    const x = (REFL || []).find(y => y.id === w.aio && y.st !== 'undo' && y.st !== 'block'), u = window.PBTRemind && PBTRemind.dawat ? PBTRemind.dawat(APP, w.aio) : '';
    return (x && x.refName ? '\n\n🤝 آپ «' + x.refName + '» کی دعوت پر تشریف لائے، خوش آمدید 🌹' : '') + (u ? '\n\n🎁 *زبردست تحفہ پیکج*\nاب آپ بھی کسی دوست یا عزیز کو دعوت دیں۔ جیسے ہی وہ اپنا پہلا پیکج لیں گے، آپ کی ایپ میں 30 دن مفت تحفے کے طور پر خود لگ جائیں گے۔\n👇 *ابھی دعوت دیں:*\n' + u : '');
  }
  async function refPostOpen(x, auto) {
    const old = document.getElementById('aiRefP'); if (old) old.remove();
    const m = document.createElement('div'); m.id = 'aiRefP'; m.setAttribute('dir', 'rtl');
    m.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:rgba(2,44,34,.85);display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;padding:14px';
    m.innerHTML = '<div style="background:#fff;border-radius:18px;max-width:420px;width:100%;padding:12px;margin:auto"><div style="text-align:center;padding:30px">⏳ پوسٹر بن رہا ہے…</div></div>';
    document.body.appendChild(m);
    { const st = document.createElement('style'); st.textContent = '#aiRefP .aRow{display:flex}#aiRefP .aBtn{border:1px solid #cbd5e1;background:#f1f5f9;border-radius:12px;padding:10px;font:inherit;font-size:16px;color:#0f172a}#aiRefP .aBtn.grn{background:#16a34a;border-color:#16a34a;color:#fff}'; m.appendChild(st); }
    m.addEventListener('click', e => { if (e.target === m) m.remove(); });
    let blob = null; try { blob = await refPoster(x); } catch (e) {}
    const url = blob ? URL.createObjectURL(blob) : '', fn = 'Referral-' + x.ref + '-' + x.id + '.png', ph = String(x.refMob || '').replace(/\D/g, '').replace(/^0/, '92');
    m.firstChild.innerHTML = (auto ? '<div data-refok style="background:#ecfdf5;border:2px solid #10b981;border-radius:12px;padding:6px 10px;margin-bottom:8px;text-align:center;color:#065f46;line-height:2">🎉 مبارک ہو! <b>' + (x.days || 0) + ' دن</b> «' + esc(x.refName || '') + '» <b dir="ltr">' + esc(x.ref) + '</b> کے اکاؤنٹ میں تحفے کے طور پر جوڑ دیے گئے' + (x.refExp ? '<br>📅 نئی آخری تاریخ: <b>' + dmy(x.refExp) + '</b>' : '') + '<br>وجہ: ان کی دعوت پر «' + esc(x.newName || x.id) + '» نے پہلا پیکج لیا</div>' : '') + (url ? '<img src="' + url + '" alt="" style="width:100%;border-radius:12px;display:block">' : '<div class="aSub">⚠️ پوسٹر نہیں بن سکا</div>')
      + '<div class="aSub" style="margin-top:6px">واٹس ایپ پر بھیجنے کے لیے پہلے «📤 پوسٹر شیئر» (تصویر + پیغام) — Send آپ خود دبائیں۔</div>'
      + '<div class="aRow" style="margin-top:8px;gap:6px"><button class="aBtn grn" data-p="sh" style="flex:1">📤 پوسٹر شیئر</button>' + (ph.length >= 11 ? '<button class="aBtn" data-p="wa" style="flex:1;border-color:#16a34a;color:#15803d">💬 صرف پیغام (' + esc(aPh(x.refMob)) + ')</button>' : '') + '</div>'
      + '<div class="aRow" style="margin-top:6px;gap:6px"><button class="aBtn" data-p="dl" style="flex:1">⬇️ ڈاؤن لوڈ</button><button class="aBtn" data-p="x" style="flex:1">✕ بند</button></div>';
    m.firstChild.addEventListener('click', async ev => { const b = ev.target.closest('[data-p]'); if (!b) return; const k = b.dataset.p;
      if (k === 'x') { m.remove(); return; }
      if (k === 'dl' && url) { const a = document.createElement('a'); a.href = url; a.download = fn; document.body.appendChild(a); a.click(); a.remove(); return; }
      if (k === 'wa') { waGo(ph, refMsg(x)); return; }
      if (k === 'sh') { try { const f = new File([blob], fn, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: refMsg(x) }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(refMsg(x)); } catch (e) {} if (url) { const a = document.createElement('a'); a.href = url; a.download = fn; document.body.appendChild(a); a.click(); a.remove(); } alert('⬇️ پوسٹر ڈاؤن لوڈ ہو گیا اور پیغام کاپی — واٹس ایپ میں تصویر لگا کر پیغام پیسٹ کریں'); }
    });
  }
  window.PBT_REF_POSTER = refPoster;   /* جانچ / فری Claude کے ڈیزائن کے لیے */
  let RQPOP = {};
  function rqPop(){ try { const R = (AIDS || []).filter(wantOpen), D = dueL().filter(x => x.ent.due.paid || !(byLeft(x.ent.due.by) > 0)); if (!R.length && !D.length || RQPOP[APP]) return; RQPOP[APP] = 1;
    /* HD0412FR310: ایک ہی درخواست / ادھار کا پاپ اپ صرف ایک بار — نئی آئے تب دوبارہ */
    const sig = APP + '|' + R.map(x => x.aio + ':' + (x.want.at || 0) + (x.want.paid ? ':' + x.want.paid.at : '')).join(',') + '|' + D.map(x => x.aio + ':' + x.ent.due.amt + (x.ent.due.paid ? 'p' : '') + (x.ent.due.by || '')).join(','); let seen = ''; try { seen = localStorage.getItem('pbthd_rqseen_' + APP) || ''; } catch (e) {} if (seen === sig) return; try { localStorage.setItem('pbthd_rqseen_' + APP, sig); } catch (e) {}
    setTimeout(() => alert((R.length ? '📩 ' + R.length + ' نئی پیکج درخواست' + (R.length > 1 ? 'یں' : '') + ':\n' + R.slice(0, 5).map(x => '• ' + x.aio + ' ' + (x.name || '') + ' — ' + aPh(x.mobile) + (x.district ? ' — ' + x.district : '') + (x.want.paid ? ' — 💸 پیسے بھیج دیے' : '')).join('\n') + '\n\n' : '') + (D.length ? '⏳ ' + D.length + ' گاہک کے پیسے ابھی باقی ہیں — کل Rs ' + D.reduce((t, x) => t + (x.ent.due.amt || 0), 0).toLocaleString('en-US') + '\n' + D.slice(0, 5).map(x => '• ' + x.aio + ' ' + (x.name || '') + ' — Rs ' + Number(x.ent.due.amt).toLocaleString('en-US') + (x.ent.due.paid ? ' — 💸 پیسے بھیج دیے' : x.ent.due.by ? ' — وعدہ ' + byT(x.ent.due.by) : '')).join('\n') : '')), 300); } catch (e) {} }
  let WL = null, WLB = false;
  function parseShop(t){ const u = String(t || '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    const mm = u.replace(/[\s-]/g, '').match(/(?:\+?92|0)3\d{9}/), mob = mm ? '0' + mm[0].replace(/^\+?92|^0/, '') : '';
    const kc = u.match(/(?:کوڈ|code)\s*[:：]?\s*([A-Za-z0-9]{4})\s*-?\s*([A-Za-z0-9]{4})/i), code = kc ? (kc[1] + kc[2]).toUpperCase() : '';
    const sh = (u.match(/(?:دکان|shop)\s*[:：]\s*([^\n]+)/i) || [])[1] || ''; return { mob, code, shop: sh.trim() }; }
  async function wlLoad(){ if (WLB) return; WLB = true; try { const r = await call({ op: 'shopwaits', app: 'SM', aio: '' }); WL = r.list || []; } catch (e) { WL = WL || []; } WLB = false; if (!BUSY) draw(); }
  function failTxt(f){ if (!f) return ''; const w = String(f.r || ''), why = /pin/.test(w) ? 'گاہک کے فون پر نئے ریکارڈ کی وجہ سے ایڈمن PIN مانگا گیا اور نہیں لگا — گاہک ایپ میں «پرانی دکان واپس لائیں» خود دبا کر PIN لکھے' : /same|503/.test(w) ? 'پرانی ایپ کی خرابی (نئے فون پر کلاؤڈ کی جانچ رکی ہوئی تھی) — گاہک ایپ ایک بار بند کر کے کھولے (نئی اپڈیٹ SM2411TU315)، پھر دوبارہ بھیجیں، دکان آ جائے گی' : /auth|net/.test(w) ? 'فون پر انٹرنیٹ / کلاؤڈ لاگ اِن نہیں ہوا — گاہک نیٹ چیک کرے، پھر دوبارہ بھیجیں' : /403/.test(w) ? 'کلاؤڈ نے اجازت نہیں دی' : 'اس موبائل + کوڈ کی دکان کلاؤڈ میں نہیں — نمبر یا کوڈ غلط ہے (منشی / ملازم کے فون والا «دکان سے جڑیں» پیغام سب سے درست)';
    return '<span class="aSub" style="display:block;color:#b91c1c;font-weight:800">❌ پچھلی بار بھیجی دکان نہیں کھلی' + (f.m || f.c ? ' (<span dir="ltr">' + esc(f.m || '') + (f.c ? ' · ' + esc(String(f.c).slice(0, 4) + '-' + String(f.c).slice(4)) : '') + '</span>)' : '') + ' — ' + why + '</span>'; }
  /* HD0212WE263 (مالک کا حکم — «چل رہی ہے تو چالو کا بٹن کیوں»): انتظار والا فون صرف 3 گھنٹے تک (یا ابھی کھلا ہو)؛ اس فون پر دکھی ID پہلے سے ٹرائل / پیکج پر ہو تو سبز «🟢 یہ ID چل رہی ہے» */
  const idRun = id => { try { const a = (AIDS || []).find(x => x && x.aio === id); if (!a) return ''; const st = idState(a); return st && (live(st) || st.k === 'trial') ? chip(st)[1] : ''; } catch (e) { return ''; } };
  function wlHTML(){ if (WL === null) { setTimeout(wlLoad, 0); return '<div class="aSub" style="margin-top:8px">⏳ انتظار والے فون لا رہا ہوں…</div>'; }
    const WLall = WL; WL = WLall.filter(x => x && (x.live || x.done || Date.now() - (x.ts || 0) < 3 * 3600e3));
    try { return wlHTML0(WLall.length - WL.length); } finally { WL = WLall; } }
  function wlHTML0(hid){
    const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'ابھی' : m < 60 ? m + ' منٹ پہلے' : Math.round(m / 60) + ' گھنٹے پہلے'; };
    return '<div style="margin-top:10px"><b>📲 رجسٹریشن صفحے پر انتظار والے فون (' + WL.length + ')</b><div class="aSub">گاہک کے نارنجی ڈبے والے 4 حروف یا اس کا لکھا موبائل ملائیں ← «✅ اس فون پر چالو» ← دکان کا پیغام پیسٹ کریں۔</div>'
      + (WL.length ? WL.map(x => '<div class="aRow" style="margin-top:7px;padding:6px;border:1px solid #fcd34d;border-radius:10px;background:#fff;flex-wrap:nowrap"><b dir="ltr" style="flex:0 0 auto;margin-inline-end:8px;padding:2px 8px;border:2px dashed #b45309;border-radius:8px;background:#fffbeb;font:900 20px/1.3 Arial,sans-serif;letter-spacing:3px;color:#7c2d12">' + esc(String(x.w || '').slice(-4)) + '</b><span style="flex:1;min-width:0"><b>' + esc(x.ua || 'فون') + '</b><span class="aSub" style="display:block">' + (x.live ? '🟢 ابھی کھلا ہے' : '⚪ ' + ago(x.ts)) + (x.sent ? ' · 📨 بھیج دیا' : '') + '</span>'
          + (x.mob || x.nm ? '<span class="aSub" style="display:block;color:#0f172a">✍️ فارم میں لکھا: <b dir="ltr">' + esc(x.mob || '') + '</b>' + (x.nm ? ' · ' + esc(x.nm) : '') + '</span>' : '')
          + ((x.idn || []).length ? '<span class="aSub" style="display:block;color:#0f172a">🆔 ' + x.idn.map(i => '<b>' + esc(i.id) + '</b> ' + esc(i.name || '') + (idRun(i.id) ? ' <b style="color:#15803d">— 🟢 یہ ID چل رہی ہے: ' + esc(idRun(i.id)) + '</b>' : '')).join('، ') + '</span>' : '')
          + ((x.alt || []).length ? '<span class="aSub" style="display:block;color:#7c3aed">🔁 اسی فون کی پرانی پہچان: <b dir="ltr">' + x.alt.map(esc).join('، ') + '</b></span>' : '')
          + (x.done ? '<span style="display:block;margin-top:4px;padding:6px 8px;border-radius:9px;background:#16a34a;color:#fff;font-weight:800">✅ دکان لائیو ہو گئی — «' + esc(x.done.shop || '') + '» · ' + ago(x.done.at) + '</span>' : failTxt(x.fail))
          + '</span><button class="aBtn grn" data-a="rpushq" data-v="' + esc(x.w) + '" style="flex:0 0 auto">✅ اس فون پر چالو</button></div>').join('')
        : '<div class="aSub" style="color:#b45309;margin-top:6px">⏳ ابھی کوئی فون انتظار میں نہیں — گاہک سبزی منڈی ایپ کھول کر رجسٹریشن صفحہ کھلا رکھے، پھر «🔄 تازہ کریں»</div>')
      + (hid ? '<div class="aSub" style="margin-top:4px">🕘 ' + hid + ' پرانے انتظار والے فون (3 گھنٹے سے زیادہ) چھپا دیے — گاہک دوبارہ رجسٹریشن صفحہ کھولے تو پھر نظر آئیں گے</div>' : '')
      + '<button class="aBtn" data-a="wlr" style="width:100%;margin-top:8px">🔄 تازہ کریں</button></div>'; }
  function rcHTML(){ let h = ''; if (!RC && APP === 'SM') return wlHTML();
    if (RC) {   /* HD2411TU174 (مالک کا حکم — گاہک کوئی کوڈ نہ لکھے): رجسٹریشن صفحے پر کھلے (انتظار والے) فون — ایک ٹچ سے دکان اسی فون پر */
      const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'ابھی' : m < 60 ? m + ' منٹ پہلے' : Math.round(m / 60) + ' گھنٹے پہلے'; };
      h += '<div class="aItem" style="background:#ecfdf5;border-color:#34d399"><b>📲 «' + esc(RC.shop || 'دکان') + '» کس فون پر چالو کریں؟</b><div class="aSub">گاہک سے کہیں: سبزی منڈی ایپ کھول کر رجسٹریشن والا صفحہ کھلا رکھیں — کچھ لکھنا نہیں۔ اس کے نارنجی ڈبے میں «📱 اس فون کی پہچان» کے 4 حروف پوچھیں، نیچے وہی حروف والا فون چنیں۔</div>'
        + (RC.live ? '<div style="margin:6px 0;padding:12px;border-radius:12px;background:#15803d;color:#fff;font-weight:900;font-size:18px;text-align:center;box-shadow:0 0 0 4px #bbf7d0">🎉 دکان لائیو ہو گئی!<br>«' + esc(RC.live.shop || RC.shop || '') + '» گاہک کے فون پر کھل گئی — ریکارڈ آ گیا' + ((RC.live.n || 0) > 0 ? '<br><span style="font-size:15px">📒 ' + RC.live.n + ' · 👥 ' + (RC.live.cu || 0) + ' گاہک · 🧾 ' + (RC.live.inv || 0) + ' بل</span>' : '') + '</div>'
          : RC.done ? '<div style="margin:6px 0;padding:8px;border-radius:10px;background:#16a34a;color:#fff;font-weight:800;text-align:center">✅ بھیج دیا — گاہک کے فون پر 15 سیکنڈ میں دکان پورے ریکارڈ کے ساتھ خود کھل جائے گی<br><span style="font-size:13px;font-weight:700">⏳ فون پر ریکارڈ آتے ہی یہیں «🎉 دکان لائیو ہو گئی» کی اطلاع آئے گی</span></div>' : '')
        + ((RC.list || []).length ? RC.list.map(x => '<div class="aRow" style="margin-top:7px;padding:6px;border:1px solid #a7f3d0;border-radius:10px;background:#fff;flex-wrap:nowrap"><b dir="ltr" title="گاہک کے نارنجی ڈبے میں یہی 4 حروف" style="flex:0 0 auto;margin-inline-end:8px;padding:2px 8px;border:2px dashed #b45309;border-radius:8px;background:#fffbeb;font:900 20px/1.3 Arial,sans-serif;letter-spacing:3px;color:#7c2d12">' + esc(String(x.w || '').slice(-4)) + '</b><span style="flex:1;min-width:0"><b>' + (x.match ? '✅ یہی فون (پہچان ملی) · ' : '') + esc(x.ua || 'فون') + '</b><span class="aSub" style="display:block">' + (x.live ? '🟢 ابھی کھلا ہے' : '⚪ ' + ago(x.ts)) + (x.sent ? ' · 📨 بھیج دیا' : '') + '</span>'
            + (x.mob || x.nm ? '<span class="aSub" style="display:block;color:#0f172a">✍️ فارم میں لکھا: <b dir="ltr">' + esc(x.mob || '') + '</b>' + (x.nm ? ' · ' + esc(x.nm) : '') + (x.mob && RC.m && x.mob.slice(-10) === String(RC.m).replace(/\D/g, '').slice(-10) ? ' <b style="color:#15803d">✅ دکان کا موبائل ملتا ہے</b>' : '') + '</span>' : '')
            + ((x.idn || []).length ? '<span class="aSub" style="display:block;color:#0f172a">🆔 ' + (x.idn || []).map(i => '<b>' + esc(i.id) + '</b> ' + esc(i.name || '') + ' <span dir="ltr">' + esc(i.mobile || '') + '</span>').join('، ') + '</span>' : '')
            + ((x.alt || []).length ? '<span class="aSub" style="display:block;color:#7c3aed">🔁 اسی فون کی پرانی پہچان: <b dir="ltr">' + (x.alt || []).map(esc).join('، ') + '</b> — ایک ہی فون ہے، کسی پر بھی بھیجیں، دکان خود نئی پہچان پر پہنچے گی</span>' : '')
            + (x.done ? '<span style="display:block;margin-top:4px;padding:6px 8px;border-radius:9px;background:#16a34a;color:#fff;font-weight:800">✅ دکان لائیو ہو گئی — «' + esc(x.done.shop || '') + '» اس فون پر کھل گئی، ریکارڈ آ گیا' + ((x.done.n || 0) > 0 ? ' (📒 ' + x.done.n + ': 👥 ' + (x.done.cu || 0) + ' گاہک · 🧾 ' + (x.done.inv || 0) + ' بل)' : ' (ریکارڈ ابھی آ رہا ہے)') + ' · ' + ago(x.done.at) + '</span>' : '')
            + (x.done ? '' : failTxt(x.fail))
            + '</span>'
            + '<button class="aBtn grn" data-a="rpush" data-v="' + esc(x.w) + '" style="flex:0 0 auto">✅ اس فون پر چالو</button></div>').join('')
          : '<div class="aSub" style="color:#b45309;margin-top:6px">⏳ ابھی کوئی فون انتظار میں نہیں — گاہک ایپ کھول کر رجسٹریشن صفحہ کھلا رکھے (نئی اپڈیٹ SM2411TU306 کے بعد)، پھر «🔄 تازہ کریں»</div>')
        + '<button class="aBtn" data-a="rwait" style="width:100%;margin-top:8px">🔄 تازہ کریں</button></div>';
    }
    return h;
  }
  function shopHTML(w){
    let h = '<h3 style="margin:8px 0 4px">🛟 دکان کی بحالی (ریکارڈ غائب ہو جائے تو)</h3>';
    const la = (AIDS || []).find(x => x.aio === w.aio), sh = (w.shops && w.shops.length ? w.shops : (la && la.shops) || []);
    h += sh.length ? shopRows(sh) : '<div class="aSub">اس ID پر ابھی دکان کا پتہ نہیں آیا (نئی اپڈیٹ کے بعد مالک کا فون کھلتے ہی آ جاتا ہے) — موبائل سے تلاش کریں:</div>';
    h += '<button class="aBtn" data-a="rpaste" style="width:100%;margin-top:6px;border-color:#b45309;color:#92400e">📋 دکان کا پیغام (موبائل + کوڈ) پیسٹ کریں — اسی سے فون پر چالو</button>';
    h += '<button class="aBtn" data-a="sfind" data-v="' + esc(w.mobile || (la && la.mobile) || '') + '" style="width:100%;margin-top:6px">🔎 اسی موبائل کی سب دکانیں تلاش کریں</button>';
    if (SFIND) h += SFIND.length ? shopRows(SFIND) : '<div class="aSub" style="color:#b91c1c">اس موبائل کی کوئی دکان سرور پر نہیں ملی — پرانا واٹس ایپ پیغام (موبائل + کوڈ) والا طریقہ استعمال کریں</div>';
    h += rcHTML();
    return h;
  }
  function say(t, ok) { MSG = t; OK = ok !== false; draw(); }

  /* ———— ڈیٹا ———— */
  /* ⚡ HD#556 (#974، مالک کا پکا حکم — «ٹیب دباتے ہی اسی ایپ کا ریکارڈ فوراً»): ہر ایپ کا آخری ریکارڈ یادداشت + اسی فون میں (`pbthd_pkc_<ایپ>`)؛
     ٹیب پر وہی فوراً، تازہ ریکارڈ پیچھے سے (سب درخواستیں ایک ساتھ، پہلے ایک ایک کر کے آتی تھیں)۔ جواب ہمیشہ اپنی ایپ کے خانے میں — دوسری ایپ کی سکرین پر کبھی نہیں */
  function wait() { try { document.getElementById('toast').style.zIndex = 9100; toast('⏳ ایک لمحہ — پہلا کام مکمل ہو رہا ہے'); } catch (x) {} }
  const KC = {}, KSEQ = {}; let ACT = false;   /* ACT: کوئی تبدیلی (حذف، پیکج) سرور پر جا رہی ہے — تب تک ٹیب نہ بدلے */
  function kcGet(ap) { if (!KC[ap]) { try { const o = JSON.parse(localStorage.getItem('pbthd_pkc_' + ap) || 'null'); if (o && Array.isArray(o.ents) && Array.isArray(o.aids)) KC[ap] = o; } catch (e) {} } return KC[ap] || null; }
  function kcPut(ap, o) { const n = Object.assign({}, kcGet(ap) || {}, o), t = JSON.stringify(n), was = KC[ap] ? JSON.stringify(KC[ap]) : ''; KC[ap] = n; if (t !== was && n.ents && n.aids) { try { localStorage.setItem('pbthd_pkc_' + ap, t); } catch (e) { try { localStorage.removeItem('pbthd_pkc_' + ap); } catch (x) {} } } return t !== was; }
  async function fetchApp(ap) {
    const ref = ap === 'MD' || ap === 'MA' || ap === 'SM';
    const [p, l, n, r] = await Promise.allSettled([call({ op: 'pkglist', app: ap }), call({ op: 'list', app: ap }), call({ op: 'aionew', app: ap }), ref ? call({ op: 'mdreflist', app: ap }) : null]);
    const o = {}, bad = [p, l, n].find(x => x.status === 'rejected');
    if (p.status === 'fulfilled') o.pk = p.value.list || p.value.packages || p.value.pkgs || p.value.items || [];
    if (l.status === 'fulfilled') o.ents = l.value.list || [];
    if (n.status === 'fulfilled') { o.aids = n.value.list || []; o.pay = n.value.pay || null; }
    if (r.status === 'fulfilled' && r.value) o.refl = r.value.list || [];
    return { o, err: bad ? '⚠️ ' + bad.reason.message : '' };
  }
  function useApp(c) {   /* ایک ایپ کا ریکارڈ سکرین والے متغیروں میں */
    if (c.pk) { const arr = PK = c.pk; try { localStorage.setItem(pkKey(), JSON.stringify(arr)); } catch (e) {}
      /* HD#517 (مالک کا حکم): مکتبہ کے نئے ریٹ (1,500 / 2,800 / 5,000) — فون میں پہلے سے لکھی پرانی قیمت پر ایک ہی بار؛ بعد میں جو آپ بدلیں وہی رہے */
      if (APP === 'MA' && !PRICE._ma191 && arr.some(p => p.id === 'ma-3m' && p.price)) { ['ma-3m', 'ma-6m', 'ma-1y'].forEach(id => { const q = arr.find(p => p.id === id); if (q && q.price) PRICE[id] = String(q.price); }); savePrice('_ma191', '1'); }
      arr.forEach(p => { if (p.price && !PRICE[p.id]) PRICE[p.id] = String(p.price); }); }   /* HD2211SU163: سبزی منڈی کے پیکجوں کی پہلی قیمت سرور سے (پرانے ریٹ)؛ بدلیں تو آپ کی والی */
    if (c.ents) ENTS = c.ents.slice();
    if (c.aids) { AIDS = fmOnly(c.aids.map(a => Object.assign({}, a))); PAYACC = c.pay || null; buildGroups(); }
    REFL = REFAPP() ? (c.refl || REFL || []) : null;   /* 🤝 HD#481 */
    if (c.ents && c.aids && FILAUTO) { try { calc(); FIL = AIDS.some(a => bucket(ST[a.aio]) === 'act') ? 'act' : 'su'; } catch (e) {} FILAUTO = false; }   /* HD2611TH193: چلتا پیکج نہ ہو تو خالی ڈبے کی جگہ سائن اپ */
  }
  async function loadAll() {   /* واپسی: کچھ بدلا یا نہیں */
    const ap = APP, q = KSEQ[ap] = (KSEQ[ap] || 0) + 1, { o, err } = await fetchApp(ap);
    if (KSEQ[ap] !== q) return false;   /* اس سے نئی درخواست چل پڑی — پرانا جواب نئے پر نہ چڑھے */
    const ch = kcPut(ap, o); if (APP !== ap) return false;
    useApp(o);
    if (err) { MSG = err + (AIDS.length ? ' (فون میں محفوظ ریکارڈ دکھا رہا ہوں)' : ''); OK = false; } else if (!SEL && /^⚠️/.test(MSG)) MSG = '';
    if (!err) rqPop();
    return ch || !!err;
  }
  /* ایپ کھولنا / ٹیب بدلنا: محفوظ ریکارڈ فوراً، پھر پیچھے سے تازہ؛ پہلی ایپ آ جائے تو باقی ایپس بھی پہلے سے منگوا لیں */
  function showApp() {
    const ap = APP, c = kcGet(ap), on = () => APP === ap && document.getElementById('aiOv');
    ENTS = []; AIDS = []; REFL = null; PAYACC = null; if (c) useApp(c);
    BUSY = !(c && c.ents && c.aids); const first = BUSY; draw();
    loadAll().catch(() => false).then(ch => {
      if (!on()) return; if (first) BUSY = false;
      const ae = document.activeElement, typing = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) && ae.id !== 'aiQ' && ae.closest('#aiOv');
      if (first || (ch && !BUSY && !typing)) draw();
      if (!TKBUSY) (async () => { for (const [k] of TABS) { if (k === 'MCS' || k === ap || kcGet(k) || (window.PBT_TAB_ARC && window.PBT_TAB_ARC(k)) || !on()) continue; const q = KSEQ[k] || 0, r = await fetchApp(k); if (q === (KSEQ[k] || 0)) kcPut(k, r.o); } })().catch(() => {});
    });
  }

  /* اس بندے (ID) سے جڑے سب پیکج: چابی AIO ID / جی میل / موبائل، نوٹ میں ID یا نمبر، یا اسی ID والے فون نے جوڑا ہو */
  const TXC = new WeakMap();
  function related(a, devs) {
    const aio = a.aio, gm = String(a.gmail || '').toLowerCase().trim(), mb = m10(a.mobile), ds = (devs || []).filter(Boolean);
    return ENTS.filter(e => {
      const ks = e.keys || [], X = TXC.get(e) || (TXC.set(e, { u: ((e.note || '') + ' ' + (e.label || '')).toUpperCase() }), TXC.get(e)); if (X.d === undefined) X.d = X.u.replace(/\D/g, '');
      if (ks.includes('a:' + aio)) return true;
      if (gm && ks.includes('g:' + gm)) return true;
      if (mb && ks.some(k => k.startsWith('p:') && m10(k.slice(2)) === mb)) return true;
      if (X.u.includes(aio)) return true;
      if (mb && X.d.includes(mb)) return true;
      if (ds.length && (e.claims || []).some(c => ds.includes(c.dev))) return true;
      return false;
    });
  }
  function stOne(e) {
    if (e.revoked) return { k: 'rev', ent: e, exp: e.exp };
    if (e.life) return { k: 'life', ent: e };
    if ((e.exp || 0) > Date.now()) return { k: 'act', ent: e, exp: e.exp, left: dayLeft(e.exp) };
    if ((e.exp || 0) > 0) return { k: 'exp', ent: e, exp: e.exp };
    return null;   /* ایسا کوڈ جو ابھی استعمال ہی نہیں ہوا */
  }
  function best(list) {
    const ss = list.map(stOne).filter(Boolean), g = k => ss.filter(s => s.k === k);
    return g('life')[0] || g('act').sort((p, q) => q.exp - p.exp)[0] || g('rev')[0] || g('exp').sort((p, q) => q.exp - p.exp)[0] || null;
  }
  function trial(a) {
    /* HD2611TH189 (مالک کا حکم — فروٹ منڈی / صدام): ایپ میں پہلے سے چلتا پیکج (پرانا کوڈ) — ایپ اپنی آخری تاریخ (`exp0`) بھیجتی ہے؛ ہیلپ ڈیسک کا پیکج لگنے تک وہی دن باقی دکھیں */
    if ((APP === 'FM' || APP === 'SM') && (a.exp0 || 0) > 0) {   /* HD0412FR295: سبزی منڈی کا اپنا (پرانا کوڈ) پیکج بھی */
      const l0 = dayLeft(a.exp0); return l0 > 0 ? { k: 'app', left: l0, exp: a.exp0 } : { k: 'tend', exp: a.exp0 }; }
    if (APP === 'MD') { const p = pxOf(a.aio); if (p) return { k: 'app', left: dayLeft(p.exp), exp: p.exp }; }   /* MD#293 */
    /* HD0212WE263 (مالک کا حکم): سبزی منڈی کا ٹرائل موبائل نمبر پر — اسی نمبر کی سب سے پہلی ID سے (ایپ / سرور بھی یہی گنتے ہیں)؛ نئی ID سے نیا ٹرائل نہیں */
    let made = a.made || 0;
    if (APP === 'SM') { const m = String(a.mobile || '').replace(/\D/g, '').slice(-10); if (m.length === 10) (AIDS || []).forEach(x => { if (x && x.made > 1.7e12 && String(x.mobile || '').replace(/\D/g, '').slice(-10) === m) made = Math.min(made || x.made, x.made); }); }
    const end = made + TD() * 864e5, left = dayLeft(end); return left > 0 ? { k: 'trial', left, exp: end } : { k: 'tend', exp: end }; }
  const actAt = e => { const h = (e.hist || [])[(e.hist || []).length - 1]; return (h && h.at) || e.usedAt || e.redeemed || e.at || 0; };
  const live = s => !!s && (s.k === 'act' || s.k === 'life' || s.k === 'app');   /* HD2611TH189: فروٹ منڈی کا ایپ والا پرانا پیکج بھی چالو */
  function chip(s) {
    switch (s.k) {
      case 'life': return ['u', '✅ ♾️ لائف ٹائم'];
      case 'act': return [s.left <= 3 ? 'r' : 'u', (s.left <= 3 ? '⚠️ ' : '✅ ') + s.left + ' دن باقی'];   /* HD2211SU163: 15 دن سے کم پیلا، 7 سے کم لال */
      case 'rev': return ['r', '⛔ معطل'];
      case 'exp': return ['d', '⌛ ختم ' + dmy(s.exp)];
      case 'trial': return ['t', '🎁 ٹرائل ' + s.left + ' دن باقی'];
      case 'app': return [s.left <= 3 ? 'r' : 'u', (s.left <= 3 ? '⚠️ ' : '✅ ') + s.left + ' دن باقی (ایپ میں پرانا پیکج)'];
      default: return s.extra ? ['d', '🗂️ فالتو — ٹرائل ختم'] : ['r', '🚫 ٹرائل ختم'];
    }
  }
  /* ایک ہی بندے (وہی موبائل یا وہی جی میل) کی IDs کا گروپ — نئی ID سب سے پہلے */
  function buildGroups() {
    const par = {}, seen = {}, find = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    AIDS.forEach(a => { par[a.aio] = a.aio; });
    AIDS.forEach(a => {
      const ks = []; if (m10(a.mobile).length >= 7) ks.push('m' + m10(a.mobile)); const g = String(a.gmail || '').toLowerCase().trim(); if (g) ks.push('g' + g);
      ks.forEach(k => { if (seen[k]) { par[find(a.aio)] = find(seen[k]); } else seen[k] = a.aio; });
    });
    const by = {}, order = [];
    AIDS.forEach(a => { const r = find(a.aio); if (!by[r]) { by[r] = []; order.push(r); } by[r].push(a); });
    GRP = {}; const out = [];
    order.forEach(r => { const g = by[r].slice().sort((p, q) => (q.made || 0) - (p.made || 0)); g.forEach(x => { GRP[x.aio] = g; out.push(x); }); });
    AIDS = out;
  }
  const ownEnts = aio => ENTS.filter(e => (e.keys || []).includes('a:' + aio));
  /* ایک ID کی کیفیت — فہرست اور تفصیل دونوں یہی استعمال کرتی ہیں:
     ۱) اسی ID کا اپنا پیکج  ۲) بندے کا پیکج (جی میل / موبائل کی چابی) — اس بندے کی ایک ہی ID پر گنا جاتا ہے (جس کا اپنا پیکج نہ ہو تو سب سے نئی ID)  ۳) ٹرائل (ID بننے سے ۷ دن) / ٹرائل ختم؛
     باقی IDs جب کہ بندے کا پیکج کہیں اور چل رہا ہو → «فالتو» */
  function idState(a, dev) {
    const mine = ENTS.filter(e => (e.keys || []).includes('a:' + a.aio) || (dev && (e.claims || []).some(c => c.dev === dev)));
    const s = best(mine); if (s) return s;
    const g = GRP[a.aio] || [a], pk = best(related(a));
    const sib = g.filter(x => x.aio !== a.aio).map(x => best(ownEnts(x.aio)));
    if (pk && !sib.some(Boolean) && g[0].aio === a.aio) return Object.assign({}, pk, { via: 'person' });
    const t = trial(a); if (sib.some(live) || live(pk)) t.extra = true;
    return t;
  }
  const waNum = m => { const d = String(m || '').replace(/\D/g, ''); return d.startsWith('92') ? d : d.startsWith('0') ? '92' + d.slice(1) : d.length === 10 ? '92' + d : d; };
  /* HD0512SA312 (#550): واٹس ایپ پیغام — اسی بندے کی چیٹ (نمبر کے ساتھ)، اور ہر بار چنیں: واٹس ایپ / واٹس ایپ بزنس */
  /* HD#563 (مالک کا حکم): کاروباری یا عام واٹس ایپ ہر جگہ خود چنیں — ڈبہ ہر پوسٹر کے اوپر کھلے (پہلے پیچھے چھپ جاتا تھا)؛ `pk` دیں تو بغیر پوچھے وہی؛ نمبر نہ ہو تو بھی */
  let WEBGO = false;   /* waGo کا اپنا عام لنک — نیچے والی پکڑ سے باہر */
  function waGo(n, text, pk0) {
    n = String(n || '').replace(/\D/g, '');
    const enc = encodeURIComponent(text || ''), web = 'https://wa.me/' + n + '?text=' + enc;
    const goWeb = () => { WEBGO = true; try { window.open(web, '_blank'); } catch (e) {} WEBGO = false; };
    if (!/Android/i.test(navigator.userAgent || '')) { goWeb(); return; }
    const old = document.getElementById('aWaPick'); if (old) old.remove();
    const intent = pk => 'intent://send?' + (n ? 'phone=' + n + '&' : '') + 'text=' + enc + '#Intent;scheme=whatsapp;package=' + pk + ';S.browser_fallback_url=' + encodeURIComponent(web) + ';end';
    if (pk0) { try { location.href = intent(pk0); } catch (e) {} return; }
    const o = document.createElement('div'); o.id = 'aWaPick';
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;direction:rtl';
    const bs = 'display:block;width:100%;border:0;border-radius:14px;padding:13px;font-size:17px;font-weight:800;margin-top:9px;color:#fff;';
    o.innerHTML = '<div style="background:#fff;width:100%;max-width:520px;border-radius:20px 20px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));text-align:center">'
      + '<div style="font-size:17px;font-weight:800">💬 کس واٹس ایپ میں پیغام کھولیں؟</div><div style="color:#64748b;font-size:14px;margin-top:4px;direction:ltr">' + (n ? '+' + n : '') + '</div>'
      + '<button data-wp="com.whatsapp.w4b" style="' + bs + 'background:#0f766e">💼 واٹس ایپ بزنس</button>'
      + '<button data-wp="com.whatsapp" style="' + bs + 'background:#16a34a">💬 عام واٹس ایپ</button>'
      + '<button data-wp="web" style="' + bs + 'background:#e2e8f0;color:#0f172a;font-weight:700">🌐 عام لنک (براؤزر)</button>'
      + '<button data-wp="" style="' + bs + 'background:#fff;color:#64748b;font-weight:600">✕ بند کریں</button></div>';
    o.addEventListener('click', e => {
      const b = e.target.closest('[data-wp]'); if (!b && e.target !== o) return;
      const pk = b ? b.dataset.wp : ''; o.remove(); if (!pk) return;
      try { if (pk === 'web') goWeb(); else location.href = intent(pk); } catch (er) {}
    });
    document.body.appendChild(o);
  }
  /* مالک کے فون پر ہیلپ ڈیسک کا ہر واٹس ایپ لنک اسی ڈبے سے (گاہک کے فون پر ویسا ہی)۔ `data-wd` والا لنک (Promo، اپنی پسند پہلے سے) نہیں */
  const waUrl = u => { const m = /^https:\/\/wa\.me\/(\d*)(?:\?text=([^&]*))?$/.exec(String(u || '')); if (!m || !/Android/i.test(navigator.userAgent || '')) return null; try { return window.Store && Store.isOwner && Store.isOwner() ? [m[1], decodeURIComponent(m[2] || '')] : null; } catch (e) { return null; } };
  { const op = window.open; window.open = function (u) { const w = WEBGO ? null : waUrl(u); if (w) { waGo(w[0], w[1]); return null; } return op.apply(window, arguments); }; }
  const waTap = cap => e => { const a = e.target && e.target.closest && e.target.closest('a[href^="https://wa.me/"]'); if (!a || a.dataset.wd || e.defaultPrevented || a.hasAttribute('onclick') !== cap) return; const w = waUrl(a.getAttribute('href')); if (w) { e.preventDefault(); waGo(w[0], w[1]); } };
  document.addEventListener('click', waTap(true), true);   /* جن لنکس کا اپنا onclick (stopPropagation) ہے وہ یہیں پکڑے جائیں */
  document.addEventListener('click', waTap(false));
  window.PBTWaGo = waGo;   /* HD#353 (#635): remindfix.js پوسٹر بھیجتے وقت سیدھی اسی نمبر کی چیٹ کھولنے کے لیے */
  function trialMsg(a) {
    const t = a && a.made ? trial(a) : null;
    if (APP === 'MD') return t && t.k === 'trial'
      ? ['السلام علیکم' + (a.name ? ' ' + a.name : '') + '! 🌹', '', 'امید ہے مدرسہ سافٹ ویئر (جامعہ مینجمنٹ) آپ کو پسند آ رہا ہے۔ کوئی مشورہ یا مشکل ہو تو ضرور بتائیں۔', '', '⏳ آپ کے مفت ٹرائل کے ' + t.left + ' دن باقی ہیں۔', '📦 پیکج: 3 مہینے 1,500 روپے، 6 مہینے 2,800 روپے، سال 5,000 روپے — ہر پیکج میں دو موبائل (مہتمم + استاد) اور والدین کا لنک شامل۔',
        '🤝 اپنا پہلا پیکج لینے کے بعد دوسرے مدرسوں کو دعوت دیں: ہر مدرسے کے پہلے پیکج پر آپ کو 30 دن مفت۔', 'پیکج لگوانا ہو تو اسی پیغام کا جواب دیں — آپ کی MD ID پر لگ جائے گا، کوئی کوڈ نہیں۔', '', 'جزاک اللہ 🙏'].join('\n')
      : ['السلام علیکم' + (a && a.name ? ' ' + a.name : '') + '! 🌹', '', 'مدرسہ سافٹ ویئر کا آپ کا مفت ٹرائل ختم ہو چکا ہے۔', '📦 پیکج: 3 مہینے 1,500 روپے، 6 مہینے 2,800 روپے، سال 5,000 روپے — ہر پیکج میں دو موبائل (مہتمم + استاد) اور والدین کا لنک شامل۔',
        '🤝 اپنا پہلا پیکج لینے کے بعد دوسرے مدرسوں کو دعوت دیں: ہر مدرسے کے پہلے پیکج پر آپ کو 30 دن مفت۔', 'جاری رکھنے کے لیے اسی پیغام کا جواب دیں — آپ کی MD ID پر پیکج لگ جائے گا اور ایپ خود چالو ہو جائے گی۔', '', 'جزاک اللہ 🙏'].join('\n');
    if (APP === 'MA') return t && t.k === 'trial'
      ? ['السلام علیکم' + (a.name ? ' ' + a.name + ' صاحب' : '') + '! 🌹', '', 'امید ہے میرا مکتبہ ایپ آپ کو پسند آ رہی ہے۔ کوئی مشورہ یا مشکل ہو تو ضرور بتائیں۔', '', '⏳ آپ کے مفت ٹرائل کے ' + t.left + ' دن باقی ہیں۔', 'ایپ لگاتار چلانے کے لیے پیکج لگوانا ہو تو اسی پیغام کا جواب دیں — آپ کی MA ID پر پیکج لگا دیا جائے گا، کوئی کوڈ نہیں۔', '', 'جزاک اللہ 🙏'].join('\n')
      : ['السلام علیکم' + (a && a.name ? ' ' + a.name + ' صاحب' : '') + '! 🌹', '', 'میرا مکتبہ ایپ کا آپ کا مفت ٹرائل ختم ہو چکا ہے۔', 'ایپ جاری رکھنے کے لیے پیکج لگوائیں — اسی پیغام کا جواب دیں، آپ کی MA ID پر پیکج لگا دیا جائے گا اور ایپ خود چالو ہو جائے گی۔', '', 'جزاک اللہ 🙏'].join('\n');
    if (APP === 'SM') return t && t.k === 'trial'
      ? ['السلام علیکم' + (a.name ? ' ' + a.name + ' صاحب' : '') + '! 🌹', '', 'امید ہے سبزی منڈی ایپ آپ کو پسند آ رہی ہے۔ کوئی مشورہ یا مشکل ہو تو ضرور بتائیں۔', '', '⏳ آپ کے مفت ٹرائل کے ' + t.left + ' دن باقی ہیں۔', 'ایپ لگاتار چلانے کے لیے پیکج لگوانا ہو تو اسی پیغام کا جواب دیں — آپ کی SM ID پر پیکج لگا دیا جائے گا، کوئی کوڈ نہیں۔', '', 'جزاک اللہ 🙏'].join('\n')
      : ['السلام علیکم' + (a && a.name ? ' ' + a.name + ' صاحب' : '') + '! 🌹', '', 'سبزی منڈی ایپ کا آپ کا مفت ٹرائل ختم ہو چکا ہے۔', 'ایپ جاری رکھنے کے لیے پیکج لگوائیں — اسی پیغام کا جواب دیں، آپ کی SM ID پر پیکج لگا دیا جائے گا اور ایپ خود چالو ہو جائے گی۔', '', 'جزاک اللہ 🙏'].join('\n');
    if (t && t.k === 'trial') {   /* ٹرائل چل رہا ہے — فیڈبیک + پیکج کی دعوت */
      return ['Hello' + (a.name ? ' ' + a.name : '') + '! 👋', '', 'We hope you are enjoying ' + PNM() + '.',
        'Please let us know if you have any new ideas or suggestions — we would love to hear from you.', '',
        'Your free trial has ' + t.left + ' day' + (t.left === 1 ? '' : 's') + ' left.',
        'If you would like to activate a subscription package to use ' + PNM() + ' seamlessly and continuously, we are happy to help.', '', 'Thank you! 🙏'].join('\n');
    }
    return ['Hello' + (a && a.name ? ' ' + a.name : '') + '! 👋', '', 'Welcome to the new horizon of digital business with ' + PNM() + '.',
      'Your free trial has ended. To continue your smooth ' + PNM() + ' experience, please select a package from the Google Play Store and keep using it continuously.', '', 'Thank you! 🙏'].join('\n');
  }

  /* ———— ایک ID کی تفصیل ———— */
  async function loadDetail(aio) {
    const r = await call({ op: 'aiolook', aio });
    const others = r.others || [];
    const ds = await Promise.all(others.slice(0, 6).map(o => call({ op: 'aiolook', aio: o.aio }).then(x => x.who.dev).catch(() => '')));
    others.forEach((o, i) => { o.dev = ds[i] || ''; });
    SEL = { who: r.who, ent: r.ent, others, staff: r.staff || [], devmap: {} };
    if (r.who && r.who.want && r.who.want.pkg && PK.some(x => x.id === r.who.want.pkg) && !APK) { APK = r.who.want.pkg; SHOWPK = true; }
    try {   /* HD2111SA144: پیکج پر جڑے فونز کے نام / موبائل / ID */
      const devs = []; related({ aio: r.who.aio, gmail: r.who.gmail, mobile: r.who.mobile }, [r.who.dev]).forEach(x => (Array.isArray(x.claims) ? x.claims : []).forEach(c => { if (c && c.dev && devs.indexOf(c.dev) < 0) devs.push(c.dev); }));
      if (devs.length) { const r2 = await call({ op: 'aiolook', aio, devs }); SEL.devmap = r2.devmap || {}; }
    } catch (e) {}
    if (APP === 'SM' && r.who && r.who.mobile) { try { const t = await call({ op: 'smtrialget', mob: r.who.mobile }); if (t && t.ok) SEL.trial = t; } catch (e) {} }   /* HD2411TU183 */
  }
  async function pick(aio, keep) { FMM = false; SFIND = null; RC = null; DROPON = false;
    BUSY = true; SHARE = ''; if (!keep) { RES = null; APK = ''; SHOWPK = false; } draw();
    try { await loadDetail(aio); MSG = ''; } catch (e) { SEL = null; MSG = '⚠️ ' + e.message; OK = false; }
    finally { BUSY = false; draw(); const o = document.getElementById('aiOv'); if (o) o.scrollTo({ top: 0, behavior: 'smooth' }); }
  }
  function howMade(w, others) {
    const same = others.filter(o => o.dev && o.dev === w.dev), diff = others.filter(o => o.dev && o.dev !== w.dev), unk = others.filter(o => !o.dev);
    const L = ['🗓️ بنی: ' + dmy(w.made) + ' ' + hm(w.made) + (w.app ? ' · ایپ: ' + esc(w.app) : '')];
    { const u0 = (AIDS.find(x => x.aio === w.aio) || {}).upd || 0; if (u0 > (w.made || 0) + 6e4) L.push('🔄 ایپ آخری بار کھلی (سرور سے رابطہ): <b>' + dmy(u0) + ' ' + hm(u0) + '</b>'); else if (APP === 'SM' || APP === 'FM') L.push('🔄 بننے کے بعد ایپ نے ابھی سرور سے دوبارہ رابطہ نہیں کیا (نئی اپڈیٹ کے بعد ہر 6 گھنٹے)'); }   /* HD0412FR295 */
    if (w.replacedBy) L.push('🔁 نیا فون: اس کی جگہ نئی ID <b>' + esc(w.replacedBy) + '</b> بنی');
    if (!others.length) L.push('1️⃣ اس موبائل / جی میل کی یہی پہلی اور واحد ID ہے');
    if (same.length) L.push('📱 اسی فون پر ' + same.length + ' اور ID بھی بنی — ایپ صاف کی یا دوبارہ انسٹال کی گئی');
    if (diff.length) L.push('📲 اسی موبائل / جی میل سے ' + diff.length + ' ID دوسرے فون پر بنی');
    if (unk.length) L.push('❔ ' + unk.length + ' ID کے فون کی پہچان نہیں ملی');
    return L.join('<br>');
  }
  function runOn(e, devMap) {
    return (e.claims || []).map(c => (devMap[c.dev] ? '<b data-a="pick" data-v="' + esc(devMap[c.dev]) + '" style="color:#0e7490;text-decoration:underline;cursor:pointer">' + esc(devMap[c.dev]) + '</b>' : '📱 دوسرا فون') + ' (' + dmy(c.at) + ')').join('، ') || 'ابھی کسی فون پر جڑا نہیں';
  }
  function bannerHTML(w, own, rel, devMap) {
    const a = { aio: w.aio, made: w.made, mobile: w.mobile, gmail: w.gmail, name: w.name, exp0: w.exp0 || 0 };
    let s = own ? stOne(own) : null;
    if (!s) s = idState(a, w.dev);
    const own1 = !!(own && stOne(own)), e = s.ent, rows = [];
    let cls = 'u', head = '', btn = '';
    if (s.k === 'life' || s.k === 'act' || s.k === 'exp' || s.k === 'rev') {
      const nm = esc(e.pkgName || (e.life ? 'لائف ٹائم' : 'پیکج')), at = actAt(e);
      if (s.k === 'rev') { cls = 'r'; head = '⛔ اس ID کا پیکج معطل ہے'; }
      else if (s.k === 'exp') { cls = 'd'; head = '⌛ پیکج ختم ہو چکا'; }
      else { cls = 'u'; head = '✅ پیکج چل رہا ہے'; }
      if (s.k === 'exp' || s.k === 'act') btn = '<div class="aRow" style="margin-top:8px"><button class="aBtn grn" data-a="trialmsg" data-v="' + esc(w.aio) + '">' + REMT + '</button></div>';
      rows.push('📦 پیکج: <b>' + nm + '</b> · 📱 ' + (e.devices || 1) + ' فون');
      rows.push('📅 ایکٹیویٹ ہوا: <b>' + dmy(at) + '</b>' + (at ? ' ' + hm(at) : ''));
      if (e.life) rows.push('♾️ ایکسپائری: <b>لائف ٹائم</b>');
      else rows.push('⏳ ایکسپائری: <b>' + dmy(e.exp) + '</b> · ' + (s.k === 'act' ? 'باقی <b>' + s.left + ' دن</b>' : 'ختم ہوئے <b>' + Math.abs(dayLeft(e.exp)) + ' دن</b> ہو گئے'));
      if (!own1) rows.push('ℹ️ یہ پیکج اس بندے کی جی میل / موبائل کی چابی سے ہے');
    } else if (s.k === 'app') {
      cls = s.left <= 3 ? 'r' : 'u'; head = '✅ ایپ میں پرانا پیکج چل رہا ہے — ' + s.left + ' دن باقی';
      rows.push('⏳ ایکسپائری: <b>' + dmy(s.exp) + '</b> · باقی <b>' + s.left + ' دن</b> <small>(ایپ کا اپنا پرانا کوڈ والا پیکج — یہاں سے نیا پیکج لگائیں تو آگے سے جڑے گا، پرانا کم نہیں ہو گا)</small>');
      rows.push('📥 ' + IDN() + ' بنی: <b>' + dmy(w.made) + '</b>');
      btn = '<div class="aRow" style="margin-top:8px"><button class="aBtn grn" data-a="trialmsg" data-v="' + esc(w.aio) + '">' + REMT + '</button></div>';
    } else if (s.k === 'trial') {
      cls = 't'; head = '🎁 ٹرائل چل رہا ہے — ' + s.left + ' دن باقی';
      rows.push('📥 ڈاؤن لوڈ (ID بنی): <b>' + dmy(w.made) + '</b> · ٹرائل ختم ہو گا: <b>' + dmy(s.exp) + '</b> <small>(ٹرائل ' + TD() + ' دن)</small>');
      btn = '<div class="aRow" style="margin-top:8px"><button class="aBtn grn" data-a="trialmsg" data-v="' + esc(w.aio) + '">💬 ٹرائل کا پیغام بنائیں</button><button class="aBtn grn" data-a="welcomemsg" data-v="' + esc(w.aio) + '">🎉 خوش آمدید پوسٹر</button>' + (fuKind(s) === 'soon' ? '<button class="aBtn grn" data-a="fuwa" data-v="' + esc(w.aio) + '">💌 سبسکرائب کی دعوت (واٹس ایپ)</button>' : '') + '</div>';
    } else if (s.extra) {
      cls = 'd'; head = '🗂️ فالتو ID — اس بندے کا پیکج دوسری ID پر چل رہا ہے';
      rows.push('📥 ڈاؤن لوڈ: <b>' + dmy(w.made) + '</b> · ٹرائل ختم ہوا: <b>' + dmy(s.exp) + '</b>');
      btn = '<div class="aRow" style="margin-top:8px"><button class="aBtn red" data-a="adel" data-v="' + esc(w.aio) + '">🗑️ یہ فالتو ID ہٹائیں</button></div>';
    } else {
      cls = 'r'; head = '🚫 ٹرائل ختم — پیکج نہیں';
      rows.push('📥 ڈاؤن لوڈ: <b>' + dmy(w.made) + '</b> · ٹرائل ختم ہوا: <b>' + dmy(s.exp) + '</b>');
      btn = '<div class="aRow" style="margin-top:8px"><button class="aBtn grn" data-a="trialmsg" data-v="' + esc(w.aio) + '">💬 واٹس ایپ پر پیغام</button><button class="aBtn grn" data-a="welcomemsg" data-v="' + esc(w.aio) + '">🎉 خوش آمدید پوسٹر</button>' + (fuKind(s) === 'gone' ? '<button class="aBtn grn" data-a="fuwa" data-v="' + esc(w.aio) + '">💌 سبسکرائب کی دعوت (واٹس ایپ)</button>' : '') + '<button class="aBtn red" data-a="adel" data-v="' + esc(w.aio) + '">🗑️ ہٹائیں</button></div>';
    }
    return '<div class="aBan ' + cls + '"><b class="big">' + head + '</b>' + rows.join('<br>') + btn + '</div>';
  }

  function aioMsg(w, e) {
    if (!w || !e) return '';
    const h = (e.hist || [])[(e.hist || []).length - 1] || {};
    if (APP === 'MD') return ['✅ مدرسہ سافٹ ویئر — آپ کا پیکج چالو ہو گیا', '', '🕌 ' + (w.name || e.name || ''), '🆔 MD ID: ' + w.aio, w.mobile ? '📱 موبائل: ' + aPh(w.mobile) : '', '📦 پیکج: ' + (h.pkg || e.pkgName || ''), '📅 شروع: ' + dmy(h.at || Date.now()), e.life ? '♾️ لائف ٹائم' : '⏳ ختم: ' + dmy(e.exp), e.revoked ? '⛔ معطل' : '', '', 'اپنے فون پر مدرسہ ایپ کھولیں — پیکج خود لگ جائے گا، کوئی کوڈ نہیں۔'].filter((x, i) => x || i === 1 || i === 9).join('\n') + refTail(w);
    if (APP === 'MA') return ['✅ میرا مکتبہ — آپ کا پیکج چالو ہو گیا', '', '👤 نام: ' + (w.name || e.name || ''), '🆔 MA ID: ' + w.aio, w.mobile ? '📱 موبائل: ' + aPh(w.mobile) : '', w.district ? '📍 ضلع: ' + w.district : '', '📦 پیکج: ' + (h.pkg || e.pkgName || ''), '📅 شروع: ' + dmy(h.at || Date.now()), e.life ? '♾️ لائف ٹائم' : '⏳ ختم: ' + dmy(e.exp), e.revoked ? '⛔ معطل' : '', '', 'اپنے فون پر میرا مکتبہ ایپ کھولیں — پیکج خود لگ جائے گا، کوئی کوڈ نہیں۔'].filter((x, i) => x || i === 1 || i === 10).join('\n') + refTail(w);
    if (APP === 'SM' || APP === 'FM') {   /* HD0212WE276 (مالک کا حکم): فروٹ منڈی بھی اردو میں؛ رعایت ہو تو اصل قیمت / رعایت / وصول */
      const nm = APP === 'FM' ? 'فروٹ منڈی' : 'سبزی منڈی', fN = Number(String(h.full || '').replace(/[^0-9]/g, '')) || 0, pN = Number(String(h.price || '').replace(/[^0-9]/g, '')) || 0;
      const money = fN > pN && pN > 0 ? ['💰 اصل قیمت: Rs ' + fN.toLocaleString('en-US'), '🎁 آپ کے لیے رعایت: Rs ' + (fN - pN).toLocaleString('en-US'), '✅ آپ سے وصول: Rs ' + pN.toLocaleString('en-US')] : pN > 0 ? ['✅ وصول: Rs ' + pN.toLocaleString('en-US')] : [];
      const body = ['👤 نام: ' + (w.name || e.name || ''), '🆔 ' + APP + ' ID: ' + w.aio, w.mobile ? '📱 موبائل: ' + aPh(w.mobile) : '', '📦 پیکج: ' + (h.pkg || e.pkgName || ''), '📅 شروع: ' + dmy(h.at || Date.now()), e.life ? '♾️ لائف ٹائم' : '⏳ ختم: ' + dmy(e.exp)].concat(money, [e.revoked ? '⛔ معطل' : '']).filter(Boolean);
      return ['✅ ' + nm + ' — آپ کا پیکج چالو ہو گیا', ''].concat(body, ['', 'اپنے فون پر ' + nm + ' ایپ کھولیں — پیکج خود لگ جائے گا، کوئی کوڈ نہیں۔ شکریہ 🌹']).join('\n') + refTail(w);
    }
    const L1 = ['✅ ' + PNM() + ' — package activated', '', '👤 Name: ' + (w.name || e.name || ''), '🆔 ' + IDN() + ': ' + w.aio];
    if (w.mobile) L1.push('📱 Mobile: ' + aPh(w.mobile)); if (w.gmail) L1.push('✉️ Gmail: ' + w.gmail);
    L1.push('📦 Package: ' + (h.pkg || e.pkgName || ''), '📅 Activated on: ' + dmy(h.at || Date.now()), e.life ? '♾️ Valid: Lifetime' : '⏳ Valid till: ' + dmy(e.exp), '📱 Total phones: ' + (e.devices || 1));
    if (e.revoked) L1.push('⛔ Status: Suspended');
    L1.push('', 'Open ' + PNM() + ' on your phone — it turns on by itself (no code needed).');
    return L1.join('\n');
  }

  function resHTML() {
    if (!RES) return '';
    const c = ['#16a34a', '#f59e0b', '#2563eb', '#dc2626', '#a855f7'];
    const conf = Array.from({ length: 16 }, (_, i) => '<i style="left:' + (4 + i * 6) + '%;background:' + c[i % 5] + ';animation-delay:' + (i % 6) * 0.12 + 's"></i>').join('');
    return '<div class="aRes">' + conf + '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30"/><path d="M18 33 l9 9 l19 -20"/></svg><b class="big">' + esc(RES.title) + '</b>' + RES.lines.map(l => '<div>' + l + '</div>').join('') + '</div>';
  }
  function makeRes(title, r, extraLine) {
    if (!r || !r.ent) { RES = null; return; }
    const e = r.ent, w = r.who, at = actAt(e), left = e.life ? 0 : dayLeft(e.exp);
    RES = { title, lines: ['🆔 <b>' + esc(w.aio) + '</b> · ' + esc(w.name || ''), '📦 ' + esc(e.pkgName || ''), '📅 ایکٹیویٹ ہوا: <b>' + dmy(at) + ' ' + hm(at) + '</b>', e.life ? '♾️ ایکسپائری: <b>لائف ٹائم</b>' : '⏳ ایکسپائری: <b>' + dmy(e.exp) + '</b> · باقی <b>' + left + ' دن</b>', extraLine || '📱 گاہک کا فون خود چالو ہو جائے گا'] };
  }

  /* HD2111SA142 (مالک کا حکم): مالک کی تفصیل میں اس کے جڑے ملازم — ہر ملازم کی ایک سرخ کیپسول لائن (نام + موبائل + ID)؛ فہرست میں ملازم کی ID پھر بھی نہیں */
  const NUMW = ['ایک', 'دو', 'تین', 'چار', 'پانچ', 'چھ', 'سات', 'آٹھ', 'نو', 'دس'];
  function stfHTML(list) {
    if (!list.length) return '';
    return '<div class="aSub" style="color:#991b1b;font-weight:800;margin-top:8px">👥 اس مالک کے ساتھ جڑے ملازم: ' + list.length + '</div>' + list.map((x, i) =>
      '<div class="aStf">👷 ملازم ' + (NUMW[i] || (i + 1)) + ': ' + esc(x.name || '—') + '<br><span style="direction:ltr;unicode-bidi:plaintext">📱 ' + esc(aPh(x.mobile) || '—') + '</span> · 🆔 <span class="aCode">' + esc(x.aio) + '</span></div>').join('');
  }
  /* HD2111SA144 (مالک کا حکم): پیکج کا اصل نام + قیمت + دن — ایک چھوٹی کیپسول میں؛ ملازم کی سرخ کیپسول: نام + موبائل + AIO ID */
  function pkInfo(e) {
    const act = actAt(e), days = e.life ? 0 : Math.round(((e.exp || 0) - act) / 864e5), h = (e.hist || [])[(e.hist || []).length - 1] || {};
    let p = PK.find(x => e.pkgId && x.id === e.pkgId);
    if (!p) p = PK.find(x => !!x.life === !!e.life && (x.devices || 1) === (e.devices || 1) && (e.life || Math.abs((x.days || 0) - days) <= 3));
    return { name: e.pkgName || h.pkg || (p && p.name) || '', price: h.price || (p && PRICE[p.id]) || '' };
  }
  /* HD2211SU165 (مالک کا حکم): تفصیل میں صاف لکھا ہو — کون سا پیکج، کتنے پیسوں کا، کب لگا، کب تک، کتنے دن باقی؛ اور اس ID کی کل ادائیگی */
  function pkBox(e, s) {
    const pi = pkInfo(e), at = actAt(e), fm = n => Number(String(n || 0).replace(/,/g, '')).toLocaleString('en-US');
    const tot = (e.hist || []).reduce((x, h) => x + (parseFloat(String(h.price || '').replace(/,/g, '')) || 0), 0);
    const row = (k, v) => '<div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px dashed #cbd5e1"><span style="color:#475569">' + k + '</span><b style="text-align:left">' + v + '</b></div>';
    return '<div style="background:#f8fafc;border:1.5px solid #0e7490;border-radius:12px;padding:8px 10px;margin-top:6px;font-size:13.5px;line-height:1.7">'
      + row('📦 پیکج', esc(pi.name || '—')) + row('👥 فون', (e.devices || 1) + (APP === 'SM' && (e.devices || 1) > 1 ? ' (مالک + ' + ((e.devices || 1) - 1) + ' ملازم)' : APP === 'MD' && (e.devices || 1) > 1 ? ' (منتظم + استاد)' : ''))
      + row('💰 اس پیکج کی رقم', pi.price ? fm(pi.price) + ' روپے' : '<span style="color:#b91c1c">نہیں لکھی</span>')
      + (tot && String(tot) !== String(pi.price).replace(/,/g, '') ? row('💵 اس ID کی کل ادائیگی', fm(tot) + ' روپے') : '')
      + row('📅 لگا', at ? dmy(at) + ' ' + hm(at) : '—') + row('⏳ ختم', e.life ? '♾️ لائف ٹائم' : dmy(e.exp) + (s.k === 'act' ? ' · باقی ' + s.left + ' دن' : ''))
      + (at && !e.life ? row('🕒 گزرے', Math.max(0, Math.floor((Date.now() - at) / 864e5)) + ' دن') : '') + '</div>';
  }
  function staffLines(w, e) {
    const dm = SEL.devmap || {}, seen = {}, out = [], ce = e ? (Array.isArray(e.claims) ? e : ENTS.find(x => x.id === e.id) || {}) : {};
    (SEL.staff || []).forEach(x => { seen[x.aio] = 1; out.push(x); });
    (Array.isArray(ce.claims) ? ce.claims : []).forEach(c => {
      if (!c || c.dev === w.dev) return; const m = dm[c.dev];
      if (!m) { out.push({ aio: '', at: c.at }); return; }
      if (m.aio === w.aio || seen[m.aio] || (m10(m.mobile) && m10(m.mobile) === m10(w.mobile))) return;
      seen[m.aio] = 1; out.push(m);
    });
    return out.map(x => '<div class="aStf">👷 ' + (x.aio ? esc(x.name || '—') + ' · <span style="direction:ltr;unicode-bidi:plaintext">' + esc(aPh(x.mobile) || '—') + '</span> · ' + esc(x.aio) : 'دوسرا فون (' + dmy(x.at) + ') — نام نہیں ملا') + '</div>').join('');
  }
  function capsHTML(w, own) {
    const a = { aio: w.aio, made: w.made, mobile: w.mobile, gmail: w.gmail, name: w.name, exp0: w.exp0 || 0 };
    let s = own ? stOne(own) : null; if (!s) s = idState(a, w.dev);
    const bt = (act, lbl, cl) => '<button class="aBtn ' + cl + '" data-a="' + act + '" data-v="' + esc(w.aio) + '" style="padding:2px 8px;font-size:11px">' + lbl + '</button>';
    let cls = 'u', txt = '', btn = '', e = null;
    if (s.k === 'life' || s.k === 'act' || s.k === 'exp' || s.k === 'rev') {
      e = s.ent; const pi = pkInfo(e), at = actAt(e);
      cls = s.k === 'rev' ? 'r' : s.k === 'exp' ? 'd' : 'u';
      txt = '📦 <b>' + esc(pi.name || '—') + '</b>' + (pi.price ? ' · 💰 Rs ' + esc(pi.price) : '') + ' · ' + (s.k === 'life' ? '♾️ لائف ٹائم' : s.k === 'act' ? '✅ ' + s.left + ' دن باقی' : s.k === 'rev' ? '⛔ معطل' : '⌛ ختم') + (at ? ' · 📅 ' + dmy(at) : '') + (e.life ? '' : ' → ' + dmy(e.exp));
      if (s.k === 'exp' || s.k === 'act') btn = bt('trialmsg', REMT, 'grn');
      if (s.k === 'exp' || s.k === 'rev') btn += bt('adel', '🗑️', 'red');
    } else if (s.k === 'app') { cls = s.left <= 3 ? 'r' : 'u'; txt = (s.left <= 3 ? '⚠️ ' : '✅ ') + s.left + ' دن باقی (ایپ میں پرانا پیکج) · ختم ' + dmy(s.exp); btn = bt('trialmsg', REMT, 'grn'); }
    else if (s.k === 'trial') { cls = 't'; txt = '🎁 ٹرائل ' + s.left + ' دن باقی · ختم ' + dmy(s.exp); btn = bt('trialmsg', '💬', 'grn') + bt('adel', '🗑️', 'red'); }
    else if (s.extra) { cls = 'd'; txt = '🗂️ فالتو ID'; btn = bt('adel', '🗑️', 'red'); }
    else { cls = 'r'; txt = '🚫 ٹرائل ختم ' + dmy(s.exp); btn = bt('trialmsg', '💬', 'grn') + bt('adel', '🗑️', 'red'); }
    const pkb = e ? pkBox(e, s) : '';
    return '<div class="aCap ' + cls + '"><span>' + txt + '</span>' + btn + '</div>' + '<button class="aBtn grn" data-a="pkgo" style="width:100%;margin:6px 0 4px;padding:10px;font-size:16px;font-weight:900">📦 پیکج چنیں اور ایکٹیویٹ کریں ⬇️</button>' + pkb + (s.k === 'trial' || s.k === 'tend' ? slTag(w.aio, true) : '') + staffLines(w, e);
  }
  function detailHTML() {
    if (!SEL) return '';
    const w = SEL.who, e = SEL.ent, others = SEL.others || [];
    const devMap = {}; if (w.dev) devMap[w.dev] = w.aio; others.forEach(o => { if (o.dev) devMap[o.dev] = o.aio; });
    const rel = related({ aio: w.aio, gmail: w.gmail, mobile: w.mobile }, Object.keys(devMap));
    const own = e && (e.keys || []).includes('a:' + w.aio) ? e : (e || null);
    const sel = PK.find(p => p.id === APK), act = PK.filter(p => p.active !== false);
    const relHTML = rel.length ? rel.map(x => {
      const s = stOne(x), kt = (x.keys || []).map(k => k[0] === 'a' ? 'AIO ID' : k[0] === 'c' ? 'کوڈ' : k[0] === 'g' ? 'جی میل' : k[0] === 'p' ? 'موبائل' : '').filter(Boolean).filter((v, i, ar) => ar.indexOf(v) === i).join(' + ');
      const ch = s ? chip(s) : ['d', '🆕 کوڈ بنا — ابھی استعمال نہیں ہوا'];
      return '<div class="aItem"><div class="aRow" style="flex-wrap:nowrap"><b style="flex:1;min-width:0">' + esc(x.pkgName || x.label || x.name || 'پیکج') + '</b><span class="aTag ' + ch[0] + '">' + esc(ch[1]) + '</span></div><div class="aSub">🔑 چابی: ' + esc(kt || '—') + ' · 📱 ' + (x.used || 0) + '/' + (x.devices || 1) + ' فون' + (s ? '<br>📅 ایکٹیویٹ: ' + dmy(actAt(x)) + ' · ⏳ ' + (x.life ? 'لائف ٹائم' : dmy(x.exp)) : '') + '<br>📲 چل رہا ہے: ' + runOn(x, devMap) + '</div></div>';
    }).join('') : '<div class="aSub">سرور میں اس بندے کا کوئی پیکج نہیں ملا</div>';
    const othHTML = others.length ? '<div class="aItem" style="background:#fff7ed;border-color:#fdba74"><b>⚠️ اس بندے کی ' + (others.length + 1) + ' IDs ہیں</b><div class="aSub">ٹرائل بار بار لینے کے لیے نئی ID بن سکتی ہے — پیکج صرف اسی ID پر ہوتا ہے جس کے آگے ✅ ہو</div>' + others.map(o => {
      const st = idState({ aio: o.aio, gmail: w.gmail, mobile: o.mobile, made: o.made }, o.dev), ch = chip(st);
      return '<div class="aRow" style="margin-top:7px;flex-wrap:nowrap"><b data-a="pick" data-v="' + esc(o.aio) + '" style="color:#0e7490;text-decoration:underline;cursor:pointer" class="aCode">' + esc(o.aio) + '</b><span class="aSub" style="flex:1;margin:0">' + dmy(o.made) + (o.dev ? (o.dev === w.dev ? ' · اسی فون' : ' · دوسرا فون') : '') + (o.replacedBy ? ' · 🔁' + esc(o.replacedBy) : '') + '</span><span class="aTag ' + ch[0] + '">' + esc(ch[1]) + '</span>' + (live(st) ? '' : '<button class="aBtn red" data-a="adel" data-v="' + esc(o.aio) + '" style="padding:5px 9px">🗑️ ہٹائیں</button>') + '</div>';
    }).join('') + '</div>' : '';
    const hist = e && (e.hist || []).length ? '<div class="aSub" style="margin-top:6px">' + e.hist.slice().reverse().slice(0, 3).map(h => '• ' + dmy(h.at) + ' — ' + esc(h.pkg) + (h.price ? ' · Rs ' + esc(h.price) : '') + (h.life ? ' · ♾️' : h.exp ? ' → ' + dmy(h.exp) : '')).join('<br>') + '</div>' : '';
    if (APP === 'FM' && !FMM) return '<div class="aBox" style="border:2px solid #0e7490"><b>👤 ' + esc(nmT(w)) + '</b> <span class="aCode" style="font-size:14px;color:#0e7490">' + esc(w.aio) + '</span>' + hist
      + '<div class="aRow" style="margin-top:7px;flex-wrap:nowrap"><button class="aBtn" data-a="fmm" style="flex:1;padding:6px">⚙️ مزید</button><button class="aBtn" data-a="aclose" style="flex:1;padding:6px">✕ بند</button></div></div>';
    return '<div class="aBox" style="border:2px solid #0e7490">' + (APP === 'FM' ? '<button class="aBtn" data-a="fmm" style="width:100%;margin-bottom:6px">▲ چھوٹا کریں</button>' : '') + resHTML() +
      '<div style="font:900 15px/1.4 inherit">👤 ' + esc(nmT(w)) + ' <span class="aCode" style="font-size:14px;color:#0e7490">' + esc(w.aio) + '</span></div>' +
      '<div class="aSub" style="font-size:12px;color:#0f172a;direction:ltr;text-align:right">📱 ' + esc(aPh(w.mobile)) + (w.gmail ? ' · ✉️ ' + esc(w.gmail) : '') + '</div>' +
      bkHTML(w, own) + refBy(w.aio, 1) + capsHTML(w, own) + wantTag(w.want) + paidTag(w.want) +
      '<div class="aSub">🗓️ بنی ' + dmy(w.made) + ' ' + hm(w.made) + (w.replacedBy ? ' · 🔁 ' + esc(w.replacedBy) : '') + '</div>' + hist + othHTML +
      (APP === 'SM' ? shopHTML(w) : '') + discHTML(w) +
      (APP === 'SM' && w.mobile ? '<div class="aBox" style="border:1px solid #fca5a5;background:#fef2f2"><b>🎁 مفت ٹرائل (موبائل <span dir="ltr">' + esc(w.mobile) + '</span>)</b><div class="aSub">ٹرائل اسی نمبر پر یاد ہے — دوبارہ انسٹال / نیا براؤزر کر کے نیا 7 دن نہیں ملتا۔ پیکج والے گاہک پر کوئی اثر نہیں۔</div>'
        + (SEL && SEL.trial ? '<div class="aSub" style="color:#0f172a">پہلا ٹرائل: <b>' + (SEL.trial.first ? dmy(SEL.trial.first) : '—') + '</b>' + (SEL.trial.endAt ? ' · <b style="color:#b91c1c">⛔ ' + dmy(SEL.trial.endAt) + ' کو ختم کیا گیا</b>' : '') + '</div>' : '')
        + '<button class="aBtn" data-a="trend" data-v="' + esc(w.mobile) + '" style="width:100%;margin-top:6px;border-color:#dc2626;color:#b91c1c">⛔ اس موبائل کا مفت ٹرائل ابھی ختم کریں</button></div>' : '') +
      '<h3 style="margin:8px 0 4px">➕ اس ID میں دن جوڑیں</h3>' +
      '<div class="aRow"><button class="aBtn grn" data-a="aadd" data-v="1" ' + (BUSY ? 'disabled' : '') + '>+1 دن</button><button class="aBtn grn" data-a="aadd" data-v="30" ' + (BUSY ? 'disabled' : '') + '>+1 مہینہ</button><button class="aBtn grn" data-a="aadd" data-v="365" ' + (BUSY ? 'disabled' : '') + '>+1 سال</button><button class="aBtn" data-a="aadd" data-v="life" ' + (BUSY ? 'disabled' : '') + '>♾️ لائف ٹائم</button></div>' +
      '<div class="aRow" style="margin-top:6px;flex-wrap:nowrap"><input type="text" id="aAddN" inputmode="numeric" maxlength="4" placeholder="دن" style="width:90px;flex:0 0 90px;text-align:center;font-weight:800"><button class="aBtn pri" data-a="aadd" data-v="n" ' + (BUSY ? 'disabled' : '') + '>➕ اتنے دن جوڑیں</button></div>' +
      '<h3 id="aPkH" style="margin:8px 0 4px">📦 پیکج</h3>' +
      '<button class="aBtn" data-a="pktoggle" style="width:100%">' + (SHOWPK ? '▲ پیکج چھپائیں' : '▼ پیکج دیکھیں اور چنیں') + '</button>' +
      (sel ? '<div class="aMsg ok" style="margin:10px 0 0">✔️ چنا ہوا: <b>' + esc(sel.name) + '</b><br>' + (sel.life ? '♾️ لائف ٹائم' : sel.days + ' دن') + ' · 📱 ' + (sel.devices || 1) + ' فون<br>💰 ' + (PRICE[sel.id] ? 'Rs ' + esc(PRICE[sel.id]) : 'قیمت نہیں لکھی') + '</div>' : '') +
      (SHOWPK ? (act.map(p => '<div class="aPk"><label class="' + (APK === p.id ? 'on' : '') + '"><input type="checkbox" data-a="apk" data-v="' + esc(p.id) + '" ' + (APK === p.id ? 'checked' : '') + '><span style="flex:1;min-width:0"><b>' + esc(p.name) + '</b><span class="aSub" style="display:block">' + (p.life ? 'لائف ٹائم' : p.days + ' دن') + ' · ' + p.devices + ' فون</span></span></label><input type="text" inputmode="numeric" data-pr="' + esc(p.id) + '" value="' + esc(PRICE[p.id] || '') + '" placeholder="قیمت"></div>').join('') || '<div class="aSub">کوئی پیکج نہیں — نیچے «پیکج بنانا / بدلنا» سے بنائیں</div>') : '') +
      (sel ? '<div class="aRow" style="margin-top:10px"><button class="aBtn" data-a="apay" style="flex:1">💰 ادائیگی کا پیغام</button><button class="aBtn grn" data-a="aact" style="flex:1" ' + (BUSY ? 'disabled' : '') + '>✅ ایکٹیویٹ</button></div>' : '') +
      (e && e.due && e.due.amt > 0 ? '<div style="margin-top:10px;padding:8px;border:2px solid #dc2626;border-radius:12px;background:#fef2f2"><b style="color:#991b1b">⏳ پیسے باقی: Rs ' + Number(e.due.amt).toLocaleString('en-US') + '</b> <span class="aSub">(' + esc(e.due.pkg || '') + ' · ' + dmy(e.due.at) + ')</span><div>' + byTx(e.due.by) + '</div><button class="aBtn grn" data-a="dpay" data-v="' + esc(w.aio) + '" style="width:100%;margin-top:6px">✅ پیسے مل گئے</button></div>' : '') + (e && (e.keys || []).includes('a:' + w.aio) ? '<div class="aRow" style="margin-top:12px"><button class="aBtn pri" data-a="ashare">📤 ایکٹیویشن کا پیغام</button>' + (e.revoked ? '<button class="aBtn" data-a="aop" data-op="unrevoke" data-id="' + esc(e.id) + '">↩️ بحال</button>' : '<button class="aBtn" data-a="aop" data-op="revoke" data-id="' + esc(e.id) + '">⛔ معطل</button>') + '<button class="aBtn" data-a="aop" data-op="reset" data-id="' + esc(e.id) + '">📱 فون صاف</button><button class="aBtn red" data-a="aop" data-op="delete" data-id="' + esc(e.id) + '">🗑️</button></div>' : '') +
      (SHARE ? '<textarea readonly style="width:100%;box-sizing:border-box;margin-top:8px;min-height:170px;border:1.5px solid #dbe1ea;border-radius:10px;padding:8px;font-size:13px;direction:ltr">' + esc(SHARE) + '</textarea><div class="aRow" style="margin-top:6px"><button class="aBtn grn" data-a="copy" data-v="' + esc(SHARE) + '">📋 کاپی</button><button class="aBtn pri" data-a="shwa" data-v="' + esc(SHARE) + '" style="background:#0f766e;color:#fff">💬 واٹس ایپ</button><button class="aBtn" data-a="send" data-v="' + esc(SHARE) + '">📤 شیئر</button></div>' : '') +
      '<button class="aBtn" data-a="aclose" style="width:100%;margin-top:10px">↩️ بند</button></div>';
  }

  const bucket = st => live(st) ? 'act' : st.k === 'trial' ? 'trial' : 'dead';
  /* HD#525 (مالک کا حکم، 24 دسمبر 2026 — My City Shines والا نظام سب ایپس میں): «نئے سائن اپ» = صرف وہ جنہیں ابھی کوئی پیغام نہیں گیا (ٹرائل چل رہا ہو یا ختم)؛
     پیغام کی تصدیق ہوتے ہی بندہ خود «ٹرائل» / «ختم» میں۔ پیکج ختم والا پرانا گاہک اور فالتو ID «نئے سائن اپ» میں نہیں */
  const tabOf = a => { const st = ST[a.aio]; return !live(st) && !st.extra && (st.k === 'trial' || st.k === 'tend') && !sentL(a.aio).length ? 'su' : bucket(st); };
  /* HD0412FR308 (مالک کا حکم): ⏰ فالو اپ — ٹرائل 2 دن یا کم باقی، یا ٹرائل / پیکج پچھلے 7 دن میں ختم؛ ہر بندے کی حالت کے مطابق تیار اردو پیغام
     (خوش آمدید / ٹرائل ختم ہونے والا / ختم ہو گیا) — ایک ٹچ میں واٹس ایپ یا SMS */
  function fuKind(st) {
    if (!st) return '';
    if (st.k === 'trial') return st.left <= 2 ? 'soon' : '';
    if ((st.k === 'tend' || st.k === 'exp') && st.exp && dayLeft(st.exp) >= -7) return 'gone';
    return '';
  }
  const FU_APP = { SM: 'سبزی منڈی', FM: 'فروٹ منڈی', MD: 'مدرسہ مینجمنٹ', MA: 'مکتبہ', AIO: 'AIO POS', FF: 'FFPOS' };
  const FU_PLAY = { AIO: 1, FF: 1 };   // پلے اسٹور ایپس: پیکج صرف Google Play سے
  function fuText(a, st, kind) {
    const nm = (a.name || '').trim(), hi = 'السلام علیکم' + (nm ? ' ' + nm + ' صاحب' : '') + '!', app = FU_APP[APP] || APP, id = IDN() + ': ' + a.aio;
    const how = FU_PLAY[APP] ? 'ایپ کے اندر «Google Play» سے سبسکرپشن لے لیں' : 'ایپ میں «📦 پیکج» دبائیں یا اسی نمبر پر جواب دیں';
    /* HD#377 (#676): مالک کا حکم — «ٹرائل اتنے دن میں ختم» والا پیغام نہیں؛ نرم دعوت: ایپ پسند آ رہی ہو تو سبسکرائب کریں */
    if (kind === 'soon' || kind === 'gone') return hi + '\nہم امید کرتے ہیں کہ آپ کو ہماری ' + app + ' (' + id + ') پسند آ رہی ہو گی۔ 🌸\nاگر یہ ایپ آپ کو اچھی لگی ہے تو اسے سبسکرائب کریں تاکہ آپ اس کے سارے فیچرز بہترین طریقے سے، بغیر کسی رکاوٹ کے استعمال کر سکیں — ' + how + '۔' + (kind === 'gone' ? '\nآپ کا سارا ڈیٹا محفوظ ہے۔' : '') + '\nکوئی مشورہ یا مشکل ہو تو ضرور بتائیں۔\nشکریہ! 🙏';
    const vu = window.PBTRemind ? PBTRemind.vurl(APP) : ''; /* HD#549 (مالک کا حکم — «ڈبلنگ ختم»): واٹس ایپ ویڈیو کی تصویر اسی لنک سے بناتا ہے، اس لیے لنک ایک ہی بار، بالکل اوپر تصویر کے ساتھ؛ نیچے دوبارہ نہیں */
    return (vu ? vu + '\n\n' : '') + hi + '\n' + app + ' میں خوش آمدید! 🎉 آپ کی ' + id + '۔\n' + (st && st.k === 'trial' ? 'آپ کا مفت ٹرائل ' + st.left + ' دن باقی ہے۔ ' : '') + 'کوئی مشکل ہو تو ایپ کے اندر «HELP» دبائیں — ہم فوراً رہنمائی کریں گے۔\n' + 'شکریہ! 🌸';
  }
  const FU_LBL = { soon: '⏳ ٹرائل ختم ہونے والا', gone: '⌛ ختم ہو گیا', hi: '🎉 خوش آمدید' };
  let CK = [];
  /* HD#556: ایک ہی ریکارڈ پر حالت بار بار نہ گنے (پہلے ہر ٹچ پر تین تین بار) — نیا ریکارڈ، نئی ایپ یا نیا منٹ ہو تب ہی */
  function calc() { slLoad(); const k = [APP, AIDS, ENTS, Math.floor(Date.now() / 6e4)]; if (CK.length && k.every((x, i) => x === CK[i])) return; CK = k; ST = {}; AIDS.forEach(a => { ST[a.aio] = idState(a); }); }
  function filHTML() {
    calc(); const c = { su: 0, act: 0, trial: 0, dead: 0 };
    AIDS.forEach(a => { c[tabOf(a)]++; });
    const B = [['su', '📲 نئے سائن اپ', c.su], ['trial', '🎁 ٹرائل', c.trial], ['dead', '🚫 ختم', c.dead], ['act', '✅ پیکج', c.act], ['fu', '⏰ فالو اپ', AIDS.filter(a => fuKind(ST[a.aio])).length]];
    if (dueL().length || PAYAPP()) B.push(['due', '⏳ ادھار', dueL().length]);   /* HD#522 */
    /* HD2211SU163 (مالک کا حکم): پیسوں کا حساب — کل وصولی، چلتے پیکجوں کی رقم، کم دن والے */
    const fm = n => Number(n || 0).toLocaleString('en-US'), paid = AIDS.reduce((x, a) => x + ((a.ent && a.ent.paid) || 0), 0), paidAct = AIDS.reduce((x, a) => x + (live(ST[a.aio]) && a.ent ? a.ent.paid || 0 : 0), 0), low = AIDS.filter(a => ST[a.aio].k === 'act' && ST[a.aio].left <= 15).length;
    const sum = paid || low ? '<div class="aRow" style="justify-content:space-between;background:#f0fdf4;border:1.5px solid #86efac;border-radius:12px;padding:8px 10px;margin-bottom:8px"><span><b style="font-size:16px;color:#166534">💰 ' + fm(paid) + ' روپے</b><span class="aSub" style="display:block;margin:0">کل وصولی</span></span><span><b style="font-size:16px;color:#0e7490">' + fm(paidAct) + ' روپے</b><span class="aSub" style="display:block;margin:0">چلتے پیکج</span></span>' + (low ? '<span class="aTag d" data-a="fil" data-v="act" style="cursor:pointer">⚠️ ' + low + ' کے 15 دن سے کم</span>' : '') + '</div>' : '';
    return '<div class="aFil">' + B.map(x => '<button class="' + (FIL === x[0] ? 'on' : '') + '" data-a="fil" data-v="' + x[0] + '">' + x[1] + '<b>' + x[2] + '</b></button>').join('') + '</div>' + (['su', 'trial', 'dead'].includes(FIL) ? '<div class="aFil">' + [['new', '🆕 نئے پہلے'], ['old', '🕰️ پرانے پہلے']].map(x => '<button class="' + (ORD === x[0] ? 'on' : '') + '" data-a="ord" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' : '');
  }
  /* HD2111SA142: پیکج کا نام — اسی ID کا پیکج، ورنہ سرور کی فہرست والا نام */
  const pkn = (a, st) => (t => t === 'Added days' && APP !== 'AIO' ? 'جوڑے گئے دن' : t)(st.ent && (st.ent.pkgName || st.ent.label)) || (a.ent && a.ent.pkg) || (st.ent && st.ent.life ? 'لائف ٹائم' : 'پیکج');
  /* HD0512SA314: تلاش — ID، نام، موبائل (صفر / 92 کے ساتھ یا بغیر)، جی میل کا کوئی بھی حصہ */
  const idHit = (a, q) => { const dg = String(q).replace(/[^0-9]/g, ''), m = String(a.mobile || '').replace(/[^0-9]/g, '');
    return (a.aio + ' ' + (a.name || '') + ' ' + aPh(a.mobile) + ' ' + (a.mobile || '') + ' ' + (a.gmail || '')).toUpperCase().indexOf(q) >= 0 || (dg.length >= 3 && m.indexOf(dg) >= 0) || (dg.length >= 10 && m.slice(-10) === dg.slice(-10)); };   /* HD#560: +92 / 0092 والا نمبر بھی */
  /* ڈراپ ڈاؤن: لکھتے ہی سرچ بار کے نیچے مطابقت والی IDs (ٹچ کریں تو تفصیل کھلے) */
  function dropHTML() {
    const q = AQ.trim().toUpperCase(); if (!DROPON || !q) return '';
    calc(); const L = AIDS.filter(a => idHit(a, q)).sort((p, r) => (r.made || 0) - (p.made || 0));
    if (!L.length) return '<div class="aDrop"><div class="aSub" style="padding:8px;text-align:center">کوئی ID نہیں ملی</div></div>';
    return '<div class="aDrop">' + L.slice(0, 8).map(a => { const ch = chip(ST[a.aio]); return '<div class="aDr" data-a="pick" data-v="' + esc(a.aio) + '"><span class="aCode" style="color:#0e7490;font-size:15px">' + esc(a.aio) + '</span>' + nmH(a) + '<span class="aSub" style="margin:0;direction:ltr">' + esc(aPh(a.mobile)) + '</span><span class="aTag ' + ch[0] + '">' + esc(ch[1]) + '</span></div>'; }).join('') + (L.length > 8 ? '<div class="aSub" style="padding:5px;text-align:center">باقی ' + (L.length - 8) + ' نیچے فہرست میں</div>' : '') + '</div>';
  }
  /* 🪪 HD#555 (#973، مالک کا پکا حکم): ہر کارڈ پر پہلے بندے کا نام، پھر شہر، آخر میں مدرسہ / دکان — جگہ کم ہو تو صرف مدرسے / دکان کا نام کٹے۔
     مدرسہ ایپ «مدرسہ — مہتمم (ضلع)» اور فروٹ منڈی «دکان — مالک» ایک ہی خانے میں بھیجتی ہیں (60 حرف پر کٹا ہوا، اس لیے ادھوری بریکٹ بھی) */
  const cityOf = (c, nm) => { const L = String(c || '').split(' · '), ur = /[\u0600-\u06FF]/; return (L.find(x => ur.test(x) === ur.test(nm || '')) || L[0]).trim(); };   /* مکتبہ «Muzaffargarh · مظفر گڑھ» بھیجتا ہے — نام والی زبان کا */
  function nmOf(a) {
    const t = String((a && a.name) || '').trim(), i = APP === 'MD' || APP === 'FM' ? t.lastIndexOf(' — ') : -1;
    if (i < 1) return { p: t || '—', c: cityOf(a && a.district, t), o: '' };
    const m = /^(.*?)(?:\s*\(([^()]*)\)?)?$/.exec(t.slice(i + 3).trim()) || [], p = (m[1] || '').trim();
    return { p: p || t.slice(0, i), c: cityOf(a && a.district, p) || (m[2] || '').trim(), o: p ? t.slice(0, i).trim() : '' };
  }
  const nmT = a => { const n = nmOf(a); return [n.p, n.c, n.o].filter(Boolean).join(' · '); };
  const nmH = (a, x) => { const n = nmOf(a); return '<span class="aNm" title="' + esc(nmT(a)) + '"><b class="pN"' + ((k => k > 34 ? ' style="font-size:11.5px"' : k > 26 ? ' style="font-size:13px"' : '')((n.p + n.c).length)) + '>' + esc(n.p) + (n.c ? ' · ' + esc(n.c) : '') + (x || '') + '</b>' + (n.o ? '<span class="pO"> · ' + esc(n.o) + '</span>' : '') + '</span>'; };
  const WAI = '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path fill="#16a34a" d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2z"/><path fill="#fff" d="M8.300 6.900c-.3 0-.7.1-1 .5-.4.4-1.100 1.100-1.100 2.500s1.100 2.900 1.200 3.100c.2.200 2.100 3.300 5.200 4.500 2.600 1 3.100.8 3.700.7.600 0 1.800-.7 2-1.400.300-.7.300-1.300.2-1.400l-.6-.3-2-1c-.3-.1-.5-.1-.7.200l-.9 1.100c-.2.200-.3.200-.6.100-.300-.2-1.300-.5-2.400-1.500-.9-.8-1.500-1.800-1.700-2.100-.2-.3 0-.5.1-.6l.5-.5.300-.5v-.5l-.9-2.200c-.300-.6-.5-.6-.7-.6z"/></svg>';
  /* ⚡ HD#580 / HD#581 (مالک کا حکم، 30 دسمبر 2026 — «ایک ٹچ سے پیکج؛ قیمت بٹن پر بھی لکھی ہو اور وصول کرتے وقت بھی؛ دو دفعہ تصدیق»): صرف فروٹ منڈی — کارڈ پر ملازم چنیں (پچھلی بار والے پہلے سے)،
     چار مدتیں قیمت کے ساتھ → `fmPay` (رقم، پھر دوسری تصدیق) → دکان کے ہر فون پر خود چالو۔ گاہک کی درخواست ضروری نہیں */
  const ONEB = {}, rs = n => Number(n || 0).toLocaleString('en-US'), half = (p, k) => p.name.split(' — ')[k] || '';
  /* صدام کی ایپ والے ریٹ (`subscriptionPlans` × فون) — سرور پر FM کی قیمت نہیں لکھی؛ مالک «قیمت بدلیں» سے جو لکھیں وہی چلے */
  function fmRates() { if (APP === 'FM') PK.forEach(p => { if (!PRICE[p.id]) PRICE[p.id] = String(({ 30: 1000, 90: 3000, 180: 6000, 365: 11000 }[p.days] || 0) * (p.devices || 1) || ''); }); }
  /* HD#582 (مالک کا حکم، 30 دسمبر 2026 — «ڈیڑھ ڈیڑھ کلومیٹر لمبے ڈبے»): کارڈ چھوٹا؛ پیکج کا خانہ صرف «⚡ پیکج دیں» پر، ایک وقت میں ایک، پیکج لگتے ہی خود بند۔ تفصیل بھی مختصر، باقی «⚙️ مزید» میں */
  let FMO = '', FME = false, FMM = false;
  /* دکان کی چلتے پیکج والی ID ہو تو اسی نمبر کی خالی (پیکج اور درخواست کے بغیر) ID نظر نہیں آتی — غلط ID پر پیکج نہ لگے */
  function fmOnly(L) { if (APP !== 'FM') return L; const m = a => String(a.mobile || '').replace(/\D/g, '').slice(-10); return L.filter(a => a.ent || a.want || a.mv || !L.some(b => b !== a && b.ent && b.ent.active && m(b) && m(b) === m(a))); }
  /* HD#587 (مالک کا حکم، 1 جنوری 2027): یہی چھوٹا خانہ سبزی منڈی، مکتبہ اور مدرسہ پر بھی (PAYAPP)؛ قیمت وہاں سرور سے */
  function oneTap(a) {
    if (!PAYAPP()) return ''; fmRates();
    if (pxOf(a.aio)) return '<div class="pGo w" data-a="noop" title="ورنہ باقی دن ضائع ہوں گے">📱 پہلے اوپر فون میں چلتا پیکج درج کریں</div>';
    const act = PK.filter(p => p.active !== false), B = act.map(p => half(p, 0)).filter((x, i, l) => l.indexOf(x) === i); if (!B.length) return '';
    if (FMO !== a.aio) return '<button class="pGo" data-a="fmo" data-v="' + esc(a.aio) + '">⚡ پیکج دیں</button>';
    const last = String((a.ent && a.ent.pkg) || '').split(' — ')[0], on = B.includes(ONEB[a.aio]) ? ONEB[a.aio] : B.includes(last) ? last : B[0];
    return '<div class="fmOne" data-a="noop"><div class="h"><b>⚡ پیکج دیں</b><span><button data-a="fme">' + (FME ? '✔️ ہو گیا' : '✏️ قیمت') + '</button><button data-a="fmo" data-v="" aria-label="بند کریں">✕ بند</button></span></div>' + (B.length < 2 ? '' : '<div class="w">' + B.map(x => '<button data-a="oneb" data-v="' + esc(a.aio + '|' + x) + '" class="' + (x === on ? 'on' : '') + '">' + esc(x.replace(/^مالک \+ /, '+')) + '</button>').join('') + '</div>') + '<div class="g">'
      + act.filter(p => half(p, 0) === on).map(p => { const f = discOf(a, p.id) || fullOf(p.id), t = '<span>' + esc(half(p, 1) || p.name) + '</span>'; return FME ? '<label>' + t + '<input type="text" inputmode="numeric" dir="ltr" data-pr="' + esc(p.id) + '" value="' + esc(PRICE[p.id] || '') + '"></label>' : '<button data-a="one" data-v="' + esc(a.aio + '|' + p.id) + '">' + t + '<b dir="ltr">' + (f ? rs(f) : '؟') + '</b></button>'; }).join('')
      + '</div></div>';
  }
  /* 💰 رقم وصولی کا ڈبہ: (1) قیمت سامنے، کتنی ملی، باقی = ادھار + وعدے کی تاریخ؛ (2) سب کچھ دوبارہ دکھا کر آخری ہاں۔ جواب: { got, by } یا null */
  function fmPay(p, w, nm, price, full, note, zero) {
    return new Promise(res => {
      const o = document.createElement('div'); o.id = 'aiPw'; o.className = 'fmPay'; o.dir = 'rtl'; document.body.appendChild(o);
      const done = v => { o.remove(); res(v); }, pl = d => isoD(new Date(Date.now() + d * 864e5)); let got = zero ? 0 : price, by = pl(3);
      const R = (n, c) => '<bdi dir="ltr" class="' + (c || '') + '">Rs ' + rs(n) + '</bdi>', left = () => Math.max(0, price - got);
      const head = '<div class="t">' + esc(nm) + ' · <bdi dir="ltr">' + esc(w.aio) + '</bdi></div><div class="p">📦 ' + esc(p.name) + '</div>';
      const one = () => {
        o.innerHTML = '<div class="pBox">' + head + '<div class="pr">پیکج کی قیمت<b>' + R(price) + '</b>' + (full > price ? '<small>اصل ' + R(full) + '، خاص رعایت کے بعد</small>' : '') + '</div>' + (note ? '<div class="n">' + note + '</div>' : '')
          + '<label>کتنی رقم وصول ہوئی؟<input type="text" inputmode="numeric" data-f="got" dir="ltr" value="' + got + '"></label><div class="l"></div><label class="d">باقی رقم کس تاریخ کو ملے گی؟<input type="date" data-f="by" min="' + pl(0) + '" value="' + by + '"></label>'
          + '<button class="ok" data-p="next"></button><button class="no" data-p="no">منسوخ</button></div>';
        const g = o.querySelector('[data-f=got]'), d = o.querySelector('[data-f=by]'), up = () => { const t = String(pn(g.value)).replace(/[^0-9]/g, ''); got = Number(t || 0); by = d.value; const x = left(), big = got > price;
          o.querySelector('.l').innerHTML = big ? '⚠️ یہ قیمت سے ' + R(got - price) + ' زیادہ ہے، رقم دیکھ لیں' : x ? '⏳ باقی ' + R(x) + ' ادھار لکھا جائے گا' : '✅ پوری رقم، کوئی ادھار نہیں'; o.querySelector('.l').className = 'l' + (x || big ? ' r' : '');
          o.querySelector('.d').style.display = x ? '' : 'none'; const b = o.querySelector('.ok'); b.disabled = !t || big || (x > 0 && !(by >= pl(0))); b.innerHTML = got ? '💰 جی، ' + R(got) + ' وصول کر لیے' : '⏳ پوری رقم ادھار'; };
        g.oninput = d.oninput = d.onchange = up; g.onfocus = () => g.select(); up(); };
      const two = () => { const e = SEL && SEL.ent, end = Math.max(Date.now(), (e && !e.revoked && e.exp) || 0, w.exp0 || 0) + (p.days || 0) * 864e5, x = left();
        o.innerHTML = '<div class="pBox two"><div class="q">🔁 دوبارہ تصدیق</div>' + head + '<table><tr><td>پیکج کی قیمت</td><td>' + R(price) + '</td></tr><tr class="g"><td>وصول ہوئے</td><td>' + R(got) + '</td></tr><tr class="' + (x ? 'r' : '') + '"><td>باقی ادھار</td><td>' + R(x) + '</td></tr>' + (x ? '<tr class="r"><td>ادائیگی کی تاریخ</td><td><bdi dir="ltr">' + byT(by) + '</bdi></td></tr>' : '') + '<tr><td>پیکج چلے گا</td><td><bdi dir="ltr">' + dmy(end) + '</bdi> تک</td></tr></table>'
          + '<button class="ok" data-p="yes">✅ جی ہاں، پیکج لگا دیں</button><button class="no" data-p="back">↩️ واپس، رقم بدلیں</button></div>'; };
      o.addEventListener('click', ev => { const b = ev.target.closest('[data-p]'); if (!b) return; const k = b.dataset.p; if (k === 'next') two(); else if (k === 'back') one(); else if (k === 'no') done(null); else if (k === 'yes') done({ got, by: left() ? by : '' }); });
      one();
    });
  }
  /* 🏪 HD#587 (مالک کا حکم، 1 جنوری 2027 — «کاروبار کا نمبر اور کوڈ کارڈ پر ہر وقت نظر آئے، مجھے کسی دکان میں داخل ہونا ہو»): سبزی منڈی کا «نمبر + کوڈ» مالک کا فون خود سرور پر رکھتا ہے (`shops`، تازہ ترین پہلا)؛
     ٹچ = پورا پیغام کاپی، وہی متن جو ایپ کا «دکان سے جڑیں» پڑھتا ہے۔ اس ID پر نہ ہو تو اسی موبائل کی دوسری ID سے */
  const shopOf = a => (a.shops || [])[0] || (m => m && AIDS.reduce((r, x) => r || (x.shops || []).find(s => m10(s.m) === m), null))(m10(a.mobile)) || null;
  /* 🔐 HD#589 (عبدالحفیظ صاحب کا حکم): کوڈ کارڈ پر سامنے نہیں؛ چھوٹا «بزنس کوڈ» بٹن، ٹچ پر کارڈ کے اوپر ہی ڈبہ کھلتا ہے تاکہ کارڈ کا سائز سب ایپس میں ایک رہے */
  let POP = '';
  const popBtns = (a, st) => ((APP === 'SM' || APP === 'AIO') && live(st) ? '<button data-a="pop" data-v="c|' + esc(a.aio) + '">🔐 بزنس کوڈ</button>' : '') + ((a.staff || []).length ? '<button data-a="pop" data-v="s|' + esc(a.aio) + '">👷 ملازم ' + a.staff.length + '</button>' : '') + (live(st) && refBy(a.aio) ? '<button data-a="pop" data-v="r|' + esc(a.aio) + '">🤝 دعوت</button>' : '');
  function popBox(a) {
    const k = POP === 'c|' + a.aio ? 'c' : POP === 's|' + a.aio ? 's' : POP === 'r|' + a.aio ? 'r' : ''; if (!k) return '';
    let h = '';
    if (k === 's') h = '<div>' + (a.staff || []).map(x => '👷 ' + esc(x.name || '—') + ' · ' + esc(aPh(x.mobile)) + ' · ' + esc(x.aio)).join('<br>') + '</div>';
    else if (k === 'r') h = '<div>' + refBy(a.aio) + '</div>';
    else { const s = shopOf(a), ai = APP === 'AIO', c = !s ? '' : ai ? String(s.c) : String(s.c).slice(0, 4) + '-' + String(s.c).slice(4);   /* HD#590: AIO کا کوڈ BIZ-XXXX-XXXX-XXXX، جوں کا توں */
      const t = s ? 'دکان: ' + (s.shop || '') + (s.m ? '\nموبائل: ' + s.m : '') + '\nکوڈ: ' + c : '';
      h = s ? '<div>' + (ai ? '' : '🏪 <bdi>' + esc(s.m) + '</bdi> ') + '🔐 <bdi class="c">' + esc(c) + '</bdi><span class="pB2"><button data-a="copy" data-q="1" data-v="' + esc(t) + '">📋 کاپی کریں</button>' + (ai ? '' : '<button class="g" data-a="codesend" data-v="' + esc('سبزی منڈی ایپ، دکان سے جڑنے کے لیے:\n1) ایپ کھولیں\n2) «ملازم ہیں؟ دکان سے جڑیں» دبائیں\n3) یہ پورا پیغام کاپی کر کے وہاں پیسٹ کر دیں\n\n' + t) + '">📤 بھیجیں</button>') + '</span></div>' : '<div>' + (ai ? 'کوڈ ابھی نہیں آیا۔ صرف اس دکان کا آتا ہے جس میں ایک سے زیادہ فون والا نظام آن ہو' : 'دکان کا کوڈ ابھی نہیں آیا، گاہک کے فون پر ایپ کھلتے ہی خود آ جائے گا') + '</div>'; }
    return '<div class="pPop" data-a="noop">' + h + '<button data-a="pop" data-v="" aria-label="بند کریں">✕</button></div>';
  }
  /* 🔴 HD#587: باقی دن کارڈ کے کونے میں گول دائرے میں، سب سے الگ */
  const dayDot = (n, t) => '<span class="pDc"><span class="pDy">' + (n === null ? '<b>♾️</b>' : '<b' + (n > 99 ? ' class="s"' : '') + '>' + n + '</b><small>دن</small>') + '</span>' + (t ? '<span class="pEx" title="ختم کی تاریخ">' + dmy(t) + '</span>' : '') + '</span>';
  function listHTML() {
    const q = AQ.trim().toUpperCase(); calc(); if (FIL === 'due' && !q) return dueHTML();
    /* HD0512SA314 (#551/#544): لکھتے ہی تلاش سب IDs میں (کسی بھی خانے کی قید نہیں)؛ نام / ID / موبائل کا کوئی بھی حصہ */
    let list = AIDS.filter(a => q ? idHit(a, q) : (FIL === 'fu' ? !!fuKind(ST[a.aio]) : tabOf(a) === FIL));
    if (q) list = list.slice().sort((p, r) => (r.made || 0) - (p.made || 0));
    else if (FIL === 'act') list = list.slice().sort((p, r) => (ST[p.aio].k === 'life' ? 1e9 : ST[p.aio].left) - (ST[r.aio].k === 'life' ? 1e9 : ST[r.aio].left));
    if (!q && ['su', 'trial', 'dead'].includes(FIL)) list = list.slice().sort((p, r) => ((r.made || 0) - (p.made || 0)) * (ORD === 'old' ? -1 : 1));
    if (!q && FIL === 'fu') list = list.slice().sort((p, r) => (ST[p.aio].exp || 0) - (ST[r.aio].exp || 0));
    /* HD2711FR204 (مالک کا حکم): سرور کے وہ ایکٹو پیکج جو اوپر کسی ID کی لائن میں نہیں — وہ بھی دکھیں */
    let more = '';
    if (FIL === 'act' && !q) { const have = {}; list.forEach(a => { const x = ENTS.find(e => e.active && e.aio === a.aio) || ST[a.aio].ent; if (x && x.id) have[x.id] = 1; });
      more = ENTS.filter(e => e.active && !have[e.id] && (!q || ((e.aio || '') + ' ' + (e.name || '') + ' ' + (e.label || '') + ' ' + (e.keys || []).join(' ')).toUpperCase().indexOf(q) >= 0))
        .map(e => '<div class="aItem aC aOn" style="cursor:default"><div class="pHd"><div><div class="aRow" style="flex-wrap:nowrap"><span class="aCode" style="color:#0e7490">' + esc(e.aio || e.code || '—') + '</span>' + nmH({ name: e.name || e.label }) + '</div><div class="aL2">📦 <b>' + esc(e.pkgName || 'پیکج') + '</b></div></div>' + (e.life ? dayDot(null) : dayDot(Math.max(0, dayLeft(e.exp)), e.exp)) + '</div>' + (e.id ? '<button class="pGo" data-a="xend" data-id="' + esc(e.id) + '" style="margin-top:41px;background:#b91c1c">🗑️ ختم کریں</button>' : '') + '</div>').join(''); }
    if (more && !list.length) return more;
    /* HD0412FR296 (مالک کا حکم — «لمبے ڈبے نہیں، چھوٹی جگہ میں زیادہ معلومات، سب ایپس میں ایک جیسا»): ہر ID ایک چھوٹا کارڈ —
       (1) ID · نام · حالت؛ (2) پیکج / ٹرائل: کب لگا، کب ختم، دن باقی، کتنے فون، رقم؛ (3) موبائل · آخری بار کھلی + 📞 💬 🖼️ 🗑️ */
    const bulkN = FIL === 'dead' && !q ? list.filter(a => !a.want).length : 0;
    const bulkBar = bulkN ? '<button class="aBtn red" data-a="bulkdel" style="width:100%;margin:0 0 8px;padding:9px;font-size:15px;font-weight:800">🗑️ ختم شدہ سب ہٹائیں (' + bulkN + ')</button><div class="aSub" style="margin:-4px 0 8px">صرف وہ جن کا ٹرائل / پیکج ختم ہے اور پیکج کی درخواست نہیں؛ چلتے پیکج والی ID کبھی نہیں ہٹتی۔</div>' : '';
    return bulkBar + list.slice(0, SHOW).map(a => {
      const st = ST[a.aio], ch = chip(st), dup = (GRP[a.aio] || []).length, e = st.ent || null, ph = aPh(a.mobile);
      const I = (x) => '<span style="white-space:nowrap">' + x + '</span>';
      let L2 = [];
      if (e && (st.k === 'act' || st.k === 'life' || st.k === 'exp' || st.k === 'rev')) {
        const at = actAt(e), dv = e.devices || (a.ent && a.ent.devices) || 1, pr = Number(String((a.ent && a.ent.lastPrice) || '').replace(/[^0-9.]/g, '')) || (a.ent && a.ent.paid) || 0;
        L2 = [at ? '📅 لگا ' + dmy(at) : '', '📦 <b>' + esc(pkn(a, st)) + '</b>', st.k === 'rev' && e.exp ? '⏳ ختم ' + dmy(e.exp) : '', '📱 ' + dv + ' فون', pr ? '💰 ' + Number(pr).toLocaleString('en-US') : '', e.play || (e.keys || []).some(k => /^p:|play/i.test(k)) ? '▶️ Google Play' : ''];
        if (APP === 'FM') L2 = L2.slice(0, 2);
      } else if (st.k === 'app') L2 = ['📦 <b>ایپ کا اپنا پیکج</b>'];
      else L2 = ['📥 آیا ' + dmy(a.made)];
      const seen = a.upd && a.upd > (a.made || 0) + 6e4 ? '🔄 ' + dmy(a.upd) : '';
      const ib = (act, ic, tt, cl) => '<button class="aIc ' + (cl || '') + '" data-a="' + act + '" data-v="' + esc(a.aio) + '" title="' + tt + '">' + ic + '</button>';
      const nw = !sentL(a.aio).length && a.made > 1e12 && Date.now() - a.made < 30 * 36e5, nwH = nw ? Math.max(0, Math.floor((Date.now() - a.made) / 36e5)) : 0;   /* HD#377 (#676): پچھلے 30 گھنٹے کا سائن اپ — لال بارڈر */
      const fk = fuKind(st), fu = ph ? '<span class="aFu"><b>' + (FU_LBL[fk] || FU_LBL.hi) + '</b>' + ib('fuwa', '💬', 'تیار پیغام — واٹس ایپ', 'g') + ib('fusms', '✉️', 'تیار پیغام — SMS', '') + '</span>' : '';   /* HD0412FR308 */
      const tools = (ph ? '<a class="aIc" data-a="tel" href="tel:' + esc(ph) + '" title="کال">📞</a>' + (FIL === 'fu' ? '' : ib('wamsg', WAI, 'واٹس ایپ چیٹ', 'g')) : '') + ib('trialmsg', '🖼️', 'پوسٹر', 'g') + ib('welcomemsg', '🎉', 'خوش آمدید پوسٹر', 'g') + (ph && window.PBTAtt && PBTAtt.can(APP) ? ib('attach', '📎', 'ویڈیو / پوسٹر / میسج بھیجیں', 'g') : '')
        + (!live(st) ? ib('adel', '🗑️', 'ہٹائیں', 'r') : '')
        + (live(st) ? (x => x && x.id ? '<button class="aIc r" data-a="xend" data-id="' + esc(x.id) + '" title="پیکج ختم کریں">🗑️</button>' : '')(ENTS.find(z => z.active && z.aio === a.aio) || st.ent) : '');
      /* چالو پیکج والا کارڈ دور سے پہچانا جائے: سبز پس منظر؛ باقی دن کونے کے گول دائرے میں (HD#587، پرانی پتلی پٹی ختم) */
      const on = live(st);
      const tg = on ? '' : '<span class="aTag ' + ch[0] + '">' + esc(st.k === 'trial' ? '🎁 ٹرائل' : st.k === 'exp' ? '⌛ ختم' : ch[1]) + '</span>', xp = e && e.exp && st.k !== 'app' ? e.exp : st.exp, dot = st.k === 'rev' ? '' : st.k === 'life' || (e && e.life) ? dayDot(null) : xp ? dayDot(Math.max(0, dayLeft(xp)), xp) : '';
      return '<div class="aItem aC' + (on ? ' aOn' : '') + '" data-a="pick" data-v="' + esc(a.aio) + '" style="' + (nw ? 'border:2px solid #dc2626;' : '') + (dup > 1 ? 'border-right:5px solid #f59e0b;' : '') + (SEL && SEL.who.aio === a.aio ? 'background:#ecfeff' : '') + '">'
        + '<div class="pHd"><div><div class="aRow" style="flex-wrap:nowrap"><span class="aCode" style="color:#0e7490">' + esc(a.aio) + '</span>' + nmH(a, dup > 1 ? ' <small>⚠️×' + dup + '</small>' : '') + '</div>'
        + (nw ? '<div class="aSub" style="margin:2px 0 0;color:#b91c1c;font-weight:900">🔴 نیا سائن اپ — ' + (nwH ? nwH + ' گھنٹے پہلے' : 'ابھی ابھی') + ' · خوش آمدید پیغام بھیجیں</div>' : '')
        + '<div class="aL2">' + [tg].concat(L2).filter(Boolean).map(I).join(' · ') + '</div><div class="pL3">' + seen + popBtns(a, st) + '</div></div>' + dot + '</div>' + (dot && xp && (on || st.k === 'exp') ? '<div class="pRm"><span>' + (REM_APPS.includes(APP) ? remTag(a.rem) : '') + '</span><button class="aBtn" data-a="trialmsg" data-v="' + esc(a.aio) + '">' + REMT + '</button></div>' : '') + (on ? '' : refBy(a.aio))
        + '<div class="pR2"><span class="aL2">' + (ph ? '☎️ <a class="aTel" data-a="tel" href="tel:' + esc(ph) + '">' + esc(ph) + '</a>' : '') + '</span><span>' + tools + '</span></div>' + popBox(a)
        + ((FIL === 'fu' && !q) || (FIL === 'su' && !q && fu && (fk || Date.now() - (a.made || 0) < 3 * 864e5)) || (nw && !q && fu) ? '<div class="aFuR">' + fu + '</div>' : '')
        + (oneTap(a) || '<button class="pGo aPkGo" data-a="pickpk" data-v="' + esc(a.aio) + '">⚡ پیکج دیں</button>')
        + ((st.k === 'trial' || st.k === 'tend') && !st.extra ? slTag(a.aio) : '') + (live(st) ? '' : wantTag(a.want)) + '</div>';
    }).join('') + more + (list.length > SHOW ? '<button class="aBtn" data-a="amore" style="width:100%;margin-top:8px">⬇️ مزید دکھائیں (' + (list.length - SHOW) + ')</button>' : '') || '<div class="aSub" style="margin-top:8px">' + (BUSY ? '⏳' : FIL === 'su' && !q ? 'سب نئے لوگوں کو پیغام جا چکا ہے ✅' : 'اس خانے میں کوئی ID نہیں') + '</div>';
  }
  const endBtn = e => e && e.id ? '<button class="aBtn red" data-a="xend" data-id="' + esc(e.id) + '" style="padding:3px 10px;font-size:12px;margin-top:4px">🗑️ ختم کریں</button>' : '';
  /* HD2711FR204: حذف → سرور سے دوبارہ فہرست لے کر تصدیق → فوری پیغام */
  async function endPkg(eid) {
    if (BUSY) return wait();
    const e = ENTS.find(x => x.id === eid) || {}, who = e.aio || e.code || (SEL && SEL.who.aio) || '';
    if (!window.confirm('ID ' + who + (e.name ? ' (' + e.name + ')' : '') + (APP === 'MD' ? ' کا پیکج ختم کریں؟\n\n• فون انٹرنیٹ ملتے ہی بند ہو جائے گا\n• ریکارڈ اور باقی دن محفوظ رہیں گے، بعد میں آپ چاہیں تو واپس چلا سکیں گے' : ' کا پیکج ہمیشہ کے لیے ختم کریں؟'))) return;
    BUSY = ACT = true; MSG = '⏳ ختم ہو رہا ہے…'; OK = true; draw();
    let note = '';
    try {
      await call({ op: 'delete', id: eid });
      const l = await call({ op: 'list' });
      if ((l.list || []).some(x => x.id === eid && !(APP === 'MD' && x.revoked))) throw new Error('سرور پر پیکج ابھی موجود ہے');
      ENTS = l.list || []; AIDS.forEach(a => { if (a.aio === who && APP !== 'MD') a.ent = null; }); draw();
      note = '✅ ID ' + who + (APP === 'MD' ? ' کا پیکج ختم ہو گیا۔ باقی دن محفوظ ہیں۔' : ' کا پیکج سرور سے ختم ہو گیا۔') + ((APP === 'MA' || APP === 'MD') && e.aio ? '\nگاہک کے موبائل پر انٹرنیٹ کے ساتھ ایپ کھلتے ہی بند ہو جائے گا۔' : '');
      const open = SEL && SEL.who.aio; await loadAll(); if (open) await loadDetail(open);
      RES = null; SHARE = ''; MSG = note.replace('\n', ' '); OK = true;
    } catch (x) { if (!note) { MSG = '⚠️ ختم ہونے کی تصدیق نہیں ہوئی: ' + x.message; OK = false; note = MSG; } }
    BUSY = ACT = false; draw(); window.alert(note);
  }
  function drawList() { const n = document.getElementById('aiList'); if (n) n.innerHTML = listHTML(); const d = document.getElementById('aiDrop'); if (d) d.innerHTML = dropHTML(); }

  /* HD0512SA314 (#551): پیکج لگتے ہی اسی بندے کا کارڈ «✅ پیکج» خانے میں سبز ربن کے ساتھ سامنے — پرانے خانے میں اٹکا نہ رہے */
  function showAct(aio) { try { FIL = 'act'; AQ = aio; SHOW = 40; DROPON = false; } catch (e) {} }
  function searchRow() {
    return '<div class="aSr"><div class="aRow" style="flex-wrap:nowrap"><input type="text" id="aiQ" autocomplete="off" maxlength="60" value="' + esc(AQ) + '" placeholder="تلاش: نام / ' + IDN() + ' / موبائل" style="direction:ltr"><button class="aBtn" data-a="aref" ' + (BUSY ? 'disabled' : '') + '>🔄</button></div><div id="aiDrop">' + dropHTML() + '</div></div>';
  }
  function draw() {
    const o = document.getElementById('aiOv'); if (!o) return;
    const fq = document.activeElement && document.activeElement.id === 'aiQ' ? document.activeElement : null, fs = fq ? fq.selectionStart : 0;
    o.innerHTML = '<div class="aStk"><div class="aTop"><b>✅ ' + IDN() + ' — پیکج ایکٹیو کریں</b><button class="aX" data-a="aref" ' + (BUSY ? 'disabled' : '') + ' aria-label="تازہ کریں">🔄</button><button class="aX" data-a="close">✕</button></div>' + searchRow() + '</div>' +
      '<div class="aBox" style="padding:8px"><div class="aTabs">' + TABS.filter(([k]) => k === APP || !window.PBT_TAB_ARC(k)).map(([k, t]) => { const ic = window.PBTRemind && PBTRemind.icon && PBTRemind.icon(k); return '<button class="' + (APP === k ? 'on' : '') + '" data-a="tab" data-v="' + k + '" title="' + esc(t) + '">' + (ic ? '<img src="' + esc(ic) + '" alt="" loading="lazy">' : '') + '<span>' + t + '</span></button>'; }).join('') + '</div></div>' +
      (MSG ? '<div class="aMsg ' + (OK ? 'ok' : 'bad') + '">' + esc(MSG) + '</div>' : '') + (!SEL ? bkRqHTML() + pxHTML() + rqHTML() : '') + (APP === 'SM' && !SEL ? '<div class="aBox" style="border:2px solid #b45309"><button class="aBtn" data-a="rpaste" style="width:100%;border-color:#b45309;color:#92400e">🛟 دکان بحال کریں — دکان کا پیغام (موبائل + کوڈ) پیسٹ کریں</button>' + rcHTML() + '</div>' : '') + detailHTML() +
      '<div class="aBox">' + filHTML() +
      '<div id="aiList">' + listHTML() + '</div></div>' +
      (APP === 'MD' || APP === 'FM' || APP === 'MA' || APP === 'FF' ? '' : '<div class="aBox"><button class="aBtn" data-a="oldscr" style="width:100%">🛠️ پیکج بنانا / بدلنا (پرانی سکرین)</button></div>');
    if (fq) { const n = document.getElementById('aiQ'); if (n) { try { n.focus({ preventScroll: true }); n.setSelectionRange(fs, fs); } catch (e) {} } }   /* HD0512SA314: پس منظر کی تازگی سے کی بورڈ بند نہ ہو */   /* MD: پرانی سکرین مدرسہ نہیں جانتی — قیمت یہیں پیکج کے ساتھ */
  }

  /* ———— ڈویلپر پاس ورڈ — ہر تبدیلی سے پہلے ———— */
  function askPw(text) {
    return new Promise(res => {
      const m = document.createElement('div'); m.id = 'aiPw';
      m.innerHTML = '<div class="pBox"><b style="font-size:16px">🔐 ڈویلپر پاس ورڈ</b><div style="font-size:13px;color:#475569;margin:6px 0 10px;line-height:1.7">' + text + '</div><div style="display:flex;gap:6px"><input type="password" autocomplete="current-password" placeholder="پاس ورڈ"><button class="aBtn" data-p="eye" type="button">👁️</button></div><div class="aiPe"></div><div style="display:flex;gap:8px;margin-top:8px"><button class="aBtn" data-p="no" style="flex:1">منسوخ</button><button class="aBtn grn" data-p="ok" style="flex:2">✅ تصدیق</button></div></div>';
      document.body.appendChild(m);
      const inp = m.querySelector('input'); setTimeout(() => inp.focus(), 50);
      const done = v => { m.remove(); res(v); };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') m.querySelector('[data-p=ok]').click(); });
      m.addEventListener('click', async ev => {
        const t = ev.target.closest('[data-p]'); if (!t) return;
        if (t.dataset.p === 'no') return done(false);
        if (t.dataset.p === 'eye') { inp.type = inp.type === 'password' ? 'text' : 'password'; return; }
        const pw = inp.value; if (!pw) return;
        t.disabled = true; t.textContent = '⏳';
        let ok = false; try { ok = !!(window.Store && Store.ownerLogin && await Store.ownerLogin(pw)); } catch (e) {}
        if (ok) return done(true);
        t.disabled = false; t.textContent = '✅ تصدیق'; m.querySelector('.aiPe').textContent = '❌ پاس ورڈ غلط ہے'; inp.select();
      });
    });
  }
  async function guarded(text, fn, sure) {   /* sure: تصدیق پہلے ہو چکی */
    if (BUSY) return wait();
    /* HD2011FR136 (مالک کا حکم): الگ پاس ورڈ ختم — ڈویلپر لاگ اِن ہی کافی؛ سرور پہلے ہی مالک کے ٹوکن سے پہچانتا ہے۔ صرف «ٹھیک ہے؟» کی تصدیق */
    if (!sure && !window.confirm(String(text).replace(/<[^>]+>/g, '').replace(/\s*پاس ورڈ لکھیں:?\s*$/, '') + '\n\nٹھیک ہے؟')) return;
    BUSY = ACT = true; draw();
    try { await fn(); } catch (e) { MSG = '⚠️ ' + e.message; OK = false; }
    finally { BUSY = ACT = false; draw(); const o = document.getElementById('aiOv'); if (o) o.scrollTo({ top: 0, behavior: 'smooth' }); }
  }
  async function refresh(aio) { await loadAll(); await loadDetail(aio); }
  const val = id => { const n = document.getElementById(id); return n ? n.value : ''; };

  async function onClick(ev) {
    const t = ev.target.closest('[data-a]'); if (!t) return;
    if (t.dataset.a === 'tel') return;   /* کال کا لنک — تفصیل نہ کھلے */
    let a = t.dataset.a, v = t.dataset.v, credit = false; const id = t.dataset.id;
    if (a === 'close') { const o = document.getElementById('aiOv'); if (o) o.remove(); document.body.style.overflow = ''; return; }
    if (a === 'tab') {
      if (ACT) return wait();
      if (v === 'MCS') { const o = document.getElementById('aiOv'); if (o) o.remove(); document.body.style.overflow = ''; OLD('MCS'); return; }
      if (v === APP) return; APP = v; FIL = 'act'; FILAUTO = true; SEL = null; APK = ''; SHOWPK = false; RES = null; SHARE = ''; AQ = ''; SHOW = 40; MSG = ''; loadLocal(); showApp(); return;
    }
    if (a === 'oldscr') { const o = document.getElementById('aiOv'); if (o) o.remove(); document.body.style.overflow = ''; window.__licBypass = true; OLD(APP); return; }
    if (a === 'sfind') { const mob = String(v || '').replace(/\D/g, ''); if (mob.length < 10) { say('موبائل نمبر نہیں', false); return; } BUSY = true; draw(); try { const r = await call({ op: 'shopfind', mobile: mob }); SFIND = r.list || []; RC = null; } catch (e) { MSG = '⚠️ ' + e.message; OK = false; } BUSY = false; draw(); return; }
    if (a === 'rpaste') {   /* HD2411TU176 (مالک کا حکم): پرانا «دکان: … موبائل: … کوڈ: …» پیغام پیسٹ → وہی دکان انتظار والے فون پر */
      const t = prompt('📋 دکان کا پیغام پیسٹ کریں (دکان / موبائل / کوڈ):'); if (!t) return;
      const u = String(t).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
      const mm = u.replace(/[\s-]/g, '').match(/(?:\+?92|0)3\d{9}/), mob = mm ? '0' + mm[0].replace(/^\+?92|^0/, '') : '';
      const kc = u.match(/(?:کوڈ|code)\s*[:：]?\s*([A-Za-z0-9]{4})\s*-?\s*([A-Za-z0-9]{4})/i), code = kc ? (kc[1] + kc[2]).toUpperCase() : '';
      const sh = (u.match(/(?:دکان|shop)\s*[:：]\s*([^\n]+)/i) || [])[1] || '';
      if (!/^03\d{9}$/.test(mob) || code.length !== 8) { say('⚠️ پیغام میں موبائل (03…) اور 8 حروف کا کوڈ (مثلاً R4S7-RM97) نہیں ملا', false); return; }
      RC = { m: mob, c: code, shop: sh.trim(), owner: '', list: [] }; v = ''; a = 'rwait'; }
    if (a === 'wlr') { WL = null; draw(); return; }
    if (a === 'refpost') { const x = (REFL || []).find(y => y.id === v); if (x) refPostOpen(x); return; }
    if (a === 'refundo') { const x = (REFL || []).find(y => y.id === v) || { id: v };
      guarded('↩️ ریفرل واپس لیں؟\n\n' + v + ' «' + (x.newName || '') + '» ← دعوت: ' + (x.ref || '') + ' «' + (x.refName || '') + '»\n\n• بلانے والے کی ID سے ' + (x.days || 0) + ' دن کم ہوں گے' + (x.nd ? '\n• نئے مدرسے کے ' + x.nd + ' تحفے والے دن بھی کم ہوں گے' : '') + '\n(اصل خریدا پیکج ویسا رہے گا)', async () => {
        const r = await call({ op: 'mdrefundo', nid: v }); if (!r || !r.ok) throw new Error((r && r.reason) || 'نہیں ہوا');
        await loadAll(); MSG = '↩️ ریفرل واپس — ' + v + ' / ' + (x.ref || '') + ' کے دعوت والے دن ہٹ گئے'; OK = true; });
      return; }
    if (a === 'askrq' || a === 'askmv') { const x = (AIDS || []).find(y => y.aio === v); if (x) waGo(waNum(x.mobile), askTx(x, a === 'askmv')); return; }   /* HD#514 */
    if (a === 'bkhow') { const x = (AIDS || []).find(y => y.aio === v); if (x) waGo(waNum(x.mobile), 'السلام علیکم!\n' + (APP === 'AIO' ? 'AIO POS' : APP === 'MA' ? 'میرا مکتبہ' : 'آپ کا مدرسہ') + ' ایپ کا ریکارڈ واپس لانے کا طریقہ:\n\n1️⃣ نئے موبائل میں ایپ کھولیں\n2️⃣ «' + (APP === 'AIO' ? 'Restore my old account' : 'میرا پرانا اکاؤنٹ اور مکمل ڈیٹا بحال کریں') + '» دبائیں\n3️⃣ اپنا پہلے والا نمبر لکھیں: ' + aPh(x.mobile) + '\n4️⃣ اسکرین پر 4 ہندسوں کا تصدیقی نمبر آئے گا۔ ہم آپ کو کال کریں گے، وہ نمبر صرف اسی کال پر بتائیں۔\n\nاس کے بعد آپ کی ID' + (APP === 'AIO' ? '' : '، باقی دن') + ' اور ریکارڈ واپس آ جائیں گے۔'); return; }
    if (a === 'bkok' || a === 'bkno') {   /* 🛟 HD#560 */
      const x = (AIDS || []).find(y => y.aio === v) || { aio: v }, b = x.bk || {}, c = (b.ask && b.ask.c) || '';
      guarded(a === 'bkok' ? '🛟 ' + v + ' «' + (x.name || '—') + '» (' + (aPh(x.mobile) || '') + ')\n\nمحفوظ ریکارڈ (' + ((b.bk && (b.bk.max || b.bk.n)) || 0) + ' ' + BKN() + ' تک) اسی ID والے موبائل پر واپس لانے کی اجازت دیں؟' + (c ? '\n\n🔢 گاہک نے کال پر یہی نمبر بتایا؟ ' + c : '\n\nپہلے رجسٹرڈ نمبر پر کال کر کے تصدیق کر لیں۔') : v + ' کی ڈیٹا واپسی کی درخواست / اجازت ختم کریں؟', async () => {
        await call({ op: a, aio: v, c }); if (SEL && SEL.who.aio === v) await refresh(v); else await loadAll();
        RES = null; MSG = a === 'bkok' ? '✅ اجازت دے دی — گاہک کی ایپ میں «میرا ریکارڈ واپس لائیں» خود آ جائے گا' : '✅ ختم'; OK = true;
      });
      return;
    }
    if (a === 'pxok' || a === 'pxno') {   /* MD#293 */
      const x = (AIDS || []).find(y => y.aio === v) || { aio: v }, p = x.px || { exp: 0 }, t = pxLong(p) ? 'لائف ٹائم' : dayLeft(p.exp) + ' دن (' + dmy(p.exp) + ' تک)';
      guarded(v + ' «' + (x.name || '—') + '»\n\n' + (a === 'pxok' ? '✅ فون میں چلتا پیکج یہاں درج کریں؟\n' + t + '\nفون ویسے ہی چلتا رہے گا۔' : '⛔ یہ پیکج بند کریں؟\n' + t + '\nفون انٹرنیٹ ملتے ہی بند ہو جائے گا۔ ریکارڈ اور باقی دن محفوظ رہیں گے۔'), async () => {
        const r = await call({ op: 'aiopx', aio: v, keep: a === 'pxok' }); if (!r || !r.ok) throw new Error((r && r.reason) || 'نہیں ہوا');
        await loadAll(); if (SEL && SEL.who.aio === v) await loadDetail(v); RES = null; MSG = a === 'pxok' ? '✅ ' + v + ' کا پیکج درج ہو گیا' : '⛔ ' + v + ' کا پیکج بند، باقی دن محفوظ'; OK = true;
      });
      return;
    }
    if (a === 'mvok' || a === 'mvdel') {   /* MD#227 */
      const x = (AIDS || []).find(y => y.aio === v) || { aio: v }, keepN = a === 'mvok' && t.dataset.w === '1' ? endLeft(x) : 0, offN = a === 'mvok' && !keepN && endLeft(x);
      guarded(a === 'mvok' ? '📲 ' + v + ' «' + (x.name || '—') + '» (' + (aPh(x.mobile) || '') + ')\n\nکیا یہ اکاؤنٹ نئے موبائل پر منتقل کر دیں؟\n• یہی ID اور نام نئے موبائل پر' + (offN ? '، پیکج بند رہے گا' : keepN ? '، ' + leftT(keepN) + ' کے ساتھ' : '، سارے باقی دن بھی') + '\n• پرانا موبائل اس ID سے الگ ہو جائے گا' + (x.mv && x.mv.c ? '\n\n🔢 گاہک نے فون پر یہی نمبر بتایا؟ ' + x.mv.c : '\n\nپہلے گاہک کو فون کر کے تصدیق کر لیں۔') : '🗑️ ' + v + ' کی نئے موبائل والی درخواست رد کریں؟', async () => {
        const r = await call({ op: a === 'mvok' ? 'aiomove' : 'aiomovedel', aio: v, mvc: (x.mv && x.mv.c) || '' });
        if (!r || !r.ok) throw new Error((r && r.reason) || 'نہیں ہوا');
        if (keepN) await call({ op: 'aioadd', aio: v, days: keepN > 0 ? keepN : 0, life: keepN === -1 });
        await loadAll(); if (SEL && SEL.who.aio === v) await loadDetail(v); RES = null; MSG = a === 'mvok' ? '✅ ' + v + ' نئے موبائل پر منتقل — گاہک کے نئے موبائل پر چند سیکنڈ میں خود کھل جائے گا' : '✅ درخواست رد'; OK = true;
      });
      return;
    }
    if (a === 'rqdel') {   /* HD2611TH192 (مالک کا حکم): پیکج کی درخواست صاف کرنے کا بٹن — صرف درخواست ہٹتی ہے، ID / پیکج / ٹرائل کو کچھ نہیں ہوتا */
      const x = (AIDS || []).find(y => y.aio === v) || { aio: v }, p = PK.find(y => x.want && y.id === x.want.pkg);
      guarded('🗑️ کیا آپ ' + v + ' «' + (x.name || '—') + '» کی پیکج کی درخواست حذف کرنا چاہتے ہیں؟\n\n📦 ' + (p ? p.name : ((x.want && x.want.pkg) || '')) + '\n\nصرف درخواست فہرست سے ہٹے گی — ID اور اس کا پیکج / ٹرائل ویسا ہی رہے گا۔', async () => {
        const r = await call({ op: 'aiowantdel', aio: v });
        if (!r || !r.ok) throw new Error((r && r.reason) || 'نہیں ہوا');
        await loadAll(); if (SEL && SEL.who && SEL.who.aio === v) await loadDetail(v);
        RES = null; MSG = '✅ ' + v + ' کی درخواست حذف ہو گئی'; OK = true;
      });
      return;
    }
    if (a === 'noop') return;
    if (a === 'codesend') { try { if (navigator.share) await navigator.share({ text: v }); else window.open('https://wa.me/?text=' + encodeURIComponent(v), '_blank'); } catch (e) {} return; }
    if (a === 'pop') { POP = v === POP ? '' : v; drawList(); return; }
    if (a === 'fmo') { FMO = v; FME = false; drawList(); return; }
    if (a === 'fme') { FME = !FME; drawList(); return; }
    if (a === 'fmm') { FMM = !FMM; draw(); return; }
    if (a === 'oneb') { const k = v.indexOf('|'); ONEB[v.slice(0, k)] = v.slice(k + 1); drawList(); return; }
    if (a === 'one') {   /* ⚡ HD#580 */
      if (BUSY) return; const [id1, pk1] = v.split('|'); await pick(id1); if (!SEL || !SEL.who || SEL.who.aio !== id1 || !PK.some(p => p.id === pk1)) { say('ID نہیں کھلی — صفحہ تازہ کریں', false); return; }
      APK = pk1; a = 'aact';
    }
    if (a === 'rqgot' || a === 'rqdue') {   /* HD#518: وہی پرانا ایکٹیو کا راستہ (aact) — «پیسے مل گئے» میں رقم کی تصدیق */
      if (BUSY) return; await pick(v); const wn = SEL && SEL.who && SEL.who.aio === v && SEL.who.want;
      if (!wn || !PK.some(p => p.id === wn.pkg)) { say('درخواست نہیں ملی — صفحہ تازہ کریں', false); return; }
      APK = wn.pkg; credit = a === 'rqdue'; a = 'aact';
    }
    if (a === 'rqopen') { await pick(v); if (SEL && SEL.who && SEL.who.want && SEL.who.want.pkg) { APK = SEL.who.want.pkg; SHOWPK = true; draw(); } return; }
    if (a === 'dpay') { const x = (AIDS || []).find(y => y.aio === v) || (SEL && SEL.who && SEL.who.aio === v ? { aio: v, name: SEL.who.name, ent: SEL.ent } : null); const left = x && x.ent && x.ent.due ? x.ent.due.amt : 0;
      /* HD#522: ایک ہی تصدیق — رقم پہلے سے لکھی */
      const g0 = prompt('💰 کیا واقعی پیسے مل گئے؟\n\n' + v + ' ' + ((x && x.name) || '') + '\nباقی: ' + Number(left).toLocaleString('en-US') + ' روپے\n\nجتنی رقم ملی وہ لکھیں۔' + (PAYAPP() ? ' OK دباتے ہی گاہک کو ایپ میں شکریہ کا پیغام چلا جائے گا۔' : ''), String(left || '')); if (g0 === null) return;
      const g = Number(String(pn(g0)).replace(/[^0-9]/g, '') || 0); if (!g) { say('رقم نہیں لکھی', false); return; }
      BUSY = true; draw(); try { const r = await call({ op: 'aiodue', aio: v, got: g }); if (r && r.ok) { say(r.ent && r.ent.due ? '✅ وصول — ابھی باقی ' + Number(r.ent.due.amt).toLocaleString('en-US') + ' روپے' : '✅ پوری رقم وصول — یاد دہانی ختم' + refLine(r.ref), true); await loadAll(); refPop(r.ref, v); if (SEL) await loadDetail(SEL.who.aio); } else say('⚠️ ' + ((r && r.reason) || 'نہیں ہوا'), false); } catch (e) { say('⚠️ ' + e.message, false); } BUSY = false; draw(); return; }
    if (a === 'duewa') { const x = dueL().find(y => y.aio === v); if (x) waGo(waNum(x.mobile), dueTx(x)); return; }
    if (a === 'dby') { const x = dueL().find(y => y.aio === v); if (!x || BUSY) return; const by = askBy(x.name || v, x.ent.due.amt); if (!by) return;
      BUSY = true; draw(); try { const r = await call({ op: 'aiodue', aio: v, dueBy: by }); if (!r || !r.ok) throw new Error((r && r.reason) || 'نہیں ہوا'); await loadAll(); say('✅ نئی تاریخ ' + byT(by) + (PAYAPP() ? ' — اس دن گاہک کی ایپ خود یاد دلائے گی' : ''), true); } catch (e) { say('⚠️ ' + e.message, false); } BUSY = false; draw(); return; }
    if (a === 'trend') { /* HD2411TU183 (مالک کا حکم — SM2411TU314): اسی موبائل کا مفت ٹرائل فوراً ختم (پیکج پر اثر نہیں) */
      if (!confirm('⛔ موبائل ' + v + ' کا مفت ٹرائل ابھی ختم کریں؟\n\nگاہک کے فون پر (انٹرنیٹ ملتے ہی، چند منٹ میں) ٹرائل ختم ہو جائے گا — پیکج لینا ہو گا۔\nپیکج والے گاہک پر کوئی اثر نہیں۔')) return;
      BUSY = true; draw(); try { const r = await call({ op: 'smtrialend', mob: v }); if (r && r.ok) { if (SEL) SEL.trial = r; say('✅ اس موبائل کا مفت ٹرائل ختم کر دیا', true); } else say('⚠️ ' + ((r && r.reason) || 'نہیں ہوا'), false); } catch (e) { say('⚠️ ' + e.message, false); } BUSY = false; draw(); return; }
    if (a === 'rpushq') { const x0 = (WL || []).find(y => y.w === v) || {};
      const t = prompt('📲 فون ' + String(v).slice(-4) + (x0.mob ? ' (' + x0.mob + ')' : '') + ' پر کون سی دکان؟\n\nدکان کا پیغام پیسٹ کریں (دکان / موبائل / کوڈ):'); if (!t) return;
      const P = parseShop(t); if (!/^03\d{9}$/.test(P.mob) || P.code.length !== 8) { say('⚠️ پیغام میں موبائل (03…) اور 8 حروف کا کوڈ (مثلاً R4S7-RM97) نہیں ملا', false); return; }
      RC = { m: P.mob, c: P.code, shop: P.shop, owner: '', list: WL || [] }; a = 'rpush'; }
    if (a === 'rpick' || a === 'rwait') { if (a === 'rpick') { const p = String(v || '').split('|'); RC = { m: p[0], c: p[1], shop: p[2] || '', owner: p[3] || '', list: [] }; } if (!RC) return;
      BUSY = true; draw(); try { const r = await call({ op: 'shopwaits', app: 'SM', aio: SEL && SEL.who ? SEL.who.aio : '' }); RC.list = r.list || []; MSG = ''; } catch (e) { say('⚠️ ' + e.message, false); } BUSY = false; draw(); return; }
    if (a === 'rpush') { if (!RC) return; const x = (RC.list || []).find(y => y.w === v) || {};
      if (!confirm('📲 «' + (RC.shop || 'دکان') + '» (' + RC.m + ') اس فون پر چالو کریں؟\n\n📱 پہچان: ' + String(x.w || '').slice(-4) + '\n' + (x.ua || '') + (x.match ? '\n✅ فون کی پہچان اسی SM ID سے ملتی ہے' : '\n⚠️ پہچان نہیں ملی — گاہک سے پوچھ کر تسلی کریں کہ یہی فون ہے') + '\n\nاس فون پر دکان کا سارا ریکارڈ آ جائے گا۔')) return;
      BUSY = true; draw(); try { const r = await call({ op: 'shoppush', app: 'SM', w: v, aio: SEL && SEL.who ? SEL.who.aio : '', m: RC.m, c: RC.c, shop: RC.shop, owner: RC.owner }); if (r && r.ok) { RC.done = true; RC.at = Date.now(); x.sent = true; MSG = ''; rcWatch(); } else say(r && r.reason === 'no_phone' ? '⚠️ یہ فون اب انتظار میں نہیں — «🔄 تازہ کریں»' : '⚠️ ' + ((r && r.reason) || 'نہیں ہوا'), false); } catch (e) { say('⚠️ ' + e.message, false); } BUSY = false; draw(); return; }
    if (a === 'aclose') { SEL = null; SFIND = null; RC = null; APK = ''; SHOWPK = false; RES = null; SHARE = ''; draw(); return; }
    if (a === 'xend') return endPkg(id);   /* HD#556 (#974): پہلے «if (!SEL) return» کے نیچے تھا — فہرست والا 🗑️ کچھ نہیں کرتا تھا */
    if (a === 'fil') { FIL = v; SHOW = 40; AQ = ''; DROPON = false; draw(); return; }
    if (a === 'ord') { ORD = v === 'old' ? 'old' : 'new'; SHOW = 40; draw(); return; }
    if (a === 'amore') { SHOW += 40; draw(); return; }
    if (a === 'aref') { AQ = val('aiQ'); BUSY = true; draw(); try { await loadAll(); if (SEL) await loadDetail(SEL.who.aio); } catch (e) { MSG = '⚠️ ' + e.message; OK = false; } finally { BUSY = false; draw(); } return; }
    if (a === 'pick') { pick(v); return; }
    if (a === 'pktoggle') { SHOWPK = !SHOWPK; draw(); return; }
    if (a === 'pkgo') { SHOWPK = true; draw(); setTimeout(() => { const h = document.getElementById('aPkH'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60); return; }
    if (a === 'pickpk') { await pick(v); if (SEL) { SHOWPK = true; draw(); setTimeout(() => { const h = document.getElementById('aPkH'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 120); } return; }
    if (a === 'apk') { APK = APK === v ? '' : v; SHARE = ''; draw(); return; }
    if (a === 'copy') { let ok = false; try { await navigator.clipboard.writeText(v); ok = true; } catch (e) { try { const ta = document.createElement('textarea'); ta.value = v; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e2) {} } if (t.dataset.q) { try { document.getElementById('toast').style.zIndex = 9100; toast(ok ? '📋 دکان کا نمبر + کوڈ کاپی ہو گیا' : '⚠️ کاپی نہیں ہوا'); } catch (e) {} return; } say(ok ? '📋 کاپی ہو گیا' : '⚠️ کاپی نہیں ہوا', ok); return; }
    if (a === 'shwa') { waGo(waNum(SEL && SEL.who && SEL.who.mobile), v); return; }
    if (a === 'send') { try { if (navigator.share) { await navigator.share({ text: v }); } else { window.open('https://wa.me/?text=' + encodeURIComponent(v), '_blank'); } } catch (e) {} return; }
    if (a === 'wamsg') {   /* HD0412FR296: سیدھا واٹس ایپ پیغام (وہی متن جو پوسٹر کے ساتھ) */
      const x = AIDS.find(z => z.aio === v) || (SEL && SEL.who.aio === v ? SEL.who : null); if (!x || !window.PBTRemind) return;
      { const k = APP + '|' + x.aio, a0 = (slLoad(), SLOG[k] || []); if (a0.length && d0(a0[a0.length - 1]) === d0(Date.now()) && !confirm('اس بندے کو آج ہی پیغام بھیجا جا چکا ہے (' + hm(a0[a0.length - 1]) + ')۔ کیا دوبارہ بھیجنا ہے؟')) return; }
      const c = PBTRemind.content({ app: APP, name: x.name, aio: x.aio, idn: IDN(), st: ST[x.aio] || idState(x, x.dev) }), n = waNum(x.mobile);
      waGo(n, c.text); armSent(APP + '|' + x.aio, n, c.text);
      return;
    }
    if (a === 'fuwa' || a === 'fusms') {   /* HD0412FR308: ⏰ فالو اپ — حالت کے مطابق تیار پیغام */
      const x = AIDS.find(z => z.aio === v); if (!x) return;
      const st0 = ST[x.aio] || idState(x, x.dev), txt = fuText(x, st0, fuKind(st0)), n = waNum(x.mobile);
      { const k = APP + '|' + x.aio, a0 = (slLoad(), SLOG[k] || []); if (a0.length && d0(a0[a0.length - 1]) === d0(Date.now()) && !confirm('اس بندے کو آج ہی پیغام بھیجا جا چکا ہے (' + hm(a0[a0.length - 1]) + ')۔ کیا دوبارہ بھیجنا ہے؟')) return; }
      armSent(APP + '|' + x.aio, n, txt); if (a === 'fusms' && PEND) PEND.sms = true;
      try { if (a === 'fuwa') waGo(n, txt); else location.href = 'sms:' + (n ? '+' + n : '') + '?body=' + encodeURIComponent(txt); } catch (e) {}
      return;
    }
    if (a === 'attach') {   /* 📎 HD#531 (#937): اسی ایپ کی ویڈیو / پوسٹر / میسج — نمبر محفوظ ہونا ضروری نہیں */
      const x = AIDS.find(z => z.aio === v); if (!x || !window.PBTAtt) return;
      const st0 = ST[x.aio] || idState(x, x.dev), n = waNum(x.mobile) || x.mobile; let msg = '';
      try { msg = PBTRemind.content({ app: APP, name: x.name, aio: x.aio, idn: IDN(), st: st0, welcome: live(st0) || st0.k === 'trial' }).text; } catch (e) {}
      window.PBTAtt.open({ app: APP, name: x.name, mobile: n, msg, onSend: t => armSent(APP + '|' + x.aio, n, t) });
      return;
    }
    if (a === 'welcomemsg') {   /* HD#458 (#789): نئے سائن اپ کا «خوش آمدید» پوسٹر — ہر وقت تیار (ٹرائل چل رہا ہو، ختم ہو یا پیکج ہو) */
      const x = AIDS.find(z => z.aio === v) || (SEL && SEL.who.aio === v ? SEL.who : null); if (!x) return;
      { const k = APP + '|' + x.aio, a0 = (slLoad(), SLOG[k] || []); if (a0.length && d0(a0[a0.length - 1]) === d0(Date.now()) && !confirm('اس بندے کو آج ہی پیغام بھیجا جا چکا ہے (' + hm(a0[a0.length - 1]) + ')۔ کیا دوبارہ بھیجنا ہے؟')) return; }
      if (window.PBTRemind) { const st0 = ST[x.aio] || idState(x, x.dev), n = waNum(x.mobile); window.PBTRemind.open({ app: APP, name: x.name, aio: x.aio, idn: IDN(), st: st0, welcome: true, mobile: n || x.mobile, onSend: t => armSent(APP + '|' + x.aio, n, t) }); return; }
      const n2 = waNum(x.mobile), m2 = 'السلام علیکم! ' + (x.name ? x.name + ' صاحب، ' : '') + 'خوش آمدید 🌹';
      waGo(n2, m2); armSent(APP + '|' + x.aio, n2, m2);
      return;
    }
    if (a === 'trialmsg') {
      const x = AIDS.find(z => z.aio === v) || (SEL && SEL.who.aio === v ? SEL.who : null); if (!x) return;
      { const k = APP + '|' + x.aio, a0 = (slLoad(), SLOG[k] || []); if (a0.length && d0(a0[a0.length - 1]) === d0(Date.now()) && !confirm('اس بندے کو آج ہی پیغام بھیجا جا چکا ہے (' + hm(a0[a0.length - 1]) + ')۔ کیا دوبارہ بھیجنا ہے؟')) return; }
      /* HD0412FR292: ہر ایپ کا اپنا نام / آئیکن / اردو پوسٹر (remind.js) */
      if (window.PBTRemind) { const st0 = ST[x.aio] || idState(x, x.dev); window.PBTRemind.open({ app: APP, name: x.name, aio: x.aio, idn: IDN(), st: st0, mobile: waNum(x.mobile) || x.mobile, push: remPush(APP, x), onPkg: live(st0) || st0.k === 'exp' ? () => pick(x.aio) : null, onSend: t => armSent(APP + '|' + x.aio, waNum(x.mobile), t) }); return; }
      const msg = trialMsg(x), n = waNum(x.mobile);
      waGo(n, msg); armSent(APP + '|' + x.aio, n, msg);
      return;
    }
    if (a === 'bulkdel') {   /* HD0512SA312 (#550): ٹرائل / پیکج ختم والی سب IDs ایک ساتھ ہٹانا — چلتے پیکج والی کو سرور بھی نہیں ہٹاتا */
      calc(); const q0 = AQ.trim().toUpperCase();
      const C = AIDS.filter(x => tabOf(x) === 'dead' && !x.want && (!q0 || (x.aio + ' ' + (x.name || '') + ' ' + aPh(x.mobile) + ' ' + (x.gmail || '')).toUpperCase().indexOf(q0) >= 0));
      if (!C.length) { say('ہٹانے کے لیے کوئی ID نہیں', false); return; }
      guarded('⚠️ ' + C.length + ' ختم شدہ IDs (ٹرائل یا پیکج ختم، کوئی پیکج نہیں چل رہا) فہرست سے ہٹانی ہیں؟\n\nچلتے پیکج والی ID کبھی نہیں ہٹے گی۔ ریکارڈ اندر رہے گا تاکہ اسی فون کو نیا مفت ٹرائل نہ ملے۔', async () => {
        let ok = 0, bad = 0;
        for (const x of C) { try { await call({ op: 'aiodel', aio: x.aio }); ok++; } catch (e) { bad++; } }
        await loadAll(); if (SEL) { SEL = null; }
        RES = null; MSG = '✅ ' + ok + ' IDs ہٹ گئیں' + (bad ? ' · ⚠️ ' + bad + ' نہیں ہٹیں' : ''); OK = !bad;
      });
      return;
    }
    if (a === 'adel') {   /* HD2011FR137 (مالک کا حکم): ڈیلیٹ سے پہلے نام + موبائل + وجہ کے ساتھ تصدیق؛ پیکج / چالو ٹرائل والی ID پر ڈیلیٹ ہی نہیں */
      const x = AIDS.find(z => z.aio === v) || ((SEL && SEL.others) || []).find(z => z.aio === v) || (SEL && SEL.who.aio === v ? SEL.who : null) || { aio: v };
      const nm = x.name || '—', ph = aPh(x.mobile) || '—', st = idState({ aio: v, gmail: x.gmail || (SEL && SEL.who.gmail) || '', mobile: x.mobile, made: x.made, name: x.name });
      const who = '«' + nm + '» (ID: ' + v + ' · موبائل: ' + ph + ')';
      if (live(st)) { window.alert('🚫 یہ ID ڈیلیٹ نہیں کی جا سکتی\n\n' + who + '\nاس پر پیکج چل رہا ہے' + (st.k === 'life' ? ' — لائف ٹائم۔' : ' — ' + st.left + ' دن باقی ہیں۔') + '\n\nپیکج والی ID ڈیلیٹ نہیں ہو سکتی۔'); return; }
      if (st.k === 'app') { window.alert('🚫 یہ ID ڈیلیٹ نہیں کی جا سکتی — اس فون میں پیکج چل رہا ہے (' + st.left + ' دن باقی)'); return; }
      if (st.k === 'trial') { window.alert('🚫 یہ ID ڈیلیٹ نہیں کی جا سکتی\n\n' + who + '\nاس پر ابھی ٹرائل چل رہا ہے — ' + st.left + ' دن باقی ہیں (ٹرائل ختم ہو گا: ' + dmy(st.exp) + ')۔\n\nٹرائل ختم ہونے کے بعد ڈیلیٹ کر سکتے ہیں۔'); return; }
      const why = st.k === 'tend' ? 'اس ID پر کوئی پیکج نہیں ہے۔\nاس کا ٹرائل ختم ہو چکا ہے (ختم ہوا: ' + dmy(st.exp) + ')۔' : st.k === 'rev' ? 'اس ID کا پیکج معطل ہے۔' : 'اس ID کا پیکج ختم ہو چکا ہے (' + dmy(st.exp) + ')۔';
      guarded('⚠️ کیا آپ واقعی ' + who + ' ڈیلیٹ کرنا چاہتے ہیں؟\n\n' + why + (st.extra ? '\nاس بندے کا پیکج دوسری ID پر چل رہا ہے۔' : '') + '\n\nڈیلیٹ کے بعد یہ فہرست سے غائب ہو جائے گی (ریکارڈ اندر رہے گا تاکہ اسی فون کو نیا مفت ٹرائل نہ ملے)۔', async () => {
        await call({ op: 'aiodel', aio: v });
        await loadAll(); if (SEL) { if (v === SEL.who.aio) { SEL = null; } else { await loadDetail(SEL.who.aio); } }
        RES = null; MSG = '✅ ' + nm + ' کی ID ' + v + ' ڈیلیٹ ہو گئی'; OK = true;
      });
      return;
    }
    if (!SEL) return;
    const w = SEL.who, name = (w.name || '');
    if (a === 'ashare') { SHARE = aioMsg(w, SEL.ent); draw(); return; }
    if (a === 'dtoggle') { SEL.discOpen = !SEL.discOpen; draw(); return; }
    if (a === 'dsave') {   /* HD0212WE276: اس گاہک کی خاص قیمتیں سرور پر */
      const d = {}; document.querySelectorAll('#aiOv [data-dc]').forEach(i => { const n = parseInt(String(pn(i.value)).replace(/[^0-9]/g, ''), 10); if (n > 0) d[i.dataset.dc] = n; });
      BUSY = true; draw();
      try { const r = await call({ op: 'aiodisc', aio: w.aio, disc: d }); w.disc = r.disc || null; say('💾 ' + Object.keys(d).length + ' خاص قیمتیں محفوظ — ' + (name || w.aio), true); }
      catch (e) { say('❌ ' + (e.message || e), false); }
      BUSY = false; draw(); return;
    }
    if (a === 'dlist') {   /* HD0212WE276: ایک کلک میں پیکجوں کی قیمتیں (خاص قیمت ہو تو وہی) — گاہک کے واٹس ایپ پر */
      const nm = APP === 'FM' ? 'فروٹ منڈی' : 'سبزی منڈی', d = w.disc || {}, keys = Object.keys(d);
      const list = PK.filter(p => p.active !== false && (keys.length ? keys.includes(p.id) : fullOf(p.id) > 0));
      if (!list.length) { say('پہلے پیکجوں کی قیمت یا اس گاہک کی خاص قیمت لکھیں', false); return; }
      const fmt = n => Number(n).toLocaleString('en-US');
      const L = ['📦 ' + nm + ' — پیکج اور قیمتیں', '👤 ' + (name || '') + ' · 🆔 ' + w.aio, ''];
      list.forEach(p => { const f = fullOf(p.id), dc = discOf(w, p.id); L.push('▪️ ' + p.name + ': ' + (dc && f > dc ? 'Rs ' + fmt(f) + ' ← آپ کے لیے Rs ' + fmt(dc) : 'Rs ' + fmt(dc || f))); });
      L.push('', 'اپنی ایپ میں «📦 پیکج منگوائیں» سے پیکج چنیں، رقم بھیج کر اسکرین شاٹ بھیج دیں — تصدیق ہوتے ہی پیکج خود لگ جائے گا، کوئی کوڈ نہیں۔');
      const msg = L.join('\n'); SHARE = msg; draw();
      const n = String(w.mobile || '').replace(/\D/g, '').slice(-10);
      waGo(n.length === 10 ? '92' + n : '', msg);
      return;
    }
    if (a === 'apay') {
      const p = PK.find(x => x.id === APK); if (!p) return;
      if (APP === 'MD') { SHARE = ['مدرسہ سافٹ ویئر — ' + p.name, '🆔 MD ID: ' + w.aio, '🕌 ' + name, '⏳ ' + p.days + ' دن · 📱 ' + 'دو موبائل (مہتمم + استاد) اور والدین کا لنک', PRICE[p.id] ? '💰 رقم: ' + PRICE[p.id] + ' روپے' : '', '', 'رقم بھیج کر اسکرین شاٹ بھیج دیں — تصدیق کے بعد پیکج آپ کی ایپ میں خود لگ جائے گا، کوئی کوڈ نہیں۔'].filter((x, i) => x || i === 5).join('\n'); draw(); return; }
      if (APP === 'MA') { SHARE = ['میرا مکتبہ — ' + p.name, '🆔 MA ID: ' + w.aio, '👤 ' + name, '⏳ ' + p.days + ' دن', PRICE[p.id] ? '💰 رقم: ' + PRICE[p.id] + ' روپے' : '', '', 'رقم بھیج کر اسکرین شاٹ بھیج دیں — پیکج فوراً آپ کی ایپ میں خود لگ جائے گا، کوئی کوڈ نہیں۔'].filter((x, i) => x || i === 5).join('\n'); draw(); return; }
      if (APP === 'FM') { const dc = discOf(w, p.id); SHARE = ['فروٹ منڈی — ' + p.name, '🆔 FM ID: ' + w.aio, '👤 ' + name, '⏳ ' + p.days + ' دن · 👥 مالک' + (p.devices > 1 ? ' + ' + (p.devices - 1) + ' ملازم' : ''), PRICE[p.id] ? '💰 پیکج کی قیمت: ' + Number(String(PRICE[p.id]).replace(/[^0-9]/g, '')).toLocaleString('en-US') + ' روپے' : '', dc ? '🎁 آپ کے لیے: ' + dc.toLocaleString('en-US') + ' روپے' : '', '', 'رقم بھیج کر اسکرین شاٹ بھیج دیں — پیکج فوراً آپ کی ایپ میں خود لگ جائے گا، کوئی کوڈ نہیں۔'].filter((x, i) => x || i === 6).join('\n'); draw(); return; }
      if (APP === 'SM') { SHARE = ['سبزی منڈی — ' + p.name, '🆔 SM ID: ' + w.aio, '👤 ' + name, (p.life ? '♾️ لائف ٹائم' : '⏳ ' + p.days + ' دن') + ' · 👥 مالک' + (p.devices > 1 ? ' + ' + (p.devices - 1) + ' ملازم' : ''), PRICE[p.id] ? '💰 رقم: ' + PRICE[p.id] + ' روپے' : '', '', 'رقم بھیج کر اسکرین شاٹ بھیج دیں — پیکج فوراً آپ کی ایپ میں خود لگ جائے گا، کوئی کوڈ نہیں۔'].filter((x, i) => x || i === 5).join('\n'); draw(); return; }
      SHARE = [PNM() + ' — ' + p.name, '🆔 ' + IDN() + ': ' + w.aio, '👤 ' + name, (p.life ? '♾️ Lifetime' : '⏳ ' + p.days + ' days') + ' · 📱 ' + p.devices + ' phone(s)', PRICE[p.id] ? '💰 Amount: Rs ' + PRICE[p.id] : '', '', 'Please send the payment and a screenshot. Your package will be switched on right after — no code needed.'].filter((x, i) => x || i === 5).join('\n');
      draw(); return;
    }
    if (a === 'aadd') {
      const life = v === 'life', days = life ? 0 : v === 'n' ? (parseInt(pn(val('aAddN')), 10) || 0) : parseInt(v, 10);
      if (!life && !(days > 0)) { say('دن کی تعداد لکھیں', false); return; }
      guarded('<b>' + esc(w.aio) + '</b> (' + esc(name) + ') میں ' + (life ? '<b>لائف ٹائم</b> دینا' : '<b>' + days + ' دن</b> جوڑنا') + ' ہے۔ پاس ورڈ لکھیں:', async () => {
        const r0 = await call({ op: 'aioadd', aio: w.aio, days, life }); await refresh(w.aio);
        showAct(w.aio); makeRes(life ? '♾️ لائف ٹائم مل گیا' : '✅ ' + days + ' دن جوڑ دیے', SEL && SEL.ent ? SEL : r0, '📱 گاہک کا فون خود اپڈیٹ ہو جائے گا'); MSG = '';
      });
      return;
    }
    if (a === 'aact') {
      const p = PK.find(x => x.id === APK); if (!p) return; fmRates();
      /* HD#520 (مالک کا حکم، 24 دسمبر 2026 — پہلے والی تین تصدیقیں ختم، دوبارہ نہ لگائیں): صرف ایک خانہ — رقم پہلے سے لکھی، OK = چالو۔
         کم لکھیں تو باقی سرور پر ادھار (`due`) اور «⏳ پیسے باقی» کی یاد دہانی؛ 0 لکھیں تو پوری رقم ادھار؛ رقم کا پتہ ہی نہ ہو تو عام «ٹھیک ہے؟» */
      const wa = (w.want && w.want.pkg === p.id && w.want.amt) ? String(w.want.amt) : '', dc0 = discOf(w, p.id), full0 = fullOf(p.id) || Number(String(wa).replace(/[^0-9]/g, '')) || 0;
      const due = dc0 ? String(dc0) : String(PRICE[p.id] || wa || p.price || '').replace(/[^0-9]/g, '');   /* HD0212WE276: خاص قیمت ہو تو وصولی وہی، اصل قیمت ریکارڈ میں */
      let FP = null; if (PAYAPP()) {   /* HD#581؛ HD#587: سبزی منڈی، مکتبہ، مدرسہ بھی */
        if (!Number(due)) { SEL = null; APK = ''; FMO = w.aio; FME = true; say('پہلے اس پیکج کی قیمت لکھیں', false); draw(); return; }
        FP = await fmPay(p, w, name || w.aio, Number(due), full0, wa && Number(wa) !== Number(due) ? 'گاہک کو ایپ میں دکھی رقم: <bdi dir="ltr">Rs ' + rs(wa) + '</bdi>' : '', credit); if (!FP) { SEL = null; APK = ''; say('⏸️ پیکج نہیں لگا', false); draw(); return; }
      }
      const got0 = FP ? String(FP.got) : credit ? '0' : window.prompt('💰 پیسے مل گئے؟\n\n' + (name || w.aio) + ' (' + w.aio + ')' + (w.mobile ? ' · ' + aPh(w.mobile) : '') + '\nپیکج: ' + p.name + (dc0 && full0 > dc0 ? '\nاصل قیمت: ' + full0.toLocaleString('en-US') + ' روپے\n🏷️ اس گاہک کی خاص قیمت: ' + dc0.toLocaleString('en-US') + ' روپے' : due ? '\nپیکج کی رقم: ' + Number(due).toLocaleString('en-US') + ' روپے' : '') + (wa && wa !== due ? '\nگاہک کو ایپ میں دکھی رقم: ' + Number(wa).toLocaleString('en-US') + ' روپے' : '') + '\n\nجتنی رقم ملی وہ لکھیں (کم لکھیں تو باقی ادھار لکھی جائے گی)۔\nOK دباتے ہی پیکج چالو ہو جائے گا۔', due);
      if (got0 === null) { say('⏸️ پیکج نہیں لگا', false); return; }
      const got = Number(String(pn(got0)).replace(/[^0-9]/g, '') || 0), dueN = Number(due || 0);
      const left = Math.max(0, dueN - got);
      if (credit && !left) { say('پہلے پیکج کی قیمت لکھیں', false); return; }
      const by = FP ? FP.by : '';   /* HD#522: وعدے کی تاریخ */
      PRICE[p.id] = PRICE[p.id] || due;
      guarded('<b>' + esc(w.aio) + '</b> (' + esc(name) + ') پر <b>«' + esc(p.name) + '»</b> · 💰 وصول: <b>Rs ' + esc(got.toLocaleString('en-US')) + '</b>' + (left ? ' · <b style="color:#b91c1c">⏳ باقی Rs ' + esc(left.toLocaleString('en-US')) + '</b>' : '') + ' — ایکٹیو ہو گا' + '۔ پاس ورڈ لکھیں:', async () => {
        const r = await call({ op: 'aiogrant', aio: w.aio, pkgId: p.id, price: String(got), full: full0 ? String(full0) : '', got, due: left, dueBy: by });
        FMO = ''; FME = false; if (FP && APP === 'FM') { SEL = null; APK = ''; SHOWPK = false; RES = null; SHARE = ''; AQ = ''; await loadAll(); MSG = '✅ پیکج لگ گیا: ' + w.aio + ' · ' + p.name + ' · ' + dmy(r.ent.exp) + ' تک · وصول ' + rs(got) + (left ? ' · ادھار ' + rs(left) : ''); OK = true; return; }
        APK = ''; SHOWPK = false; SHARE = aioMsg(r.who, r.ent); await refresh(w.aio); showAct(w.aio); makeRes('✅ پیکج ایکٹیو ہو گیا' + (left ? ' — ⏳ باقی ' + left.toLocaleString('en-US') + ' روپے' + (by ? ' · وعدہ ' + byT(by) : '') : '') + refLine(r.ref), SEL && SEL.ent ? SEL : r); MSG = ''; refPop(r.ref, w.aio);   /* 🤝 HD#481: دعوت کا نتیجہ */
      }, got > 0 || dueN > 0);
      return;
    }
    if (a === 'aop' && t.dataset.op === 'delete') return endPkg(id);
    if (a === 'aop') {
      const op = t.dataset.op, txt = { revoke: 'معطل کرنا (فون 30 منٹ میں بند ہو جائے گا)', unrevoke: 'بحال کرنا', reset: 'فون صاف کرنا (گاہک کا فون خود دوبارہ جڑ جائے گا)', delete: 'ہمیشہ کے لیے حذف کرنا — فون بند ہو جائے گا' }[op] || op;
      guarded('<b>' + esc(w.aio) + '</b> (' + esc(name) + ') کا پیکج: <b>' + txt + '</b>۔ پاس ورڈ لکھیں:', async () => {
        await call({ op, id }); await refresh(w.aio); RES = null; MSG = '✅ ہو گیا'; OK = true;
      });
      return;
    }
  }

  window.licOpen = function (app) {
    if (app === 'MCS') { window.__licBypass = false; return OLD(app); }
    if (!window.Store || !Store.isOwner || !Store.isOwner()) { try { toast('🔒'); } catch (e) {} return; }
    window.__licBypass = false;
    const old = document.getElementById('licOv'); if (old) old.remove();
    APP = app === 'SM' ? 'SM' : app === 'MD' ? 'MD' : app === 'FM' ? 'FM' : app === 'MA' ? 'MA' : app === 'FF' ? 'FF' : 'AIO'; try { localStorage.setItem('lic_app', APP); } catch (e) {}
    SEL = null; APK = ''; SHOWPK = false; RES = null; SHARE = ''; MSG = ''; AQ = ''; SHOW = 40; FIL = 'act'; FILAUTO = true; loadLocal();
    css();
    let o = document.getElementById('aiOv'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'aiOv';
    o.addEventListener('click', onClick);
    o.addEventListener('input', ev => {
      const t = ev.target; if (!t) return;
      if (t.dataset && t.dataset.pr) { savePrice(t.dataset.pr, t.value); }
      if (t.id === 'aiQ') { const mm = /^([A-Z]{2,5}\d{5})\b/.exec(String(t.value || '').trim().toUpperCase()); if (mm && / — /.test(t.value) && (AIDS || []).some(x => x.aio === mm[1])) { t.value = AQ = mm[1]; SHOW = 40; DROPON = false; drawList(); pick(mm[1]); return; } AQ = t.value; SHOW = 40; DROPON = true; drawList(); }
    });
    document.body.appendChild(o); document.body.style.overflow = 'hidden';
    showApp();
  };
  /* 📺 HD0212WE277 (مالک کا حکم — «ٹی وی کی پٹی کی طرح»): ہیلپ ڈیسک کے اوپر ہر وقت چلتی پٹی — سب ایپس (AIO، سبزی منڈی، فروٹ منڈی، مدرسہ، مکتبہ)
     کے وہ گاہک جن کا پیکج یا مفت ٹرائل 7 دن یا کم رہ گیا؛ نام دبائیں تو اسی ایپ کی «Activate package» میں اسی ID کی پوری تفصیل کھلے۔ صرف مالک؛ ہر 5 منٹ تازہ۔ */
  const TK_APPS = [['MCS', 'My City Shines'], ['AIO', 'AIO'], ['SM', 'سبزی منڈی'], ['FM', 'فروٹ منڈی'], ['MD', 'مدرسہ'], ['MA', 'مکتبہ'], ['FF', 'FFPOS']];
  /* HD0212WE280 (مالک کا حکم — «تین الگ پٹیاں، ہر ایک کا پورا رنگ الگ، پتلی»): HD#529 (مالک کا حکم، 24 دسمبر 2026) سے صرف دو — 🔴 پیکج 3 دن یا کم · 🔵 نئے سائن اپ (7 دن) جنہیں ابھی کوئی پیغام نہیں گیا؛ پیغام جاتے ہی نام پٹی سے غائب؛ 🟢 ٹرائل والی پٹی ختم؛
     ہر پٹی میں نام · موبائل · پیکج / ٹرائل کے دن — سب سے کم دن والا سب سے آگے؛ خالی پٹی چھپی؛ ٹچ = اسی گاہک کی پوری تفصیل؛ «👁️» سے تینوں چھپائیں / دکھائیں */
  let TK = { rq: [], pk: [], su: [] }, TKAT = 0, TKBUSY = false;
  const TKH = 22, TK_ROWS = [['rq', '🛟 بحالی', '#15803d', '#dcfce7'], ['pk', '🔴 پیکج', '#b91c1c', '#fee2e2'], ['su', '🔵 نئے', '#1d4ed8', '#dbeafe']];
  async function tkLoad() {
    if (TKBUSY || document.getElementById('aiOv')) return; TKBUSY = true;
    const out = { rq: [], pk: [], su: [] }, now = Date.now();
    try {
      for (const [ap, nm] of TK_APPS.filter(([a]) => !(window.PBT_TAB_ARC && PBT_TAB_ARC(a)))) {   /* HD0412FR307: الماری والی ایپ نہیں */
        try {
          if (ap === 'MCS') {   /* HD#530 (مالک کا حکم — سب ایپس ایک ہی فارمولے سے): My City Shines کی فہرست الگ (mcsnew)؛ اصول وہی — پیکج 3 دن یا کم، 7 دن کے نئے سائن اپ بغیر پیغام */
            const ML = (await call({ op: 'mcsnew', app: 'MCS' })).list || []; if (window.PBTMcsKeep) PBTMcsKeep(ML);
            ML.forEach(m => { if (!m || !m.sid || m.test) return;
              const base = { ap, nm, aio: m.sid, name: m.name || m.sid, mob: m.mob || '' }, left = dayLeft(m.until || 0);
              if ((m.until || 0) > now) { if (left <= 3) out.pk.push(Object.assign({ left, st: { k: 'act', left, exp: m.until }, idn: 'MCS ID', pname: m.name || '', pkg: 'پیکج' }, base)); }
              else if ((m.at || 0) > now - 7 * 864e5) out.su.push(Object.assign({ pkg: 'سائن اپ ' + dmy(m.at), made: m.at }, base));
            });
            continue;
          }
          const q0 = KSEQ[ap] || 0, [l, n] = await Promise.all([call({ op: 'list', app: ap }), call({ op: 'aionew', app: ap })]);
          if (q0 === (KSEQ[ap] || 0)) kcPut(ap, { ents: l.list || [], aids: n.list || [], pay: n.pay || null });
          /* HD#556: متغیر صرف گنتی کے لمحے بدلتے ہیں (بیچ میں کوئی await نہیں) — پہلے پٹی کی تازگی کے دوران کھلی فہرست میں دوسری ایپ کا ریکارڈ آ جاتا تھا */
          const keep = { APP, AIDS, ENTS, GRP };
          try { APP = ap; ENTS = l.list || []; AIDS = n.list || []; buildGroups();
          /* 🛟 HD#560 (مالک کا حکم): پرانا اکاؤنٹ / ڈیٹا بحالی کی درخواست پیکیجز کھولے بغیر سامنے — دبائیں تو وہی گاہک */
          AIDS.forEach(a => { const t = (a.mv && a.mv.at) || (a.bk && a.bk.ask && a.bk.ask.at); if (t) out.rq.push({ ap, nm, aio: a.aio, name: a.name || a.aio, mob: a.mobile || '', made: t, pkg: nm + ' · ' + dmy(t) + ' ' + hm(t) }); });
          AIDS.forEach(a => { const s = idState(a); if (!s || s.extra) return;
            const base = { ap, nm, aio: a.aio, name: a.name || a.aio, mob: a.mobile || '' };
            if ((s.k === 'act' || s.k === 'app') && s.left <= 3) out.pk.push(Object.assign({ left: s.left, st: s, idn: IDN(), rem: a.rem || null, pname: a.name || '', pkg: (s.ent && s.ent.pkgName) || (s.k === 'app' ? 'ایپ کا پیکج' : 'پیکج') }, base));
            else if ((s.k === 'trial' || s.k === 'tend') && (a.made || 0) > now - 7 * 864e5) out.su.push(Object.assign({ left: -Math.floor((now - a.made) / 864e5), pkg: 'سائن اپ ' + dmy(a.made), made: a.made }, base));
          });
          } finally { APP = keep.APP; AIDS = keep.AIDS; ENTS = keep.ENTS; GRP = keep.GRP; }
        } catch (e) {}
      }
    } finally { TKBUSY = false; }
    out.pk.sort((p, q) => p.left - q.left); out.su.sort((p, q) => (q.made || 0) - (p.made || 0));
    TK = out; TKAT = Date.now(); tkDraw();
  }
  /* HD0212WE281 (مالک کا حکم): ہر پٹی کی اپنی سمت (⬅️ / ➡️ — اردو والی پہلے سے بائیں سے دائیں) اور رفتار (🐢 / 🐇)؛ پٹی کا نام دبائیں تو چھوٹا مینو */
  function tkCfg() { let c = {}; try { c = JSON.parse(localStorage.getItem('pbthd_tkcfg') || '{}') || {}; } catch (e) {} TK_ROWS.concat([['aw'], ['rv']]).forEach(r => { c[r[0]] = Object.assign({ dir: 'lr', sp: 1 }, c[r[0]] || {}); }); return c; }   /* HD#386: AWC پٹی کی بھی اپنی سمت / رفتار */
  function tkCfgSet(k, f) { const c = tkCfg(); f(c[k]); c[k].sp = Math.max(0.25, Math.min(4, Math.round(c[k].sp * 100) / 100)); try { localStorage.setItem('pbthd_tkcfg', JSON.stringify(c)); } catch (e) {} const b = document.getElementById('tkBar'); if (b) b.dataset.h = ''; tkDraw(); }
  const TK_HSMAP = { MCS: 'MCS', AIO: 'AIO', SM: 'SM', FM: 'FM', 'Hifz-progress': 'MD', MA: 'MA', FFPOS: 'FF' };
  function tkPick() { try { const v = localStorage.getItem('pbthd_tkapp') || ''; return v === 'ALL' || TK_APPS.some(([a]) => a === v) ? v : ''; } catch (e) { return ''; } }   /* HD#535: ہٹی ہوئی ایپ چنی رہ گئی ہو تو «خود» */
  /* HD#529: پٹی میں دکھنے والے نام — «نئے» میں سے وہ نکل جائیں جنہیں سائن اپ کے بعد پیغام جا چکا (وہی نشان جو فہرست کے «نئے سائن اپ» میں: SLOG)؛ دوسرے فون سے بھیجا ہو تو بھی */
  const tkList = k => (TK[k] || []).filter(x => k !== 'su' || !(SLOG[x.ap + '|' + x.aio] || []).some(t => t >= (x.made || 0)));
  function tkSel() { const p = tkPick(); if (p === 'ALL') return ''; if (p) return p; try { return TK_HSMAP[(typeof HS !== 'undefined' && HS.app) || ''] || ''; } catch (e) { return ''; } }
  function tkAppMenu(at) {
    const o0 = document.getElementById('tkMenu'); if (o0) { o0.remove(); if (o0.dataset.k === 'app') return; }
    const m = document.createElement('div'); m.id = 'tkMenu'; m.dataset.k = 'app'; m.dir = 'rtl';
    const rc = at.getBoundingClientRect(); m.style.top = (rc.bottom + 4) + 'px'; m.style.right = '6px';
    const p = tkPick(), cnt = a => TK_ROWS.reduce((s, r) => s + tkList(r[0]).filter(x => !a || x.ap === a).length, 0);
    m.innerHTML = '<b>📱 کس ایپ کی پٹیاں؟</b>' + [['', '🔁 خود (ہیلپ ڈیسک میں چنی ایپ)', null], ['ALL', '🌐 سب ایپس (ایپ وار)', '']].concat(TK_APPS.filter(([a]) => !(window.PBT_TAB_ARC && PBT_TAB_ARC(a))).map(([a, n]) => [a, n, a]))
      .map(([k, n, a]) => '<button data-tka="' + k + '" style="' + (p === k ? 'background:#dcfce7;border-color:#16a34a' : '') + '">' + (p === k ? '✓ ' : '') + esc(n) + (a !== null ? ' (' + cnt(a) + ')' : '') + '</button>').join('');
    m.addEventListener('click', ev => { const b = ev.target.closest('[data-tka]'); if (!b) return; ev.stopPropagation();
      try { localStorage.setItem('pbthd_tkapp', b.dataset.tka); } catch (e) {} m.remove(); const bb = document.getElementById('tkBar'); if (bb) bb.dataset.h = ''; tkDraw(); });
    document.body.appendChild(m);
    setTimeout(() => { const off = e => { if (!m.contains(e.target) && !e.target.closest('.tkA')) { m.remove(); document.removeEventListener('click', off, true); } }; document.addEventListener('click', off, true); }, 0);
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-hs="pick"]')) setTimeout(() => { try { tkDraw(); } catch (x) {} }, 80); });
  function tkHidden() { try { return localStorage.getItem('pbthd_tkhide') === '1'; } catch (e) { return false; } }
  function tkMenu(k, at) {
    const o0 = document.getElementById('tkMenu'); if (o0) { o0.remove(); if (o0.dataset.k === k) return; }
    const r = TK_ROWS.find(x => x[0] === k) || (k === 'aw' ? ['aw', '🛰️ AWC', '#991b1b'] : k === 'rv' ? ['rv', '⭐ ریویو', '#a16207'] : null); if (!r) return; const c = tkCfg()[k];
    const m = document.createElement('div'); m.id = 'tkMenu'; m.dataset.k = k; m.dir = 'rtl';
    const rc = at.getBoundingClientRect(); m.style.top = (rc.bottom + 4) + 'px'; m.style.right = '6px';
    m.innerHTML = '<b style="color:' + r[2] + '">' + r[1] + ' — رفتار ' + c.sp + 'x · ' + (c.dir === 'rl' ? 'دائیں ← سے بائیں' : 'بائیں سے → دائیں') + '</b>'
      + '<button data-tkm="lr">➡️ بائیں سے دائیں</button><button data-tkm="rl">⬅️ دائیں سے بائیں</button>'
      + '<button data-tkm="slow">🐢 آہستہ</button><button data-tkm="fast">🐇 تیز</button><button data-tkm="reset">↺ پہلے جیسی</button>' + (k === 'aw' ? '<button data-tkm="open">🛰️ AWC کی سب خبریں</button>' : '<button data-tkm="load">🔄 ابھی تازہ</button>');
    m.addEventListener('click', ev => { const b = ev.target.closest('[data-tkm]'); if (!b) return; ev.stopPropagation(); const a = b.dataset.tkm;
      if (a === 'load') { m.remove(); if (k === 'rv') { try { window.hdRevPull && window.hdRevPull(true); } catch (e) {} } else tkLoad(); return; }
      if (a === 'open') { m.remove(); try { O.tab = 'awc'; O.app = ''; go('#/owner'); } catch (e) {} return; }
      tkCfgSet(k, x => { if (a === 'lr' || a === 'rl') x.dir = a; else if (a === 'slow') x.sp = x.sp / 1.4; else if (a === 'fast') x.sp = x.sp * 1.4; else if (a === 'reset') { x.dir = 'lr'; x.sp = 1; } });
      m.remove(); tkMenu(k, document.querySelector('#tkBar .tkL[data-k="' + k + '"]') || at); });
    document.body.appendChild(m);
    setTimeout(() => { const off = e => { if (!m.contains(e.target) && !e.target.closest('.tkL')) { m.remove(); document.removeEventListener('click', off, true); } }; document.addEventListener('click', off, true); }, 0);
  }
  /* HD#456 (#787، عبدالحفیظ): پیکج کی لال پٹی — 7 / 15 دن والا نظام ختم۔ صرف 3 اور 2 دن باقی ہوں تو دن میں ایک بار (ایپ کھلنے پر، ~1 منٹ) نظر آئے اور پھر ہٹ جائے؛
     آخری دن (1 دن یا کم) پٹی سارا دن مستقل چلے۔ ایک بار دکھ چکی اطلاع (ایپ + ID + باقی دن) اسی دن دوبارہ ایپ کھولنے پر نہیں آتی۔ */
  const TKSHOW = 60e3, TKSS = {};
  function tkSeenGet() { const d = new Date(), t = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); try { const o = JSON.parse(localStorage.getItem('pbthd_tkseen') || '{}') || {}; return o.d === t && Array.isArray(o.k) ? { d: t, k: o.k } : { d: t, k: [] }; } catch (e) { return { d: t, k: [] }; } }
  const TKPREV = tkSeenGet().k;
  function tkPkShow(x, mark) {
    if (x.left <= 1) return true;
    const key = x.ap + '|' + x.aio + '|' + x.left;
    if (TKPREV.indexOf(key) >= 0) return false;
    const now = Date.now();
    if (!TKSS[key]) {
      if (!mark) return true;
      TKSS[key] = now;
      try { const s = tkSeenGet(); if (s.k.indexOf(key) < 0) s.k.push(key); localStorage.setItem('pbthd_tkseen', JSON.stringify(s)); } catch (e) {}
      setTimeout(() => { try { const b = document.getElementById('tkBar'); if (b) b.dataset.h = ''; tkDraw(); } catch (e) {} }, TKSHOW + 500);
    }
    return now - TKSS[key] < TKSHOW;
  }
  /* 3 دن والے کا تیار پوسٹر + پیغام (ہر ایپ کی اپنی زبان: اردو ایپ اردو، AIO / FFPOS / Direct انگلش) */
  function tkMsg(key) {
    const x = (TK.pk || []).find(p => p.ap + '|' + p.aio === key); if (!x || !window.PBTRemind) return;
    try { window.PBTRemind.open({ app: x.ap, name: x.pname || '', aio: x.aio, idn: x.idn, st: x.st, mobile: waNum(x.mob) || x.mob, push: remPush(x.ap, x), onPkg: () => tkGo(x.ap, x.aio), onSend: t => armSent(key, waNum(x.mob), t) }); } catch (e) {}
  }
  /* پٹی سے سیدھا اسی گاہک کے پیکج پر */
  function tkGo(ap, aio) {
    window.licOpen(ap);
    setTimeout(() => { try { if (ap !== 'MCS') { pick(aio); return; } const o = document.getElementById('licOv'); if (!o) return; const i = document.createElement('i'); i.dataset.l = 'mpick'; i.dataset.v = aio; o.appendChild(i); i.click(); i.remove(); } catch (e) {} }, 350);
  }
  function tkDraw() {
    let b = document.getElementById('tkBar');
    if (!window.Store || !Store.isOwner || !Store.isOwner()) { if (b) { b.remove(); document.body.style.paddingTop = ''; } document.documentElement.style.setProperty('--tkH', '0px'); return; }
    if (!b) {
      const st = document.createElement('style'); st.textContent = '#tkBar{position:fixed;top:0;left:0;right:0;z-index:2147483000;box-shadow:0 2px 5px rgba(0,0,0,.25);font:700 12.5px/1 Arial,sans-serif}#tkBar .tkR{height:' + TKH + 'px;display:flex;align-items:center;overflow:hidden;color:#fff}#tkBar .tkL,#tkBar .tkA,#tkBar .tkE{position:relative;z-index:3}#tkBar .tkW{position:relative;z-index:1}#tkBar .tkL{flex:0 0 auto;height:100%;display:flex;align-items:center;padding:0 6px;font-weight:900;background:rgba(0,0,0,.22);white-space:nowrap}#tkBar .tkW{flex:1;overflow:hidden;white-space:nowrap;direction:ltr}#tkBar .tkT{display:inline-block;padding-left:100%;animation:tkM linear infinite}#tkBar .tkR:active .tkT,#tkBar .tkT:hover{animation-play-state:paused}#tkBar .tkI{display:inline-block;margin:0 12px;cursor:pointer;direction:rtl}#tkBar .tkI b{font-family:Arial,sans-serif}#tkBar .pnT{color:#8b0000;font-weight:900;font-size:13.5px}#tkBar .tkA{flex:0 0 auto;height:100%;display:flex;align-items:center;padding:0 7px;background:#0f172a;color:#fde68a;cursor:pointer;white-space:nowrap;font-weight:900}#tkBar .tkE{flex:0 0 auto;height:100%;display:flex;align-items:center;padding:0 7px;background:#0f172a;color:#fff;cursor:pointer;font-size:12px}#tkBar.min .tkR{display:none}#tkBar.min{background:#0f172a;height:' + TKH + 'px;width:34px;left:auto;border-radius:0 0 0 10px}#tkBar.min .tkE{display:flex}body:has(#aiOv) #tkBar,body:has(#licOv) #tkBar{display:none}@keyframes tkM{from{transform:translateX(0)}to{transform:translateX(-100%)}}@keyframes tkMr{from{transform:translateX(-100%)}to{transform:translateX(0)}}#tkMenu{position:fixed;z-index:2147483001;background:#fff;color:#0f172a;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.3);padding:6px;display:flex;gap:5px;flex-wrap:wrap;max-width:300px;font:700 13px/1.2 Arial,sans-serif}#tkMenu button{border:1px solid #cbd5e1;background:#f8fafc;border-radius:9px;padding:6px 9px;font:inherit;cursor:pointer}#tkMenu b{width:100%;text-align:center;padding:2px 0}';
      document.head.appendChild(st);
      b = document.createElement('div'); b.id = 'tkBar'; b.dir = 'rtl';
      b.addEventListener('click', ev => {
        const rvi = ev.target.closest('[data-rv]'); if (rvi) { const [ra, rr] = rvi.dataset.rv.split('|'); try { window.hdRevOpen(ra, rr); } catch (e) {} return; }   /* ⭐ HD#425 */
        const mgi = ev.target.closest('[data-tkmsg]'); if (mgi) { tkMsg(mgi.dataset.tkmsg); return; }   /* HD#456: 3 دن والے کا تیار پوسٹر */
        const awi = ev.target.closest('[data-awi]'); if (awi) { try { openDetail(awi.dataset.awi); } catch (e) {} return; }   /* HD#385 */
        if (ev.target.closest('[data-aw]')) { try { O.tab = 'awc'; O.app = ''; go('#/owner'); } catch (e) {} return; }
        if (ev.target.closest('.tkE')) { try { localStorage.setItem('pbthd_tkhide', tkHidden() ? '0' : '1'); } catch (e) {} b.dataset.h = ''; tkDraw(); return; }
        const ab = ev.target.closest('.tkA'); if (ab) { tkAppMenu(ab); return; }
        const lb = ev.target.closest('.tkL'); if (lb) { tkMenu(lb.dataset.k, lb); return; } const t = ev.target.closest('[data-tk]'); if (!t) return;
        const [ap, aio] = t.dataset.tk.split('|'), rx = (TK.pk || []).find(p => p.ap === ap && p.aio === aio && p.st);
        if (rx && window.PBTRemind) { tkMsg(t.dataset.tk); return; }   /* 🔔 HD#592: نام دبائیں تو پہلے یاد دہانی، پیکج لگانا اسی کے اندر الگ بٹن */
        tkGo(ap, aio);
      });
      document.body.appendChild(b);
    }
    /* HD0312TH284 (مالک کا مشورہ #535): پٹیاں ایپ کے حساب سے — اوپر «📱 ایپ ▾» سے ایک ایپ چنیں (یا ہیلپ ڈیسک کی «All apps» فہرست میں جو ایپ چنی ہو وہی خود)؛ «سب ایپس» ہوں تو بھی ہر ایپ کے گاہک الگ گروپ میں، ایپ کا نام آگے */
    slLoad(); const selAp = tkSel(), TKF = {}, hide0 = tkHidden(); let pkHid = 0; TK_ROWS.forEach(r => { let L = tkList(r[0]).filter(x => !selAp || r[0] === 'rq' || x.ap === selAp); if (r[0] === 'pk') { const n0 = L.length; L = L.filter(x => tkPkShow(x, !hide0)); pkHid = n0 - L.length; } TKF[r[0]] = selAp || r[0] === 'rq' ? L : TK_APPS.flatMap(([a]) => L.filter(x => x.ap === a)); });
    const hide = tkHidden(), rows = TK_ROWS.filter(r => TKF[r[0]].length);
    b.classList.toggle('min', hide);
    const apNm = selAp ? (TK_APPS.find(x => x[0] === selAp) || [0, selAp])[1] : 'سب ایپس', chip = '<span class="tkA">📱 ' + esc(apNm) + ' ▾</span>';
    const it = x => '<span class="tkI" data-tk="' + esc(x.ap + '|' + x.aio) + '">' + (selAp ? '' : '<b style="background:rgba(255,255,255,.22);border-radius:6px;padding:1px 5px">' + esc(x.nm) + '</b> ') + esc(x.name) + (x.mob ? ' · <b>' + esc(aPh(x.mob)) + '</b>' : '') + ' · ' + esc(x.pkg || '') + (x.made ? '' : ' — ' + (x.left <= 0 ? 'آج ختم' : x.left === 1 && x.st ? '⚠️ آخری دن' : x.left + ' دن')) + (x.st ? ' <b data-tkmsg="' + esc(x.ap + '|' + x.aio) + '" title="پوسٹر" style="background:rgba(255,255,255,.25);border-radius:6px;padding:1px 6px">💬</b>' : '') + '</span>';
    /* HD#385 (مالک کا حکم): 🛰️ AWC کی پٹی بھی انہی باریک پٹیوں کے ساتھ — ہیلپ ڈیسک کھلتے ہی سامنے؛ سب ایپس کی خبریں اکٹھی (ایپ چننے سے نہیں بدلتی)؛ خبر دبائیں تو وہی مسئلہ، نام دبائیں تو AWC ٹیب */
    const AW = tkAw(), cf = tkCfg(); let R2 = [];
    if (!hide) {
      R2 = rows.map(r => { const L = TKF[r[0]], c = cf[r[0]]; return ['<div class="tkR" style="background:' + r[2] + '">', '<span class="tkL" data-k="' + r[0] + '">' + r[1] + ' ' + L.length + ' ⚙️</span><div class="tkW"><span class="tkT" style="color:' + r[3] + ';animation-name:' + (c.dir === 'rl' ? 'tkM' : 'tkMr') + ';animation-duration:' + Math.round(Math.max(16, L.length * 6) / c.sp) + 's">' + L.map(it).join('·') + '</span></div>']; });
      if (!rows.length && selAp) R2.push(['<div class="tkR" style="background:#334155">', '<div class="tkW" style="direction:rtl;padding:0 8px;color:#e2e8f0">' + (pkHid ? '✅ اس ایپ کے پیکج کی آج کی اطلاع ایک بار دکھائی جا چکی' : '✅ اس ایپ میں 3 دن یا کم والا کوئی پیکج نہیں') + '</div>']);
      if (AW) R2.push(AW.row);
      /* ⭐ HD#425 (مالک کا حکم): ریویو کی پٹی — پلے اسٹور ایپس کے تازہ ریویو (app.js hdRevRow)؛ ٹچ = وہی ریویو */
      /* HD#431: الگ ریویو پٹی ختم — ریویو اب tkAw کی پٹی کے اندر */
    }
    /* 📢 HD#507 (مالک کا حکم): Play Console کی نئی خبر — نئی پٹی نہیں، سب سے اوپر والی پٹی ہی اورنج ہو کر اسی میں سرخ لکھائی میں چلے؛ اس کی اپنی خبریں اپنے رنگ کے ڈبے میں ساتھ چلتی رہیں؛ پڑھتے ہی پہلے جیسی */
    let PN = null; try { PN = window.hdPnTop && window.hdPnTop(); } catch (e) {}
    if (PN && !hide) {
      if (!R2.length) R2.push(['<div class="tkR" style="background:#166534">', '<div class="tkW"></div>']);
      const r = R2[0], bg = (r[0].match(/background:([^"]+)/) || [0, '#334155'])[1], pill = 'background:' + bg + ';border-radius:7px;padding:3px 8px'; r[0] = '<div class="tkR pnR" style="background:#ffa726">';
      if (r[1].indexOf('class="tkT"') > 0) {
        const L = r[1].split('<span class="tkI"'); let o = L[0].replace(/animation-duration:(\d+)s/, (m, n) => 'animation-duration:' + (+n + PN.n * 9) + 's').replace(/<span class="tkL" data-k="(\w+)"[^>]*>/, '<span class="tkL" data-k="$1" style="background:' + bg + '">');
        L.slice(1).forEach((h, i) => { if (i % 5 === 0) o += PN.html; o += '<span class="tkI" style="' + pill + '"' + h; }); r[1] = o;
      } else r[1] = r[1].replace(/<div class="tkW"[\s\S]*$/, m => '<div class="tkW"><span class="tkT" style="animation-duration:' + (14 + PN.n * 9) + 's">' + PN.html + '<span style="display:inline-block;direction:rtl;margin:0 12px;' + pill + '">' + m.replace(/<[^>]+>/g, '') + '</span></span></div>').replace(/<span class="tkL" data-k="(\w+)"[^>]*>/, '<span class="tkL" data-k="$1" style="background:' + bg + '">');
    }
    const html = R2.map((x, i) => x[0] + (i === 0 ? chip : '') + x[1] + (i === 0 ? '<span class="tkE">👁️</span>' : '') + '</div>').join('')
      + (hide || !R2.length ? '<span class="tkE"' + (hide && PN ? ' style="background:#ffa726;color:#8b0000"' : hide && AW && AW.n ? ' style="background:#dc2626"' : '') + '>' + (hide ? (PN ? '📢' + PN.n : AW && AW.n ? '🛰️' + AW.n : '👁️') : '✅') + '</span>' : '');
    if (b.dataset.h !== html) { b.innerHTML = html; b.dataset.h = html; }
    document.body.style.paddingTop = hide ? '' : (R2.length * TKH) + 'px';
    /* HD#376 (#672): پٹی کی اونچائی CSS میں — پاپ اپ / شیٹ پٹی کے نیچے سے شروع ہوں، کوئی بٹن نہ ڈھکے */
    document.documentElement.style.setProperty('--tkH', hide ? TKH + 'px' : (R2.length * TKH) + 'px');
  }
  function tkAw() {
    try {
      if (typeof awOpen !== 'function') return null;
      const L = awOpen().sort((p, q) => (q.created || 0) - (p.created || 0)).slice(0, 15), ac = tkCfg().aw;
      /* ⭐ HD#431 (مالک کا حکم): الگ اورنج ریویو پٹی ختم — صرف پچھلے 24 گھنٹے کے بغیر جواب والے ریویو اسی AWC پٹی کے اندر؛ ہوں تو پٹی اورنج */
      let RV = null; try { RV = window.hdRevItems && window.hdRevItems(); } catch (e) {}
      if (RV && RV.n) {
        const one2 = i => { const k = awKind(i); return '<span class="tkI" data-awi="' + esc(i.id) + '">' + k[0] + ' <b style="background:rgba(255,255,255,.22);border-radius:6px;padding:1px 5px">' + esc(AN(appOf(i.app))) + '</b> #' + esc(String(i.no || '')) + ' ' + esc(k[1]) + ': ' + esc(String(awShort(i)).slice(0, 140)) + '</span>'; };
        const parts = [RV.html].concat(L.map(one2)), cnt = RV.n + L.length;
        return { n: L.length, row: ['<div class="tkR" style="background:' + (L.length ? '#991b1b' : '#c2410c') + '">', '<span class="tkL" data-k="aw" style="background:' + (L.length ? '#450a0a' : '#7c2d12') + '">' + (L.length ? '🛰️ AWC ' + L.length + ' · ' : '') + '⭐ ' + RV.n + ' ⚙️</span><div class="tkW"><span class="tkT" style="color:#fff;animation-name:' + (ac.dir === 'rl' ? 'tkM' : 'tkMr') + ';animation-duration:' + Math.round(Math.max(20, cnt * 14) / ac.sp) + 's">' + parts.join(' ◆ ') + '</span></div>'] };
      }
      if (!L.length) return { n: 0, row: ['<div class="tkR" style="background:#166534">', '<span class="tkL" data-k="aw">🛰️ AWC 0 ⚙️</span><div class="tkW" data-aw="1" style="direction:rtl;padding:0 8px;color:#dcfce7;cursor:pointer">🟢 سب صاف — کسی ایپ میں کوئی خطرہ نہیں</div>'] };
      const one = i => { const k = awKind(i); return '<span class="tkI" data-awi="' + esc(i.id) + '">' + k[0] + ' <b style="background:rgba(255,255,255,.22);border-radius:6px;padding:1px 5px">' + esc(AN(appOf(i.app))) + '</b> #' + esc(String(i.no || '')) + ' ' + esc(k[1]) + ': ' + esc(String(awShort(i)).slice(0, 140)) + '</span>'; };
      return { n: L.length, row: ['<div class="tkR" style="background:#991b1b">', '<span class="tkL" data-k="aw" style="background:#450a0a">🛰️ AWC ' + L.length + ' ⚙️</span><div class="tkW"><span class="tkT" style="color:#fff;animation-name:' + (ac.dir === 'rl' ? 'tkM' : 'tkMr') + ';animation-duration:' + Math.round(Math.max(20, L.length * 14) / ac.sp) + 's">' + L.map(one).join(' ◆ ') + '</span></div>'] };
    } catch (e) { return null; }
  }
  window.__tkDraw = () => { try { tkDraw(); } catch (e) {} };
  setTimeout(function tk() { try { if (window.Store && Store.isOwner && Store.isOwner()) { if (Date.now() - TKAT > 5 * 60e3) tkLoad(); else tkDraw(); } else tkDraw(); } catch (e) {} setTimeout(tk, 20e3); }, 4000);
  window.aioTicker = tkLoad;
  window.__tkSet = o => { TK = o; TKAT = Date.now(); tkDraw(); };   /* جانچ کے لیے */
  /* پرانی (MCS) سکرین کے اندر AIO POS کا ٹیب دبے تو نئی سکرین کھلے — پرانی سکرین سے آئے ہوں (پیکج سیٹنگ) تو نہیں */
  document.addEventListener('click', ev => {
    const t = ev.target && ev.target.closest && ev.target.closest('#licOv [data-l="app"]');
    if (!t || window.__licBypass || t.dataset.v === 'MCS') return;
    ev.stopPropagation(); ev.preventDefault();
    const o = document.getElementById('licOv'); if (o) o.remove(); document.body.style.overflow = '';
    window.licOpen(t.dataset.v);
  }, true);
})();
