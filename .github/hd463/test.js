/* HD#462 عارضی جانچ — merge سے پہلے ہٹا دی جائے گی۔ ?demo=1، localhost کے سوا ہر درخواست abort */
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'http://127.0.0.1:8123/help/index.html?demo=1';
const OUT = 'shots'; fs.mkdirSync(OUT, { recursive: true });
const res = []; let fail = 0;
const ok = (name, cond, extra) => { res.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); if (!cond) fail++; };

async function run(vw, vh, tag, full) {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2, hasTouch: vw < 800 });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://127.0.0.1:8123' }).catch(() => {});
  await ctx.route('**/*', r => { const h = new URL(r.request().url()).hostname; if (h === '127.0.0.1' || h === 'localhost') return r.continue(); return r.abort(); });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e && e.message || e)));
  page.on('dialog', d => d.accept());
  await page.addInitScript(() => { try { localStorage.setItem('pbthd_owner', '1'); } catch (e) {} });
  await page.goto(BASE + '#/');
  await page.waitForFunction(() => typeof ISSUES !== 'undefined' && window.PBTPosterMake && window.promoOpen, null, { timeout: 30000 });
  await page.waitForTimeout(800);
  const T = s => tag + ': ' + s;
  ok(T('version HD#463'), await page.evaluate(() => APP_VERSION) === 'HD#463');
  const noH = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

  /* 1) خالی سفید صفحہ */
  await page.evaluate(() => window.PBTPosterMake.open());
  await page.waitForSelector('#pbtMk #mkCv'); await page.waitForTimeout(900);
  const st = await page.evaluate(() => { const D = document.getElementById('pbtMk')._pm.D; return { n: D.items.length, bg: D.bg.t + D.bg.c1, hint: getComputedStyle(document.getElementById('mkHint')).display }; });
  ok(T('blank: no text, white bg, hint shown'), st.n === 0 && st.bg === 'solid#ffffff' && st.hint === 'flex', st);
  ok(T('no old long-form panel'), await page.locator('#pbtMk #mkPanel, #pbtMk #mkTabs').count() === 0);
  await page.screenshot({ path: OUT + '/' + tag + '-1-blank.png' });

  /* 2) جہاں دبائیں وہیں لکھیں */
  const box = await page.locator('#mkCv').boundingBox();
  await page.mouse.click(box.x + box.width * .3, box.y + box.height * .25);
  await page.waitForTimeout(300);
  ok(T('tap → textarea on poster'), await page.evaluate(() => getComputedStyle(document.getElementById('mkTa')).display === 'block' && document.activeElement && document.activeElement.id === 'mkTa'));
  await page.keyboard.type('سلام دوستو');
  await page.waitForTimeout(200);
  await page.screenshot({ path: OUT + '/' + tag + '-2-typing.png' });
  await page.mouse.click(box.x + box.width * .8, box.y + box.height * .9);   // باہر دبایا = لکھائی ختم
  await page.waitForTimeout(500);
  let it = await page.evaluate(() => { const D = document.getElementById('pbtMk')._pm.D; return D.items.map(i => ({ t: i.t, x: +i.x.toFixed(2), y: +i.y.toFixed(2), s: i.s })); });
  ok(T('text placed where tapped'), it.length === 1 && it[0].t === 'سلام دوستو' && Math.abs(it[0].x - .3) < .02 && Math.abs(it[0].y - .25) < .02, it);
  /* خالی جگہ پر دوسری بار دبا کر خالی چھوڑ دیں = خالی لکھائی نہیں بچتی */
  await page.mouse.click(box.x + box.width * .5, box.y + box.height * .7); await page.waitForTimeout(250);
  await page.mouse.click(box.x + box.width * .5, box.y + box.height * .9); await page.waitForTimeout(400);
  ok(T('second empty tap → new text editor'), await page.evaluate(() => document.getElementById('pbtMk')._pm.edit) != null);
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  ok(T('empty text removed'), await page.evaluate(() => document.getElementById('pbtMk')._pm.D.items.length) === 1);

  /* 3) چنیں → چھوٹی پٹی */
  await page.mouse.click(box.x + box.width * .3, box.y + box.height * .25); await page.waitForTimeout(500);
  ok(T('select shows toolbar'), await page.evaluate(() => getComputedStyle(document.getElementById('mkTb')).display === 'flex' && !!document.querySelector('#mkTb [data-c="act:font"]') && !!document.querySelector('#mkTb [data-c="act:del"]')));
  const s0 = await page.evaluate(() => document.getElementById('pbtMk')._pm.D.items[0].s);
  await page.click('#mkTb [data-c="act:szp"]'); await page.waitForTimeout(300);
  ok(T('A+ bigger'), await page.evaluate(() => document.getElementById('pbtMk')._pm.D.items[0].s) > s0);
  await page.click('#mkTb [data-c="sh:col"]'); await page.waitForTimeout(200);
  await page.click('#mkSheet [data-c="col:#dc2626"]'); await page.waitForTimeout(300);
  await page.click('#mkTb [data-c="sh:tbg"]'); await page.waitForTimeout(200);
  await page.click('#mkSheet [data-c="tbg:#fef3c7"]'); await page.waitForTimeout(300);
  it = await page.evaluate(() => document.getElementById('pbtMk')._pm.D.items[0]);
  ok(T('color + text background'), it.c === '#dc2626' && it.bg === '#fef3c7', { c: it.c, bg: it.bg });
  await page.screenshot({ path: OUT + '/' + tag + '-3-toolbar.png' });
  await page.click('#mkSheet [data-c="sh:x"]'); await page.waitForTimeout(700);
  /* کونے سے بڑا */
  const hb = await page.locator('#mkHd').boundingBox(); const s1 = it.s;
  await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await page.mouse.down();
  await page.mouse.move(hb.x + hb.width / 2 + 40, hb.y + hb.height / 2 + 30, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(400);
  ok(T('corner resize bigger'), await page.evaluate(() => document.getElementById('pbtMk')._pm.D.items[0].s) > s1);
  /* فونٹ */
  await page.click('#mkTb [data-c="act:font"]'); await page.waitForSelector('#pbtMkFont', { timeout: 15000 }); await page.waitForTimeout(500);
  const fn = await page.evaluate(() => Array.from(document.querySelectorAll('#pbtMkFont [data-k]')).filter(e => e.dataset.k).map(e => ({ k: e.dataset.k, fam: e.style.fontFamily })));
  ok(T('font list, each name in its own font'), fn.length >= 10 && fn.every(f => f.fam), fn.length);
  await page.screenshot({ path: OUT + '/' + tag + '-4-fonts.png' });
  await page.click('#pbtMkFont [data-k="nafees"]'); await page.waitForTimeout(500);
  ok(T('font changed'), await page.evaluate(() => document.getElementById('pbtMk')._pm.D.items[0].f) === 'nafees');
  /* دوسری بار دبانے سے دوبارہ لکھنا */
  const bx = await page.evaluate(() => { const r = document.getElementById('mkSel').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.mouse.click(bx.x, bx.y); await page.waitForTimeout(300);
  ok(T('second tap on selected → edit'), await page.evaluate(() => document.getElementById('pbtMk')._pm.edit) != null);
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);

  /* 4) تصویر / اسکرین شاٹ پیسٹ + پیچھا ہٹانا + کاٹنا */
  await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 400; c.height = 300; const x = c.getContext('2d');
    x.fillStyle = '#f1f5f9'; x.fillRect(0, 0, 400, 300); x.fillStyle = '#16a34a'; x.beginPath(); x.arc(200, 150, 90, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 40px Arial'; x.fillText('OK', 165, 165);
    const b = await new Promise(r => c.toBlob(r, 'image/png')); const f = new File([b], 'shot.png', { type: 'image/png' });
    const dt = new DataTransfer(); dt.items.add(f);
    document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true }));
  });
  await page.waitForFunction(() => document.getElementById('pbtMk')._pm.D.items.some(i => i.k === 'i'), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(600);
  ok(T('paste screenshot → image added & selected'), await page.evaluate(() => { const p = document.getElementById('pbtMk')._pm, i = p.D.items.find(z => z.k === 'i'); return !!i && p.sel === i.id; }));
  ok(T('image toolbar (crop / bg remove)'), await page.locator('#mkTb [data-c="act:crop"]').count() === 1 && await page.locator('#mkTb [data-c="sh:rb"]').count() === 1);
  await page.click('#mkTb [data-c="sh:rb"]'); await page.waitForTimeout(200);
  await page.click('#mkSheet [data-c="rb:2"]'); await page.waitForTimeout(1200);
  const alpha = await page.evaluate(async () => { const i = document.getElementById('pbtMk')._pm.D.items.find(z => z.k === 'i'); const im = new Image(); im.src = i.src; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return { corner: x.getImageData(3, 3, 1, 1).data[3], mid: x.getImageData(im.width / 2 - 60, im.height / 2, 1, 1).data[3] }; });
  ok(T('background removed (corner transparent, circle kept)'), alpha.corner === 0 && alpha.mid === 255, alpha);
  await page.screenshot({ path: OUT + '/' + tag + '-5-image-bgremoved.png' });
  await page.click('#mkSheet [data-c="sh:x"]').catch(() => {});
  await page.click('#mkTb [data-c="act:crop"]'); await page.waitForSelector('#pbtMkCrop'); await page.waitForTimeout(400);
  const ch = await page.locator('#pbtMkCrop [data-h="se"]').boundingBox();
  await page.mouse.move(ch.x + ch.width / 2, ch.y + ch.height / 2); await page.mouse.down(); await page.mouse.move(ch.x - 60, ch.y - 40, { steps: 5 }); await page.mouse.up();
  await page.screenshot({ path: OUT + '/' + tag + '-6-crop.png' });
  await page.click('#pbtMkCrop [data-k="ok"]'); await page.waitForTimeout(1000);
  const cr = await page.evaluate(() => { const i = document.getElementById('pbtMk')._pm.D.items.find(z => z.k === 'i'); return i.cr; });
  ok(T('crop applied'), cr && cr.w < .95 && cr.h < .95, cr);

  /* 5) پس منظر + 18 بارڈر */
  await page.click('[data-a="bg"]'); await page.waitForTimeout(300);
  await page.click('#mkSheet [data-c="pre:1"]'); await page.waitForTimeout(300);
  ok(T('gradient background'), await page.evaluate(() => document.getElementById('pbtMk')._pm.D.bg.t) === 'grad');
  await page.screenshot({ path: OUT + '/' + tag + '-7-bg.png' });
  await page.click('#mkSheet [data-c="bgc:#ffffff"]'); await page.waitForTimeout(200);
  await page.click('[data-a="bd"]'); await page.waitForTimeout(500);
  const nb = await page.locator('#mkSheet [data-c^="bd:"]').count();
  ok(T('18 borders + none'), nb === 19, nb);
  await page.screenshot({ path: OUT + '/' + tag + '-8-borders.png' });
  const kinds = await page.evaluate(() => Array.from(document.querySelectorAll('#mkSheet [data-c^="bd:"]')).map(b => b.dataset.c));
  for (const k of kinds) { await page.click('#mkSheet [data-c="' + k + '"]'); await page.waitForTimeout(120); }
  await page.click('#mkSheet [data-c="bd:stars"]'); await page.waitForTimeout(500);
  ok(T('border set'), await page.evaluate(() => document.getElementById('pbtMk')._pm.D.bd.t) === 'stars');
  await page.click('#mkSheet [data-c="sh:x"]'); await page.waitForTimeout(300);
  ok(T('no horizontal scroll'), await noH());
  await page.screenshot({ path: OUT + '/' + tag + '-9-poster.png' });

  /* 6) محفوظ + میرے پوسٹر */
  await page.click('[data-a="save"]'); await page.waitForTimeout(1500);
  ok(T('saved message'), /محفوظ/.test(await page.evaluate(() => document.getElementById('mkMsg').textContent)));
  /* 7) بھیجیں → Promo میں اشتہار */
  await page.click('[data-a="send"]'); await page.waitForTimeout(800);
  ok(T('share sheet: promo + share + copy + save'), await page.locator('[data-s="promo"]').count() === 1 && await page.locator('[data-s="share"]').count() === 1 && await page.locator('[data-s="copy"]').count() === 1);
  await page.screenshot({ path: OUT + '/' + tag + '-10-share.png' });
  await page.click('[data-s="promo"]'); await page.waitForTimeout(1200);
  ok(T('one-tap app chooser (no long form)'), await page.locator('#pmMkApp [data-mkapp]').count() > 2 && await page.locator('#pmAkind').count() === 0);
  await page.screenshot({ path: OUT + '/' + tag + '-11-app-chooser.png' });
  const nA0 = await page.evaluate(() => JSON.parse(localStorage.getItem('pbthd_promo_ads') || '[]').length);
  await page.locator('#pmMkApp [data-mkapp]:not([data-mkapp=""])').first().click(); await page.waitForTimeout(1500);
  const pr = await page.evaluate(() => { const A = JSON.parse(localStorage.getItem('pbthd_promo_ads') || '[]'); const a = A[A.length - 1] || {}; return { ed: !!document.getElementById('pbtMk'), n: A.length, kind: a.kind, m: !!a.m, tab: (document.querySelector('#pmRoot .pmTabs button.on') || {}).getAttribute && document.querySelector('#pmRoot .pmTabs button.on').getAttribute('data-v') }; });
  ok(T('poster ad created with file, send tab open'), !pr.ed && pr.n === nA0 + 1 && pr.kind === 'poster' && pr.m && pr.tab === 's', pr);
  await page.screenshot({ path: OUT + '/' + tag + '-12-send-tab.png' });
  await page.click('#pmRoot .pmTabs button[data-v="a"]'); await page.waitForTimeout(800);
  ok(T('ads tab: poster maker, no app filter box'), await page.locator('#pmRoot #pmMkHost #pbtMkBar').count() === 1 && await page.locator('#pmRoot [data-pmc="aq"]').count() === 0);
  await page.screenshot({ path: OUT + '/' + tag + '-13-ads-tab.png' });
  /* HD#463: ہر کنٹیکٹ / گروپ کی تفصیل */
  await page.evaluate(() => {
    const now = Date.now(), A = JSON.parse(localStorage.getItem('pbthd_promo_ads') || '[]'), a1 = A[A.length - 1];
    const C = JSON.parse(localStorage.getItem('pbthd_promo_contacts') || '[]'); C.push({ p: '923001112233', n: 'ٹیسٹ بندہ', o: '' }); localStorage.setItem('pbthd_promo_contacts', JSON.stringify(C));
    const L = [{ p: '923001112233', n: 'ٹیسٹ بندہ', a: 'MCS', d: 'xMCS', dt: 'MCS پوسٹر', k: 'poster', v: 0, t: now - 86400000 * 3 }, { p: '923001112233', n: 'ٹیسٹ بندہ', a: 'AIO', d: 'xAIO', dt: 'AIO ویڈیو', k: 'video', v: 0, t: now - 86400000 * 2 }, { p: '923001112233', n: 'ٹیسٹ بندہ', a: 'AIO', d: 'xAIO', dt: 'AIO ویڈیو', k: 'video', v: 0, t: now - 3600000 }];
    localStorage.setItem('pbthd_promo_log', JSON.stringify(L));
  });
  await page.evaluate(() => { const x = document.querySelector('#pmRoot [data-pm="close"]'); if (x) x.click(); });
  await page.waitForTimeout(500);
  await page.evaluate(() => promoOpen('c')); await page.waitForTimeout(900);
  await page.evaluate(() => { const i = document.querySelector('#pmRoot input[data-pmc="q"]') ; if (i) { i.value = 'ٹیسٹ'; i.dispatchEvent(new Event('input', { bubbles: true })); } });
  await page.waitForTimeout(500);
  const cb = page.locator('#pmRoot [data-pm="chist"][data-p="923001112233"]');
  ok(T('contact count is tappable'), await cb.count() === 1);
  if (await cb.count()) { await cb.first().click(); await page.waitForTimeout(500); }
  const ht = await page.evaluate(() => { const h = document.querySelector('#pmRoot .pmHist'); return h ? h.innerText : ''; });
  ok(T('contact detail: per app + repeat count + last time'), /کل 3/.test(ht) && /MCS/.test(ht) && /AIO/.test(ht) && /2 بار/.test(ht) && /آخری بار/.test(ht), ht.slice(0, 200));
  await page.evaluate(() => { const h = document.querySelector('#pmRoot .pmHist'); if (h) h.scrollIntoView({ block: 'center' }); });
  await page.screenshot({ path: OUT + '/' + tag + '-14-contact-history.png' });
  /* گروپ */
  await page.evaluate(() => { const r = JSON.parse(localStorage.getItem('pbthd_promo_groups') || '[]'); const g = r[0]; if (!g) return; const now = Date.now(); localStorage.setItem('pbthd_promo_glog', JSON.stringify([{ g: g.id, gn: g.n, pf: g.pf, a: 'MCS', d: 'xMCS', dt: 'MCS پوسٹر', k: 'poster', t: now - 7200000 }, { g: g.id, gn: g.n, pf: g.pf, a: 'AIO', d: 'xAIO', dt: 'AIO ویڈیو', k: 'video', t: now - 3600000 }, { g: g.id, gn: g.n, pf: g.pf, a: 'AIO', d: 'xAIO', dt: 'AIO ویڈیو', k: 'video', t: now - 60000 }])); });
  await page.evaluate(() => { const x = document.querySelector('#pmRoot [data-pm="close"]'); if (x) x.click(); });
  await page.waitForTimeout(500);
  await page.evaluate(() => promoOpen('g')); await page.waitForTimeout(900);
  const gb = page.locator('#pmRoot .pmC [data-pm="ghist"]').filter({ hasText: 'تفصیل' });
  ok(T('group count is tappable'), await gb.count() >= 1);
  if (await gb.count()) { await gb.first().click(); await page.waitForTimeout(500); }
  const gt = await page.evaluate(() => { const h = document.querySelector('#pmRoot .pmHist'); return h ? h.innerText : ''; });
  ok(T('group detail: per app + repeat count'), /کل 3/.test(gt) && /MCS/.test(gt) && /2 بار/.test(gt), gt.slice(0, 200));
  await page.evaluate(() => { const h = document.querySelector('#pmRoot .pmHist'); if (h) h.scrollIntoView({ block: 'center' }); });
  await page.screenshot({ path: OUT + '/' + tag + '-15-group-history.png' });
  ok(T('no page errors'), errs.length === 0, errs.slice(0, 5));
  await br.close();
}

(async () => {
  try { await run(360, 760, 'p360', 1); await run(412, 860, 'p412'); await run(1366, 800, 'd1366', 1); }
  catch (e) { res.push('FAIL crash ' + (e && e.stack || e)); fail++; }
  fs.writeFileSync(OUT + '/RESULT.txt', res.join('\n') + '\n\n' + (fail ? fail + ' FAILED' : 'ALL PASS'));
  console.log(res.join('\n')); console.log(fail ? fail + ' FAILED' : 'ALL PASS');
  process.exit(fail ? 1 : 0);
})();
