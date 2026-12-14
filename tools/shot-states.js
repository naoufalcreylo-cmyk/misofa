// Capture interactive states: open dropdowns (desktop) and the mobile menu.
// Usage: node tools/shot-states.js <baseUrl> <outPrefix>
const { chromium } = require('playwright-core');
const [base, out] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });

  // Desktop: open each nav dropdown by hovering
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
  const page = await ctx.newPage();
  await page.goto(base + '/', { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(1200);
  const triggers = await page.$$('header a, header button, header summary');
  const names = [];
  for (const t of triggers) { const txt = (await t.textContent() || '').trim(); if (['Salon', 'Salle à manger', 'Chambre', 'Rangements', 'Décoration'].includes(txt)) names.push(txt); }
  for (const name of [...new Set(names)]) {
    const el = await page.$(`header :text-is("${name}")`);
    if (!el) continue;
    await el.hover();
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${out}-menu-${name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-').toLowerCase()}.png`, clip: { x: 0, y: 0, width: 1440, height: 900 } });
    await page.mouse.move(720, 850);
    await page.waitForTimeout(200);
  }
  await ctx.close();

  // Mobile: home top + open drawer menu + salon accordion
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'fr-FR' });
  const mp = await m.newPage();
  await mp.goto(base + '/', { waitUntil: 'load', timeout: 60000 });
  await mp.waitForTimeout(1200);
  await mp.screenshot({ path: `${out}-m-top.png` });
  const burger = await mp.$('header button[aria-label*="enu"], header summary, header .js-menu-toggle, header button');
  if (burger) { await burger.tap(); await mp.waitForTimeout(600); await mp.screenshot({ path: `${out}-m-menu.png`, fullPage: false }); }
  const salon = await mp.$('#nav-drawer details summary:has-text("Salon")');
  if (salon) { await salon.tap(); await mp.waitForTimeout(500); await mp.screenshot({ path: `${out}-m-menu-salon.png` }); }
  await m.close();
  await browser.close();
})();
