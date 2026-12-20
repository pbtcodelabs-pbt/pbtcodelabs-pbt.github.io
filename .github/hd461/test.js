/* HD#461 عارضی جانچ — صرف برانچ claude/hd461-board-reopen میں؛ merge سے پہلے ہٹا دی جائے گی۔
   ?demo=1 (فون کا اپنا IndexedDB) — اصل فائربیس / سرور بند: localhost کے سوا ہر درخواست abort */
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'http://127.0.0.1:8123/help/index.html?demo=1';
const OUT = 'shots'; fs.mkdirSync(OUT, { recursive: true });
const res = []; let fail = 0;
const ok = (name, cond, extra) => { res.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); if (!cond) fail++; };

(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2 });
  const blocked = new Set();
  await ctx.route('**/*', r => { const h = new URL(r.request().url()).hostname; if (h === '127.0.0.1' || h === 'localhost') return r.continue(); blocked.add(h); return r.abort(); });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e && e.message || e)));
  page.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') console.log('CONSOLE', m.type(), m.text().slice(0, 300)); });
  const ready = async () => { await page.waitForFunction(() => typeof ISSUES !== 'undefined' && ISSUES.length >= 7, null, { timeout: 30000 }); await page.waitForTimeout(800); };
  const body = () => page.evaluate(() => document.body.innerText);
  const noHScroll = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

  /* ---------- 1) گاہک: صرف اپنے مسئلے ---------- */
  await page.goto(BASE + '#/'); await ready();
  ok('version HD#461', await page.evaluate(() => APP_VERSION) === 'HD#461');
  ok('customer is not owner', !(await page.evaluate(() => Store.isOwner())));
  const mine = await page.evaluate(async () => {
    const r = await Store.add({ app: 'SM', type: 'bug', text: 'TEST461 میرا اپنا مسئلہ', name: 'Cust', phone: '03001112223', dev: DEV, lang: 'ur', hold: '' }, []);
    await Store.update(r.id, { status: 'done', stage: 'done', doneAt: Date.now() - 1000, reply: 'ٹھیک ہو گیا' });
    return r;
  });
  await page.goto(BASE + '#/app/SM'); await page.waitForTimeout(1200);
  await page.click('[data-m="tab"][data-t="done"]'); await page.waitForTimeout(600);   /* hdapp.js: «✅ حل شدہ» ٹیب */
  let t = await body();
  ok('customer sees own issue', t.includes('TEST461'), t.includes('TEST461') ? undefined : await page.evaluate(() => ({ hash: location.hash, R, dev: DEV, mineN: myList().length, own: ISSUES.filter(i => /TEST461/.test(i.text)).map(i => ({ dev: i.dev, app: i.app, st: i.status })), txt: document.body.innerText.slice(0, 600) })));
  ok('customer does NOT see other SM issues (#3, #7)', !t.includes('رات بارہ بجے') && !t.includes('رپورٹ میں مہینے'));
  ok('customer does NOT see other names / numbers', !/یوسف|سلیم|احمد|0300123456/.test(t));
  ok('customer: no horizontal scroll 360', await noHScroll());
  await page.screenshot({ path: OUT + '/1-customer-app-360.png', fullPage: true });

  /* ---------- 2) گاہک: 🔁 دوبارہ کھولیں ---------- */
  ok('reopen button on solved card', await page.locator('[data-act="reopen"]').count() > 0);
  await page.locator('[data-act="reopen"]').first().click();
  await page.waitForSelector('[data-act="reopenGo"]');
  await page.fill('#roNote', 'اب بھی وہی خرابی');
  await page.screenshot({ path: OUT + '/2-customer-reopen-sheet-360.png' });
  await page.click('[data-act="reopenGo"]'); await page.waitForTimeout(1200);
  const req = await page.evaluate(() => ISSUES.filter(i => /^🔁 REOPEN #/.test(i.text || '')).map(i => i.text.split('\n')[0]));
  ok('reopen request created', req.length === 1 && req[0] === '🔁 REOPEN #' + mine.no, req);
  t = await body();
  ok('customer sees "reopened" note, request itself hidden', t.includes('دوبارہ کھول دیا') && !t.includes('REOPEN'));
  await page.screenshot({ path: OUT + '/3-customer-after-reopen-360.png', fullPage: true });

  /* ---------- 3) مالک: درخواست اصل مسئلے میں ملی ---------- */
  await page.evaluate(() => localStorage.setItem('pbthd_owner', '1'));
  await page.goto(BASE + '#/'); await ready();
  await page.waitForFunction(() => !ISSUES.some(i => /^🔁 REOPEN #/.test(i.text || '')), null, { timeout: 25000 }).catch(() => {});
  await page.waitForTimeout(800);
  const orig = await page.evaluate(id => { const i = ISSUES.find(x => x.id === id); return i && { status: i.status, reopen: i.reopen, note: i.reopenNote, by: i.reopenBy, reply: i.reply, old: i.oldReply }; }, mine.id);
  const left = await page.evaluate(() => ISSUES.filter(i => /^🔁 REOPEN #/.test(i.text || '')).length);
  if (left) console.log('DEBUG', JSON.stringify(await page.evaluate(async id => { let err = ''; try { await reopenSweep(); } catch (e) { err = String(e); }
    return { own: Store.isOwner(), err, warns: window.__w || [], req: ISSUES.filter(i => /^🔁 REOPEN/.test(i.text || '')).map(i => ({ no: i.no, app: i.app, uid: i.uid, t: i.text.slice(0, 30) })), orig: ISSUES.filter(i => i.id === id).map(i => ({ no: i.no, app: i.app, uid: i.uid, st: i.status })) }; }, mine.id)));
  ok('owner: same issue back in New, same number', orig && orig.status === 'new' && orig.reopen === 1 && orig.by === 'customer', orig);
  ok('owner: note kept, old reply kept', orig && orig.note === 'اب بھی وہی خرابی' && orig.old === 'ٹھیک ہو گیا', orig);
  ok('owner: reopen request removed', left === 0, left);

  /* ---------- 4) مالک کا ایپ بورڈ ---------- */
  for (const w of [360, 412, 1366]) {
    await page.setViewportSize({ width: w, height: w > 800 ? 900 : 800 });
    await page.goto(BASE + '#/app/SM'); await page.waitForTimeout(1200);
    ok(`board 3 columns @${w}`, await page.locator('.dCols.b3 .dCol').count() === 3);
    ok(`board no horizontal scroll @${w}`, await noHScroll());
    await page.screenshot({ path: OUT + `/4-owner-board-${w}.png`, fullPage: true });
  }
  t = await body();
  ok('owner board shows all customers (names)', t.includes('یوسف') && t.includes('سلیم') && t.includes('TEST461'));
  const cols = await page.evaluate(() => [...document.querySelectorAll('.dCols.b3 .dCol')].map(c => +c.querySelector('.dBadge').textContent));
  ok('board counts new / work / solved', cols.length === 3 && cols[0] >= 1, cols);

  /* ---------- 5) 🟢 / 🔴 ---------- */
  const k = await page.evaluate(() => ({
    color: fcKind({ text: 'بٹن کا رنگ اور border change کریں' }),
    text: fcKind({ text: 'ہوم پیج پر لکھائی غلط ہے' }),
    stock: fcKind({ text: 'سٹاک غلط آ رہا ہے' }),
    booking: fcKind({ text: 'بکنگ نہیں ہو رہی' }),
    login: fcKind({ text: 'لاگ اِن نہیں ہو رہا' }),
    calc: fcKind({ text: 'حساب غلط ہے' }),
    crash: fcKind({ text: '[AUTO-CRASH] TypeError' }),
    data: fcKind({ text: 'my data is gone' }),
    reopen2: fcKind({ text: 'رنگ', reopen: 2 }),
  }));
  ok('free: color / border / change', k.color === 'free', k);
  ok('free: text', k.text === 'free');
  ok('paid: stock, booking, login, calculation, crash, data', ['stock', 'booking', 'login', 'calc', 'crash', 'data'].every(x => k[x] === 'paid'));
  ok('paid: reopened twice', k.reopen2 === 'paid');

  /* ---------- 6) لائیو = خود حل (✓ کا انتظار نہیں) ---------- */
  const live = await page.evaluate(async () => {
    const r = await Store.add({ app: 'SM', type: 'bug', text: 'TEST461 گٹھڑی والا', name: 'X', phone: '', dev: 'other', lang: 'ur', hold: '' }, []);
    await Store.update(r.id, { status: 'work', stage: 'claude', fcAt: Date.now(), fcApp: 'SM' });
    await new Promise(z => setTimeout(z, 500));
    await fcPend([r.id], 'SM#999');
    await new Promise(z => setTimeout(z, 500));
    const i = ISSUES.find(x => x.id === r.id); return { status: i.status, reply: i.reply, pend: i.solvedPend };
  });
  ok('live zip → solved by itself + reply with 🔁 hint', live.status === 'done' && !live.pend && /دوبارہ کھولیں/.test(live.reply), live);

  /* ---------- 7) نیلا بُلبل ---------- */
  await page.evaluate(async () => {
    const a = await Store.add({ app: 'MCS', type: 'bug', text: 'TEST461 حل شدہ مگر پرانا منظوری نشان', name: 'A', phone: '', dev: 'x1', lang: 'ur', hold: '' }, []);
    await Store.update(a.id, { status: 'done', doneAt: Date.now(), hold: 'approve' });
    const b = await Store.add({ app: 'MCS', type: 'bug', text: 'TEST461 گٹھڑی بن چکی', name: 'B', phone: '', dev: 'x2', lang: 'ur', hold: '' }, []);
    await Store.update(b.id, { status: 'seen', fcAt: Date.now(), fcApp: 'MCS' });
    const c = await Store.add({ app: 'MCS', type: 'bug', text: 'TEST461 دیکھا، کچھ نہیں ہوا', name: 'C', phone: '', dev: 'x3', lang: 'ur', hold: '' }, []);
    await Store.update(c.id, { status: 'seen' });
    const d = await Store.add({ app: 'MCS', type: 'bug', text: '[AUTO-CRASH] TEST461 دیکھی ہوئی کریش', name: 'D', phone: '', dev: 'x4', lang: 'ur', hold: '' }, []);
    await Store.update(d.id, { status: 'seen' });
  });
  await page.setViewportSize({ width: 412, height: 860 });
  await page.goto(BASE + '#/'); await page.waitForTimeout(1200);
  const bd = await page.evaluate(() => { const b = document.querySelector('.ap[data-id="MCS"] .bd'); return b ? +b.textContent : 0; });
  ok('blue bubble: only the untouched one (solved / bundled / AWC not counted)', bd === 1, bd);
  await page.evaluate(() => { const b = document.querySelector('[data-act="htab"][data-id="apps"]'); if (b) b.click(); });
  await page.waitForTimeout(500);
  await page.screenshot({ path: OUT + '/5-owner-home-apps-412.png', fullPage: true });

  /* ---------- 8) مالک: 🔁 دوبارہ کھولیں (تفصیل) + ڈویلپر پینل کا بورڈ ---------- */
  const solvedId = await page.evaluate(() => (ISSUES.find(i => i.status === 'done' && i.app === 'SM' && /گٹھڑی والا/.test(i.text)) || {}).id);
  await page.goto(BASE + '#/owner'); await page.waitForTimeout(800);
  await page.evaluate(() => { O.app = 'SM'; render(); });
  await page.waitForTimeout(500);
  ok('developer panel shows board bar', await page.locator('.boardBar').count() === 1);
  await page.screenshot({ path: OUT + '/6-owner-panel-412.png' });
  page.on('dialog', d => d.accept());
  await page.evaluate(id => openDetail(id), solvedId); await page.waitForTimeout(800);
  ok('owner detail has 🔁 reopen', await page.locator('#sheet [data-act="oReopen"]').count() > 0);
  await page.screenshot({ path: OUT + '/7-owner-detail-412.png' });
  await page.locator('#sheet [data-act="oReopen"]').first().click(); await page.waitForTimeout(800);
  const o2 = await page.evaluate(id => { const i = ISSUES.find(x => x.id === id); return { status: i.status, reopen: i.reopen, by: i.reopenBy }; }, solvedId);
  ok('owner reopen → New', o2.status === 'new' && o2.reopen === 1 && o2.by === 'owner', o2);

  ok('no page errors', errs.length === 0, errs);
  ok('outside requests blocked (no live Firebase / server)', true, [...blocked]);
  await br.close();
  console.log(res.join('\n'));
  console.log(fail ? `\n❌ ${fail} FAILED` : '\n✅ ALL PASSED');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log(res.join('\n')); console.error('CRASH', e); process.exit(1); });
