/* 🔐 HD#551 (مالک کا حکم، 26 دسمبر 2026): My City Shines کا ذاتی ریکارڈ (کھاتہ، آمدن خرچ، بجٹ…) PIN بھولنے کے بعد بند ہوتا ہے؛ بندہ «Ask Help Desk» دبائے تو یہاں ایک کارڈ:
   نام، MCS نمبر، موبائل، 4 ہندسے — کال / واٹس ایپ سے نمبر ملائیں، ایک بٹن سے منظور۔ درخواست نہ ہو تو کچھ نظر نہیں آتا۔ سرور: `/mcsauth` op vlist / vok / vno (صرف مالک)۔ */
(function () {
  'use strict';
  const API = 'https://aio-pos-verify.pbtcodelabs.workers.dev/mcsauth';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wa = m => { const d = String(m || '').replace(/\D/g, ''); return d.startsWith('92') ? d : '92' + d.replace(/^0/, ''); };
  let L = [], msg = '', busy = false;
  const owner = () => !!(window.Store && Store.isOwner && Store.isOwner() && Store.idToken);
  async function call(b) {
    const t = await Store.idToken(); if (!t) throw new Error('پہلے مالک کے طور پر لاگ اِن کریں');
    let j; try { j = await (await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify(b) })).json(); } catch (e) { throw new Error('انٹرنیٹ نہیں / سرور نہیں مل رہا'); }
    if (!j.ok) throw new Error({ admin_only: 'سرور نے اس لاگ اِن کو مالک نہیں مانا', gone: 'بندہ لاگ آؤٹ کر چکا ہے — وہ دوبارہ درخواست بھیجے', none: 'یہ درخواست اب موجود نہیں' }[j.reason] || j.reason || 'نہیں ہوا');
    return j;
  }
  async function load() { if (!owner()) { L = []; pill(); return; } try { L = (await call({ op: 'vlist' })).list || []; } catch (e) {} pill(); if (document.getElementById('vaOv')) draw(); }
  function css() {
    if (document.getElementById('vaCss')) return; const s = document.createElement('style'); s.id = 'vaCss';
    s.textContent = '#vaPill{position:fixed;left:10px;right:10px;bottom:84px;z-index:2147483001;margin:auto;max-width:420px;border:0;border-radius:16px;padding:12px;background:#b91c1c;color:#fff;font:inherit;font-weight:800;font-size:16px;line-height:1.7;box-shadow:0 6px 20px rgba(0,0,0,.4);cursor:pointer}'
      + '#vaOv{position:fixed;inset:0;z-index:2147483002;background:rgba(8,15,35,.65);overflow:auto;padding:14px;direction:rtl}#vaOv .b{max-width:430px;margin:0 auto;background:#fff;color:#0f172a;border-radius:18px;padding:14px;line-height:1.8;box-sizing:border-box}'
      + '#vaOv .it{border:2px solid #0284c7;border-radius:14px;padding:10px;margin-top:10px;background:#f0f9ff}#vaOv .n{text-align:center;font:900 32px/1.4 Arial,sans-serif;letter-spacing:8px;color:#075985;border:2px dashed #0284c7;border-radius:12px;background:#fff;margin:6px 0}'
      + '#vaOv .r{display:flex;gap:6px;margin-top:8px}#vaOv button,#vaOv a{flex:1;min-width:0;border:0;border-radius:12px;padding:10px 6px;font:inherit;font-weight:800;text-align:center;text-decoration:none;cursor:pointer;background:#e2e8f0;color:#0f172a}#vaOv .g{background:#15803d;color:#fff}#vaOv .c{background:#dbeafe;color:#1d4ed8}#vaOv .w{background:#dcfce7;color:#166534}#vaOv .x{flex:0 0 auto;background:#fff;border:2px solid #dc2626;color:#b91c1c;padding:8px 14px}';
    document.head.appendChild(s);
  }
  function pill() {
    let p = document.getElementById('vaPill'); if (!L.length) { if (p) p.remove(); return; } css();
    if (!p) { p = document.createElement('button'); p.id = 'vaPill'; p.type = 'button'; p.dir = 'rtl'; p.onclick = () => { msg = ''; draw(); }; document.body.appendChild(p); }
    p.textContent = '🔐 My City Shines — ' + (L.length === 1 ? (L[0].name || L[0].sid) + ' اپنا ریکارڈ کھلوانا چاہتے ہیں' : L.length + ' لوگ اپنا ریکارڈ کھلوانا چاہتے ہیں');
  }
  function draw() {
    css(); let o = document.getElementById('vaOv'); if (!o) { o = document.createElement('div'); o.id = 'vaOv'; o.addEventListener('click', click); document.body.appendChild(o); }
    o.innerHTML = '<div class="b"><b style="font-size:18px">🔐 My City Shines — ریکارڈ کھولنے کی درخواست</b><div>نیچے لکھے موبائل پر کال کریں اور پوچھیں: «آپ کی اسکرین پر کون سا نمبر لکھا ہے؟» یہی نمبر بتائیں تو منظور کر دیں۔</div>'
      + (msg ? '<div style="font-weight:800;margin-top:6px">' + esc(msg) + '</div>' : '')
      + (L.length ? L.map(x => '<div class="it"><b dir="auto" style="font-size:18px">' + esc(x.name || '—') + '</b><div><bdi>🆔 ' + esc(x.sid || '—') + '</bdi> · <bdi>📱 ' + esc(String(x.mobile).replace(/^92/, '0')) + '</bdi>' + (x.district ? ' · 📍 ' + esc(x.district) : '') + '</div>' + (x.old ? '<div style="color:#b45309">⚠️ اس نمبر کا پہلے والا اکاؤنٹ ہٹایا گیا تھا، اب نیا بنا ہے۔ پہلے والے بندے ہی کا نمبر ہو تو منظور کریں۔</div>' : '') + '<div class="n" dir="ltr">' + esc(x.c) + '</div>'
        + '<div class="r"><a class="c" href="tel:+' + esc(wa(x.mobile)) + '">📞 کال کریں</a><a class="w" target="_blank" rel="noopener" href="https://wa.me/' + esc(wa(x.mobile)) + '?text=' + encodeURIComponent('Assalam o Alaikum!\nDid you ask to open your saved records in My City Shines?\nIf yes, please send the 4-digit number shown on your screen.\n\nMCS ID: ' + (x.sid || '')) + '">💬 واٹس ایپ</a></div>'
        + '<div class="r"><button class="g" data-ok="' + x.id + '">✅ نمبر یہی ہے — منظور</button><button class="x" data-no="' + x.id + '">🗑️ رد</button></div></div>').join('') : '<div style="padding:16px 0;text-align:center">کوئی درخواست باقی نہیں</div>')
      + '<div class="r"><button data-x="1">بند کریں</button></div></div>';
  }
  async function click(e) {
    if (e.target.id === 'vaOv' || e.target.closest('[data-x]')) { document.getElementById('vaOv').remove(); return; }
    const k = e.target.closest('[data-ok]'), n = e.target.closest('[data-no]'); if (!(k || n) || busy) return;
    const x = L.find(y => String(y.id) === (k ? k.dataset.ok : n.dataset.no)); if (!x) return;
    if (!confirm(k ? '«' + (x.name || x.sid) + '» نے فون پر یہی نمبر بتایا؟\n\n' + x.c + '\n\nان کا ذاتی ریکارڈ ان کے فون پر کھل جائے گا۔' : '«' + (x.name || x.sid) + '» کی درخواست رد کریں؟\n\nان کا ریکارڈ محفوظ اور بند ہی رہے گا۔')) return;
    busy = true; try { await call({ op: k ? 'vok' : 'vno', id: x.id, c: x.c }); msg = k ? '✅ منظور — ان کے فون پر چند سیکنڈ میں خود کھل جائے گا' : '✅ درخواست رد'; } catch (er) { msg = '⚠️ ' + er.message; } busy = false; await load(); draw();
  }
  window.PBTVault = { load, _set: a => { L = a; pill(); } };
  setTimeout(load, 5000); setInterval(() => { if (document.visibilityState !== 'hidden') load(); }, 120000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'hidden') setTimeout(load, 1000); });
})();
