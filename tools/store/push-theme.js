// Push the whole theme folder to a theme of the live store (never the published one unless --allow-main is given).
// JSON templates/sections get preview handles mapped to store handles (handle-map.json). Binary assets are sent as attachments.
// usage: SHOPIFY_ADMIN_TOKEN=... node tools/store/push-theme.js --theme=<id> [--only=path,path] [--dry]
const fs = require('fs'), path = require('path');
const MAP = require('./handle-map.json');
const THEME_DIR = path.join(__dirname, '../../theme');
const TOKEN = process.env.SHOPIFY_ADMIN_TOKEN;
const arg = (k) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=').slice(1).join('=');
const THEME = arg('theme'), DRY = process.argv.includes('--dry'), ONLY = arg('only') ? arg('only').split(',') : null;
if (!THEME) { console.error('missing --theme=<id>'); process.exit(1); }
const mapStr = s => {
  let m;
  if ((m = s.match(/^shopify:\/\/products\/(.+)$/)) && MAP.products[m[1]]) return 'shopify://products/' + MAP.products[m[1]];
  if ((m = s.match(/^shopify:\/\/collections\/(.+)$/)) && MAP.collections[m[1]]) return 'shopify://collections/' + MAP.collections[m[1]];
  if ((m = s.match(/^\/collections\/([^?#/]+)(.*)$/)) && MAP.collections[m[1]]) return '/collections/' + MAP.collections[m[1]] + m[2];
  if ((m = s.match(/^\/products\/([^?#/]+)(.*)$/)) && MAP.products[m[1]]) return '/products/' + MAP.products[m[1]] + m[2];
  return MAP.products[s] || MAP.collections[s] || s;
};
const walk = o => Array.isArray(o) ? o.map(walk) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, walk(v)])) : typeof o === 'string' ? mapStr(o) : o;
const files = [];
for (const d of ['layout', 'sections', 'snippets', 'templates', 'templates/customers', 'locales', 'config', 'assets'])
  for (const f of fs.readdirSync(path.join(THEME_DIR, d), { withFileTypes: true })) if (f.isFile()) files.push(d + '/' + f.name);
// layouts and config first (sections reference them), templates last (they reference sections)
const rank = k => k.startsWith('config/settings_schema') ? 0 : k.startsWith('assets/') ? 1 : k.startsWith('snippets/') ? 2 : k.startsWith('sections/') && k.endsWith('.liquid') ? 3 : k.startsWith('layout/') ? 4 : k.startsWith('locales/') ? 5 : k.startsWith('sections/') ? 6 : 7;
files.sort((a, b) => rank(a) - rank(b));
(async () => {
  const api = (p, opt = {}) => fetch(`https://${MAP.store}/admin/api/2026-10/${p}`, { ...opt, headers: { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' } }).then(r => r.json());
  const themes = (await api('themes.json')).themes;
  const t = themes.find(x => String(x.id) === String(THEME));
  if (!t) throw new Error('theme not found ' + THEME);
  if (t.role === 'main' && !process.argv.includes('--allow-main')) throw new Error('refusing to push to the published theme without --allow-main');
  console.log('target', t.id, t.name, t.role);
  let ok = 0, fail = 0;
  for (const key of files) {
    if (ONLY && !ONLY.includes(key)) continue;
    const abs = path.join(THEME_DIR, key);
    let asset;
    if (/\.(png|jpg|jpeg|gif|webp|woff2?|ico)$/i.test(key)) asset = { key, attachment: fs.readFileSync(abs).toString('base64') };
    else if (key.endsWith('.json') && (key.startsWith('templates/') || key.startsWith('sections/'))) asset = { key, value: JSON.stringify(walk(JSON.parse(fs.readFileSync(abs, 'utf8'))), null, 2) };
    else asset = { key, value: fs.readFileSync(abs, 'utf8') };
    if (DRY) { console.log('dry', key); continue; }
    const r = await api(`themes/${t.id}/assets.json`, { method: 'PUT', body: JSON.stringify({ asset }) });
    if (r.asset) ok++; else { fail++; console.log('FAIL', key, JSON.stringify(r.errors || r).slice(0, 400)); }
    await new Promise(r => setTimeout(r, 300));
  }
  console.log('pushed', ok, 'failed', fail);
})().catch(e => { console.error(e.message); process.exit(1); });
