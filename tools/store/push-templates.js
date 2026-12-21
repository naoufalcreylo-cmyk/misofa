// Push theme JSON templates to the live store's main theme, with preview handles mapped to store handles.
// usage: SHOPIFY_ADMIN_TOKEN=... node tools/store/push-templates.js [--dry] [templates/index.json ...]
const fs = require('fs'), path = require('path');
const MAP = require('./handle-map.json');
const THEME = path.join(__dirname, '../../theme');
const TOKEN = process.env.SHOPIFY_ADMIN_TOKEN, DRY = process.argv.includes('--dry');
const keys = process.argv.slice(2).filter(a => !a.startsWith('--'));
const files = keys.length ? keys : ['templates/index.json', 'templates/page.showroom.json', 'templates/page.univers.json'];
const mapStr = s => {
  let m;
  if ((m = s.match(/^shopify:\/\/products\/(.+)$/)) && MAP.products[m[1]]) return 'shopify://products/' + MAP.products[m[1]];
  if ((m = s.match(/^shopify:\/\/collections\/(.+)$/)) && MAP.collections[m[1]]) return 'shopify://collections/' + MAP.collections[m[1]];
  if ((m = s.match(/^\/collections\/([^?#/]+)(.*)$/)) && MAP.collections[m[1]]) return '/collections/' + MAP.collections[m[1]] + m[2];
  if ((m = s.match(/^\/products\/([^?#/]+)(.*)$/)) && MAP.products[m[1]]) return '/products/' + MAP.products[m[1]] + m[2];
  return MAP.products[s] || MAP.collections[s] || s;
};
const walk = o => Array.isArray(o) ? o.map(walk) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, walk(v)])) : typeof o === 'string' ? mapStr(o) : o;
(async () => {
  const api = (p, opt = {}) => fetch(`https://${MAP.store}/admin/api/2026-10/${p}`, { ...opt, headers: { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' } }).then(r => r.json());
  const main = (await api('themes.json')).themes.find(t => t.role === 'main');
  console.log('main theme', main.id, main.name);
  for (const f of files) {
    const src = fs.readFileSync(path.join(THEME, f), 'utf8');
    const out = JSON.stringify(walk(JSON.parse(src)), null, 2);
    const changed = out !== JSON.stringify(JSON.parse(src), null, 2);
    if (DRY) { console.log(f, changed ? 'mapped' : 'unchanged'); continue; }
    const r = await api(`themes/${main.id}/assets.json`, { method: 'PUT', body: JSON.stringify({ asset: { key: f, value: out } }) });
    console.log(f, r.asset ? 'pushed' + (changed ? ' (mapped)' : '') : JSON.stringify(r).slice(0, 300));
  }
})();
