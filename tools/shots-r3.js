// node tools/shots-r3.js <base> <outDir> : homepage, every dropdown, collection, product, search, cart, contact at 1440/768/390.
const { chromium } = require('playwright-core');
const [B, O] = process.argv.slice(2); require('fs').mkdirSync(O, { recursive: true });
const settle = (p) => p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 70)); } scrollTo(0, 0); });
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const w of [1440, 768, 390]) {
    const m = w < 600; const ctx = await b.newContext({ viewport: { width: w, height: m ? 844 : 900 }, isMobile: m, hasTouch: m }); const p = await ctx.newPage();
    await p.goto(B + '/', { waitUntil: 'networkidle' }); await settle(p); await p.waitForTimeout(500);
    await p.screenshot({ path: `${O}/home-${w}.png`, fullPage: true });
    if (w >= 1024) {
      const n = await p.locator('[data-mega]').count();
      for (let i = 0; i < n; i++) { await p.mouse.move(5, 600); await p.waitForTimeout(250); await p.hover(`[data-mega] >> nth=${i}`); await p.waitForTimeout(500); await p.screenshot({ path: `${O}/menu${i}-${w}.png`, clip: { x: 0, y: 0, width: w, height: 560 } }); }
    } else {
      await p.click('[data-open="nav-drawer"]'); await p.waitForTimeout(400); await p.click('.mnav__group >> nth=0'); await p.waitForTimeout(300); await p.screenshot({ path: `${O}/menu0-${w}.png` });
    }
    for (const [n, u] of [['collection', '/collections/salon'], ['product', '/products/salon-viera'], ['product-variants', '/products/table-a-manger-zenith'], ['search', '/search?q=table'], ['contact', '/pages/contact'], ['showroom', '/pages/showroom']]) {
      await p.goto(B + u, { waitUntil: 'networkidle' }); await settle(p); await p.waitForTimeout(400); await p.screenshot({ path: `${O}/${n}-${w}.png`, fullPage: true });
    }
    await p.goto(B + '/products/chaise-clara'); await p.click('[data-add] >> nth=0'); await p.waitForTimeout(800); await p.goto(B + '/cart', { waitUntil: 'networkidle' }); await p.screenshot({ path: `${O}/cart-${w}.png`, fullPage: true });
    await ctx.close();
  }
  await b.close();
})();
