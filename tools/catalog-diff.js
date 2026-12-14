// Change report between two catalogue builds.
//   node tools/catalog-diff.js           -> compares catalog/catalog.json with catalog/snapshots/last-import.json, writes catalog/changes.csv
//   node tools/catalog-diff.js --save    -> after a successful import: stores the current build as the new reference
// Products are matched by handle (stable). Nothing is ever deleted: a product missing from the new build is reported
// as "absent from sources" so the merchant can archive it by hand.
const fs = require('fs'); const path = require('path');
const C = path.join(__dirname, '..', 'catalog'); const SNAP = path.join(C, 'snapshots', 'last-import.json');
const cur = JSON.parse(fs.readFileSync(path.join(C, 'catalog.json'), 'utf8'));
if (process.argv.includes('--save')) { fs.mkdirSync(path.dirname(SNAP), { recursive: true }); fs.copyFileSync(path.join(C, 'catalog.json'), SNAP); console.log('reference saved:', path.relative(process.cwd(), SNAP)); process.exit(0); }
const prev = fs.existsSync(SNAP) ? JSON.parse(fs.readFileSync(SNAP, 'utf8')) : { products: [] };
const sig = (p) => ({ title: p.title, status: p.status, type: p.product_type, images: p.images.length,
  variants: Object.fromEntries(p.variants.map(v => [v.title, `${v.price}/${v.compare_at_price || ''}`])) });
const A = Object.fromEntries(prev.products.map(p => [p.handle, sig(p)])); const B = Object.fromEntries(cur.products.map(p => [p.handle, sig(p)]));
const rows = []; const money = (c) => c ? (c.split('/').map(x => x ? (x / 100).toLocaleString('fr-FR') : '—').join(' / ')) : '';
for (const [h, b] of Object.entries(B)) {
  const a = A[h]; if (!a) { rows.push([h, 'nouveau', b.status, '', '']); continue; }
  for (const k of ['title', 'status', 'type', 'images']) if (a[k] !== b[k]) rows.push([h, 'modifié', k, a[k], b[k]]);
  for (const v of new Set([...Object.keys(a.variants), ...Object.keys(b.variants)])) if (a.variants[v] !== b.variants[v]) rows.push([h, 'modifié', `prix ${v}`, money(a.variants[v]), money(b.variants[v])]);
}
for (const h of Object.keys(A)) if (!B[h]) rows.push([h, 'absent des sources', A[h].status, 'à archiver à la main si voulu', '']);
const esc = (x) => /[",\n]/.test(String(x)) ? `"${String(x).replace(/"/g, '""')}"` : String(x);
fs.writeFileSync(path.join(C, 'changes.csv'), '﻿produit,changement,champ,avant,après\n' + rows.map(r => r.map(esc).join(',')).join('\n') + '\n');
const n = (t) => rows.filter(r => r[1] === t).length;
console.log(`${prev.products.length ? '' : '(first build: no reference yet) '}new ${n('nouveau')}, changes ${n('modifié')}, absent from sources ${n('absent des sources')} -> catalog/changes.csv`);
