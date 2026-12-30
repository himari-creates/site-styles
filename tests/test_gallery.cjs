const assert = require('node:assert/strict');
const { existsSync, readdirSync } = require('node:fs');
const { join, basename, dirname } = require('node:path');
const { pathToFileURL, fileURLToPath } = require('node:url');
const { chromium } = require('playwright-core');

(async () => {
  const { pins } = await import('../site-styles/scripts/pins.mjs');
  const sites = join(__dirname, '../sites');
  const examples = readdirSync(join(sites, 'made'), { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => errors.push(request.url()));
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true, value: { writeText: async text => { window.copied = text; } },
      });
    });
    await page.goto(pathToFileURL(join(sites, 'index.html')).href);
    await page.evaluate(() => document.fonts.ready);
    for (const href of await page.locator('a').evaluateAll(links => links.map(a => a.href))) {
      assert(existsSync(fileURLToPath(href)), href);
    }
    const prints = page.locator('article');
    const slugs = await prints.locator('.visit').evaluateAll(links => links.map(link => link.href));
    assert.deepEqual(slugs.map(url => basename(dirname(fileURLToPath(url)))).sort(), examples);
    for (const print of await prints.all()) {
      const hash = await print.locator('.style').evaluate(link => link.hash.slice(1));
      const style = pins.find(p => p.id === hash);
      assert(style, hash);
      assert.equal(await print.locator('.style').innerText(), style.number + ' ' + style.name);
      assert(await print.locator('img').evaluate(image => image.naturalWidth > 0));
      const trigger = print.locator('button');
      await trigger.click();
      const prompt = await page.locator('dialog p').innerText();
      assert(prompt.startsWith('$site-styles use style ' + style.number + ' for '), prompt);
      await page.locator('#copy').click();
      assert.equal(await page.evaluate(() => window.copied), prompt);
      await page.keyboard.press('Escape');
      assert(await trigger.evaluate(el => el === document.activeElement));
    }
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: null }));
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth), width);
      await prints.first().locator('button').click();
      await page.locator('#copy').click();
      assert.equal(await page.evaluate(() => getSelection().toString()), await page.locator('dialog p').innerText());
      await page.getByRole('button', { name: 'Close' }).click();
    }
    assert.deepEqual(errors, []);
    console.log('PASS gallery links, previews, style matches, prompt copying, manual copy and focus for', examples.length, 'sites');
  } finally {
    await browser.close();
  }
})();
