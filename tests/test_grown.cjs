const { chromium } = require('playwright-core');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
async function exercise(browser, pin, id, width) {
  const p = await browser.newPage({
    isMobile: width === 390,
    viewport: { width, height: width === 390 ? 844 : 900 },
  });
  try {
    p.setDefaultTimeout(4500);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(pathToFileURL(resolve(__dirname, '../site-styles/board/sites', pin, 'index.html')).href);
    await p.locator('[href="grown.html"]').first().click();
    await p.waitForURL('**/grown.html');
    const fits = async () => {
      await p.evaluate(() => document.fonts.ready);
      assert(await p.evaluate((w) => Math.max(innerWidth, document.documentElement.scrollWidth) <= w, width), pin);
    };
    await fits();
    const items = p.locator('[data-entry]');
    assert.equal(await items.count(), 30);
    await p
      .locator('[href="?entry=' + id + '"]')
      .first()
      .click();
    await p.waitForURL('**/grown.html?entry=*');
    await fits();
    assert(await p.evaluate(() => document.body.scrollHeight > innerHeight * 2));
    await p.goBack();
    const search = p.getByRole('searchbox');
    await search.fill('zzzzzzz');
    assert.equal(await p.locator('[data-entry]:visible').count(), 0);
    await search.fill('');
    await p.locator('[href="?write"]').first().click();
    await p.waitForURL('**/grown.html?write');
    await fits();
    await p.fill('[name=title]', 'A <small> surprise');
    await p.fill('textarea', 'Still here after the rain.');
    await p.reload();
    assert.equal(await p.inputValue('textarea'), 'Still here after the rain.');
    await p.locator('form button').click();
    await p.waitForURL('**/grown.html#e*');
    await p.reload();
    assert.equal(await items.count(), 31);
    assert((await items.first().innerText()).includes('A <small> surprise'));
    await fits();
    assert(
      await items
        .first()
        .locator('strong,h3')
        .first()
        .evaluate((el) => parseFloat(getComputedStyle(el).fontSize) >= 17),
    );
    await items.first().click();
    assert((await p.locator('body').innerText()).includes('Still here after the rain.'));
    assert.deepEqual(errors, []);
  } finally {
    await p.close();
  }
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const [pin, id] of [
      ['02-phosphor', 6],
      ['09-broadsheet', 0],
      ['17-crayon', 2],
    ])
      for (const width of [390, 1440]) {
        await exercise(browser, pin, id, width);
        console.log('PASS', pin, width);
      }
  } finally {
    await browser.close();
  }
})();
