// Read the client workbook export (unzipped XLSX) into normalized source rows.
// Usage: node tools/read-workbook.js sources/sheet/x sources/sheet/anchors.json catalog/source-rows.json
// - Header detection by label (PHOTO / NOM DU MODÉLE / DIMENSIONS / PRIX INITIAL / PRIX PROMO / REMISE)
// - Spacer rows (no model name) are ignored.
// - Source id = "<sheet>!R<row>" plus a content fingerprint, so re-ordering in the sheet is detectable.
const fs = require('fs'), path = require('path');
const [dir, anchorsFile, out] = process.argv.slice(2);
const rd = p => fs.readFileSync(path.join(dir, p), 'utf8');
const dec = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'");
const shared = [...rd('xl/sharedStrings.xml').matchAll(/<si>([\s\S]*?)<\/si>/g)]
  .map(m => dec([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(t => t[1]).join('')));
const names = [...rd('xl/workbook.xml').matchAll(/<sheet [^>]*name="([^"]+)"/g)].map(m => m[1]);
const anchors = JSON.parse(fs.readFileSync(anchorsFile, 'utf8'));
const colIdx = ref => [...ref.replace(/\d+/g, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
const KEYS = { 'PHOTO': 'photo', 'NOM DU MODÉLE': 'name', 'NOM DU MODELE': 'name', 'DIMENSIONS': 'dimensions', 'PRIX INITIAL': 'price_initial', 'PRIX PROMO': 'price_promo', 'REMISE': 'discount' };
const rows = [];
names.forEach((sheet, i) => {
  const xml = rd(`xl/worksheets/sheet${i + 1}.xml`);
  const grid = {};
  for (const c of xml.matchAll(/<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
    const [, col, row, attrs, inner] = c; if (!inner) continue;
    const v = /<v>([\s\S]*?)<\/v>/.exec(inner); const is = /<is>[\s\S]*?<t[^>]*>([\s\S]*?)<\/t>/.exec(inner);
    let val = v ? v[1] : is ? dec(is[1]) : null; if (val == null) continue;
    if (/t="s"/.test(attrs)) val = shared[+val];
    (grid[+row - 1] ||= {})[colIdx(col + row)] = val;
  }
  const header = grid[0] || {}; const map = {};
  for (const [c, label] of Object.entries(header)) { const k = KEYS[String(label).trim().toUpperCase()]; if (k) map[k] = +c; }
  for (const r of Object.keys(grid).map(Number).sort((a, b) => a - b)) {
    if (r === 0) continue;
    const g = grid[r], name = g[map.name];
    if (!name || !String(name).trim()) continue;
    const num = x => x == null || x === '' ? null : Number(x);
    const img = anchors.filter(a => a.sheet === sheet && a.row0 === r && a.col0 === map.photo).map(a => a.image);
    rows.push({
      source_id: `${sheet}!R${r + 1}`, sheet, row: r + 1,
      name_raw: name, name: String(name).replace(/\s+/g, ' ').trim(),
      dimensions_raw: map.dimensions != null ? (g[map.dimensions] ?? null) : null,
      price_initial: num(g[map.price_initial]), price_promo: num(g[map.price_promo]),
      discount_raw: map.discount != null ? (g[map.discount] ?? null) : null,
      sheet_images: img,
    });
  }
});
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(rows, null, 1));
console.log(rows.length, 'rows;', rows.filter(r => !r.sheet_images.length).length, 'without image');
