// node tools/checkout-pay.js — adds one in-stock variant, opens the Shopify checkout, lists payment options
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 }, locale: 'fr-MA' });
  const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 160)));
  const fails = []; p.on('requestfailed', r => fails.push(r.url().slice(0, 120) + ' ' + r.failure()?.errorText));
  await p.goto('https://gianato.ma/products.json?limit=30', { waitUntil: 'domcontentloaded' });
  const id = await p.evaluate(() => { const j = JSON.parse(document.body.innerText); for (const x of j.products) for (const v of x.variants) if (v.available) return v.id; });
  await p.goto('https://gianato.ma/cart/' + id + ':1', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(8000);
  console.log('url', p.url().replace(/\?.*/, ''));
  await p.fill('input[name="email"], input#email', 'test@example.com').catch(() => {});
  await p.waitForTimeout(1500);
  const pay = await p.evaluate(() => {
    const sec = [...document.querySelectorAll('section, fieldset')].find(s => /paiement|payment/i.test(s.querySelector('h2,legend')?.textContent || ''));
    return { text: sec ? sec.innerText.replace(/\n+/g, ' | ').slice(0, 1500) : null,
      radios: [...document.querySelectorAll('input[type=radio]')].map(r => (r.closest('label,div')?.innerText || r.value).replace(/\s+/g, ' ').slice(0, 100)),
      iframes: [...document.querySelectorAll('iframe')].map(f => (f.src || '').slice(0, 90)) };
  });
  console.log(JSON.stringify(pay, null, 1));
  console.log('console errors', errs.slice(0, 8)); console.log('failed', fails.slice(0, 8));
  await p.screenshot({ path: 'qa/checkout-pay.png', fullPage: true });
  await b.close();
})();
