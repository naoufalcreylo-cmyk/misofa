// Fills the sheet-photo URLs of the product CSV once the photos are uploaded to Shopify (Content > Files).
//   1. Upload to Shopify Files (keep the file names) every media/ file the CSV names: the sheet photos
//      (misofa-image*.jpg) and the white product images (white-*.jpg, tools/make-white-images.js).
//   2. Copy the URL of one of them, e.g. https://cdn.shopify.com/s/files/1/0123/4567/8901/files/misofa-image10.jpg
//   3. node tools/apply-files-base.js "https://cdn.shopify.com/s/files/1/0123/4567/8901/files/"
//   -> catalog/shopify-products.ready.csv (the source CSV is left untouched; the import uses the .ready file)
// Shopify downloads every Image Src during the import: the URLs must be public (Files CDN URLs are).
// Optional: --check performs a HEAD request on each sheet-photo URL and stops if one is not reachable.
const fs = require('fs'); const path = require('path');
const args = process.argv.slice(2); const base = args.find(a => !a.startsWith('--')); const check = args.includes('--check');
if (!base || !/^https:\/\/.+\/$/.test(base)) { console.error('Usage: node tools/apply-files-base.js "https://cdn.shopify.com/s/files/1/…/files/" [--check]   (https, ending with /)'); process.exit(1); }
const src = path.join(__dirname, '..', 'catalog', 'shopify-products.csv');
const out = path.join(__dirname, '..', 'catalog', 'shopify-products.ready.csv');
const csv = fs.readFileSync(src, 'utf8');
const names = [...new Set([...csv.matchAll(/\{\{FILES_BASE\}\}([\w.-]+)/g)].map(m => m[1]))];
const missing = names.filter(n => !fs.existsSync(path.join(__dirname, '..', 'media', n)));
if (missing.length) { console.error('Not in media/ (run tools/make-derivatives.js):', missing.join(', ')); process.exit(1); }
(async () => {
  if (check) {
    const bad = [];
    for (const n of names) { try { const r = await fetch(base + n, { method: 'HEAD' }); if (!r.ok) bad.push(`${n} ${r.status}`); } catch (e) { bad.push(`${n} ${e.message}`); } }
    if (bad.length) { console.error(`${bad.length} URL(s) not reachable — upload them before importing:\n` + bad.join('\n')); process.exit(1); }
  }
  fs.writeFileSync(out, csv.split('{{FILES_BASE}}').join(base));
  console.log(`${names.length} sheet photos → ${base}…  written ${path.relative(process.cwd(), out)}${check ? ' (all URLs reachable)' : ' (not checked: add --check)'}`);
})();
