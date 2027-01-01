/* HD2211SU152: build اب getFresh سے فائلیں اٹھاتا ہے (4 ایک ساتھ)۔
   HD1111WE075 (مالک کا حکم): «📦 تازہ زپ» — ہر ایپ کی ابھی لائیو (ریپو main) فائلیں اسی وقت اٹھا کر زپ `<ورژن>.zip`
   (اندر index.html + sw.js + باقی جڑ کی کوڈ فائلیں)۔ فری Claude / کسی اور سے کام ہوا ہو تب بھی یہی تازہ ورژن۔
   فائلیں raw.githubusercontent.com سے (عوامی ریپو، CORS کھلا)؛ فہرست api.github.com سے، نہ ملے تو `files`۔ زپ بغیر دبائے (store) + CRC32۔ */
(function () {
  const RX = s => new RegExp(s);
  const ZA = {
    'AIO': { v: 'AIO(?!DR)(?:#\\d{3}|\\d{4}[A-Z]{2}\\d{3})', up: 'pbtcodelabs-pbt/AIO' },
    'FFPOS': { v: 'FF(?:#\\d{3}|\\d{4}[A-Z]{2}\\d{3})' },
    'SM': { v: 'SM(?:#\\d{3}|\\d{4}[A-Z]{2}\\d{3})' }, 'FM': { v: 'FM(?:#\\d{3}|\\d{4}[A-Z]{2}\\d{3})' }, 'AB': { v: 'AB(?:#\\d{3}|\\d{4}[A-Z]{2}\\d{3})' },
    'DDL': { v: 'DDL(?:#\\d{3}|\\d{4}[A-Z]{2}\\d{3})' }, 'Hifz-progress': { v: 'MD(?:#\\d{3}|\\d{4}[A-Z]{2}\\d{3})' },
    'hafiz-musab-app': { v: 'HFZ(?:#\\d{3}|\\d{4}[A-Z]{2}\\d{3})', only: ['index.html', 'sw.js'] }, 'MA': { v: 'MA(?:#\\d{3}|\\d{3,4}[A-Z]{2}\\d{3})', extra: ['diary/index.html'] },
    'MS': { v: '(?:MR|MS)(?:#\\d{3}|\\d{4}[A-Z]{2}\\d{3})', pre: 'MR' },   /* HD#393: Medicine Record کا مخفف MR (ایپ id MS ویسی) */ 'Stylish-listing-': { v: 'SL(?:#\\d{3}|\\d{3}[a-zA-Z]{2}\\d{4})' }, 'MT': { v: '(?:MT#\\d{3}|mt\\d{4}[a-zA-Z]{2}\\d{3})', pre: 'MT' },
    /* HD#585 (مالک کا حکم، 1 جنوری 2027): مشن الارم = اصل اینڈرائیڈ ایپ: index.html / sw.js نہیں۔ فہرست پورے ریپو سے (فونٹ / چابی نہیں)، ورژن app/build.gradle میں، گٹھڑی میں NATIVE_NOTE خود */
    'AL': { v: 'AL#\\d{3}', native: { repo: 'pbtcodelabs-pbt/APP-BUILDER', wf: 'build-al.yml', branch: 'apk-com.pbtcodelabs.missionalarm', apk: 'MissionAlarm' }, vf: 'app/build.gradle' },
    'MCS': { v: 'MCS(?:#\\d{3}|\\d{4}[A-Z]{2}\\d{3})' },    'PBT-Portal': { v: 'AGP(?:#\\d{3}|\\d{4}[A-Z]{2}\\d{3})', dir: 'agent', files: ['index.html', 'ui2.js', 'ui2.css', 'manifest.json'], vf: 'index.html' },
    'PalmEarn': { v: 'PE(?:#\\d{3}|\\d{4}[A-Z]{2}\\d{3})', dir: 'palmearn', files: ['index.html', 'pe-api.js', 'pe.js', 'manifest.json'], vf: 'index.html' },
    'HD': { v: 'HD(?:#\\d{3}|\\d{4}[A-Z]{2}\\d{3})', dir: 'help', repo: 'pbtcodelabs-pbt/pbtcodelabs-pbt.github.io', files: ['index.html', 'sw.js', 'app.js', 'hdapp.js', 'cards.js', 'store.js', 'upd.js', 'widget.js', 'zips.js', 'lic.js', 'aioid.js', 'promo.js', 'shotedit.js', 'faq.js', 'rec.js', 'remind.js', 'remindfix.js', 'sug.js', 'posted.js', 'postmake.js', 'cloud-config.js', 'fonts.css', 'manifest.json', 'crash.html', 'devhub.html'], dyn: 1, skip: '^pf-', vf: 'app.js' }   /* HD#484: فہرست ریپو سے خود (نئی فائل خود شامل)؛ اوپر والی صرف تب جب گیٹ ہب فہرست نہ دے */
  };
  const CODE = /\.(html|js|css|json)$/i, SKIP = /^(package(-lock)?\.json|firebase\.json|twa-manifest\.json|.*\.min\.js|block\.json)$/i;
  // ---- چھوٹا زپ بنانے والا ----
  const CT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CT[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(list) { // [{name, data:Uint8Array}]
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    const d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF, dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
    for (const f of list) {
      const nm = enc.encode(f.name), c = crc(f.data), n = f.data.length, D = f.def || f.data, m = f.def ? 8 : 0, cn = D.length;   /* HD#527: f.def = سکڑا ہوا ڈیٹا (deflate) */
      const h = new DataView(new ArrayBuffer(30)); [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, m, 2], [10, dt, 2], [12, dd, 2], [14, c, 4], [18, cn, 4], [22, n, 4], [26, nm.length, 2], [28, 0, 2]].forEach(([o, v, s]) => s === 4 ? h.setUint32(o, v, true) : h.setUint16(o, v, true));
      parts.push(new Uint8Array(h.buffer), nm, D);
      const ch = new DataView(new ArrayBuffer(46)); [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, m, 2], [12, dt, 2], [14, dd, 2], [16, c, 4], [20, cn, 4], [24, n, 4], [28, nm.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, off, 4]].forEach(([o, v, s]) => s === 4 ? ch.setUint32(o, v, true) : ch.setUint16(o, v, true));
      cen.push(new Uint8Array(ch.buffer), nm); off += 30 + nm.length + cn;
    }
    const cs = cen.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22));
    [[0, 0x06054b50, 4], [8, list.length, 2], [10, list.length, 2], [12, cs, 4], [16, off, 4]].forEach(([o, v, s]) => s === 4 ? e.setUint32(o, v, true) : e.setUint16(o, v, true));
    return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], { type: 'application/zip' });
  }
  /* HD#527: چھوٹی زپ — ہر فائل سکیڑ کر (فون کے نیٹ پر کئی MB کی index.html تیز جائے)؛ پرانا براؤزر ہو تو ویسے ہی */
  async function zipSmall(list) {
    if (typeof CompressionStream !== 'undefined') for (const f of list) { try { f.def = new Uint8Array(await new Response(new Blob([f.data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); } catch (e) { delete f.def; } }
    return zip(list);
  }
  const bust = () => 't=' + Date.now();
  async function listFiles(repo, dir, skip) {
    try {
      const t = tok(), r = await fetch(`https://api.github.com/repos/${repo}/contents${dir ? "/" + dir : ""}?ref=main`, { cache: 'no-store', signal: tmo(12000), headers: t ? { Authorization: 'token ' + t } : {} });
      if (!r.ok) throw 0; const j = await r.json();
      return j.filter(x => x.type === 'file' && CODE.test(x.name) && !SKIP.test(x.name) && !(skip && RX(skip).test(x.name))).map(x => x.name);
    } catch (e) { return null; }
  }
  const NATIVE_NOTE = `THIS APP IS A NATIVE ANDROID APP (Java, Gradle) — NOT a web page. This file wins over every other instruction in this zip where they differ.
- There is NO index.html, sw.js, APP_VERSION, CACHE_NAME or UPDATE_NOTE. Wherever another file says "index.html + sw.js" or "raise the version", it means ONE line only: def ver = "AL#NNN" in app/build.gradle (serial +1).
- Code: app/src/main/java/com/pbtcodelabs/missionalarm/*.java. Screens are drawn in Main.java with the helpers in Ui.java (one button system, same colours). Permissions: app/src/main/AndroidManifest.xml.
- FILE paths in EDITS.txt are the full paths in this zip, e.g. === FILE: app/src/main/java/com/pbtcodelabs/missionalarm/Main.java. If you return whole files instead, keep the same folders and always include app/build.gradle.
- Allowed to change: app/build.gradle, app/src/**, test/**, *.md. Never .github, never a keystore. Left out of this zip because it is big: app/src/main/res/font/nastaleeq.ttf (it stays in the repo).
- No browser test (Playwright) is possible. Re-read every changed line for Java errors; after upload the repo compiles the app and rejects it if it does not build.
- All text in the app is Urdu. Never rename the saved-data keys (a.xml: l, v, s, next…): customers would lose their alarms and recordings.
- The app is free for everyone: no packages, prices, trial or lock.
`;
  /* HD#585: native ایپ — سب فولڈروں کی کوڈ فائلیں */
  async function listTree(repo) {
    const t = tok(), r = await fetch(`https://api.github.com/repos/${repo}/git/trees/main?recursive=1`, { cache: 'no-store', signal: tmo(15000), headers: t ? { Authorization: 'token ' + t } : {} });
    if (!r.ok) throw new Error('GitHub ' + r.status);
    return (await r.json()).tree.filter(x => x.type === 'blob' && /^(app\/|test\/|settings\.gradle$|[A-Z-]+\.md$)/.test(x.path) && /\.(java|xml|gradle|py|md|webp|png)$/i.test(x.path)).map(x => x.path);
  }
  const tok = () => { try { return localStorage.getItem('pbthd_ghtok') || ''; } catch (e) { return ''; } };
  const tmo = ms => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };   /* HD2211SU151: اٹکی درخواست ہمیشہ «checking…» نہ رکھے */
  async function getFile(repo, path) {
    const r = await fetch(`https://raw.githubusercontent.com/${repo}/main/${path}?${bust()}`, { cache: 'no-store', signal: tmo(90000) });   /* HD#484: بڑی فائل (کئی MB کی index.html) سست نیٹ پر 12 سیکنڈ میں نہیں آتی تھی */
    if (!r.ok) throw new Error(path + ' ' + r.status); return new Uint8Array(await r.arrayBuffer());
  }
  /* HD2211SU150+1 (مالک کا حکم): raw.githubusercontent کا درمیانی کیش (CDN، ~5 منٹ) نیا ورژن دیر سے دکھاتا ہے — اپلوڈ کے فوراً بعد
     گیٹ ہب API سے براہِ راست (کیش کے بغیر)؛ اجازت نامہ (token) نہ ہو یا API ناکام ہو تو پرانا raw طریقہ */
  async function getFresh(repo, path) {
    const t = tok(); if (!t) return getFile(repo, path);
    try {
      const r = await fetch(`https://api.github.com/repos/${repo}/contents/${encodeURI(path)}?ref=main&${bust()}`, { cache: 'no-store', signal: tmo(90000), headers: { Authorization: 'token ' + t, Accept: 'application/vnd.github.raw+json' } });
      if (!r.ok) throw 0; return new Uint8Array(await r.arrayBuffer());
    } catch (e) { return getFile(repo, path); }
  }
  const freshText = async (repo, path) => { try { return new TextDecoder().decode(await getFresh(repo, path)); } catch (e) { return null; } };
  // ورژن: پہلے «VERSION / CACHE… / APP_VERSION = '…'» والی لائن، ورنہ فائل میں سب سے بڑا سیریل (سیریل ہمیشہ آگے)
  const pickV = (z, t) => { const a = t.match(RX('(?:APP_VERSION|CACHE_VERSION|CACHE_NAME|VERSION|CACHE)\\s*=\\s*[\'"`][^\'"`]*?(' + z.v + ')')); if (a) return a[1];
    const all = t.match(new RegExp(z.v, 'g')) || []; let best = '', bs = -1;
    all.forEach(m => { const n = +((m.match(/(\d{3,4})(?:AM|PM)?$/) || [0, -1])[1]); if (n > bs) { bs = n; best = m; } }); return best; };
  /* HD1111WE081 (مالک کا حکم): ریپو میں ابھی موجود زپ کا ورژن (صرف ایک چھوٹی فائل پڑھ کر) — لسٹ میں «Download latest zip + نمبر» اور اپلوڈ کی تنبیہ کے لیے */
  async function latest(id, repo, fresh) {
    const z = ZA[id]; if (!z) return '';
    repo = z.repo || repo;
    return pickV(z, new TextDecoder().decode(await (fresh ? getFresh : getFile)(repo, (z.dir ? z.dir + '/' : '') + (z.vf || 'sw.js'))));
  }
  // ہر ایپ کا شروع کا پری فکس (MCS، HD، AIO…) — اپلوڈ میں صرف اسی پری فکس والی زپ قبول
  const prefix = id => { if (ZA[id] && ZA[id].pre) return ZA[id].pre; const m = ZA[id] && ZA[id].v.match(/^[A-Za-z]+/); return m ? m[0] : ''; };
  // یہ ورژن نام کس ایپ کا ہے (پورا پیٹرن ملے تو) — دوسری ایپ کی زپ پکڑنے کے لیے
  const whose = ver => Object.keys(ZA).find(k => new RegExp('^(?:' + ZA[k].v + ')$').test(ver)) || '';
  // ورژن کا سیریل نمبر (آخری ہندسے) — پرانی/نئی کا موازنہ
  const serial = v => { const m = String(v).match(/(\d{3,4})(?:AM|PM)?$/); return m ? +m[1] : -1; };
  // ایپ اصل میں جہاں لائیو چلتی ہے (گیٹ ہب پیجز) اس کی ورژن فائل کا پتہ
  const liveUrl = (id, repo) => { const z = ZA[id] || {}; repo = z.repo || repo; const [o, n] = repo.split('/');
    if (z.native) return `https://raw.githubusercontent.com/${repo}/main/${z.vf}`;
    return `https://${o}.github.io/${n.toLowerCase() === (o + '.github.io').toLowerCase() ? '' : n + '/'}${z.dir ? z.dir + '/' : ''}${z.vf || 'sw.js'}`; };
  async function build(id, repo, onStep) {
    const z = ZA[id]; if (!z) throw new Error('no-app');
    repo = z.repo || repo; const dir = z.dir ? z.dir + '/' : '';
    onStep && onStep('📋');
    let names = z.native ? await listTree(repo) : (z.dyn && await listFiles(repo, z.dir, z.skip)) || z.files || await listFiles(repo, z.dir) || ['index.html', 'sw.js'];
    if (!z.native && (!z.files || z.dyn)) { names = names.filter(n => n !== 'sw.js' && n !== 'index.html'); names.unshift('index.html', 'sw.js'); }
    names = [...names, ...(z.extra || [])];
    const out = [], dec = new TextDecoder(); let ver = '';
    const pick = t => pickV(z, t);
    /* HD2211SU152: فائلیں گیٹ ہب API سے (raw کا ~5 منٹ کیش نہیں) اور 4 ایک ساتھ — زپ تیز بھی، تازہ بھی؛ ترتیب وہی رہتی ہے */
    const got = new Array(names.length); let nx = 0, dn = 0, fail = null;
    const worker = async () => { while (nx < names.length && !fail) { const i = nx++;
      try { got[i] = await getFresh(repo, dir + names[i]); } catch (e) { try { got[i] = await getFile(repo, dir + names[i]); } catch (e2) { if (z.native || names[i] === 'index.html') fail = e2; } }   /* HD#484: ایک بار دوبارہ کوشش */
      dn++; onStep && onStep(`⬇️ ${dn}/${names.length}`, Math.round(dn / names.length * 100)); } };
    await Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]); if (fail) throw fail;
    names.forEach((n, i) => { if (got[i]) out.push({ name: n, data: got[i] }); });
    onStep && onStep('📦', 100);
    if (z.native) out.unshift({ name: '00-NATIVE-ANDROID-APP.txt', data: new TextEncoder().encode(NATIVE_NOTE) });
    const vf = out.find(f => f.name === (z.vf || 'sw.js')); if (vf) ver = pick(dec.decode(vf.data));
    if (!ver) { for (const f of out) { ver = pick(dec.decode(f.data)); if (ver) break; } }
    const miss = names.filter((n, i) => !got[i]);   /* HD#484: جو فائل نہ آئی وہ چپکے سے نہیں چھوٹتی — گٹھڑی میں صاف لکھا جاتا ہے */
    return { ver: ver || (id + '-' + new Date().toISOString().slice(0, 10)), files: out, miss, blob: zip(out), repo, dir: z.dir || '' };
  }
  /* 🚫 HD#515 (PBT-PLAN 7c): ایپ کے ریپو کی CLAUDE.md / HISTORY.md سے صرف «دوبارہ نہ لگائیں / کبھی نہ …» والی سطریں → RULES-DO-NOT-REDO.txt۔
     وجہ: MA#185 کی فری زپ وہ لال پٹی واپس لے آئی تھی جو مالک MA#181 میں ختم کروا چکے تھے — گٹھڑی میں .md فائلیں جاتی ہی نہیں تھیں۔
     واپسی { file, note }: file نہ ہو = اصول نہیں ملے؛ note = فائل نہ پڑھی جا سکی */
  const RULE_RX = /دوبارہ\s+(?:کبھی\s+)?نہ|کبھی\s+نہ|نہ\s+(?:چھیڑ|بدل|ہٹا|لگا|مٹا)|جڑ سے (?:ختم|حذف)/;
  async function rules(id, repo, title) {
    repo = (ZA[id] && ZA[id].repo) || repo; const out = [], bad = []; if (!repo) return { file: null, note: '' };
    await Promise.all(['CLAUDE.md', 'HISTORY.md'].map(async (n, k) => {
      try {
        const r = await fetch(`https://raw.githubusercontent.com/${repo}/main/${n}?${bust()}`, { cache: 'no-store', signal: tmo(30000) });
        if (r.status === 404) return; if (!r.ok) throw new Error(n + ' ' + r.status);
        const L = (await r.text()).split(/\r?\n/).map(x => x.trim()).filter(x => RULE_RX.test(x));
        if (L.length) out[k] = `──────── ${n} (${L.length}) ────────\n${L.join('\n\n')}`;
      } catch (e) { bad.push(n); }
    }));
    const T = out.filter(Boolean);
    return { note: bad.length ? `RULES-DO-NOT-REDO.txt: ${bad.join(', ')} could not be read (slow internet) — do not add or restore anything that issues.txt does not ask for.` : '',
      file: T.length ? { name: 'RULES-DO-NOT-REDO.txt', data: new TextEncoder().encode(`OWNER'S FIRM DECISIONS — ${title || id}\n${'='.repeat(60)}\nThings the owner already removed or fixed for good. NEVER bring any of them back, and never rename / delete what is protected here,\neven if an old issue text, an old file or an old note asks for it. If an issue in issues.txt clearly conflicts with a line here,\nskip that part and tell the owner in Urdu.\n\n${T.join('\n\n')}\n`) } : null };
  }
  window.HDZips = { ZA, zip, zipSmall, build, rules, latest, freshText, prefix, whose, serial, liveUrl, has: id => !!ZA[id] };
})();
