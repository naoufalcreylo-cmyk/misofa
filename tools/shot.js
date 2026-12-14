// Screenshot pages. Usage: node tools/shot.js <url> <outPrefix> [widths=1440,390] [--full] [--wait=ms]
// Writes <outPrefix>-<width>.png (viewport, or full page with --full; full page capped at 9000px).
const { chromium } = require('playwright-core');
const args = process.argv.slice(2);
const [url, out, widthsArg] = args.filter(a => !a.startsWith('--'));
const full = args.includes('--full');
const wait = +((args.find(a => a.startsWith('--wait=')) || '--wait=1500').split('=')[1]);
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  for (const w of (widthsArg || '1440,390').split(',').map(Number)) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, isMobile: w < 600, hasTouch: w < 600, locale: 'fr-FR' });
    const page = await ctx.newPage();
    try { await page.goto(url, { waitUntil: 'load', timeout: 60000 }); } catch (e) { console.log('goto', e.message.split('\n')[0]); }
    // trigger lazy images
    if (full) { await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); }); }
    await page.waitForTimeout(wait);
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.screenshot({ path: `${out}-${w}.png`, fullPage: full });
    console.log(`${out}-${w}.png`, 'h=' + h);
    await ctx.close();
  }
  await browser.close();
})();
