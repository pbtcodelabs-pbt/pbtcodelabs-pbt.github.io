/* HD#353 (#635، عبدالحفیظ): «پوسٹر + پیغام بھیجیں» دبانے پر واٹس ایپ کی «Send to…» فہرست کھلتی تھی اور نمبر ڈھونڈتے «Searching…» گھومتا رہتا تھا۔
   اب: پوسٹر کی تصویر کاپی ہوتی ہے اور سیدھی اسی بندے کی واٹس ایپ چیٹ کھلتی ہے (نمبر موبائل میں سیو ہونا ضروری نہیں) — پیغام لکھا ہوا آتا ہے، تصویر چیٹ میں Paste کر کے بھیجیں۔
   My City Shines کا Google Play لنک پیغام کے ساتھ جاتا ہے۔ remind.js کو چھیڑے بغیر — اس کا open() یاد رکھتا ہے اور تصویر والی share کو یہاں موڑتا ہے۔ */
(function () {
  if (window.__pbtRemindFix) return; window.__pbtRemindFix = 1;
  var LAST = null, MAXAGE = 20 * 60 * 1000;
  var PLAY = { MCS: 'https://play.google.com/store/apps/details?id=com.pbtcodelabs.mycityshines' };
  var PLAYTXT = { MCS: '📲 My City Shines (Google Play):' };
  var digits = function (m) { return String(m || '').replace(/\D/g, ''); };
  var waNum = function (m) { var d = digits(m); return d.indexOf('92') === 0 ? d : d.indexOf('0') === 0 ? '92' + d.slice(1) : d.length === 10 ? '92' + d : d; };
  var fresh = function () { return LAST && (Date.now() - LAST.t) < MAXAGE; };
  function say(m, ms) { try { if (typeof toast === 'function') { toast(m, ms || 5000); return; } } catch (e) {} try { alert(m); } catch (e2) {} }
  function withLink(text) {
    var a = LAST && LAST.o && LAST.o.app, link = PLAY[a]; text = String(text || '');
    if (!link || text.indexOf('play.google.com') >= 0) return text;
    return text.replace(/\s+$/, '') + '\n\n' + PLAYTXT[a] + '\n' + link;
  }
  window.PBTRemTx = withLink;   /* HD#563: remind.js کے دونوں واٹس ایپ بٹن بھی یہی متن بھیجیں */
  function hook() {
    var R = window.PBTRemind; if (!R || R.__fx || typeof R.open !== 'function') return !!(R && R.__fx);
    var o = R.open;
    R.open = function (opts) { try { LAST = { o: opts || {}, t: Date.now() }; } catch (e) {} return o.apply(this, arguments); };
    R.__fx = 1; return true;
  }
  function toPng(f) {
    if (/png$/i.test(f.type || '')) return Promise.resolve(f);
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () { try { var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); c.toBlob(function (b) { URL.revokeObjectURL(u); b ? ok(b) : no(new Error('png')); }, 'image/png'); } catch (e) { no(e); } };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('img')); };
      im.src = u;
    });
  }
  function saveFile(f) { try { var u = URL.createObjectURL(f), l = document.createElement('a'); l.href = u; l.download = f.name || 'poster.png'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); } catch (e) {} }
  function openChat(n, text) {
    if (typeof window.PBTWaGo === 'function') { window.PBTWaGo(n, text); return; }
    try { window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(text), '_blank'); } catch (e) {}
  }
  function sendPoster(file, text) {
    var n = waNum(LAST.o.mobile), msg = withLink(text);
    return toPng(file).then(function (png) {
      return navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]).then(function () { return true; });
    }).catch(function () { return false; }).then(function (copied) {
      if (!copied) saveFile(file);
      say(copied ? '📋 پوسٹر کاپی ہو گیا — چیٹ کھلے تو پیغام کے خانے میں Paste کر کے بھیج دیں' : '⬇️ پوسٹر محفوظ ہو رہا ہے — چیٹ میں تصویر لگا دیں', 6000);
      openChat(n, msg);
    });
  }
  /* HD#563: پوسٹر کی کھڑکی کھلی ہو تب ہی — ورنہ 20 منٹ تک کوئی بھی دوسرا پوسٹر پچھلے بندے کی چیٹ میں چلا جاتا تھا */
  /* تصویر والی share (پوسٹر) — صرف تب جب ابھی ابھی ریمائنڈر پوسٹر کھلا ہو اور بندے کا نمبر معلوم ہو */
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    var os = navigator.share.bind(navigator);
    navigator.share = function (d) {
      try {
        var f = d && d.files && d.files.length === 1 ? d.files[0] : null;
        if (f && /^image\//i.test(f.type || '') && fresh() && document.getElementById('pbtRem') && digits(LAST.o.mobile).length >= 10 && typeof ClipboardItem !== 'undefined' && navigator.clipboard && navigator.clipboard.write) return sendPoster(f, d.text || '');
      } catch (e) {}
      return os(d);
    };
  }
  /* «صرف پیغام» — اسی نمبر کی wa.me لنک ہو تو My City Shines کا Play Store لنک پیغام کے ساتھ */
  var ow = window.open;
  window.open = function (url) {
    try {
      var s = String(url || ''), m = s.match(/^https?:\/\/wa\.me\/(\d+)\?text=([^&]*)/);
      if (m && fresh() && LAST.o.app === 'MCS' && waNum(LAST.o.mobile) === m[1]) {
        var tx = decodeURIComponent(m[2]), nt = withLink(tx);
        if (nt !== tx) { arguments[0] = 'https://wa.me/' + m[1] + '?text=' + encodeURIComponent(nt); }
      }
    } catch (e) {}
    return ow.apply(window, arguments);
  };
  if (!hook()) { var k = 0, iv = setInterval(function () { if (hook() || ++k > 40) clearInterval(iv); }, 250); }
})();
