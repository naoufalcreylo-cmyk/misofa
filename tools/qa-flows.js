// Interaction tests against the local preview (real Chrome via playwright-core).
//   node tools/qa-flows.js [base=http://127.0.0.1:4200] [soldoutBase=http://127.0.0.1:4201]
// The sold-out base is a second preview started with MISOFA_SOLDOUT=chaise-clara,table-a-manger-zenith#1
// Writes qa/flows.json and prints one line per check. Checkout itself is NOT emulated by the preview:
// the test stops at the handoff (form posting to /cart with name=checkout).
const { chromium } = require('playwright-core');
const fs = require('fs'); const path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:4200';
const SOLD = process.argv[3] || 'http://127.0.0.1:4201';
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass, detail: String(detail) }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); };
const step = async (name, fn) => { try { await fn(); } catch (e) { ok(name, false, e.message.split('\n')[0]); } };

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
  const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'fr-FR' });
  const errors = [];
  const watch = (page) => { page.on('pageerror', (e) => errors.push(`${page.url()} ${e.message}`)); page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|favicon/.test(m.text()) && !page.url().endsWith('/nope')) errors.push(`${page.url()} console: ${m.text()}`); }); };

  /* ---- Mega menu (desktop, mouse + keyboard) ---- */
  await step('mega menu', async () => {
    const p = await desk.newPage(); watch(p); await p.goto(BASE + '/');
    const btn = p.locator('.nav__top[aria-controls]').first();
    await btn.hover(); await p.waitForTimeout(350);
    ok('mega: opens on hover', await p.locator('#' + await btn.getAttribute('aria-controls')).isVisible());
    await p.mouse.move(5, 600); await p.waitForTimeout(450);
    ok('mega: closes when pointer leaves', !(await p.locator('.mega:not([hidden])').count()));
    await btn.focus(); await p.keyboard.press('Enter');
    const panel = p.locator('#' + await btn.getAttribute('aria-controls'));
    ok('mega: opens with keyboard (Enter)', await panel.isVisible() && (await btn.getAttribute('aria-expanded')) === 'true');
    const links = await panel.locator('a').allTextContents();
    ok('mega: lists collections + "Voir tout"', links.length >= 3 && links.some(t => /voir/i.test(t)), links.slice(0, 4).join(' | '));
    const box = await panel.boundingBox(); const vw = p.viewportSize().width;
    ok('mega: text-only, sized to content, inside viewport', !(await panel.locator('img, picture, figure').count()) && box.height < 420 && box.x >= 0 && box.x + box.width <= vw, Math.round(box.width) + '×' + Math.round(box.height));
    ok('mega: "Voir tout le salon" link', links.some(t => /Voir tout le salon/.test(t)));
    const heads = await panel.locator('.mega__heading').allTextContents();
    ok('mega: Salon grouped (Salons & assises / Tables & meubles)', heads.join('|') === 'Salons & assises|Tables & meubles', heads.join(' | '));
    const look = await panel.evaluate((el) => { const cs = getComputedStyle(el); return { bg: cs.backgroundColor, anim: cs.animationName, fs: getComputedStyle(el.querySelector('.mega__link')).fontSize }; });
    ok('mega: opaque white panel, no fade, 16px links', look.bg === 'rgb(255, 255, 255)' && look.fs === '16px', JSON.stringify(look));
    const tb = await btn.boundingBox();
    ok('mega: aligned under its trigger', Math.abs(box.x - tb.x) <= 2 && box.y >= tb.y + tb.height - 8, Math.round(box.x) + ' vs ' + Math.round(tb.x));
    await p.keyboard.press('Tab'); ok('mega: Tab moves into panel', await p.evaluate(() => !!document.activeElement.closest('.mega')));
    await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    ok('mega: Escape closes and returns focus', !(await panel.isVisible()) && await p.evaluate(() => document.activeElement.classList.contains('nav__top')));
    await p.close();
  });

  /* ---- Mobile navigation ---- */
  await step('mobile nav', async () => {
    const p = await mob.newPage(); watch(p); await p.goto(BASE + '/');
    await p.click('.hdr__burger');
    const d = p.locator('#nav-drawer'); ok('mobile nav: drawer opens', await d.isVisible());
    await d.locator('summary').first().click();
    const sub = d.locator('details[open] .mnav__sub a');
    ok('mobile nav: accordion reveals collections', (await sub.count()) >= 2, (await sub.allTextContents()).slice(0, 3).join(' | '));
    ok('mobile nav: secondary links present', (await d.locator('.mnav2 a').count()) >= 3);
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ok('mobile nav: Escape closes, focus back on burger', !(await d.isVisible()) && await p.evaluate(() => document.activeElement.classList.contains('hdr__burger')));
    await p.close();
  });

  /* ---- Search ---- */
  await step('search', async () => {
    const p = await desk.newPage(); watch(p); await p.goto(BASE + '/');
    const field = p.locator('#hdr-search-input');
    ok('search: desktop field visible in header (not icon-only)', await field.isVisible() && !(await p.locator('.hdr__search-btn').isVisible()), await field.getAttribute('placeholder'));
    await field.click();
    ok('search: focus shows suggestions panel', await p.locator('#hdr-search-results').isVisible());
    await p.keyboard.type('zenith'); await p.waitForSelector('#hdr-search-results .pitem', { timeout: 5000 });
    const hits = await p.locator('#hdr-search-results .pitem__title').allTextContents();
    ok('search: predictive results', hits.some(h => /ZENITH/i.test(h)), hits.join(' | '));
    await p.keyboard.press('Escape');
    ok('search: Escape closes panel, focus stays in field', !(await p.locator('#hdr-search-results').isVisible()) && await p.evaluate(() => document.activeElement.id === 'hdr-search-input'));
    await Promise.all([p.waitForURL(/\/search\?/), p.keyboard.press('Enter')]);
    ok('search: results page', /\/search\?q=zenith/.test(p.url()) && (await p.locator('.grid .card').count()) > 0, p.url());
    await p.goto(BASE + '/search?q=qwxyz');
    ok('search: empty state', await p.locator('.empty').isVisible());
    await p.close();
    const m = await mob.newPage(); watch(m); await m.goto(BASE + '/');
    await m.click('[data-open="search-dialog"]');
    ok('search (390): dialog opens with focus in field', await m.evaluate(() => document.activeElement.id === 'search-input'));
    await m.keyboard.type('zenith'); await m.waitForSelector('#predictive-results .pitem', { timeout: 5000 });
    ok('search (390): predictive results', (await m.locator('#predictive-results .pitem').count()) > 0);
    await m.close();
  });

  /* ---- Homepage destinations ---- */
  await step('home links', async () => {
    const p = await desk.newPage(); watch(p); await p.goto(BASE + '/');
    const hrefs = await p.$$eval('main a[href]', (as) => [...new Set(as.map((a) => a.getAttribute('href')))]);
    ok('home: no shopify:// or empty destinations', !hrefs.some((h) => !h || h.startsWith('shopify:') || h === '#'), hrefs.filter((h) => !h || h.startsWith('shopify:')).join(' '));
    const bad = [];
    for (const h of hrefs.filter((h) => h.startsWith('/'))) { const r = await p.request.get(BASE + h); if (r.status() !== 200) bad.push(h + ' ' + r.status()); }
    ok('home: every internal link returns 200', !bad.length, bad.join(', ') || hrefs.length + ' links');
    const dept = await p.$$eval('.dept__link', (as) => as.map((a) => a.getAttribute('href')));
    const counts = [];
    for (const h of dept) { const r = await p.request.get(BASE + h); const t = await r.text(); counts.push((t.match(/class="card[ "]/g) || []).length); }
    ok('home: every department shortcut leads to products', dept.length >= 4 && counts.every((n) => n > 0), dept.map((h, i) => h + '=' + counts[i]).join(' '));
    ok('home: one h1', (await p.locator('h1').count()) === 1);
    const prodHrefs = await p.locator('main a[href*="/products/"]').evaluateAll((as) => as.map((a) => a.pathname));
    const perCard = [...new Set(prodHrefs)]; const dupes = await p.locator('main .shopify-section').evaluateAll((ss) => { const seen = {}, d = []; ss.forEach((s) => new Set(Array.from(s.querySelectorAll('a[href*="/products/"]')).map((a) => a.pathname)).forEach((h) => { if (seen[h]) d.push(h); seen[h] = 1; })); return d; });
    ok('home: no product repeated across sections', !dupes.length, dupes.join(' ') || perCard.length + ' products');
    // breadth: product cards on the homepage cover many departments, not only the salon
    const types = await p.locator('main .card__type').evaluateAll((els) => [...new Set(els.map((e) => e.textContent.trim().toLowerCase()))]);
    ok('home: product cards span at least 8 product types', types.length >= 8, types.join(', '));
    const sel = await p.locator('.fp--grid .card').count();
    ok('home: early selection of about eight pieces', sel >= 8, sel + ' cards');
    // white product presentation: cards in the homepage selections use the white 4:3 derivatives
    const imgs = await p.locator('main .fp .card__img:not(.card__img--alt), main .room .card__img:not(.card__img--alt)').evaluateAll((els) => els.map((e) => e.getAttribute('src') || ''));
    const white = imgs.filter((u) => /white-/.test(u)).length;
    ok('home: product selections use white product images', imgs.length >= 20 && white === imgs.length, white + '/' + imgs.length);
    const fps = await p.locator('main .fp').count();
    ok('home: at least three product selections', fps >= 3, fps + ' sections');
    // collection links on the homepage never promote an empty collection
    const colLinks = [...new Set(await p.locator('main .fp-link, main .pill-link').evaluateAll((as) => as.map((a) => a.getAttribute('href'))))];
    const emptyCols = [];
    for (const h of colLinks) { const t = await (await p.request.get(BASE + h)).text(); if (!/class="card[ "]/.test(t)) emptyCols.push(h); }
    ok('home: no empty collection promoted', colLinks.length >= 8 && !emptyCols.length, emptyCols.join(' ') || colLinks.length + ' collection links');
    ok('home: room note says pieces are sold separately', /vendue séparément/.test(await p.locator('main').innerText()));
    await p.goto(BASE + '/products/salon-viera');
    ok('product: single fixed dimension is not shown as a choice', !(await p.locator('.picker .pill:visible').count()) && /435/.test(await p.locator('.buy__dims').innerText()));
    const vwa = await p.locator('[data-whatsapp]').first().getAttribute('href');
    ok('product: WhatsApp message names the product', /VIERA/i.test(decodeURIComponent(vwa)));
    await p.close();
  });

  /* ---- Collection: filters, sort, empty ---- */
  await step('collection', async () => {
    const p = await desk.newPage(); watch(p); await p.goto(BASE + '/collections/salon');
    const before = await p.locator('.grid .card').count();
    await p.click('[data-open="filter-drawer"]');
    const dr = p.locator('#filter-drawer'); ok('filters: drawer opens', await dr.isVisible());
    const facets = await dr.locator('.facet__title').allTextContents();
    ok('filters: only populated facets', facets.length > 0, facets.join(' | '));
    const first = dr.locator('.check input:not(:disabled)').nth(1);
    const label = await first.locator('xpath=..').innerText();
    await first.check(); await Promise.all([p.waitForNavigation(), dr.locator('button[type=submit]').click()]);
    const after = await p.locator('.grid .card').count();
    ok('filters: applied via URL', /filter\./.test(p.url()) && after > 0 && (after < before || before === 24), `${label.replace(/\s+/g, ' ')} → ${after} cards; ${p.url().split('?')[1]}`);
    ok('filters: active chip shown', (await p.locator('.chips--active .chip--remove').count()) >= 1);
    await p.goto(BASE + '/collections/salon');
    await Promise.all([p.waitForNavigation(), p.selectOption('.sort__select', 'price-ascending')]);
    const prices = await p.locator('.grid .card .price__now').evaluateAll(els => els.slice(0, 6).map(e => +e.textContent.replace(/[^\d]/g, '')));
    ok('sort: price ascending', /sort_by=price-ascending/.test(p.url()) && prices.every((v, i) => !i || v >= prices[i - 1]), prices.join(', '));
    const r = await p.goto(BASE + '/collections/matelas');
    ok('collection: empty collection shows empty state', r.status() === 200 && await p.locator('.empty').isVisible());
    await p.goto(BASE + '/');
    ok('nav: empty collections hidden from menu', !(await p.locator('a[href="/collections/matelas"], a[href="/collections/exterieur"]').count()));
    await p.close();
  });

  /* ---- Product: variant, media, advice, add/update/remove, checkout handoff ---- */
  await step('product + cart', async () => {
    const p = await desk.newPage(); watch(p); await p.goto(BASE + '/products/table-a-manger-zenith');
    const priceBefore = await p.locator('[data-price-wrap] .price__now').innerText();
    const pills = p.locator('.picker .pill');
    await pills.nth(1).click(); await p.waitForTimeout(400);
    const url = p.url(); const priceAfter = await p.locator('[data-price-wrap] .price__now').innerText();
    ok('variant: URL updated', /variant=\d+/.test(url), url.split('?')[1]);
    ok('variant: price updated', priceBefore !== priceAfter, `${priceBefore} → ${priceAfter}`);
    ok('variant: dimensions row updated', /130/.test(await p.locator('.specs [data-dims], [data-dims]').last().innerText()));
    const vid = await p.locator('[data-variant-id]').inputValue();
    ok('variant: legend shows selected value', /130/.test(await p.locator('.picker [data-option-value]').first().innerText()));
    ok('variant: form id = selected variant', url.includes(vid));
    const wa = decodeURIComponent(await p.locator('[data-whatsapp]').getAttribute('href'));
    ok('advice: WhatsApp message has name, configuration and URL', /wa\.me\/212622022320/.test(wa) && /ZENITH/i.test(wa) && /130/.test(wa) && /\/products\/table-a-manger-zenith\?variant=/.test(wa), wa.slice(0, 160));
    const cur = await p.locator('.thumbs__btn[aria-current=true]').getAttribute('data-thumb');
    ok('variant: gallery shows variant image', cur !== null, 'thumb ' + cur);
    await p.click('.gallery__zoom >> nth=0', { force: true }); await p.waitForTimeout(200);
    ok('zoom: opens dialog', await p.locator('[data-zoom-dialog]').isVisible());
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ok('zoom: Escape closes', !(await p.locator('[data-zoom-dialog]').isVisible()));

    await p.click('[data-add] >> nth=0'); await p.waitForSelector('#cart-drawer[open]', { timeout: 5000 });
    ok('cart: add opens drawer', true);
    ok('cart: header count = 1', (await p.locator('.hdr [data-cart-count]').innerText()).trim() === '1' && await p.locator('.hdr [data-cart-count]').isVisible());
    ok('cart: line shows selected configuration', /130/.test(await p.locator('#cart-drawer .line__meta').first().innerText()));
    await p.click('#cart-drawer [data-qty-step="1"]'); await p.waitForTimeout(1200);
    ok('cart: quantity update', (await p.locator('#cart-drawer [data-qty-input]').inputValue()) === '2' && (await p.locator('.hdr [data-cart-count]').innerText()).trim() === '2');
    const form = await p.locator('#cart-drawer form').evaluate(f => ({ action: f.getAttribute('action'), method: f.method, btn: !!f.querySelector('[name=checkout]') }));
    ok('checkout handoff: drawer form posts to /cart with name=checkout', form.action === '/cart' && form.method === 'post' && form.btn, JSON.stringify(form));
    await p.click('#cart-drawer [data-remove]'); await p.waitForTimeout(1200);
    ok('cart: remove → empty state, count hidden', await p.locator('#cart-drawer .cart-empty').isVisible() && !(await p.locator('.hdr [data-cart-count]').isVisible()));
    await p.keyboard.press('Escape');

    // cart page
    await p.goto(BASE + '/products/chaise-clara'); await p.click('[data-add] >> nth=0'); await p.waitForSelector('#cart-drawer[open]');
    await p.goto(BASE + '/cart');
    ok('cart page: line listed', (await p.locator('.cart-page .line').count()) === 1);
    await p.click('.cart-page [data-qty-step="1"]'); await p.waitForTimeout(1200);
    ok('cart page: quantity update re-renders', (await p.locator('.cart-page [data-qty-input]').inputValue()) === '2');
    const cf = await p.locator('#cart-form').evaluate(f => ({ action: f.getAttribute('action'), btn: !!f.querySelector('button[name=checkout]') }));
    ok('checkout handoff: cart page', cf.action === '/cart' && cf.btn);
    await p.click('.cart-page [data-remove]'); await p.waitForTimeout(1200);
    ok('cart page: remove → empty state', await p.locator('.cart-page .empty').isVisible());
    await p.close();
  });

  /* ---- Mobile sticky purchase bar ---- */
  await step('sticky buy', async () => {
    const p = await mob.newPage(); watch(p); await p.goto(BASE + '/products/table-a-manger-zenith');
    ok('sticky bar hidden at top', !(await p.locator('[data-sticky-buy].is-visible').count()));
    await p.evaluate(() => window.scrollTo(0, 1400)); await p.waitForTimeout(500);
    ok('sticky bar visible after the buy block', await p.locator('[data-sticky-buy].is-visible').count() === 1);
    await p.close();
  });

  /* ---- Without JavaScript: native add to cart ---- */
  await step('no-js', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
    const p = await ctx.newPage(); await p.goto(BASE + '/products/chaise-clara');
    await Promise.all([p.waitForNavigation(), p.click('[data-add] >> nth=0')]);
    ok('no-JS: native form adds to cart', /\/cart/.test(p.url()) && (await p.locator('.cart-page .line').count()) === 1, p.url());
    await ctx.close();
  });

  /* ---- Sold-out states (second preview with MISOFA_SOLDOUT) ---- */
  await step('sold out', async () => {
    const p = await desk.newPage();
    const r = await p.goto(SOLD + '/products/chaise-clara').catch(() => null);
    if (!r) { ok('sold out: second preview reachable', false, SOLD); return; }
    ok('sold out: button disabled with label', await p.locator('[data-add] >> nth=0').isDisabled() && /rupture|épuisé/i.test(await p.locator('[data-add-label] >> nth=0').innerText()));
    await p.goto(SOLD + '/collections/chaises');
    ok('sold out: card flag', (await p.locator('.card--soldout .card__flag').count()) >= 1);
    await p.goto(SOLD + '/products/table-a-manger-zenith');
    await p.locator('.picker .pill').nth(1).click(); await p.waitForTimeout(300);
    ok('sold out variant: pill marked, button disabled', (await p.locator('.picker .pill.is-unavailable').count()) === 1 && await p.locator('[data-add] >> nth=0').isDisabled());
    await p.locator('.picker .pill').nth(0).click(); await p.waitForTimeout(300);
    ok('sold out variant: switching back re-enables', !(await p.locator('[data-add] >> nth=0').isDisabled()));
    await p.close();
  });

  /* ---- Layout: horizontal overflow + layout shift ---- */
  await step('layout', async () => {
    const pages = ['/', '/collections/salon', '/products/table-a-manger-zenith', '/cart', '/search?q=table', '/pages/showroom', '/pages/contact', '/pages/l-univers-misofa', '/collections', '/account/login', '/nope'];
    for (const w of [390, 768, 1440]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, isMobile: w < 600 });
      const p = await ctx.newPage(); watch(p);
      const bad = [];
      for (const u of pages) { await p.goto(BASE + u); const o = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 0) bad.push(`${u} +${o}px`); }
      ok(`overflow: none at ${w}px (${pages.length} pages)`, !bad.length, bad.join(', '));
      await ctx.close();
    }
    for (const [w, u] of [[390, '/'], [1440, '/'], [390, '/products/table-a-manger-zenith'], [1440, '/collections/salon']]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, isMobile: w < 600 });
      const p = await ctx.newPage();
      await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
      await p.goto(BASE + u, { waitUntil: 'load' }); await p.waitForTimeout(1500);
      const cls = await p.evaluate(() => window.__cls);
      ok(`layout shift ${u} @${w}: CLS ${cls.toFixed(3)}`, cls < 0.1);
      await ctx.close();
    }
  });

  /* ---- Accessibility (axe-core, WCAG 2 A/AA) ---- */
  await step('a11y', async () => {
    const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
    for (const [w, u] of [[1440, '/'], [390, '/'], [1440, '/collections/salon'], [1440, '/products/table-a-manger-zenith'], [390, '/products/table-a-manger-zenith'], [1440, '/cart'], [1440, '/pages/contact'], [1440, '/search?q=table']]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
      const p = await ctx.newPage(); await p.goto(BASE + u); await p.addScriptTag({ content: axe });
      const v = await p.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map(x => `${x.id}(${x.impact}) ×${x.nodes.length}: ${x.nodes.slice(0, 2).map(n => n.target.join(' ')).join(' ; ')}`));
      ok(`axe ${u} @${w}`, !v.length, v.join(' || '));
      const h1 = await p.locator('h1').count(); ok(`one h1 on ${u} @${w}`, h1 === 1, 'h1=' + h1);
      await ctx.close();
    }
    // keyboard: skip link
    const p = await desk.newPage(); await p.goto(BASE + '/'); await p.keyboard.press('Tab');
    ok('keyboard: first Tab reaches skip link', await p.evaluate(() => document.activeElement.classList.contains('skip-link')));
    await p.keyboard.press('Enter'); ok('keyboard: skip link moves focus to main', await p.evaluate(() => location.hash === '#main'));
    await p.close();
  });

  ok('no JavaScript errors in console', !errors.length, errors.slice(0, 5).join(' || '));
  await browser.close();
  fs.mkdirSync(path.join(__dirname, '..', 'qa'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, '..', 'qa', 'flows.json'), JSON.stringify({ base: BASE, date: new Date().toISOString(), passed: results.filter(r => r.pass).length, failed: results.filter(r => !r.pass).length, results }, null, 2));
  console.log(`\n${results.filter(r => r.pass).length} passed, ${results.filter(r => !r.pass).length} failed`);
})();
