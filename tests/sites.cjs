const { chromium } = require('playwright-core');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
(async () => {
  const { pins, root } = await import('../site-styles/scripts/pins.mjs');
  const { exits } = await import('../site-styles/scripts/exits.mjs');
  const browser = await chromium.launch({ channel: 'chrome' });
  const tasks = pins
    .filter((p) => process.argv.length === 2 || process.argv.slice(2).some((n) => Number(n) === p.number))
    .flatMap((p) => [390, 1440].map((w) => [p.id, w]));
  try {
    const page = await browser.newPage();
    try {
      const failures = [];
      page.on('pageerror', (e) => failures.push(e.message));
      page.on('requestfailed', (r) => {
        if (r.url().startsWith('file:') && r.failure()?.errorText !== 'net::ERR_ABORTED') failures.push(r.url());
      });
      while (tasks.length) {
        const [id, width] = tasks.shift();
        failures.length = 0;
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        await page.goto(pathToFileURL(join(root, 'board/sites', id, 'index.html')).href, {
          waitUntil: 'load',
        });
        await page.waitForTimeout(750);
        const checks = await page.evaluate(() => {
          const visible = (e) =>
            e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
            e.getClientRects().length &&
            !e.closest('[inert]');
          const errors = [];
          if (document.documentElement.scrollWidth > innerWidth + 2) errors.push('overflow');
          if (!document.body.innerText.trim() && !document.querySelector('canvas,svg')) errors.push('empty');
          for (const e of document.querySelectorAll('body *')) {
            if (!visible(e)) continue;
            const label = e.outerHTML.slice(0, 85);
            if (getComputedStyle(e).textDecorationLine.includes('underline')) errors.push('underline ' + label);
            if (
              !e.matches(
                'a[href],button,input,select,textarea,summary,[role=button],[role=slider],[role=tab],[onclick]',
              ) ||
              e.matches(':disabled,[aria-disabled=true]')
            )
              continue;
            if (
              e.tabIndex < 0 &&
              e
                .closest('[role=tablist],[role=radiogroup],[role=grid],[role=menu]')
                ?.querySelector('[tabindex="0"]')
            )
              continue;
            e.focus({ preventScroll: true });
            if (document.activeElement !== e || e.tabIndex < 0) errors.push('keyboard ' + label);
          }
          return errors;
        });
        failures.push(...checks, ...(await page.evaluate(exits)));
        if (failures.length) {
          process.exitCode = 1;
          console.error('FAIL', id, width, [...new Set(failures)].slice(0, 5));
        } else console.log('PASS', id, width);
      }
    } finally {
      await page.close();
    }
  } finally {
    await browser.close();
  }
})();
