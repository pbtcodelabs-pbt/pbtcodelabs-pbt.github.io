/* ➕🎬 HD#596 (عبدالحفیظ صاحب کا حکم، 1 جنوری 2027): گیلری کی ویڈیو ایک ٹچ سے Promo میں، اور مستقل — ہیلپ ڈیسک والے اجازت نامے (pbthd_ghtok) سے ریپو میں:
   help/media/my/<id>.mp4 + <id>.jpg، واٹس ایپ والا صفحہ help/v/<id>.html، اور فہرست help/media/my/list.json — چاروں ایک ہی commit میں (سب یا کچھ نہیں)۔
   فہرست VIDEOS میں خود جڑتی ہے (own: 1 — گاہک کو ہیلپ کے صفحے پر نظر نہیں آتی)۔ قیمت / ذاتی نمبر والی ویڈیو یہاں آتی ہی نہیں (promo.js، صرف فون میں)۔
   PBTVidUp = { MAX, meta(file), push(v, file, poster, onPct), load(), live(v) } */
(function () {
  'use strict';
  const REPO = 'pbtcodelabs-pbt/pbtcodelabs-pbt.github.io', DIR = 'media/my/', KEY = 'pbthd_myvid', SITE = 'https://pbtcodelabs-pbt.github.io/', MAX = 48 * 1048576;
  const IDRX = /^u[0-9a-z]{6,14}$/, FRX = /^media\/my\/u[0-9a-z]{6,14}\.(mp4|webm|mov|jpg)$/;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tok = () => { try { return localStorage.getItem('pbthd_ghtok') || ''; } catch (e) { return ''; } };
  const ok = v => v && IDRX.test(v.id) && FRX.test(v.file) && FRX.test(v.poster) && v.app && v.ur;

  /* ویڈیو کی لمبائی + تصویر (ایک فریم)؛ فون یہ ویڈیو نہ کھول سکے تو سادہ تصویر */
  function meta(file) {
    return new Promise(res => {
      const u = URL.createObjectURL(file), v = document.createElement('video'); let end = 0, dur = 0;
      const fin = cv => {
        if (end) return; end = 1; clearTimeout(t);
        if (!cv) { cv = document.createElement('canvas'); cv.width = 720; cv.height = 720; const x = cv.getContext('2d'); x.fillStyle = '#1e3a8a'; x.fillRect(0, 0, 720, 720); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(290, 230); x.lineTo(290, 490); x.lineTo(500, 360); x.fill(); }
        const k = Math.min(1, 260 / Math.max(cv.width, cv.height)), s = document.createElement('canvas'); s.width = Math.round(cv.width * k); s.height = Math.round(cv.height * k); s.getContext('2d').drawImage(cv, 0, 0, s.width, s.height);
        const d = Math.round(dur), small = s.toDataURL('image/jpeg', .7);
        cv.toBlob(b => { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(u); res({ poster: b, small, dur: d ? Math.floor(d / 60) + ':' + String(d % 60).padStart(2, '0') : '' }); }, 'image/jpeg', .85);
      };
      const t = setTimeout(() => fin(), 12000);
      v.muted = true; v.playsInline = true; v.preload = 'auto';
      v.onloadeddata = () => { dur = isFinite(v.duration) ? v.duration : 0; v.currentTime = Math.min(2, dur / 3 || 0.1); };
      v.onseeked = () => { try { const k = Math.min(1, 1080 / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); fin(c.width ? c : null); } catch (e) { fin(); } };
      v.onerror = () => fin(); v.src = u;
    });
  }
  const b64 = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = () => rej(new Error('فائل نہیں پڑھی گئی')); r.readAsDataURL(b); });
  function bad(s) { const e = new Error(s === 401 ? 'اجازت نامہ ختم ہو گیا، نیا ڈالیں' : s === 403 || s === 404 ? 'اجازت نامے کو یہاں لکھنے کی اجازت نہیں' : 'GitHub ' + s); e.st = s; if (s === 401) { try { localStorage.removeItem('pbthd_ghtok'); } catch (x) {} } return e; }
  async function api(p, body, method) {
    const r = await fetch('https://api.github.com/repos/' + REPO + p, { method: method || (body ? 'POST' : 'GET'), cache: 'no-store', headers: { Authorization: 'token ' + tok(), Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) throw bad(r.status); return r.json();
  }
  function blobUp(data, pct) {
    return new Promise((res, rej) => {
      const x = new XMLHttpRequest(); x.open('POST', 'https://api.github.com/repos/' + REPO + '/git/blobs');
      x.setRequestHeader('Authorization', 'token ' + tok()); x.setRequestHeader('Content-Type', 'application/json');
      x.upload.onprogress = e => { if (e.lengthComputable) pct(Math.min(95, Math.round(e.loaded / e.total * 95))); };
      x.onload = () => { if (x.status !== 201) return rej(bad(x.status)); try { res(JSON.parse(x.responseText).sha); } catch (e) { rej(e); } };
      x.onerror = () => rej(new Error('انٹرنیٹ نہیں چلا')); x.send(JSON.stringify({ content: data, encoding: 'base64' }));
    });
  }
  /* واٹس ایپ میں لنک جائے تو تصویر نظر آئے، دبانے پر ویڈیو اور نیچے ایپ کا بٹن (tools/vpages.py والا ہی صفحہ) */
  function page(v, app, url) {
    const ur = /[\u0600-\u06ff]/.test(v.ur), t = esc(v.ur), c = '#1e3a8a', B = SITE + 'help/';
    return `<!DOCTYPE html>
<html lang="${ur ? 'ur' : 'en'}" dir="${ur ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${t}</title>
<meta property="og:type" content="video.other"><meta property="og:title" content="🎬 ${t}"><meta property="og:description" content="${ur ? 'ویڈیو دیکھنے کے لیے دبائیں' : 'Tap to watch the video'}"><meta property="og:url" content="${B}v/${v.id}.html">
<meta property="og:image" content="${B}${v.poster}"><meta property="og:video" content="${B}${v.file}"><meta name="twitter:card" content="summary_large_image">
<style>@font-face{font-family:Noori;src:url(../../fonts/JameelNooriNastaleeq.woff2) format('woff2');font-display:swap}
body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:14px;box-sizing:border-box;background:${c};color:#fff;text-align:center;font-family:Noori,'Jameel Noori Nastaleeq',system-ui,serif}
h1{margin:0;font-size:26px;font-weight:400;line-height:1.8}video{max-width:100%;max-height:70vh;border-radius:16px;background:#000}
a{display:block;width:100%;max-width:420px;box-sizing:border-box;padding:10px;border-radius:14px;background:#fff;color:${c};font-size:22px;line-height:1.8;text-decoration:none}</style></head>
<body><h1>${t}</h1><video src="../${v.file}" poster="../${v.poster}" controls playsinline preload="metadata"></video>${url ? `<a href="${esc(url)}">${ur ? `📲 «${esc(app)}» کھولیں` : `📲 Open ${esc(app)}`}</a>` : ''}</body></html>
`;
  }
  /* o = {name, url} ایپ کا نام اور لنک */
  async function push(v, file, poster, o, pct) {
    if (!tok()) { const e = new Error('اجازت نامہ نہیں'); e.st = 401; throw e; }
    if (!ok(v)) throw new Error('ویڈیو کی تفصیل ٹھیک نہیں');
    pct(1);
    const vs = await blobUp(await b64(file), pct), ps = (await api('/git/blobs', { content: await b64(poster), encoding: 'base64' })).sha; pct(96);
    for (let n = 0; ; n++) {   /* اسی لمحے کوئی اور چیز main میں آ گئی ہو تو تازہ حالت پر دوبارہ */
      const head = (await api('/git/ref/heads/main')).object.sha, base = (await api('/git/commits/' + head)).tree.sha;
      const r = await fetch(`https://api.github.com/repos/${REPO}/contents/help/${DIR}list.json?ref=${head}`, { cache: 'no-store', headers: { Authorization: 'token ' + tok(), Accept: 'application/vnd.github.raw' } });
      if (!r.ok && r.status !== 404) throw bad(r.status);
      const L = r.ok ? JSON.parse(await r.text()) : []; if (!Array.isArray(L)) throw new Error('list.json ٹھیک نہیں');
      const N = [v].concat(L.filter(x => x && x.id !== v.id)), f = (path, x) => Object.assign({ path: 'help/' + path, mode: '100644', type: 'blob' }, x);
      const tree = (await api('/git/trees', { base_tree: base, tree: [f(v.file, { sha: vs }), f(v.poster, { sha: ps }), f('v/' + v.id + '.html', { content: page(v, o.name, o.url) }), f(DIR + 'list.json', { content: JSON.stringify(N, null, 1) + '\n' })] })).sha;
      const c = (await api('/git/commits', { message: '🎬 نئی ویڈیو (ہیلپ ڈیسک ➕): ' + v.ur, tree, parents: [head] })).sha; pct(98);
      try { await api('/git/refs/heads/main', { sha: c, force: false }, 'PATCH'); put(N); pct(100); return; }
      catch (e) { if (n >= 3 || (e.st !== 422 && e.st !== 409)) throw e; }
    }
  }
  function put(L) { L = L.filter(ok); try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {} return join(L); }
  function join(L) { let n = 0; try { L.forEach(v => { if (ok(v) && !VIDEOS.some(x => x.id === v.id)) { VIDEOS.push(Object.assign({}, v, { own: 1 })); n++; } }); } catch (e) {} return n; }
  /* سائٹ کی تازہ فہرست؛ کتنی نئی آئیں */
  async function load() { try { const r = await fetch(DIR + 'list.json', { cache: 'no-store' }); if (!r.ok) return 0; const L = await r.json(); return Array.isArray(L) ? put(L) : 0; } catch (e) { return 0; } }
  try { join(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) {}
  window.PBTVidUp = { MAX, meta, push, load, has: () => !!tok() };
})();
