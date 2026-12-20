/* HD#465 عارضی جانچ — merge سے پہلے ہٹے گی */
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = 'shots'; fs.mkdirSync(OUT, { recursive: true });
const res = []; let fail = 0;
const ok = (n, c, x) => { res.push((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? '  → ' + JSON.stringify(x) : '')); if (!c) fail++; };
(async () => {
  try {
    const br = await chromium.launch();
    for (const [w, h, tag] of [[360, 780, 'p360'], [1366, 800, 'd1366']]) {
      const ctx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
      await ctx.route('**/*', r => { const hn = new URL(r.request().url()).hostname; return (hn === '127.0.0.1' || hn === 'localhost') ? r.continue() : r.abort(); });
      const page = await ctx.newPage(); const errs = [];
      page.on('pageerror', e => errs.push(String(e && e.message || e))); page.on('dialog', d => d.accept());
      await page.addInitScript(() => { try { localStorage.setItem('pbthd_owner', '1'); } catch (e) {} });
      await page.goto('http://127.0.0.1:8123/help/index.html?demo=1#/');
      await page.waitForFunction(() => typeof ISSUES !== 'undefined' && ISSUES.length >= 3, null, { timeout: 30000 }); await page.waitForTimeout(800);
      ok(tag + ' version HD#465', await page.evaluate(() => APP_VERSION) === 'HD#465');
      ok(tag + ' owner home button', await page.locator('[data-act="ownAnyApp"]').count() === 1);
      await page.screenshot({ path: OUT + '/' + tag + '-1-home.png' });
      await page.click('[data-act="ownAnyApp"]'); await page.waitForTimeout(600);
      const ids = await page.evaluate(() => Array.from(document.querySelectorAll('#sheet [data-act="ownNew"]')).map(b => b.dataset.id));
      ok(tag + ' app picker (no archived)', ids.length > 5 && !ids.includes('AB') && !ids.includes('FFPOS') && ids.includes('MCS'), ids);
      await page.screenshot({ path: OUT + '/' + tag + '-2-picker.png' });
      await page.click('#sheet [data-act="ownNew"][data-id="MCS"]'); await page.waitForTimeout(1000);
      ok(tag + ' form for MCS', await page.evaluate(() => location.hash === '#/new/MCS' && F && F.app === 'MCS' && !!document.querySelector('#fText')), await page.evaluate(() => location.hash));
      const n0 = await page.evaluate(() => ISSUES.length);
      await page.fill('#fText', 'TEST465 مالک کا مسئلہ ہیلپ ڈیسک سے');
      await page.screenshot({ path: OUT + '/' + tag + '-3-form.png' });
      await page.getByText('مکمل').first().click().catch(()=>{}); await page.waitForTimeout(800); await page.evaluate(() => { F.name = 'Test'; F.phone = '03001234567'; const n = document.querySelector('[data-in="name"]'), p = document.querySelector('[data-in="phone"]'); if (n) n.value = 'Test'; if (p) p.value = '03001234567'; }); await page.evaluate(() => document.querySelector('[data-act="send"]').click()); await page.waitForTimeout(2500);
      const it = await page.evaluate(() => { const i = ISSUES.find(x => /TEST465/.test(x.text || '')); return i && { app: i.app, no: i.no, status: i.status, tag: (i.text||'').startsWith('👑 سپر ایڈمن عبدالحفیظ صاحب کا بھیجا گیا مسئلہ') }; });
      ok(tag + ' issue saved under MCS', it && it.app === 'MCS' && it.no && it.tag, { it, n0, hash: await page.evaluate(() => location.hash) });
      await page.screenshot({ path: OUT + '/' + tag + '-4-after.png' });
      ok(tag + ' no horizontal scroll', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      ok(tag + ' no page errors', errs.length === 0, errs.slice(0, 5));
      await ctx.close();
    }
    await br.close();
  } catch (e) { res.push('FAIL crash ' + (e && e.stack || e)); fail++; }
  fs.writeFileSync(OUT + '/RESULT.txt', res.join('\n') + '\n\n' + (fail ? fail + ' FAILED' : 'ALL PASS'));
  console.log(res.join('\n')); process.exit(fail ? 1 : 0);
})();
