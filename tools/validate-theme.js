// Static checks on theme/ (structural subset of Shopify theme-check; run `shopify theme check` too when the CLI is available).
//   node tools/validate-theme.js  ->  prints findings, writes qa/theme-validation.json, exit 1 on errors
const fs = require('fs'); const path = require('path');
const T = path.join(__dirname, '..', 'theme');
const errors = []; const warnings = [];
const rd = (p) => fs.readFileSync(path.join(T, p), 'utf8');
const ls = (d) => fs.existsSync(path.join(T, d)) ? fs.readdirSync(path.join(T, d), { recursive: true }).map(String).filter(f => /\.\w+$/.test(f)).map(f => `${d}/${f.replace(/\\/g, '/')}`) : [];
const json = (p) => { try { return JSON.parse(rd(p)); } catch (e) { errors.push(`${p}: invalid JSON (${e.message})`); return null; } };

// 1. Required structure
for (const f of ['layout/theme.liquid', 'config/settings_schema.json', 'config/settings_data.json', 'locales/fr.default.json', 'templates/index.json', 'templates/product.json', 'templates/collection.json', 'templates/cart.json', 'templates/search.json', 'templates/page.json', 'templates/404.json', 'templates/list-collections.json', 'templates/gift_card.liquid', 'templates/password.json', 'layout/password.liquid'])
  if (!fs.existsSync(path.join(T, f))) errors.push(`missing required file ${f}`);
const allowedDirs = ['assets', 'blocks', 'config', 'layout', 'locales', 'sections', 'snippets', 'templates'];
for (const d of fs.readdirSync(T)) if (!allowedDirs.includes(d)) errors.push(`unexpected top-level entry "${d}" (Shopify rejects it in a theme ZIP)`);

// 2. Section schemas
const schemas = {};
for (const f of ls('sections').filter(f => f.endsWith('.liquid'))) {
  const src = rd(f); const m = src.match(/{%-?\s*schema\s*-?%}([\s\S]*?){%-?\s*endschema\s*-?%}/);
  const name = path.basename(f, '.liquid');
  if (!m) { warnings.push(`${f}: no schema`); continue; }
  try { schemas[name] = JSON.parse(m[1]); } catch (e) { errors.push(`${f}: schema JSON invalid (${e.message})`); continue; }
  const s = schemas[name]; const ids = new Set();
  for (const st of s.settings || []) { if (!st.id) continue; if (ids.has(st.id)) errors.push(`${f}: duplicate setting id ${st.id}`); ids.add(st.id); }
  for (const b of s.blocks || []) { const bid = new Set(); for (const st of b.settings || []) { if (!st.id) continue; if (bid.has(st.id)) errors.push(`${f}: block ${b.type} duplicate setting ${st.id}`); bid.add(st.id); } }
  if ((s.name || '').length > 25) errors.push(`${f}: schema name longer than 25 characters`);
}

// 3. Templates and section groups reference real sections / blocks / settings
const checkSectionData = (where, key, sd) => {
  const sch = schemas[sd.type];
  if (!sch) { errors.push(`${where}: section "${key}" uses unknown type ${sd.type}`); return; }
  const sIds = new Set((sch.settings || []).map(x => x.id));
  for (const k of Object.keys(sd.settings || {})) if (!sIds.has(k)) errors.push(`${where}: ${key}.settings.${k} not in ${sd.type} schema`);
  for (const [bk, b] of Object.entries(sd.blocks || {})) {
    const bs = (sch.blocks || []).find(x => x.type === b.type);
    if (!bs) { errors.push(`${where}: block ${bk} type ${b.type} not in ${sd.type} schema`); continue; }
    const bIds = new Set((bs.settings || []).map(x => x.id));
    for (const k of Object.keys(b.settings || {})) if (!bIds.has(k)) errors.push(`${where}: ${key}.${bk}.settings.${k} not in block ${b.type}`);
  }
  for (const id of sd.block_order || []) if (!(sd.blocks || {})[id]) errors.push(`${where}: block_order has unknown block ${id}`);
};
for (const f of [...ls('templates'), ...ls('sections')].filter(f => f.endsWith('.json'))) {
  const j = json(f); if (!j) continue;
  for (const [k, sd] of Object.entries(j.sections || {})) checkSectionData(f, k, sd);
  for (const k of j.order || []) if (!(j.sections || {})[k]) errors.push(`${f}: order lists unknown section ${k}`);
  if (j.layout && !fs.existsSync(path.join(T, 'layout', j.layout + '.liquid'))) errors.push(`${f}: layout ${j.layout} missing`);
}

// 4. Theme settings
const ss = json('config/settings_schema.json'); const sd = json('config/settings_data.json');
if (ss && sd) {
  const ids = new Set(ss.flatMap(g => (g.settings || []).map(x => x.id)).filter(Boolean));
  for (const k of Object.keys(sd.current || {})) if (!ids.has(k) && typeof sd.current[k] !== 'object') warnings.push(`settings_data: ${k} has no schema setting`);
}

// 5. Liquid references: snippets, sections, assets, translation keys
const fr = json('locales/fr.default.json'); const en = fs.existsSync(path.join(T, 'locales/en.json')) ? json('locales/en.json') : null;
const has = (obj, key) => key.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), obj) !== undefined;
const liquidFiles = [...ls('layout'), ...ls('sections'), ...ls('snippets'), ...ls('templates')].filter(f => f.endsWith('.liquid'));
const usedKeys = new Set();
for (const f of liquidFiles) {
  const src = rd(f);
  for (const m of src.matchAll(/{%-?\s*render\s+'([^']+)'/g)) if (!fs.existsSync(path.join(T, 'snippets', m[1] + '.liquid'))) errors.push(`${f}: render missing snippet ${m[1]}`);
  for (const m of src.matchAll(/{%-?\s*section\s+'([^']+)'/g)) if (!schemas[m[1]] && !fs.existsSync(path.join(T, 'sections', m[1] + '.liquid'))) errors.push(`${f}: section ${m[1]} missing`);
  for (const m of src.matchAll(/{%-?\s*sections\s+'([^']+)'/g)) if (!fs.existsSync(path.join(T, 'sections', m[1] + '.json'))) errors.push(`${f}: section group ${m[1]} missing`);
  for (const m of src.matchAll(/'([\w./-]+\.(?:css|js|png|svg|jpg|woff2))'\s*\|\s*asset_url/g)) if (!fs.existsSync(path.join(T, 'assets', m[1]))) errors.push(`${f}: asset ${m[1]} missing`);
  for (const m of src.matchAll(/'([a-z0-9_]+(?:\.[a-z0-9_]+)+)'\s*\|\s*t\b/g)) { usedKeys.add(m[1]); if (fr && !has(fr, m[1])) errors.push(`${f}: translation key ${m[1]} missing in fr.default.json`); }
  if (/{%-?\s*include\s/.test(src)) errors.push(`${f}: deprecated {% include %}`);
  if (/\|\s*img_url\b/.test(src)) warnings.push(`${f}: deprecated img_url filter`);
  if (/<img(?![^>]*\balt=)/.test(src)) warnings.push(`${f}: <img> without alt`);
  if (/<img(?![^>]*\b(width|height)=)[^>]*src=/.test(src) && !/image_tag/.test(src)) warnings.push(`${f}: <img> without width/height`);
}
// JS-side strings come from window.MISOFA (theme.liquid) — already covered by the scan above.
if (en) for (const k of usedKeys) if (!has(en, k)) warnings.push(`en.json lacks ${k} (falls back to French)`);

// 6. Asset sizes
for (const f of ls('assets')) { const kb = fs.statSync(path.join(T, f)).size / 1024; if (/\.(js|css)$/.test(f) && kb > 100) warnings.push(`${f}: ${kb.toFixed(0)} KB`); }
const kb = (f) => (fs.statSync(path.join(T, f)).size / 1024).toFixed(1) + ' KB';

const report = { date: new Date().toISOString(), files: [...ls('layout'), ...ls('sections'), ...ls('snippets'), ...ls('templates'), ...ls('config'), ...ls('locales'), ...ls('assets')].length, sections: Object.keys(schemas).length, translation_keys_used: usedKeys.size, css: kb('assets/misofa.css'), js: kb('assets/misofa.js'), errors, warnings };
fs.mkdirSync(path.join(__dirname, '..', 'qa'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '..', 'qa', 'theme-validation.json'), JSON.stringify(report, null, 2));
console.log(`files ${report.files}, sections ${report.sections}, translation keys ${report.translation_keys_used}, css ${report.css}, js ${report.js}`);
for (const e of errors) console.log('ERROR  ' + e); for (const w of warnings) console.log('warn   ' + w);
console.log(`${errors.length} errors, ${warnings.length} warnings`);
process.exitCode = errors.length ? 1 : 0;
