/* HD#563 (مالک کا حکم): «ابھی دعوت دیں» — مدرسہ، مکتبہ، سبزی منڈی کا ایک جیسا دعوتی میسج۔ مدرسہ کا متن ایپ (Hifz-progress) کے msg() سے حرف بہ حرف وہی: وہاں بدلے تو یہاں بھی */
(function(){
  var REL = 'https://github.com/pbtcodelabs-pbt/';
  var A = {
    MD: { n: 'مدرسہ مینجمنٹ ایپ', ic: '🕌', d: 'حفظ، ناظرہ اور گردان کا روزانہ ریکارڈ، حاضری، رپورٹیں اور والدین کا آن لائن لنک — سب ایک ہی ایپ میں۔', f: 'آپ کا نام، مدرسے کا نام، موبائل نمبر، ضلع',
      l: function(c){ return '📲 ڈاؤن لوڈ (اینڈرائیڈ):\n' + REL + 'Hifz-progress/releases/download/madrasa-apk/Madrasa.apk\n\n🌐 ویب / کمپیوٹر:\nhttps://pbtcodelabs-pbt.github.io/Hifz-progress/?ref=' + c; } },
    MA: { n: 'میرا مکتبہ', ic: '📚', d: 'ڈیجیٹل لائبریری، ڈیجیٹل ڈائری اور مصروفیات — تینوں ایک ہی ایپ میں۔', f: 'آپ کا نام، موبائل نمبر، ضلع',
      l: function(c){ return '📲 یہ لنک کھولیں اور سبز بٹن سے ایپ لگائیں:\nhttps://pbt-maktaba.pages.dev/get.html?ref=' + c; } },
    SM: { n: 'سبزی منڈی', ic: '🥬', d: 'منڈی کے چالان، بل، سٹاک اور کھاتے — سب ایک ہی ایپ میں۔', f: 'آپ کا نام، دکان کا نام، موبائل نمبر، ضلع',
      l: function(c){ return '📲 ڈاؤن لوڈ (اینڈرائیڈ):\n' + REL + 'SM/releases/download/sm-webview-apk/SabziMandi.apk\n\n🌐 ویب / کمپیوٹر:\nhttps://pbt-sabzi-mandi.pages.dev/?ref=' + c; } }
  };
  var a = A[document.documentElement.getAttribute('data-app')] || A.MD, q = /[?&]c=(\d{5})(?!\d)/.exec(location.search), $ = function(i){ return document.getElementById(i); };
  if(!q){ $('ok').hidden = true; $('no').hidden = false; return; }
  var c = q[1];
  var t = 'السلام علیکم و رحمۃ اللہ و برکاتہ\n\n' + a.ic + ' *' + a.n + '*\n' + a.d + '\n\n'
    + '🤝 آپ کو دعوت\n\n🎁 *یہ میرا دعوتی کوڈ ہے: ' + c + '*\nجب آپ پہلا پیکج لیں تو وہاں یہ کوڈ ضرور لکھ دیں۔ یہ میسج سنبھال کر رکھیں۔\n\n🆓 پہلے *7 دن مفت* چلا کر دیکھیں۔\n🤝 پیکج لینے کے بعد آپ بھی *اپنے دوستوں کو دعوت دیں اور ان کے پہلے پیکج پر 30 دن مفت پائیں*۔\n\n'
    + a.l(c) + '\n\n☎️ خود سائن اپ مشکل لگے تو فکر نہ کریں۔ مجھے اسی واٹس ایپ پر یہ لکھ کر یا بول کر بھیج دیں: ' + a.f + '۔ میں آپ کا فارم بھر کر بھیج دوں گا، آپ نے صرف وہ میسج ایپ میں پیسٹ کرنا ہوگا۔\n\nجزاک اللہ خیراً';
  $('tx').textContent = t;
  function wa(){ location.href = 'https://wa.me/?text=' + encodeURIComponent(t); }
  $('go').onclick = function(){ if(!navigator.share){ wa(); return; } navigator.share({ title: a.n, text: t }).catch(function(e){ if(!e || e.name !== 'AbortError') wa(); }); };
  $('cp').onclick = function(){ var b = this; try{ navigator.clipboard.writeText(t).then(function(){ b.textContent = '✅ میسج کاپی ہو گیا'; }, function(){ prompt('دعوتی میسج', t); }); }catch(e){ prompt('دعوتی میسج', t); } };
})();
