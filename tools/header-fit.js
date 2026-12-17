// node tools/header-fit.js — checks the live desktop header for overlapping items at several widths
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const w of [1180, 1280, 1440, 1920]) {
    const p = await b.newPage({ viewport: { width: w, height: 800 } });
    await p.goto('https://gianato.ma/?_t=' + Date.now(), { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => {
      const els = [...document.querySelectorAll('.header__nav .nav-link, .header__end .nav-link, .header__logo, .header__tools')].filter(e => e.offsetParent);
      const box = els.map(e => [e.textContent.trim().slice(0, 18) || e.className, e.getBoundingClientRect()]);
      const hits = []; for (let i = 0; i < box.length; i++) for (let j = i + 1; j < box.length; j++) { const a = box[i][1], c = box[j][1]; if (a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom) hits.push(box[i][0] + ' × ' + box[j][0]); }
      const wrapped = els.filter(e => e.getClientRects().length > 1 || e.getBoundingClientRect().height > 40).map(e => e.textContent.trim());
      return { hits, wrapped, overflow: document.documentElement.scrollWidth > innerWidth };
    });
    console.log(w, JSON.stringify(r));
    if (w === 1180) await p.screenshot({ path: 'qa/header-1180.png', clip: { x: 0, y: 0, width: 1180, height: 140 } });
    await p.close();
  }
  await b.close();
})();
