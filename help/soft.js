/* 💼 HD#496 (مالک کا حکم، 22 دسمبر 2026، #853): «اپنا سافٹ ویئر بنوائیں» — گاہک کا الگ سادہ فارم
   کھلتا ہے: ہر ایپ ← «Other Apps» ← 💼 (widget.js، type=soft) یا سیدھا لنک help/?app=HD&type=soft
   جاتا ہے: قسم `sug` بن کر مالک کے «💡 تجاویز» ← «💼 سافٹ ویئر» میں (sug.js — پہچان عنوان کے شروع کا «💼»)؛ جواب گاہک کو اسی ایپ کے «💡 تجاویز» میں۔
   قیمت / ادائیگی کا ذکر یہاں کبھی نہیں (گوگل پالیسی)۔ */
(function () {
  'use strict';
  var P = new URLSearchParams(location.search);
  if (P.get('type') !== 'soft') return;
  var EN = function () { return LANG === 'en'; }, L = function (u, e) { return EN() ? e : u; };
  var KIND = [['pc', '🖥️', 'کمپیوٹر (PC)', 'Computer (PC)'], ['apk', '📱', 'موبائل (Android)', 'Mobile (Android)'], ['both', '🔗', 'دونوں پر', 'Both'], ['web', '🌐', 'ویب سائٹ', 'Website'], ['ask', '🤔', 'آپ بتائیں', 'Not sure']];
  var S = { kind: '', shots: [], busy: false }, MAX = 6, DK = 'pbthd_softDraft';
  var X = function (t) { return esc(t); }, $i = function (i) { return document.getElementById(i); };
  function css() {
    var s = document.createElement('style');
    s.textContent = '#softOv{position:fixed;inset:0;z-index:2147481000;background:#eef4ff;overflow:auto;-webkit-overflow-scrolling:touch;font-size:17px;color:#0f172a}'
      + '#softOv .w{max-width:620px;margin:0 auto;padding:0 12px 30px}#softOv .h{display:flex;align-items:center;gap:10px;margin:0 -12px 12px;padding:14px;background:linear-gradient(135deg,#1e3a8a,#0f766e);color:#fff;border-radius:0 0 20px 20px}'
      + '#softOv .h i{font-style:normal;font-size:34px}#softOv .h div{flex:1;min-width:0}#softOv .h b{display:block;font-size:21px;line-height:1.6}#softOv .h small{display:block;font-size:15px;line-height:1.7;opacity:.95}'
      + '#softOv .h button{flex:none;border:0;border-radius:50%;width:38px;height:38px;background:rgba(255,255,255,.22);color:#fff;font-size:17px;cursor:pointer}'
      + '#softOv label{display:block;font-weight:700;margin:12px 2px 4px}#softOv label em{color:#dc2626;font-style:normal}'
      + '#softOv input[type=text],#softOv input[type=tel],#softOv textarea{width:100%;box-sizing:border-box;border:1.5px solid #bfd0ee;border-radius:14px;padding:11px 12px;font:inherit;background:#fff}#softOv input[type=tel]{direction:ltr;font-family:Arial,sans-serif}#softOv textarea{min-height:150px;line-height:1.8}'
      + '#softOv .bad{border-color:#dc2626!important;background:#fef2f2!important}'
      + '#softOv .k{display:flex;flex-wrap:wrap;gap:7px}#softOv .k button{flex:1 1 30%;border:1.5px solid #bfd0ee;background:#fff;border-radius:14px;padding:8px 6px;font:inherit;font-size:15px;cursor:pointer;color:inherit}#softOv .k button.on{background:#1e3a8a;color:#fff;border-color:#1e3a8a}'
      + '#softOv .p{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}#softOv .p span{position:relative}#softOv .p img{width:78px;height:78px;object-fit:cover;border-radius:12px;border:1px solid #bfd0ee;display:block}#softOv .p u{position:absolute;top:-7px;right:-7px;width:24px;height:24px;border-radius:50%;background:#dc2626;color:#fff;text-decoration:none;font:700 13px/24px Arial;text-align:center;cursor:pointer}'
      + '#softOv .add{border:1.5px dashed #64748b;background:#fff;border-radius:14px;padding:10px;font:inherit;width:100%;cursor:pointer;color:inherit}'
      + '#softOv .go{width:100%;border:0;border-radius:16px;padding:13px;margin-top:18px;background:linear-gradient(135deg,#16a34a,#166534);color:#fff;font:inherit;font-size:20px;font-weight:700;cursor:pointer}#softOv .go[disabled]{opacity:.6}'
      + '#softOv .ok{text-align:center;background:#fff;border-radius:20px;padding:30px 18px;margin-top:40px;line-height:1.9}#softOv .ok i{font-style:normal;font-size:60px;line-height:1}#softOv .er{color:#dc2626;font-weight:700;margin-top:10px}';
    document.head.appendChild(s);
  }
  function appId() { try { return appOf(P.get('app') || 'HD').id; } catch (e) { return 'HD'; } }
  function save() { try { sessionStorage.setItem(DK, JSON.stringify({ n: $i('sfN').value, p: $i('sfP').value, b: $i('sfB').value, t: $i('sfT').value, k: S.kind })); } catch (e) {} }
  function pics() { $i('sfPics').innerHTML = S.shots.map(function (d, k) { return '<span><img src="' + X(d) + '" alt=""><u data-sf="rm" data-v="' + k + '">✕</u></span>'; }).join(''); $i('sfAdd').style.display = S.shots.length >= MAX ? 'none' : ''; }
  function close() { var o = $i('softOv'); if (o) o.remove(); if (EMBED) { try { parent.postMessage({ pbthd: 'close' }, '*'); } catch (e) {} } }
  function shrink(file) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('img')); };
      im.onload = function () {
        var q = 0.75, m = 1400, out = '';
        do { var k = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); out = c.toDataURL('image/jpeg', q); m = Math.round(m * 0.75); } while (out.length > 850000 && m > 300);
        URL.revokeObjectURL(u); res(out);
      };
      im.src = u;
    });
  }
  function draw() {
    var me = {}, d = {}; try { me = ls.get('me', {}) || {}; } catch (e) {} try { d = JSON.parse(sessionStorage.getItem(DK) || '{}') || {}; } catch (e) {}
    S.kind = d.k || '';
    var o = document.createElement('div'); o.id = 'softOv'; o.dir = EN() ? 'ltr' : 'rtl';
    o.innerHTML = '<div class="w"><div class="h"><i>💼</i><div><b>' + L('اپنا سافٹ ویئر بنوائیں', 'Get your own software made') + '</b><small>' + L('اپنے کاروبار یا ضرورت کے بارے میں بتائیں — ہم آپ سے خود رابطہ کریں گے۔', 'Tell us about your business or need — we will contact you.') + '</small></div><button type="button" data-sf="x" aria-label="close">✕</button></div>'
      + '<label for="sfN">👤 ' + L('آپ کا نام', 'Your name') + ' <em>*</em></label><input type="text" id="sfN" maxlength="60" dir="auto" autocomplete="name" value="' + X(d.n || P.get('name') || me.name || '') + '">'
      + '<label for="sfP">📞 ' + L('موبائل نمبر', 'Mobile number') + ' <em>*</em></label><input type="tel" id="sfP" maxlength="20" autocomplete="tel" placeholder="0300 1234567" value="' + X(d.p || P.get('phone') || me.phone || '') + '">'
      + '<label for="sfB">🏪 ' + L('کاروبار / کام کیا ہے؟', 'What is your business / work?') + '</label><input type="text" id="sfB" maxlength="120" dir="auto" placeholder="' + L('مثلاً کریانہ، سکول، ہسپتال، ورکشاپ', 'e.g. grocery, school, clinic, workshop') + '" value="' + X(d.b || '') + '">'
      + '<label>💻 ' + L('کس پر چلانا ہے؟', 'Where will you use it?') + '</label><div class="k">' + KIND.map(function (k) { return '<button type="button" data-sf="k" data-v="' + k[0] + '" class="' + (S.kind === k[0] ? 'on' : '') + '">' + k[1] + ' ' + L(k[2], k[3]) + '</button>'; }).join('') + '</div>'
      + '<label for="sfT">📝 ' + L('کیسا سافٹ ویئر چاہیے؟ تفصیل لکھیں', 'What should the software do? Write the details') + ' <em>*</em></label><textarea id="sfT" maxlength="4500" dir="auto" placeholder="' + L('مثلاً: روزانہ کی فروخت، ادھار کا کھاتہ، ملازموں کی حاضری، رپورٹ کا پرنٹ…', 'e.g. daily sales, credit ledger, staff attendance, printed reports…') + '">' + X(d.t || '') + '</textarea>'
      + '<label>🖼️ ' + L('تصویر / اسکرین شاٹ (ضروری نہیں)', 'Picture / screenshot (optional)') + '</label><button type="button" class="add" id="sfAdd" data-sf="add">➕ ' + L('تصویر لگائیں', 'Add picture') + '</button><input type="file" id="sfF" accept="image/*" multiple hidden><div class="p" id="sfPics"></div>'
      + '<div class="er" id="sfE" role="alert"></div><button type="button" class="go" id="sfGo" data-sf="go">📨 ' + L('بھیجیں', 'Send') + '</button></div>';
    o.addEventListener('click', click); o.addEventListener('input', function (e) { e.target.classList.remove('bad'); save(); });
    document.body.appendChild(o);
    $i('sfF').addEventListener('change', async function (e) {
      var fs = Array.from(e.target.files || []); e.target.value = '';
      for (var f of fs) { if (S.shots.length >= MAX) break; try { S.shots.push(await shrink(f)); } catch (x) { $i('sfE').textContent = L('یہ تصویر نہیں کھل سکی', 'This picture could not be opened'); } }
      pics();
    });
  }
  function click(e) {
    var b = e.target.closest('[data-sf]'); if (!b) return; var a = b.getAttribute('data-sf'), v = b.getAttribute('data-v');
    if (a === 'x') return close();
    if (a === 'k') { S.kind = S.kind === v ? '' : v; Array.from(document.querySelectorAll('#softOv .k button')).forEach(function (n) { n.classList.toggle('on', n.getAttribute('data-v') === S.kind); }); return save(); }
    if (a === 'add') return $i('sfF').click();
    if (a === 'rm') { S.shots.splice(+v, 1); return pics(); }
    if (a === 'go') return send();
  }
  async function send() {
    if (S.busy) return;
    var name = $i('sfN').value.trim(), phone = normPhone($i('sfP').value), biz = $i('sfB').value.trim(), txt = $i('sfT').value.trim(), er = $i('sfE');
    var bad = [['sfN', !name], ['sfP', !phoneOk(phone)], ['sfT', txt.length < 5]].filter(function (x) { $i(x[0]).classList.toggle('bad', x[1]); return x[1]; });
    if (bad.length) { er.textContent = L('نام، درست موبائل نمبر اور تفصیل لکھیں', 'Please write your name, a correct mobile number and the details'); $i(bad[0][0]).focus(); return; }
    var k = KIND.find(function (x) { return x[0] === S.kind; }), app = appId();
    var text = '📌 Subject: 💼 ' + L('سافٹ ویئر بنوانا ہے', 'Software wanted') + (biz ? ' — ' + biz : '') + '\n\n' + (biz ? '🏪 ' + L('کاروبار', 'Business') + ': ' + biz + '\n' : '') + (k ? '💻 ' + L('چلانا ہے', 'Use on') + ': ' + L(k[2], k[3]) + '\n' : '') + '\n' + txt;
    S.busy = true; er.textContent = ''; $i('sfGo').disabled = true; $i('sfGo').textContent = '⏳ ' + L('بھیج رہے ہیں…', 'Sending…');
    try {
      var r = await Store.add({ app: app, type: 'sug', text: text, name: name, phone: phone, ver: P.get('v') || '', dev: DEV, shots: S.shots.length, audio: false, lang: EN() ? 'en' : 'ur', hold: '' }, S.shots.map(function (d) { return { kind: 'shot', data: d }; }));
      try { ls.set('me', { name: name, phone: phone }); rememberMine(r.id, 'new|0'); addGhost({ id: r.id, no: r.no, app: app, type: 'sug', text: text, created: Date.now() }); sessionStorage.removeItem(DK); } catch (x) {}
      $i('softOv').innerHTML = '<div class="w"><div class="ok"><i>✅</i><br><b style="font-size:23px">' + L('شکریہ! آپ کی تفصیل ہمیں مل گئی', 'Thank you! We have received your details') + '</b><br>' + L('ہم اسے دیکھ کر آپ کے نمبر پر رابطہ کریں گے، ان شاء اللہ۔ جواب یہیں ہیلپ ڈیسک ← «💡 تجاویز» میں بھی ملے گا۔', 'We will look at it and contact you on your number. The reply also appears here in Help Desk → “💡 Ideas”.') + '<br><b>#' + X(r.no) + '</b><button type="button" class="go" data-sf="x">' + L('ٹھیک ہے', 'OK') + '</button></div></div>';
      $i('softOv').scrollTop = 0;
    } catch (e) {
      $i('sfGo').disabled = false; $i('sfGo').textContent = '📨 ' + L('بھیجیں', 'Send');
      er.textContent = L('⚠️ نہیں جا سکا — انٹرنیٹ دیکھ کر دوبارہ «بھیجیں» دبائیں (لکھا ہوا محفوظ ہے)', '⚠️ Could not send — check the internet and press Send again (your text is kept)');
    }
    S.busy = false;
  }
  css(); draw(); pics();
})();
