/* HD#480 (ہیلپ ڈیسک #822، مالک کا حکم، 21 دسمبر 2026): 💡 تجاویز / رائے — مسئلوں سے بالکل الگ نظام (صرف مالک کی اسکرین یہاں)
   گاہک hdapp.js کے «💡 ایپ کی بہتری کے لیے میری تجویز» سے بھیجتا ہے (قسم `sug`) — app.js کا Store.watch انہیں ISSUES سے نکال کر SUGS میں رکھتا ہے،
   اس لیے کوئی مسئلوں کی فہرست / گنتی / گٹھڑی / AWC انہیں نہیں دیکھتی۔ یہاں:
   • ایپ وار (آئیکن + گنتی)، 🆕 نئی · 💬 جواب دیا · 🗄️ آرکائیو
   • ↩️ جواب — متن + تصویر (گیلری / کیمرہ / پیسٹ / اسکرین شاٹ) + 🎤 آواز + 🎬 چھوٹی ویڈیو؛ میڈیا اسی تجویز کے اندر `rmed` (فائربیس کے اصول نہیں بدلنے پڑے)
   • 🐞 مسئلہ بنائیں + 🎒 گٹھڑی — قسم bug بن کر عام مسئلوں میں، فوراً فری Claude کی گٹھڑی (triGo / fcOne)
   • 🗄️ آرکائیو (`sugArc`) — فہرست سے ختم، گاہک کی فہرست سے بھی؛ آرکائیو میں ↩️ واپس / 🗑️ حذف
   • نئی تجویز آتے ہی اوپر الگ (نارنجی) پاپ اپ — یاد صرف اسی فون پر (pbthd_sugSeen) */
(function () {
  'use strict';
  var S = { tab: 'new', app: '', id: '', med: [], rec: null, busy: false };
  var MAXB = 760000;   // جواب کا سارا میڈیا ~0.75MB (فائربیس کا ایک ریکارڈ 1MB تک)
  var EN = function () { return typeof LANG !== 'undefined' && LANG === 'en'; };
  var L = function (u, e) { return EN() ? e : u; };
  var X = function (t) { return typeof esc === 'function' ? esc(t) : String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var all = function () { return typeof SUGS !== 'undefined' ? SUGS : []; };
  var isSoft = function (i) { return /^(👑[^\n]*\n)?📌 Subject: 💼/.test((i && i.text) || ''); };   /* 💼 HD#496 (#853): «اپنا سافٹ ویئر بنوائیں» (soft.js) */
  var grpOf = function (i) { return i.sugArc ? 'arc' : (i.reply ? 'rep' : isSoft(i) ? 'soft' : 'new'); };
  var subj = function (i) { var m = /^📌 Subject: (.*)\n\n?/.exec(i.text || ''); return m ? m[1] : String(i.text || '').split('\n')[0].slice(0, 90); };
  var body = function (i) { return String(i.text || '').replace(/^📌 Subject: .*\n\n?/, ''); };
  var dt = function (t) { try { return typeof fullDate === 'function' ? fullDate(t) : new Date(t).toLocaleString(); } catch (e) { return ''; } };
  var icon = function (id) { try { return appIcon(appOf(id), 'appMini'); } catch (e) { return '📱'; } };
  var aname = function (id) { try { return AN(appOf(id)); } catch (e) { return id; } };
  var size = function () { return S.med.reduce(function (n, x) { return n + (x.d || '').length; }, 0); };
  var seenGet = function () { try { return JSON.parse(localStorage.getItem('pbthd_sugSeen') || '{}') || {}; } catch (e) { return {}; } };
  var seenSet = function (o) { try { var k = Object.keys(o); if (k.length > 600) k.slice(0, k.length - 600).forEach(function (x) { delete o[x]; }); localStorage.setItem('pbthd_sugSeen', JSON.stringify(o)); } catch (e) {} };
  function markSeen(id) { var o = seenGet(); o[id] = 1; seenSet(o); }

  function css() {
    if (document.getElementById('sugCss')) return;
    var s = document.createElement('style'); s.id = 'sugCss';
    s.textContent = '#sugOv{position:fixed;inset:0;z-index:2147482000;background:#fffbeb;overflow:auto;-webkit-overflow-scrolling:touch}'
      + '#sugOv .sw{display:block;font-size:inherit;max-width:760px;margin:0 auto;padding:10px 12px 90px}'
      + '#sugOv .sh{display:flex;align-items:center;gap:8px;position:sticky;top:0;background:#fffbeb;padding:6px 0;z-index:2}#sugOv .sh h2{flex:1;margin:0;font-size:21px;color:#92400e}'
      + '#sugOv .x{border:0;background:#fde68a;border-radius:50%;width:38px;height:38px;font-size:17px;cursor:pointer}'
      + '#sugOv .tbs{display:flex;gap:6px;margin:6px 0}#sugOv .tbs button{flex:1;border:1.5px solid #fcd34d;background:#fff;border-radius:14px;padding:7px 4px;font-weight:700;cursor:pointer;color:#92400e}#sugOv .tbs button.on{background:#f59e0b;color:#fff;border-color:#f59e0b}'
      + '#sugOv .aps{display:flex;gap:6px;overflow-x:auto;padding:4px 0 8px;scrollbar-width:none}#sugOv .aps button{flex:none;display:flex;align-items:center;gap:5px;border:1.5px solid #e5e7eb;background:#fff;border-radius:20px;padding:4px 10px 4px 5px;cursor:pointer;font-weight:700;font-size:13px}#sugOv .aps button.on{border-color:#f59e0b;background:#fef3c7}#sugOv .aps .appMini{width:24px;height:24px}'
      + '#sugOv .cd{display:flex;gap:10px;background:#fff;border:1.5px solid #fde68a;border-radius:16px;padding:10px;margin-bottom:8px;cursor:pointer;box-shadow:0 1px 4px rgba(146,64,14,.08)}#sugOv .cd.nw{border-color:#f59e0b;box-shadow:0 0 0 2px #fde68a}'
      + '#sugOv .cd .appMini{width:40px;height:40px;flex:none}#sugOv .cd .m{flex:1;min-width:0}#sugOv .cd .t1{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:12.5px;color:#64748b}#sugOv .cd .t1 b{color:#0f172a}'
      + '#sugOv .cd .sj{font-weight:700;font-size:15px;margin:2px 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#sugOv .cd .bd{font-size:13.5px;color:#334155;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
      + '#sugOv .em{text-align:center;color:#a16207;padding:30px 10px;font-size:15px}'
      + '#sugOv .dt{background:#fff;border:1.5px solid #fde68a;border-radius:18px;padding:12px}#sugOv .dt h3{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-size:17px}#sugOv .dt h3 .appMini{width:34px;height:34px}'
      + '#sugOv .who{font-size:14px;margin:4px 0}#sugOv .who a{font-weight:700}#sugOv .tx{font-size:15px;line-height:1.7;white-space:pre-wrap;background:#fffbeb;border-radius:12px;padding:8px 10px;margin:6px 0}'
      + '#sugOv .md{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}#sugOv .md img{width:96px;height:96px;object-fit:cover;border-radius:10px;border:1px solid #e5e7eb;cursor:zoom-in}#sugOv .md audio,#sugOv .md video{width:100%;max-width:340px;border-radius:10px}'
      + '#sugOv .rpH{font-weight:800;color:#92400e;margin:12px 0 4px}#sugOv textarea{width:100%;box-sizing:border-box;min-height:96px;border:1.5px solid #fcd34d;border-radius:12px;padding:8px;font-size:15px;font-family:inherit}'
      + '#sugOv .qk{display:flex;flex-wrap:wrap;gap:5px;margin:5px 0}#sugOv .qk button{border:1px solid #fcd34d;background:#fffbeb;border-radius:14px;padding:4px 9px;font-size:12.5px;cursor:pointer}'
      + '#sugOv .at{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}#sugOv .at button{border:1.5px solid #e5e7eb;background:#fff;border-radius:12px;padding:6px 10px;font-weight:700;cursor:pointer}#sugOv .at button.rec{background:#dc2626;color:#fff;border-color:#dc2626}'
      + '#sugOv .pv{display:flex;flex-wrap:wrap;gap:6px}#sugOv .pv span{position:relative}#sugOv .pv img{width:70px;height:70px;object-fit:cover;border-radius:10px}#sugOv .pv .au{display:flex;align-items:center;gap:4px;background:#f1f5f9;border-radius:10px;padding:4px 8px;font-size:13px;height:62px}'
      + '#sugOv .pv i{position:absolute;top:-6px;right:-6px;background:#dc2626;color:#fff;border-radius:50%;width:20px;height:20px;font-style:normal;font-size:12px;display:flex;align-items:center;justify-content:center;cursor:pointer}'
      + '#sugOv .sz{font-size:12px;color:#64748b}#sugOv .bb{display:grid;gap:8px;margin-top:10px}#sugOv .bb button{border:0;border-radius:14px;padding:12px;font-size:16px;font-weight:800;cursor:pointer;color:#fff}'
      + '#sugOv .bb .s{background:linear-gradient(135deg,#16a34a,#166534)}#sugOv .bb .c{background:linear-gradient(135deg,#2563eb,#1e3a8a)}#sugOv .bb .a{background:linear-gradient(135deg,#94a3b8,#475569)}#sugOv .bb .d{background:linear-gradient(135deg,#dc2626,#991b1b)}#sugOv .bb button[disabled]{opacity:.55}'
      + '#sugPop{position:fixed;left:50%;transform:translateX(-50%);top:10px;z-index:2147482100;max-width:min(440px,calc(100% - 20px));width:100%;display:flex;align-items:center;gap:10px;background:linear-gradient(135deg,#f59e0b,#b45309);color:#fff;border-radius:16px;padding:10px 12px;box-shadow:0 10px 28px rgba(0,0,0,.28);cursor:pointer;animation:sugIn .35s ease}'
      + '#sugPop .appMini{width:38px;height:38px;flex:none;background:#fff;border-radius:10px}#sugPop .m{flex:1;min-width:0}#sugPop b{display:block;font-size:15px}#sugPop small{display:block;font-size:12.5px;opacity:.95;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#sugPop u{font-size:12px}#sugPop .px{border:0;background:rgba(255,255,255,.25);color:#fff;border-radius:50%;width:28px;height:28px;cursor:pointer}'
      + '@keyframes sugIn{from{opacity:0;transform:translate(-50%,-14px)}to{opacity:1;transform:translate(-50%,0)}}';
    document.head.appendChild(s);
  }
  function ov() { var o = document.getElementById('sugOv'); if (!o) { o = document.createElement('div'); o.id = 'sugOv'; o.addEventListener('click', onClick); o.addEventListener('change', onChange); document.body.appendChild(o); } o.dir = EN() ? 'ltr' : 'rtl'; return o; }

  /* ---------- فہرست ---------- */
  function listHTML() {
    var A = all(), seen = seenGet(), inTab = A.filter(function (i) { return grpOf(i) === S.tab; });
    var cnt = { new: 0, soft: 0, rep: 0, arc: 0 }; A.forEach(function (i) { cnt[grpOf(i)]++; });
    var apps = {}; inTab.forEach(function (i) { apps[i.app] = (apps[i.app] || 0) + 1; });
    var L2 = inTab.filter(function (i) { return !S.app || i.app === S.app; }).sort(function (a, b) { return (b.created || 0) - (a.created || 0); });
    var h = '<div class="tbs">' + [['new', '🆕 ' + L('نئی', 'New')], ['soft', '💼 ' + L('سافٹ ویئر', 'Software')], ['rep', '💬 ' + L('جواب دیا', 'Replied')], ['arc', '🗄️ ' + L('آرکائیو', 'Archive')]].map(function (t) { return '<button type="button" data-s="tab" data-v="' + t[0] + '" class="' + (S.tab === t[0] ? 'on' : '') + '">' + t[1] + ' (' + cnt[t[0]] + ')</button>'; }).join('') + '</div>';
    var ak = Object.keys(apps);
    if (ak.length) h += '<div class="aps"><button type="button" data-s="app" data-v="" class="' + (!S.app ? 'on' : '') + '">✨ ' + L('سب', 'All') + ' (' + inTab.length + ')</button>' + ak.map(function (a) { return '<button type="button" data-s="app" data-v="' + X(a) + '" class="' + (S.app === a ? 'on' : '') + '">' + icon(a) + X(aname(a)) + ' (' + apps[a] + ')</button>'; }).join('') + '</div>';
    if (!L2.length) return h + '<div class="em">' + (S.tab === 'soft' ? L('💼 ابھی کسی نے سافٹ ویئر کی فرمائش نہیں بھیجی', '💼 No software request yet') : S.tab === 'new' ? L('🌿 ابھی کوئی نئی تجویز نہیں', '🌿 No new suggestion') : L('— کچھ نہیں —', '— nothing —')) + '</div>';
    return h + L2.map(function (i) {
      return '<div class="cd' + (/new|soft/.test(S.tab) && !seen[i.id] ? ' nw' : '') + '" data-s="open" data-v="' + X(i.id) + '">' + icon(i.app)
        + '<div class="m"><div class="t1"><b>' + X(aname(i.app)) + '</b><span>#' + X(i.no) + '</span><span>👤 ' + X(i.name || '—') + '</span><span>' + X(dt(i.created)) + '</span>' + (i.shots ? '<span>🖼️ ' + i.shots + '</span>' : '') + (/new|soft/.test(S.tab) && !seen[i.id] ? '<span style="color:#b45309;font-weight:800">● ' + L('نئی', 'new') + '</span>' : '') + '</div>'
        + '<div class="sj" dir="auto">' + (isSoft(i) ? '' : '💡 ') + X(subj(i)) + '</div><div class="bd" dir="auto">' + X(body(i).slice(0, 220)) + '</div></div></div>';
    }).join('');
  }

  /* ---------- تفصیل ---------- */
  var QUICK = [
    ['👍', 'بہت اچھا مشورہ ہے — شکریہ! ہم اس پر کام کریں گے اور اگلی اپڈیٹ میں ان شاء اللہ شامل ہوگا۔', 'Great suggestion — thank you! We will work on it and, God willing, it will come in a coming update.'],
    ['✅', 'یہ سہولت ایپ میں پہلے سے موجود ہے — طریقہ ساتھ لگی تصویر / آواز میں دیکھ لیں۔', 'This is already in the app — please see the attached picture / voice for how to use it.'],
    ['🙏', 'آپ کی رائے کا بہت شکریہ! ابھی یہ ممکن نہیں، مگر ہم نے آپ کی بات نوٹ کر لی ہے۔', 'Thank you very much for your opinion! It is not possible right now, but we have noted it.']
  ];
  var QSOFT = [
    ['📞', 'آپ کی تفصیل مل گئی — شکریہ! ہم جلد آپ کے نمبر پر رابطہ کریں گے، ان شاء اللہ۔', 'We have received your details — thank you! We will contact you on your number soon.'],
    ['❓', 'براہِ کرم تھوڑی اور تفصیل بتائیں: روزانہ کا کام کیسے ہوتا ہے، کتنے لوگ استعمال کریں گے، اور کون سی رپورٹیں چاہئیں؟', 'Please tell us a little more: how the daily work goes, how many people will use it, and which reports you need?']
  ];
  var qk = function (i) { return isSoft(i) ? QSOFT : QUICK; };
  function medHTML(list, rm) {
    return (list || []).map(function (x, k) {
      var el = x.k === 'img' ? '<img src="' + X(x.d) + '" alt="" data-s="view" data-v="' + k + '">' : x.k === 'audio' ? (rm ? '<span class="au">🎤 ' + L('آواز', 'Voice') + '</span>' : '<audio controls src="' + X(x.d) + '"></audio>') : x.k === 'video' ? (rm ? '<span class="au">🎬 ' + L('ویڈیو', 'Video') + '</span>' : '<video controls playsinline src="' + X(x.d) + '"></video>') : '';
      return rm ? '<span>' + el + '<i data-s="rmMed" data-v="' + k + '">✕</i></span>' : el;
    }).join('');
  }
  function detHTML() {
    var i = all().find(function (x) { return x.id === S.id; }); if (!i) { S.id = ''; return listHTML(); }
    var rich = ''; try { rich = typeof richOf === 'function' ? richOf(i) : ''; } catch (e) {}
    var tx = rich || (typeof phoneLinks === 'function' ? phoneLinks(i.text || '') : X(i.text || ''));
    var wa = ''; try { wa = typeof waNum === 'function' ? waNum(i.phone) : String(i.phone || '').replace(/\D/g, ''); } catch (e) {}
    var arc = !!i.sugArc;
    return '<div class="dt"><h3>' + icon(i.app) + '<span style="flex:1">' + X(aname(i.app)) + ' <small style="color:#64748b">#' + X(i.no) + '</small></span><button type="button" class="x" data-s="back" aria-label="back">' + (EN() ? '←' : '→') + '</button></h3>'
      + '<div class="who" dir="auto">👤 <b>' + X(i.name || '—') + '</b>' + (i.phone ? ' · <a href="tel:' + X(i.phone) + '">' + X(i.phone) + '</a> · <a href="https://wa.me/' + X(wa) + '" target="_blank" rel="noopener">💬 WhatsApp</a>' : '') + ' · <small>' + X(dt(i.created)) + (i.ver ? ' · ' + X(i.ver) : '') + '</small></div>'
      + '<div class="tx" dir="auto">' + tx + '</div>'
      + '<div class="md" id="sugBl">' + (i.shots || i.audio ? '⏳' : '') + '</div>'
      + (i.reply ? '<div class="rpH">💬 ' + L('آپ کا بھیجا جواب', 'Your reply') + ' <small class="sz">' + X(dt(i.replyAt)) + '</small></div><div class="tx" dir="auto" style="background:#f0fdf4">' + X(i.reply) + '</div><div class="md">' + medHTML(i.rmed) + '</div>' : '')
      + '<div class="rpH">↩️ ' + (i.reply ? L('جواب بدلیں / مزید بتائیں', 'Change / add to the reply') : L('گاہک کو جواب', 'Reply to the customer')) + '</div>'
      + '<div class="qk">' + qk(i).map(function (q, k) { return '<button type="button" data-s="quick" data-v="' + k + '">' + q[0] + ' ' + X((i.lang === 'en' ? q[2] : q[1]).slice(0, 34)) + '…</button>'; }).join('') + '</div>'
      + '<textarea id="sugRep" dir="auto" placeholder="' + L('جواب لکھیں…', 'Write the reply…') + '">' + X(i.reply || '') + '</textarea>'
      + '<div class="at"><button type="button" data-s="pick" data-v="img">🖼️ ' + L('تصویر / اسکرین شاٹ', 'Picture / screenshot') + '</button><button type="button" data-s="pick" data-v="cam">📷</button><button type="button" data-s="pasteImg">📋 ' + L('پیسٹ', 'Paste') + '</button>'
      + '<button type="button" data-s="rec" class="' + (S.rec ? 'rec' : '') + '">' + (S.rec ? '⏹ ' + L('روکیں', 'Stop') + ' <b id="sugRecT">0:00</b>' : '🎤 ' + L('آواز', 'Voice')) + '</button><button type="button" data-s="pick" data-v="vid">🎬 ' + L('ویڈیو / اسکرین ریکارڈ', 'Video / screen recording') + '</button></div>'
      + '<input type="file" id="sugImgIn" accept="image/*" multiple hidden><input type="file" id="sugCamIn" accept="image/*" capture="environment" hidden><input type="file" id="sugVidIn" accept="video/*" hidden>'
      + '<div class="pv">' + medHTML(S.med, true) + '</div>' + (S.med.length ? '<div class="sz">📦 ' + Math.round(size() / 1024) + ' KB / ' + Math.round(MAXB / 1024) + ' KB</div>' : '')
      + '<div class="bb"><button type="button" class="s" data-s="send"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? '⏳ …' : '✅ ' + L('جواب بھیجیں', 'Send reply')) + '</button>'
      + (arc || isSoft(i) ? '' : '<button type="button" class="c" data-s="toIssue"' + (S.busy ? ' disabled' : '') + '>🐞 ' + L('مسئلہ بنائیں + 🎒 فری Claude گٹھڑی', 'Make it an issue + 🎒 Free Claude bundle') + '</button>')
      + (arc ? '<button type="button" class="a" data-s="unarc">↩️ ' + L('آرکائیو سے واپس', 'Back from archive') + '</button><button type="button" class="d" data-s="del">🗑️ ' + L('ہمیشہ کے لیے حذف', 'Delete forever') + '</button>' : '<button type="button" class="a" data-s="arc">🗄️ ' + L('آرکائیو — فہرست سے ختم', 'Archive — remove from the list') + '</button>')
      + '</div></div>';
  }
  function paint() { var o = ov(); var y = o.scrollTop; o.innerHTML = '<div class="sw"><div class="sh"><h2>💡 ' + L('تجاویز اور رائے', 'Suggestions & opinions') + '</h2><button type="button" class="x" data-s="close">✕</button></div>' + (S.id ? detHTML() : listHTML()) + '</div>'; if (!S.id) o.scrollTop = y; if (S.id) loadBlobs(); }
  async function loadBlobs() {
    var id = S.id, box = document.getElementById('sugBl'); if (!box) return;
    var i = all().find(function (x) { return x.id === id; }); if (!i || !(i.shots || i.audio)) { box.innerHTML = ''; return; }
    try { var b = await Store.blobs(id); if (S.id !== id) return; box = document.getElementById('sugBl'); if (!box) return;
      S.cbl = b.filter(function (x) { return x.kind === 'shot'; }).map(function (x) { return x.data; });
      box.innerHTML = S.cbl.map(function (d, k) { return '<img src="' + X(d) + '" alt="" data-s="cview" data-v="' + k + '">'; }).join('') + b.filter(function (x) { return x.kind === 'audio'; }).map(function (x) { return '<audio controls src="' + X(x.data) + '"></audio>'; }).join('');
    } catch (e) { if (box) box.innerHTML = '⚠️ ' + X(e.message || e); }
  }

  /* ---------- میڈیا ---------- */
  function shrink(file) {
    return new Promise(function (res, rej) {
      var r = new FileReader(); r.onerror = rej; r.onload = function () {
        var im = new Image(); im.onerror = rej; im.onload = function () {
          var m = 1100, w = im.width, h = im.height, k = Math.min(1, m / Math.max(w, h)), c = document.createElement('canvas');
          c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.72));
        }; im.src = r.result;
      }; r.readAsDataURL(file);
    });
  }
  function readUrl(blob) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(blob); }); }
  function addMed(x) { if (size() + x.d.length > MAXB) { toast(L('⚠️ جگہ پوری — جواب میں زیادہ سے زیادہ ' + Math.round(MAXB / 1024) + ' KB (چند تصویریں / ایک منٹ آواز)', '⚠️ Too big — a reply can carry up to ' + Math.round(MAXB / 1024) + ' KB'), 5000); return false; } S.med.push(x); return true; }
  async function addImages(files) { for (var f of Array.from(files || [])) { try { if (!addMed({ k: 'img', d: await shrink(f) })) break; } catch (e) {} } paint(); }
  async function recToggle() {
    if (S.rec) { try { S.rec.r.stop(); } catch (e) {} return; }
    try {
      var st = await navigator.mediaDevices.getUserMedia({ audio: true }), ch = [], t0 = Date.now();
      var mt = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'].find(function (t) { return window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t); }) || '';
      var r = new MediaRecorder(st, mt ? { mimeType: mt, audioBitsPerSecond: 24000 } : { audioBitsPerSecond: 24000 });
      r.ondataavailable = function (e) { if (e.data && e.data.size) ch.push(e.data); };
      r.onstop = async function () { clearInterval(S.rec && S.rec.tm); st.getTracks().forEach(function (t) { t.stop(); }); S.rec = null; try { addMed({ k: 'audio', d: await readUrl(new Blob(ch, { type: r.mimeType || 'audio/webm' })) }); } catch (e) {} paint(); };
      S.rec = { r: r, tm: setInterval(function () { var s = Math.floor((Date.now() - t0) / 1000), e = document.getElementById('sugRecT'); if (e) e.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (s >= 120) { try { r.stop(); } catch (x) {} } }, 500) };
      r.start(1000); paint();
    } catch (e) { toast('⚠️ ' + L('مائک کی اجازت نہیں ملی', 'Microphone permission was not given'), 4000); }
  }

  /* ---------- کام ---------- */
  function cur() { return all().find(function (x) { return x.id === S.id; }); }
  async function send() {
    var i = cur(); if (!i || S.busy) return; var t = (document.getElementById('sugRep') || {}).value || ''; t = t.trim();
    if (!t && !S.med.length) { toast(L('پہلے جواب لکھیں یا تصویر / آواز لگائیں', 'Please write a reply or add a picture / voice first')); return; }
    var rmed = S.med.length ? S.med.slice() : (i.rmed || []);
    S.busy = true; paint();
    try { var now = Date.now(), p = { reply: t || (EN() ? '(see attachment)' : '(ساتھ لگی چیز دیکھیں)'), replyAt: now, rmed: rmed, status: 'done', doneAt: now };
      await Store.update(i.id, p); Object.assign(i, p); S.med = []; markSeen(i.id);
      toast('✅ ' + L('جواب بھیج دیا — گاہک کو اس کی ایپ کے ہیلپ ڈیسک میں «💡 تجاویز» میں نظر آئے گا', 'Reply sent — the customer sees it in «💡 Ideas» in their Help Desk'), 4500);
      S.tab = 'rep';
    } catch (e) { toast('⚠️ ' + (e.message || e), 5000); }
    S.busy = false; paint();
  }
  async function toIssue() {
    var i = cur(); if (!i || S.busy) return;
    if (!confirm(L('یہ تجویز عام مسئلہ بن جائے گی اور اسی ایپ کی 🎒 فری Claude گٹھڑی ابھی بنے گی — ٹھیک ہے؟', 'This suggestion becomes a normal issue and the 🎒 Free Claude bundle of this app is made now — OK?'))) return;
    S.busy = true; paint();
    try {
      var now = Date.now(), p = { type: 'bug', hold: '', status: 'new', sugFrom: now, text: (i.text || '').replace(/^(📌 Subject: )/, '$1💡 ') };
      await Store.update(i.id, p);
      var id = i.id, ok = false;
      for (var k = 0; k < 40 && !ok; k++) { await new Promise(function (r) { setTimeout(r, 250); }); ok = typeof ISSUES !== 'undefined' && ISSUES.some(function (x) { return x.id === id; }); }
      try { if (typeof TRI !== 'undefined') { TRI[id] = { dec: 'go', at: Date.now() }; triSave(); } } catch (e) {}
      try { if (ok && typeof fcOne === 'function') fcOne(id); } catch (e) {}
      S.busy = false; close();
      toast('🐞 ' + L('مسئلہ بن گیا — گٹھڑی بن رہی ہے', 'It is now an issue — the bundle is being made'), 4500);
      try { if (ok && typeof openDetail === 'function') setTimeout(function () { openDetail(id); }, 400); } catch (e) {}
    } catch (e) { S.busy = false; paint(); toast('⚠️ ' + (e.message || e), 5000); }
  }
  async function setArc(on) {
    var i = cur(); if (!i) return;
    try { await Store.update(i.id, { sugArc: on ? Date.now() : 0 }); i.sugArc = on ? Date.now() : 0; markSeen(i.id); S.id = ''; paint(); toast(on ? '🗄️ ' + L('آرکائیو ہو گئی', 'Archived') : '↩️ ' + L('واپس فہرست میں', 'Back in the list'), 3000); } catch (e) { toast('⚠️ ' + (e.message || e), 5000); }
  }
  async function del() {
    var i = cur(); if (!i || !confirm(L('یہ تجویز ہمیشہ کے لیے حذف ہو جائے؟', 'Delete this suggestion forever?'))) return;
    try { await Store.remove(i.id); SUGS = SUGS.filter(function (x) { return x.id !== i.id; }); S.id = ''; paint(); toast('🗑️ ✅'); } catch (e) { toast('⚠️ ' + (e.message || e), 5000); }
  }

  function onClick(e) {
    var b = e.target.closest && e.target.closest('[data-s]'); if (!b) return;
    var a = b.getAttribute('data-s'), v = b.getAttribute('data-v');
    if (a === 'close') return close();
    if (a === 'tab') { S.tab = v; S.app = ''; return paint(); }
    if (a === 'app') { S.app = v; return paint(); }
    if (a === 'open') { S.id = v; S.med = []; markSeen(v); paint(); ov().scrollTop = 0; return; }
    if (a === 'back') { if (S.rec) try { S.rec.r.stop(); } catch (x) {} S.id = ''; S.med = []; return paint(); }
    if (a === 'quick') { var i = cur(), q = i && qk(i)[+v]; var t = document.getElementById('sugRep'); if (t && q) { t.value = i && i.lang === 'en' ? q[2] : q[1]; t.focus(); } return; }
    if (a === 'pick') { var inp = document.getElementById(v === 'cam' ? 'sugCamIn' : v === 'vid' ? 'sugVidIn' : 'sugImgIn'); if (inp) inp.click(); return; }
    if (a === 'pasteImg') { (async function () { try { var items = await navigator.clipboard.read(), got = []; for (var it of items) { var ty = it.types.find(function (x) { return /^image\//.test(x); }); if (ty) got.push(await it.getType(ty)); } if (!got.length) { toast(L('کلپ بورڈ میں تصویر نہیں', 'No picture on the clipboard')); return; } addImages(got); } catch (x) { toast(L('پیسٹ نہیں ہو سکا — «تصویر» بٹن سے لگائیں', 'Could not paste — use the Picture button')); } })(); return; }
    if (a === 'rec') return recToggle();
    if (a === 'rmMed') { S.med.splice(+v, 1); return paint(); }
    if (a === 'view') { var m = S.med[+v]; if (m && window.PBTShotEdit) PBTShotEdit.edit(m.d, function (out) { m.d = out; paint(); }); return; }   // جواب کی تصویر پر بھی لکیریں / نشان
    if (a === 'cview') { var d = S.cbl && S.cbl[+v]; if (d && window.PBTShotEdit) PBTShotEdit.view(d); return; }
    if (a === 'send') return send();
    if (a === 'toIssue') return toIssue();
    if (a === 'arc') return setArc(true);
    if (a === 'unarc') return setArc(false);
    if (a === 'del') return del();
  }
  async function onChange(e) {
    var t = e.target; if (!t || !t.files || !t.files.length) return;
    if (t.id === 'sugVidIn') { var f = t.files[0]; t.value = '';
      if (f.size * 1.37 > MAXB - size()) { toast(L('⚠️ ویڈیو بڑی ہے (' + (f.size / 1048576).toFixed(1) + ' MB) — یہاں ' + Math.round((MAXB - size()) / 1400) + ' KB تک جاتی ہے۔ چھوٹی (چند سیکنڈ) ریکارڈ کریں، یا بڑی ویڈیو واٹس ایپ پر بھیجیں۔', '⚠️ The video is too big — record a short one, or send a big video on WhatsApp.'), 7000); return; }
      try { addMed({ k: 'video', d: await readUrl(f) }); } catch (x) {} return paint(); }
    var fs = Array.from(t.files); t.value = ''; addImages(fs);
  }
  function close() { if (S.rec) try { S.rec.r.stop(); } catch (x) {} var o = document.getElementById('sugOv'); if (o) o.remove(); S.id = ''; S.med = []; try { render(); } catch (e) {} }

  window.sugOpen = function (id) {
    if (!(typeof Store !== 'undefined' && Store.isOwner())) return;
    css(); S.tab = 'new'; if (all().some(function (x) { return grpOf(x) === 'soft'; }) && !all().some(function (x) { return grpOf(x) === 'new'; })) S.tab = 'soft'; S.app = ''; S.med = []; S.id = id && all().some(function (x) { return x.id === id; }) ? id : '';
    if (S.id) { var i = cur(); S.tab = grpOf(i); markSeen(S.id); }
    var p = document.getElementById('sugPop'); if (p) p.remove();
    paint();
  };
  /* نئی تجویز کا پاپ اپ — مالک کے فون پر؛ پہلی بار چلنے پر پرانی سب «دیکھی ہوئی» */
  window.sugTick = function () {
    try {
      if (!(typeof Store !== 'undefined' && Store.isOwner())) return;
      var o = seenGet(), first = !localStorage.getItem('pbthd_sugSince');
      if (first) { all().forEach(function (i) { o[i.id] = 1; }); seenSet(o); localStorage.setItem('pbthd_sugSince', String(Date.now())); return; }
      var nw = all().filter(function (i) { return !o[i.id] && !i.sugArc && !i.reply; }).sort(function (a, b) { return (b.created || 0) - (a.created || 0); });
      var ovOpen = document.getElementById('sugOv'); if (ovOpen) { paint(); return; }
      var p = document.getElementById('sugPop'); if (!nw.length) { if (p) p.remove(); return; }
      css(); if (!p) { p = document.createElement('div'); p.id = 'sugPop'; document.body.appendChild(p); p.addEventListener('click', function (e) { if (e.target.closest('.px')) { p.remove(); return; } window.sugOpen(nw.length === 1 ? p.getAttribute('data-id') : ''); }); }
      var i = nw[0]; p.setAttribute('data-id', i.id);
      p.innerHTML = icon(i.app) + '<div class="m"><b>💡 ' + (nw.length > 1 ? nw.length + ' ' + L('نئی تجاویز', 'new suggestions') : (isSoft(i) ? L('💼 سافٹ ویئر کی فرمائش آئی ہے', '💼 A software request') : L('نئی تجویز آئی ہے', 'A new suggestion'))) + ' — ' + X(aname(i.app)) + '</b><small dir="auto">👤 ' + X(i.name || '') + ' · ' + X(subj(i)) + '</small><u>' + L('دیکھیں / جواب دیں', 'See / reply') + '</u></div><button type="button" class="px" aria-label="close">✕</button>';
    } catch (e) {}
  };
})();
