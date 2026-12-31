/* 📎 HD#531 (#937، مالک کا حکم، 25 دسمبر 2026): پیکجز کے صفحے سے کسی بھی بندے کو (نمبر فون میں محفوظ ہونا ضروری نہیں) اسی کی ایپ کی ویڈیو / پوسٹر / میسج۔
   واٹس ایپ کا لنک (wa.me) فائل ساتھ نہیں لے جاتا، اس لیے پکا طریقہ:
   ① میسج + ویڈیو کا لنک (تصویر والا پیش نظارہ، help/v/<id>.html) سیدھا اسی نمبر کی چیٹ میں؛ پوسٹر کاپی ہو کر چیٹ میں Paste
   ② اصل فائل — شیئر ونڈو سے؛ ① کے بعد وہ بندہ واٹس ایپ کی فہرست میں سب سے اوپر ہوتا ہے
   چیزیں Promotional Ads سے خود آتی ہیں (window.PBTPromoAds، promo.js)۔ Send مالک خود دباتے ہیں۔
   PBTAtt.open({app, name, mobile, msg, onSend}) */
(function () {
  'use strict';
  const VBASE = 'https://pbtcodelabs-pbt.github.io/help/v/';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const waNum = m => { const d = String(m || '').replace(/\D/g, ''); return d.startsWith('92') ? d : d.startsWith('0') ? '92' + d.slice(1) : d.length === 10 ? '92' + d : d; };
  const say = (m, ms) => { try { if (typeof toast === 'function') return toast(m, ms || 5000); } catch (e) {} };
  const can = app => !!(window.PBTPromoAds && window.PBTPromoAds(app, '', true));
  const KN = { video: '🎬 ویڈیو', poster: '🖼️ پوسٹر', msg: '💬 میسج' };
  const CSS = `#pbtAtt{position:fixed;inset:0;z-index:2147482900;background:rgba(15,23,42,.65);display:flex;align-items:flex-end;justify-content:center;direction:rtl;font-family:Noori,'Jameel Noori Nastaleeq',serif}
#pbtAtt .bx{background:#fff;width:100%;max-width:560px;max-height:94vh;overflow:auto;border-radius:20px 20px 0 0;padding:0 14px calc(14px + env(safe-area-inset-bottom));box-sizing:border-box;color:#0f172a}
#pbtAtt .pah{position:sticky;top:0;z-index:2;background:#fff;display:flex;align-items:center;gap:8px;padding:10px 0 6px;border-bottom:1px solid #e2e8f0}
#pbtAtt .pah b{flex:1;min-width:0;font:22px/1.7 NooriK,Noori,serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#pbtAtt .pah button{border:0;background:#e2e8f0;border-radius:12px;width:40px;height:40px;font-size:18px;flex:none}
#pbtAtt .ph{direction:ltr;text-align:right;color:#64748b;font:700 14px Arial,sans-serif;margin:6px 0}
#pbtAtt .it{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 8px}
#pbtAtt .it button{flex:0 0 108px;border:3px solid #e2e8f0;border-radius:14px;background:#f8fafc;padding:4px;font:15px/1.7 Noori,serif;color:#0f172a;text-align:center}
#pbtAtt .it button.on{border-color:#16a34a;background:#dcfce7}
#pbtAtt .it .im{display:flex;align-items:center;justify-content:center;width:100%;height:96px;border-radius:10px;background:#e2e8f0;object-fit:contain;font-size:38px}
#pbtAtt .it small{display:block;height:46px;overflow:hidden;font-size:13px;line-height:23px;color:#475569}
#pbtAtt textarea{width:100%;box-sizing:border-box;border:2px solid #cbd5e1;border-radius:12px;padding:8px 10px;font:18px/1.9 Noori,'Jameel Noori Nastaleeq',serif;color:#0f172a;background:#fff}
#pbtAtt .go{display:block;width:100%;border:0;border-radius:14px;padding:11px 8px;margin-top:9px;color:#fff;font:20px/1.7 NooriK,Noori,serif;background:#16a34a}
#pbtAtt .go.b{background:#0e7490}#pbtAtt .go:disabled{opacity:.6}
#pbtAtt .nt{font-size:15px;line-height:1.9;color:#475569;margin-top:3px;text-align:center}`;
  let X = null;
  const close = () => { const o = document.getElementById('pbtAtt'); if (o) o.remove(); X = null; };
  const cur = () => X.L[X.i];

  function link(a) { return a.pg ? VBASE + a.pg + '.html' : a.files[0] || ''; }
  function text(a) {
    if (a.kind !== 'video') return a.text;
    const l = link(a); if (!l || a.text.indexOf(l) >= 0) return a.text;
    const p = a.text.split('\n'), en = !/[\u0600-\u06ff]/.test(a.text), v = (en ? '🎬 Watch the video:' : '🎬 ویڈیو دیکھیں:') + '\n' + l + '\n';   /* ویڈیو کا لنک سب سے پہلے — واٹس ایپ پہلے لنک کی تصویر دکھاتا ہے */
    return [p[0], v].concat(p.slice(1)).join('\n');
  }
  function draw() {
    const a = cur(), o = document.getElementById('pbtAtt'), bx = o.querySelector('.bx'), sx = (bx.querySelector('.it') || {}).scrollLeft || 0;
    const file = a.kind !== 'msg';
    bx.innerHTML = '<div class="pah"><b>📎 ' + esc(X.o.name || 'گاہک') + '</b><button data-t="x" aria-label="بند">✕</button></div>'
      + '<div class="ph">+' + esc(X.n || '—') + '</div>'
      + '<div class="it">' + X.L.map((z, i) => '<button data-t="pick" data-i="' + i + '" class="' + (i === X.i ? 'on' : '') + '">' + (z.pu ? '<img class="im" src="' + esc(z.pu) + '" alt="" loading="lazy">' : '<span class="im">' + KN[z.kind].split(' ')[0] + '</span>') + KN[z.kind] + '<small>' + esc(z.title) + '</small></button>').join('')
      + '<button data-t="own"><span class="im">➕</span>فون سے<small>گیلری کی ویڈیو یا پوسٹر</small></button></div>'
      + '<textarea rows="5" dir="auto">' + esc(X.tx[a.id] != null ? X.tx[a.id] : text(a)) + '</textarea>'
      + '<button class="go" data-t="chat">' + (file ? '① ' : '') + '📲 ' + (a.kind === 'video' ? 'میسج اس کی چیٹ میں بھیجیں' : a.kind === 'poster' ? 'میسج + پوسٹر اس کی چیٹ میں' : 'اس کی چیٹ میں بھیجیں') + '</button>'
      + (a.kind === 'poster' ? '<div class="nt">پوسٹر کاپی ہو جائے گا — چیٹ کے خانے میں دبا کر «Paste» کریں۔</div>' : '')
      + (file ? '<button class="go b" data-t="file">② ' + (a.kind === 'video' ? '🎬 اصل ویڈیو بھیجیں' : a.files.length > 1 ? '🖼️ پورا پوسٹر بھیجیں (' + a.files.length + ' صفحے)' : '🖼️ اصل پوسٹر بھیجیں') + '</button><div class="nt">پہلے ① بھیجیں، پھر ② دبائیں: واٹس ایپ میں یہ بندہ سب سے اوپر ہو گا۔ نمبر محفوظ کرنا ضروری نہیں۔</div>' : '')
      + '<input type="file" accept="image/*,video/*" hidden>';
    bx.querySelector('.it').scrollLeft = sx;
  }
  /* اصل فائل (Promo والی ریپو کی، یا فون کی گیلری والی) */
  function files(a) {
    if (a.F) return Promise.resolve(a.F);
    if (a.P) return a.P;
    a.P = (a.blob ? a.blob().then(f => [f]) : Promise.all(a.files.map(u => fetch(u).then(r => { if (!r.ok) throw new Error('http'); return r.blob(); }).then(b => new File([b], decodeURIComponent(u.split('?')[0].split('/').pop()), { type: b.type || (a.kind === 'video' ? 'video/mp4' : 'image/jpeg') })))))
      .then(f => { a.P = null; return (a.F = f); }, e => { a.P = null; throw e; });
    return a.P;
  }
  function toPng(f) {
    if (/png$/i.test(f.type)) return Promise.resolve(f);
    return new Promise((ok, no) => { const u = URL.createObjectURL(f), m = new Image(); m.onload = () => { const c = document.createElement('canvas'); c.width = m.naturalWidth; c.height = m.naturalHeight; c.getContext('2d').drawImage(m, 0, 0); c.toBlob(b => { URL.revokeObjectURL(u); b ? ok(b) : no(new Error('png')); }, 'image/png'); }; m.onerror = () => no(new Error('img')); m.src = u; });
  }
  const sent = t => { X.did = 1; try { if (X.o.onSend) X.o.onSend(t); } catch (e) {} };
  function chat() {
    const a = cur(), t = document.querySelector('#pbtAtt textarea').value, n = X.n;
    if (!n) { say('⚠️ اس بندے کا موبائل نمبر موجود نہیں'); return; }
    const go = () => { sent(t); if (window.PBTWaGo) window.PBTWaGo(n, t); else window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(t), '_blank'); };
    if (a.kind === 'video') files(a).catch(() => {});   /* ② کے لیے پہلے سے تیار */
    if (a.kind !== 'poster') { go(); return; }
    const done = ok => { say(ok ? '📋 پوسٹر کاپی ہو گیا — چیٹ میں Paste کر دیں' : 'پوسٹر کاپی نہیں ہو سکا — میسج کے بعد ② سے بھیجیں', 6000); go(); };
    try { navigator.clipboard.write([new ClipboardItem({ 'image/png': files(a).then(f => toPng(f[0])) })]).then(() => done(1), () => done(0)); } catch (e) { done(0); }
  }
  function send(b) {
    const a = cur(), t = document.querySelector('#pbtAtt textarea').value, l = b.textContent;
    const out = (f, late) => {
      if (!(navigator.canShare && navigator.canShare({ files: f }))) { f.forEach(z => { const u = URL.createObjectURL(z), k = document.createElement('a'); k.href = u; k.download = z.name; document.body.appendChild(k); k.click(); k.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); }); say('⬇️ فائل محفوظ ہو گئی — اس کی چیٹ میں 📎 سے لگا دیں', 6000); return; }
      const first = !X.did;   /* ① نہ بھیجا ہو تو متن بھی فائل کے ساتھ */
      navigator.share(first ? { files: f, text: t } : { files: f }).then(() => { if (first && X) sent(t); }).catch(e => { if (e && e.name === 'AbortError') return; if (late) { b.textContent = '✅ فائل تیار ہے — ایک بار پھر دبائیں'; b.style.background = '#16a34a'; } else say('⚠️ شیئر نہیں ہو سکا — دوبارہ دبائیں'); });
    };
    if (a.F) { out(a.F); return; }
    b.disabled = true; b.textContent = '⏳ فائل تیار ہو رہی ہے…';
    files(a).then(f => { if (!b.isConnected) return; b.disabled = false; b.textContent = l; out(f, true); }, () => { b.disabled = false; b.textContent = l; say('⚠️ فائل نہیں آ سکی — انٹرنیٹ دیکھ کر دوبارہ دبائیں'); });
  }
  function open(o) {
    const L = window.PBTPromoAds ? window.PBTPromoAds(o.app, o.name) : null; if (!L) return;
    close();
    L.push({ id: '_m', kind: 'msg', title: 'صرف میسج', text: o.msg || 'السلام علیکم' + (o.name ? ' ' + o.name : '') + '! 🌹', files: [], pu: '' });
    if (o.sub) L.unshift(o.sub);   /* HD#584 (#1096) */
    X = { o, L, i: 0, n: waNum(o.mobile), tx: {}, did: 0 };
    if (!document.getElementById('pbtAttCss')) { const s = document.createElement('style'); s.id = 'pbtAttCss'; s.textContent = CSS; document.head.appendChild(s); }
    const v = document.createElement('div'); v.id = 'pbtAtt'; v.innerHTML = '<div class="bx"></div>'; document.body.appendChild(v); draw();
    /* نئی ویڈیو کا صفحہ (help/v) ابھی نہ بنا ہو تو سیدھا فائل کا لنک */
    L.filter(a => a.pg).forEach(a => fetch('v/' + a.pg + '.html', { method: 'HEAD' }).then(r => { if (r.status !== 404) return; a.pg = ''; if (X && cur() === a && X.tx[a.id] == null) draw(); }).catch(() => {}));
    v.addEventListener('input', e => { if (e.target.tagName === 'TEXTAREA') X.tx[cur().id] = e.target.value; });
    v.addEventListener('change', e => {
      const f = e.target.type === 'file' && e.target.files[0]; if (!f) return;
      const k = /^video/.test(f.type) ? 'video' : 'poster';
      L.unshift({ id: 'own' + Date.now(), kind: k, title: f.name, text: o.msg || L[L.length - 1].text, files: [], F: [f], pu: k === 'poster' ? URL.createObjectURL(f) : '' }); X.i = 0; draw(); v.querySelector('.it').scrollLeft = 0;
    });
    v.addEventListener('click', e => {
      if (e.target === v) { close(); return; }
      const b = e.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t;
      if (t === 'x') close(); else if (t === 'pick') { X.i = +b.dataset.i; draw(); } else if (t === 'own') v.querySelector('input[type=file]').click(); else if (t === 'chat') chat(); else if (t === 'file') send(b);
    });
  }
  window.PBTAtt = { open, can };
})();
