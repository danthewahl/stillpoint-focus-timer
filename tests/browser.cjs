const assert = require('node:assert/strict');
const path = require('node:path');
const qaPath = process.env.BROWSER_QA || '/tmp/danw-browser-qa/node_modules';
const { chromium } = require(path.join(qaPath, 'playwright-core'));

(async () => {
  const bundle = (await import(path.join(qaPath, '@sparticuz/chromium/build/index.js'))).default;
  const browser = await chromium.launch({executablePath: await bundle.executablePath(),args: bundle.args, headless:true});
  try {
    for (const width of [320, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors = [];
      const externalRequests = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('request', request => { if (!request.url().startsWith('http://127.0.0.1:48181/')) externalRequests.push(request.url()); });
      await page.clock.install({time: new Date('2026-01-01T00:00:00Z')});
      await page.goto('http://127.0.0.1:48181/dist/', {waitUntil:'load'});
      const display = page.getByRole('timer');
      const status = page.getByRole('status');
      assert.equal(await display.textContent(), '25:00');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await page.getByRole('button', {name: 'Short break 5 min'}).click();
      assert.equal(await display.textContent(), '05:00');
      await page.getByRole('button', {name: 'Start timer'}).press('Enter');
      await page.clock.fastForward(3000);
      assert.equal(await display.textContent(), '04:57');
      await page.getByRole('button', {name: 'Pause', exact: true}).click();
      await page.clock.fastForward(10_000);
      assert.equal(await display.textContent(), '04:57');
      await page.getByRole('button', {name: 'Resume'}).click();
      await page.clock.fastForward(297_000);
      assert.equal(await display.textContent(), '00:00');
      assert.match(await status.textContent(), /Break complete/);
      await page.getByRole('button', {name: 'Start again'}).click();
      assert.equal(await display.textContent(), '05:00');
      await page.getByRole('button', {name: 'Long break 15 min'}).click();
      assert.equal(await display.textContent(), '15:00');
      await page.getByRole('button', {name: 'Start timer'}).click();
      await page.clock.fastForward(5000);
      await page.getByRole('button', {name: 'Reset', exact:true}).click();
      assert.equal(await display.textContent(), '15:00');
      assert.deepEqual(errors, []);
      assert.deepEqual(externalRequests, []);
      await page.screenshot({path:'./tests/preview-' + width + '.png', fullPage:true});
      console.log('PASS: ' + width + 'px responsive, keyboard, modes, countdown, pause, resume, completion, restart, reset, no external requests or runtime errors.');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
