const assert = require('node:assert/strict');
const { existsSync, readdirSync, readFileSync } = require('node:fs');
const { join, basename, dirname } = require('node:path');
const { pathToFileURL, fileURLToPath } = require('node:url');
const { chromium } = require('playwright-core');

const root = join(__dirname, '..');
const file = path => pathToFileURL(join(root, path)).href;
const slugs = dir => readdirSync(join(root, dir), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name);

async function verifyLinks(page) {
  for (const href of await page.locator('a, img').evaluateAll(els => els.map(a => a.href || a.src))) {
    assert(existsSync(fileURLToPath(href)), href);
  }
}

async function verifyReadme(page, count) {
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  const gallery = readme.match(/\[Browse all \d+ examples\]\((https:\/\/[^)]+)\)/)?.[1];
  assert.match(gallery, /^https:\/\/(himari-creates\.github\.io\/site-styles|rawcdn\.githack\.com\/himari-creates\/site-styles\/[a-f0-9]{40})\/preview\/(index\.html)?$/);
  const examples = await page.locator('article').evaluateAll((cards, gallery) =>
    cards.map(card => ({
      label: card.querySelector('.style').textContent,
      image: 'preview/' + card.querySelector('img').getAttribute('src'),
      url: new URL(card.querySelector('.visit').getAttribute('href'), gallery).href,
    })), gallery);
  const list = readFileSync(join(root, 'docs/examples.md'), 'utf8');
  for (const {url} of examples) assert(list.includes('(' + url + ')'), url);
  const expected = examples.slice(0, count);
  const table = readme.match(/<table>[\s\S]*?<\/table>/)?.[0];
  assert(table, 'README style grid');
  const rows = await page.evaluate(html => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return [...doc.querySelectorAll('tr')].map(row => [...row.querySelectorAll('img')].map(img => ({
      label: img.closest('a').textContent.trim(),
      image: img.getAttribute('src'),
      url: img.closest('a').href,
    })));
  }, table);
  assert.deepEqual(rows, Array.from({length: Math.ceil(count / 4)}, (_, i) => expected.slice(i * 4, i * 4 + 4)));
}

async function testNewSites(page) {
  await page.goto(file('preview/sites/apogee/index.html'));
  const globe = page.locator('canvas');
  const before = await globe.getAttribute('aria-valuenow');
  await globe.press('ArrowRight');
  assert.notEqual(await globe.getAttribute('aria-valuenow'), before);
  const bounds = await globe.boundingBox();
  const x = bounds.x + bounds.width / 2, y = bounds.y + bounds.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 85, y, { steps: 5 });
  await page.mouse.up();
  assert(Number(await globe.getAttribute('aria-valuenow')) < Number(before));
  await page.getByText('Kestrel').click();
  assert.equal(await page.locator('#tilt').innerText(), '90°');
  await page.locator('.track').click();
  await page.locator('#time').press('Home');
  const initialTime = await page.locator('#time').inputValue();
  await page.locator('#play').click();
  await page.waitForFunction(t => document.querySelector('#time').value !== t, initialTime);
  await page.locator('#play').click();
  assert.equal(await page.locator('#play').innerText(), 'Play orbit');
  await page.locator('#reset').click();
  assert.equal(await globe.getAttribute('aria-valuenow'), before);

  await page.goto(file('preview/sites/overprint/index.html'));
  await page.locator('#headline').fill('Night market');
  await page.getByText('Blue', {exact:true}).click();
  await page.getByText('Rings', {exact:true}).click();
  await page.locator('.plate').click();
  await page.locator('[name=shift]').press('End');
  await page.reload();
  await page.waitForSelector('canvas[aria-label*="NIGHT MARKET"]');
  assert.match(await page.locator('canvas').getAttribute('aria-label'), /rings in black and blue/);
  assert.equal(await page.locator('[name=shift]').inputValue(), '100');
  const downloading = page.waitForEvent('download', {timeout:20000});
  await page.getByText('Save PNG').click();
  const download = await downloading;
  assert.equal(download.suggestedFilename(), 'overprint.png');
  const data = require('node:fs').readFileSync(await download.path());
  assert.equal(data.subarray(1,4).toString(), 'PNG');
  assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20)], [1800,2400]);
  await page.getByText('Reset').click();
  await page.waitForSelector('canvas[aria-label*="RIPPLE"]');
  assert.equal(await page.locator('[name=shift]').inputValue(), '38');
}

(async () => {
  const { pins } = await import('../site-styles/scripts/pins.mjs');
  const expected = [...slugs('preview/sites'),...slugs('sites/made')].sort();
  const browser = await chromium.launch({ channel:'chrome' });
  try {
    const page = await browser.newPage({offline:true});
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => errors.push(request.url()));
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true, value: { writeText: async text => { window.copied = text; } },
      });
    });
    for (const entry of ['index.html','sites/index.html','preview/sites/index.html']) {
      await page.goto(file(entry));
      await page.waitForURL(file('preview/index.html'));
    }
    await page.waitForSelector('article');
    await page.evaluate(() => document.fonts.ready);
    await verifyLinks(page);
    await verifyReadme(page, pins.length);
    assert.equal(await page.locator('footer, #archive').count(), 0);
    const prints = page.locator('article');
    const links = await prints.locator('.visit').evaluateAll(els => els.map(link => link.href));
    assert.deepEqual(links.map(url => basename(dirname(fileURLToPath(url)))).sort(), expected);
    for (const [i,print] of (await prints.all()).entries()) {
      const text = await print.locator('.style').innerText();
      const style = pins.find(pin => pin.number === Number(text.slice(0, 2)));
      assert(style, text);
      if (i < pins.length) assert.equal(style.id, pins[i].id);
      assert.equal(text, String(style.number).padStart(2, '0') + ' ' + style.name);
      await print.scrollIntoViewIfNeeded();
      await print.locator('img').evaluate(image => image.decode());
      const trigger = print.locator('button');
      assert.equal(await trigger.innerText(), 'View prompt');
      await trigger.click();
      const prompt = await page.locator('dialog p').innerText();
      assert(prompt.startsWith('$site-styles use style ' + style.number + ' for '), prompt);
      await page.locator('#copy').click();
      assert.equal(await page.evaluate(() => window.copied), prompt);
      await page.keyboard.press('Escape');
      assert(await trigger.evaluate(el => el === document.activeElement));
    }
    assert.equal(await page.locator('nav, input[type=search], #crt, #layout-note, a[href*="#formats"]').count(), 0);
    for (const hash of ['#kits', '#layouts', '#sites']) {
      await page.goto(file('preview/index.html') + hash);
      assert.equal(await prints.count(), expected.length);
      assert.equal(await prints.locator('.prompt').count(), expected.length);
    }
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value:null }));
    for (const width of [320,390,601,768,901,1141,1201,1440]) {
      await page.setViewportSize({width,height:800});
      assert(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth), width);
      const fits = await prints.evaluateAll(cards => cards.every(card => {
        const button = card.querySelector('.prompt').getBoundingClientRect();
        const style = card.querySelector('.style');
        const label = style.getBoundingClientRect();
        return label.right <= button.left && button.right <= card.getBoundingClientRect().right + 1 &&
          label.height <= parseFloat(getComputedStyle(style).lineHeight) + 1;
      }));
      assert(fits, 'Prompt buttons and style labels fit at ' + width);
      await prints.first().locator('button').click();
      await page.locator('#copy').click();
      assert.equal(await page.evaluate(() => getSelection().toString()), await page.locator('dialog p').innerText());
      await page.getByRole('button', {name:'Close'}).click();
    }
    await testNewSites(page);
    assert.deepEqual(errors, []);
    console.log('PASS offline gallery,',expected.length,'sites, styles, prompts, keyboard, sites-only navigation, simulator and PNG export');
  } finally {
    await browser.close();
  }
})();
