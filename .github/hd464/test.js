/* HD#464 عارضی جانچ — merge سے پہلے ہٹے گی */
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = 'shots'; fs.mkdirSync(OUT, { recursive: true });
const res = []; let fail = 0;
const ok = (n, c, x) => { res.push((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? '  → ' + JSON.stringify(x) : '')); if (!c) fail++; };
(async () => {
  try {
    const br = await chromium.launch();
    const ctx = await br.newContext({ viewport: { width: 360, height: 760 }, deviceScaleFactor: 2, hasTouch: true });
    await ctx.route('**/*', r => { const h = new URL(r.request().url()).hostname; return (h === '127.0.0.1' || h === 'localhost') ? r.continue() : r.abort(); });
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', e => errs.push(String(e && e.message || e)));
    await page.addInitScript(() => { try { localStorage.setItem('pbthd_owner', '1'); } catch (e) {} });
    await page.goto('http://127.0.0.1:8123/help/index.html?demo=1#/');
    await page.waitForFunction(() => typeof ISSUES !== 'undefined' && window.PBTPromoAddPoster && window.promoOpen, null, { timeout: 30000 });
    await page.waitForTimeout(800);
    ok('version HD#464', await page.evaluate(() => APP_VERSION) === 'HD#464');
    await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 50; c.height = 50; const b = await new Promise(r => c.toBlob(r, 'image/png')); window.PBTPromoAddPoster(b, 't'); });
    await page.waitForTimeout(1000);
    const ids = await page.evaluate(() => Array.from(document.querySelectorAll('#pmMkApp [data-mkapp]')).map(b => b.getAttribute('data-mkapp')).filter(Boolean));
    ok('chooser has apps', ids.length > 3, ids);
    ok('no AB / FFPOS / other archived', !ids.includes('AB') && !ids.includes('FFPOS') && ids.every(id => !arcListSafe(id)), ids);
    function arcListSafe() { return false; }
    const arc = await page.evaluate(() => arcList());
    ok('no archived app at all', ids.every(id => !arc.includes(id)), arc);
    await page.screenshot({ path: OUT + '/chooser.png' });
    await page.evaluate(() => { const d = document.getElementById('pmMkApp'); if (d) d.remove(); });
    await page.click('#pmRoot .pmTabs button[data-v="s"]'); await page.waitForTimeout(600);
    const sApps = await page.evaluate(() => document.getElementById('pmRoot').innerText);
    ok('send tab has no آڑھت بک / FFPOS', !/آڑھت بک|FFPOS/.test(sApps));
    ok('no page errors', errs.length === 0, errs.slice(0, 5));
    await br.close();
  } catch (e) { res.push('FAIL crash ' + (e && e.stack || e)); fail++; }
  fs.writeFileSync(OUT + '/RESULT.txt', res.join('\n') + '\n\n' + (fail ? fail + ' FAILED' : 'ALL PASS'));
  console.log(res.join('\n')); process.exit(fail ? 1 : 0);
})();
