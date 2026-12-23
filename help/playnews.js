/* 📢 HD#507 (مالک کا حکم، 23 دسمبر 2026): Google Play شیٹ کے اندر «📢 اعلانات» — گوگل کے Play Console اعلانات، آخری تاریخیں اور ہماری ریلیز کا ریویو (پاس / مسترد / پبلش)۔
   🟥 نئی پٹی کبھی نہیں (مالک): نئی خبر سب سے اوپر والی چلتی پٹی کے اندر — اورنج پس منظر، سرخ لکھائی (aioid.js tkDraw → hdPnTop)؛ کھول کر پڑھتے ہی غائب۔
   ڈیٹا: AIO worker `/playnews` (صرف مالک)۔ اردو خلاصہ سرور کا خودکار نظام لکھتا ہے (Claude نہیں)؛ «Claude سے ریویو» = تیار سوال کاپی + Claude کھلے۔ */
(function () {
  'use strict';
  const API = PLAY_API.replace(/playrel$/, 'playnews'), K = 'pbthd_pn', KS = 'pbthd_pnSeen', KA = 'pbthd_pnArc';
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const J = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || '') || d; } catch (e) { return d; } }, W = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let D = J(K, { items: [], rel: [], st: null, at: 0 }), SEEN = J(KS, []), ARC = J(KA, {}), BUSY = false, ERR = '', CUR = '', ANS = {}, ASKING = false, MSG = '';
  const own = () => { try { return !!(window.Store && Store.isOwner && Store.isOwner()); } catch (e) { return false; } };
  /* 🗄️ HD#510: «ختم» کیا اعلان الماری میں — سرور پر rd = 2 (ہر فون میں)؛ ARC = وہ جو ابھی سرور تک نہیں پہنچے (1 = الماری، 0 = واپس) */
  const gone = x => x.id in ARC ? !!ARC[x.id] : x.rd > 1;
  const isNew = x => !x.rd && !gone(x) && SEEN.indexOf(x.id) < 0;
  const news = () => (D.items || []).filter(isNew);
  const KIND = { ann: ['📜', 'نیا اعلان'], dl: ['⏰', 'آخری تاریخ'], blog: ['📰', 'گوگل بلاگ'], rel: ['🚀', 'پبلشنگ ریویو'], me: ['✉️', 'میرا ڈالا ہوا'] };
  const NEED = { yes: ['#fee2e2', '#991b1b', '⚠️ ہمیں کچھ کرنا ہے'], no: ['#dcfce7', '#14532d', '✅ ہمیں کچھ نہیں کرنا'], check: ['#fef3c7', '#78350f', '🔎 دیکھنا پڑے گا'] };
  const dt = d => { const p = String(d || '').split('-'); return p.length === 3 ? +p[2] + ' ' + ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'][p[1] - 1] + ' ' + p[0] : ''; };
  const ttl = x => (x.ai && x.ai.t) || x.title;
  function bar() { try { const b = document.getElementById('tkBar'); if (b) b.dataset.h = ''; window.__tkDraw && window.__tkDraw(); } catch (e) {} }
  async function api(o) {
    const tok = await Store.idToken(); if (!tok) throw new Error('پہلے مالک کے طور پر لاگ اِن کریں');
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(o) }), j = await r.json().catch(() => ({}));
    if (!j.ok) throw new Error(j.reason === 'owner_only' ? 'صرف مالک کے لاگ اِن سے کھلتا ہے' : j.reason === 'ai_limit' ? 'آج کی مفت حد پوری ہو گئی — کل دوبارہ پوچھیں، یا «Claude سے ریویو» دبائیں' : 'سرور سے جواب نہیں آیا (' + (j.reason || r.status) + ')');
    return j;
  }
  function take(j) { D = { items: j.items || [], rel: j.rel || [], st: j.st || null, at: Date.now() }; W(K, D); SEEN = SEEN.filter(id => D.items.some(x => x.id === id && !x.rd)); W(KS, SEEN); for (const id in ARC) { const x = D.items.find(i => i.id === id); if (!x || (x.rd > 1) === !!ARC[id]) delete ARC[id]; } W(KA, ARC); ERR = ''; }
  async function pull(act, extra) {
    if (BUSY || !own()) return; BUSY = true; draw();
    try { await sendArc(); const o = Object.assign({ act: act || 'list' }, extra || {}); if (o.act === 'list' && SEEN.length) { o.act = 'read'; o.ids = SEEN; } take(await api(o)); } catch (e) { ERR = e.message || 'نیٹ نہیں'; }
    finally { BUSY = false; draw(); bar(); }
  }
  /* نیٹ نہ ہو تو «پڑھا ہوا» فون میں رہتا ہے اور اگلی باری میں سرور پر جاتا ہے */
  function read(ids) { ids = ids.filter(id => SEEN.indexOf(id) < 0 && D.items.some(x => x.id === id && !x.rd)); if (!ids.length) return; SEEN = SEEN.concat(ids); W(KS, SEEN); bar(); api({ act: 'read', ids }).then(take).catch(() => {}); }
  /* نیٹ نہ ہو تو اگلی باری (pull) میں سرور پر جاتا ہے */
  async function sendArc() { for (const on of [1, 0]) { const ids = Object.keys(ARC).filter(id => ARC[id] === on); if (ids.length) take(await api({ act: 'arc', ids, on })); } }
  function arc(id, on) { ARC[id] = on ? 1 : 0; W(KA, ARC); CUR = ''; MSG = ''; draw(); bar(); toast(on ? '🗄️ ختم — الماری میں رکھ دیا' : '↩️ فہرست میں واپس'); sendArc().then(() => { draw(); bar(); }).catch(() => {}); }
  /* سب سے اوپر والی پٹی کے لیے — نئی خبر نہ ہو تو null */
  window.hdPnTop = function () {
    if (!own()) return null; const L = news().slice(0, 6); if (!L.length) return null;
    return { n: news().length, html: L.map(x => '<span class="tkI pnT" data-pn="i" data-v="' + E(x.id) + '">📢 <b dir="ltr">PLAY CONSOLE</b> — ' + E((KIND[x.kind] || KIND.ann)[1]) + ': ' + E(String(ttl(x)).slice(0, 120)) + (x.kind === 'dl' ? ' (' + dt(x.day) + ')' : '') + '</span>').join('') };
  };
  const open = () => { const s = document.getElementById('pnSh'); return s && document.getElementById('ov').classList.contains('on') ? s : null; };
  window.hdPnOpen = function (id) {
    try { const r0 = document.getElementById('recSh'); if (r0) r0.remove(); } catch (e) {}
    CUR = id || ''; MSG = ''; sheet('<div id="pnSh" dir="rtl"></div>'); draw(); if (CUR) read([CUR]);
    if (Date.now() - D.at > 5 * 60e3) pull();
  };
  const box = (t, v, c) => v ? '<div class="pnB"' + (c ? ' style="border-color:' + c + '"' : '') + '><b>' + t + '</b><div dir="auto">' + E(v) + '</div></div>' : '';
  function draw() {
    const s = open(); if (!s) return; const x = CUR && D.items.find(i => i.id === CUR), ta = s.querySelector('textarea'), keep = ta && ta.value, was = ta && ta.closest('details').open, dk = d => d.querySelector('summary').textContent.replace(/ \(\d+\)$/, ''), op = {};
    s.querySelectorAll('details').forEach(d => { op[dk(d)] = d.open; });   /* دوبارہ بننے پر کھلا خانہ کھلا ہی رہے */
    s.innerHTML = '<style>#pnSh{font-size:15px;line-height:2}#pnSh .pnC{display:block;width:100%;text-align:right;border:1.5px solid #cbd5e1;border-radius:14px;background:#fff;color:#0f172a;padding:9px 12px;margin-top:8px;font:inherit;cursor:pointer;overflow-wrap:anywhere}#pnSh .pnC.nw{background:#ffedd5;border-color:#ea580c}#pnSh .pnC small{color:#475569;font-size:13px}#pnSh .pnR{display:flex;gap:6px;align-items:stretch;margin-top:8px}#pnSh .pnR .pnC{flex:1;min-width:0;margin-top:0}#pnSh .pnX{flex:0 0 58px;border:1.5px solid #cbd5e1;border-radius:14px;background:#f1f5f9;color:#0f172a;font:inherit;font-size:13px;font-weight:800;line-height:1.7;cursor:pointer;padding:4px}#pnSh .pnG{display:inline-block;border-radius:9px;padding:0 9px;font-size:13px;font-weight:800}#pnSh .pnB{border:1.5px solid #e2e8f0;border-radius:12px;padding:6px 12px;margin-top:8px;background:#fff;color:#0f172a;white-space:pre-line;overflow-wrap:anywhere}#pnSh .pnB b{color:#9a3412}#pnSh textarea{width:100%;box-sizing:border-box;min-height:74px;border:1.5px solid #94a3b8;border-radius:12px;padding:8px 10px;font:inherit;font-size:16px;background:#fff;color:#0f172a}#pnSh details{margin-top:12px}#pnSh summary{cursor:pointer;font-weight:800}#pnSh .tb{min-height:42px}</style>' + (x ? one(x) : list());
    s.querySelectorAll('details').forEach(d => { if (dk(d) in op) d.open = op[dk(d)]; });
    const t2 = s.querySelector('textarea'); if (t2) { if (keep) t2.value = keep; if (was) t2.closest('details').open = true; }
  }
  const tag = x => { const n = x.ai && NEED[x.ai.need]; return n ? '<span class="pnG" style="background:' + n[0] + ';color:' + n[1] + '">' + n[2] + '</span>' : ''; };
  const card = x => '<div class="pnR"><button class="pnC' + (isNew(x) ? ' nw' : '') + '" data-pn="i" data-v="' + E(x.id) + '">' + (isNew(x) ? '<span class="pnG" style="background:#c2410c;color:#fff">نیا</span> ' : '') + '<b dir="auto">' + (KIND[x.kind] || KIND.ann)[0] + ' ' + E(ttl(x)) + '</b><br><small>' + (KIND[x.kind] || KIND.ann)[1] + ' · ' + dt(x.day) + '</small> ' + tag(x) + '</button><button class="pnX" data-pn="' + (gone(x) ? 'unarc' : 'arc') + '" data-v="' + E(x.id) + '">' + (gone(x) ? '↩️<br>واپس' : '🗄️<br>ختم') + '</button></div>';
  function list() {
    const AL = D.items || [], L = AL.filter(x => !gone(x)), GN = AL.filter(gone), nw = L.filter(isNew), today = new Date().toISOString().slice(0, 10), sec = (t, A, op) => A.length ? '<details' + (op ? ' open' : '') + '><summary>' + t + ' (' + A.length + ')</summary>' + A.map(card).join('') + '</details>' : '';
    const R = {}; (D.rel || []).forEach(r => { const k = r.app + '|' + r.track; if (!R[k] || r.vc > R[k].vc) R[k] = r; });
    const col = { PUBLISHED: '#15803d', NOT_APPROVED: '#b91c1c', DRAFT: '#475569' };
    const er = (D.st && D.st.err) || {}, web = ['ann', 'dl', 'blog'].filter(k => er[k]);
    return '<h2>📢 Play Console اعلانات<button class="x" data-act="close">✕</button></h2>'
      + '<div style="display:flex;gap:8px"><button class="tb" style="flex:1" data-pn="pull"' + (BUSY ? ' disabled' : '') + '>' + (BUSY ? '⏳ دیکھ رہا ہوں…' : '🔄 ابھی دیکھیں') + '</button>' + (nw.length ? '<button class="tb" style="flex:1" data-pn="all">✓ سب پڑھ لیے (' + nw.length + ')</button>' : '') + '</div>'
      + (ERR ? '<div class="pnB" style="background:#fee2e2;color:#991b1b">❌ ' + E(ERR) + '</div>' : '')
      + (web.length ? '<div class="pnB" style="background:#fef3c7;color:#78350f">⚠️ گوگل کے یہ صفحے اس بار نہیں کھلے: ' + web.map(k => KIND[k][1]).join('، ') + ' — فہرست ادھوری ہو سکتی ہے</div>' : '')
      + (er.rel ? '<div class="pnB" style="background:#fef3c7;color:#78350f">⚠️ ریویو کی حالت پوری نہیں آئی: <bdi>' + E(er.rel) + '</bdi></div>' : '')
      + (!L.length && !BUSY && !ERR ? '<div class="pnB">' + (GN.length ? '✅ سب اعلان ختم — کچھ باقی نہیں' : 'ابھی کوئی اعلان نہیں آیا') + '</div>' : '') + nw.map(card).join('')
      + (Object.keys(R).length ? '<details open><summary>🚀 ہماری ایپس کا ریویو</summary>' + Object.values(R).map(r => '<div class="pnB" style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span dir="ltr">' + E(r.app) + ' · ' + E(r.name || r.vc) + ' · ' + E(r.track) + '</span><span style="font-weight:800;color:' + (col[r.st] || '#b45309') + '">' + E(r.ur) + '</span></div>').join('') + '</details>' : '')
      + sec('⏰ آنے والی آخری تاریخیں', L.filter(x => x.kind === 'dl' && !isNew(x) && x.day >= today).sort((a, b) => a.day < b.day ? -1 : 1)) + sec('🚀 پرانی ریویو خبریں', L.filter(x => x.kind === 'rel' && !isNew(x))) + sec('📜 پہلے کے اعلانات', L.filter(x => x.kind === 'ann' && !isNew(x)), 1) + sec('✉️ میرے ڈالے ہوئے پیغام', L.filter(x => x.kind === 'me')) + sec('📰 گوگل بلاگ', L.filter(x => x.kind === 'blog' && !isNew(x)))
      + '<details><summary>✉️ Gmail یا بیل والا پیغام یہاں ڈالیں</summary><div style="font-size:14px">گوگل کا جو پیغام صرف آپ کے اکاؤنٹ میں آئے (جیسے کسی ملک کے نئے ریٹ)، اسے کاپی کر کے یہاں ڈالیں — اردو خلاصہ بن جائے گا۔</div><textarea placeholder="پیغام یہاں پیسٹ کریں"></textarea><button class="bigBtn" data-pn="paste"' + (BUSY ? ' disabled' : '') + '>' + (BUSY ? '⏳ خلاصہ بن رہا ہے…' : '📝 اردو میں سمجھائیں') + '</button></details>' + sec('🗄️ الماری — ختم کیے ہوئے', GN);
  }
  function one(x) {
    const a = x.ai || {}, n = NEED[a.need], A = ANS[x.id] || [];
    return '<h2>' + (KIND[x.kind] || KIND.ann)[0] + ' ' + (KIND[x.kind] || KIND.ann)[1] + '<button class="x" data-act="close">✕</button></h2><button class="tb" data-pn="back">→ سب اعلانات</button>'
      + '<div style="font-size:18px;font-weight:900;margin-top:6px" dir="auto">' + E(ttl(x)) + '</div><div style="color:#475569;font-size:14px">' + (x.kind === 'dl' ? 'آخری تاریخ: ' : '') + dt(x.day) + '</div>'
      + (n ? '<div style="background:' + n[0] + ';color:' + n[1] + ';border-radius:12px;padding:6px 12px;font-weight:900;font-size:17px;margin-top:6px">' + n[2] + '</div>' : '')
      + (x.ai ? box('📌 یہ کیا ہے', a.what) + box('🎯 مقصد', a.why) + box('👍 ہمارا فائدہ', a.good) + box('👎 نقصان / خطرہ', a.bad) + box('🛠️ ہمیں کیا کرنا ہے', a.todo, '#ea580c') + (a.fix ? '' : '<div style="font-size:13px;color:#475569">یہ خلاصہ خودکار نظام نے لکھا ہے، Claude نے نہیں — کوئی قدم اٹھانے سے پہلے نیچے Claude سے ریویو لیں۔</div>') : '<div class="pnB">⏳ اردو خلاصہ ابھی نہیں بنا — سرور باری باری بناتا ہے۔ تب تک نیچے Claude سے ریویو لے سکتے ہیں۔</div>')
      + '<button class="bigBtn" style="background:' + (gone(x) ? '#475569' : '#15803d') + ';margin-top:12px" data-pn="' + (gone(x) ? 'unarc' : 'arc') + '" data-v="' + E(x.id) + '">' + (gone(x) ? '↩️ فہرست میں واپس لائیں' : '✅ پڑھ لیا، ختم — الماری میں رکھیں') + '</button>'
      + '<button class="bigBtn" style="background:#c2410c;margin-top:12px" data-pn="claude">🤖 Claude سے ریویو لیں — کیا کرنا ہے؟</button>' + (MSG ? '<div class="pnB" style="background:#dcfce7;color:#14532d" role="status">' + MSG + '</div>' : '')
      + '<details><summary>❓ یہیں کوئی سوال پوچھیں</summary><div style="font-size:13px;color:#475569">فوری جواب خودکار نظام دیتا ہے، Claude نہیں۔</div>' + A.map(q => box('❓ ' + E(q.q), q.a)).join('') + '<textarea placeholder="مثلاً: کیا یہ AIO POS پر لگتا ہے؟"></textarea><button class="tb" style="width:100%" data-pn="ask"' + (ASKING ? ' disabled' : '') + '>' + (ASKING ? '⏳ جواب آ رہا ہے…' : 'پوچھیں') + '</button></details>'
      + (x.text && x.kind !== 'rel' ? '<details><summary>📄 گوگل کی اصل تحریر</summary><div class="pnB" dir="auto" style="font-size:14px">' + E(x.text) + '</div></details>' : '')
      + (/^https:\/\//.test(x.url || '') ? '<a class="tb" style="display:block;text-align:center;margin-top:12px" href="' + E(x.url) + '" target="_blank" rel="noopener">↗ ' + (x.kind === 'rel' ? 'Play Console کھولیں' : 'گوگل کا اصل صفحہ') + '</a>' : '');
  }
  const ask4 = x => 'یہ گوگل پلے (Play Console) کا پیغام ہے۔ اسے ہماری ایپس (AIO POS، My City Shines، GG Khatabook، Hifz Pro) کے اصل کوڈ اور Play Console کی حالت کے حساب سے دیکھ کر سادہ اردو میں بتاؤ:\n1. یہ کیا ہے اور گوگل کیوں کر رہا ہے؟\n2. ہماری کس ایپ پر لگتا ہے، کس پر نہیں؟\n3. فائدہ اور نقصان؟\n4. ہمیں کیا کرنا ہے، کس تاریخ تک؟\n5. تم خود اس میں کیا کر سکتے ہو اور مجھے کیا دبانا ہوگا؟\nمیری ہاں کے بغیر کچھ نہ بدلنا۔\n\nعنوان: ' + x.title + '\nتاریخ: ' + (x.day || '') + (x.url ? '\nلنک: ' + x.url : '') + '\n\nاصل تحریر:\n' + String(x.text || '').slice(0, 5000);
  function copy(t) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok; }
  document.addEventListener('click', async ev => {
    const b = ev.target.closest && ev.target.closest('[data-pn]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
    const a = b.dataset.pn, val = () => { const t = b.parentNode.querySelector('textarea'); return t ? t.value.trim() : ''; }, clr = () => { const s = open(), t = s && s.querySelector('textarea'); if (t) t.value = ''; };
    if (a === 'open') return window.hdPnOpen(); if (a === 'i') return window.hdPnOpen(b.dataset.v);
    if (a === 'arc' || a === 'unarc') return arc(b.dataset.v, a === 'arc');
    if (a === 'back') { CUR = ''; MSG = ''; clr(); draw(); return; } if (a === 'pull') return pull('pull'); if (a === 'all') { read(news().map(x => x.id)); draw(); return; }
    if (a === 'paste') {
      const t = val(); if (t.length < 20) { toast('⚠️ پہلے پورا پیغام پیسٹ کریں'); return; }
      await pull('paste', { text: t }); const x = D.items.find(i => i.kind === 'me' && String(i.text).slice(0, 200) === t.slice(0, 200)); if (x && !ERR && open()) window.hdPnOpen(x.id); return;
    }
    const x = D.items.find(i => i.id === CUR); if (!x) return;
    if (a === 'claude') { const ok = copy(ask4(x)); MSG = (ok ? '✅ پورا سوال کاپی ہو گیا۔ Claude کی چیٹ میں پیسٹ کر کے بھیج دیں۔' : '⚠️ کاپی نہیں ہوا — دوبارہ دبائیں۔') + '<a class="tb" style="display:block;text-align:center" href="https://claude.ai/code" target="_blank" rel="noopener">↗ Claude کھولیں</a>'; draw(); return; }
    if (a === 'ask') { const q = val(); if (!q || ASKING) return; ASKING = true; draw(); let r; try { r = (await api({ act: 'ask', id: x.id, q })).a; } catch (e) { r = '❌ ' + e.message; } ASKING = false; (ANS[x.id] = ANS[x.id] || []).push({ q, a: r }); if (CUR === x.id) { clr(); draw(); } }
  }, true);
  setTimeout(function t() { if (own() && !document.hidden && Date.now() - D.at > 30 * 60e3) pull(); setTimeout(t, 5 * 60e3); }, 9e3);
})();
