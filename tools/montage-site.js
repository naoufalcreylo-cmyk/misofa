// Contact sheet of site product images: node tools/montage-site.js <out.jpg> <ids comma|all-furniture> [maxPerProduct]
const sharp = require('sharp'), fs = require('fs'), path = require('path'); const L = require('./lib-catalog');
const site = require('../catalog/site-products.json'); const [out, sel, maxPer = 6] = process.argv.slice(2);
const ids = sel === 'all-furniture' ? site.filter(p => !/accessoire-deco|coussin/.test(p.categories.map(c => c.slug).join())).map(p => p.id) : sel.split(',').map(Number);
const T = 180, H = 205, C = 10; const tiles = [];
for (const id of ids) { const p = site.find(x => x.id === id); p.images.slice(0, +maxPer).forEach((_, i) => tiles.push([`sources/site/thumbs/${id}_${i}.jpg`, `${id}#${i} ${L.dec(p.name)}`])); }
(async () => { const comps = [];
  for (const [i, [f, label]] of tiles.entries()) { const x = (i % C) * T, y = Math.floor(i / C) * H;
    try { comps.push({ input: await sharp(f).resize(T - 6, T - 6, { fit: 'contain', background: '#fff' }).toBuffer(), left: x + 3, top: y + 3 }); } catch (e) {}
    comps.push({ input: Buffer.from(`<svg width="${T}" height="22"><text x="3" y="14" font-family="Arial" font-size="10" fill="#c00">${label.slice(0, 30).replace(/&/g, '&amp;').replace(/'/g, '&apos;')}</text></svg>`), left: x, top: y + T }); }
  await sharp({ create: { width: C * T, height: Math.ceil(tiles.length / C) * H, channels: 3, background: '#fff' } }).composite(comps).jpeg({ quality: 70 }).toFile(out); console.log(out, tiles.length); })();
