// Classifies each product's images: plain studio backdrop (and its grey level) vs interior photo.
// Writes catalog/image-audit.json. Used to choose card derivatives (tools/make-card-images.js).
const sharp = require('sharp'); const fs = require('fs'); const path = require('path');
const { mediaSrc } = require('./preview/drops.js');
const c = require('../catalog/catalog.json');
async function measure(file) {
  const { data, info } = await sharp(file).flatten({ background: '#ffffff' }).resize(200, 200, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  const m = await sharp(file).metadata();
  const px = []; const W = 200, b = 8;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (y < b || x < b || x >= W - b || (y < W * 0.15)) { const i = (y * W + x) * 3; px.push([data[i], data[i + 1], data[i + 2]]); }
  const lum = px.map(([r, g, bb]) => 0.2126 * r + 0.7152 * g + 0.0722 * bb), chroma = px.map((p) => Math.max(...p) - Math.min(...p));
  const mean = lum.reduce((a, v) => a + v, 0) / lum.length; const sd = Math.sqrt(lum.reduce((a, v) => a + (v - mean) ** 2, 0) / lum.length);
  const sorted = [...lum].sort((a, z) => a - z); const p10 = sorted[Math.floor(sorted.length * 0.1)];
  const chr = chroma.reduce((a, v) => a + v, 0) / chroma.length;
  const kind = p10 > 200 && sd < 14 && chr < 14 ? (mean > 250 ? 'white' : 'studio-grey') : 'interior';
  return { w: m.width, h: m.height, bg: Math.round(mean), sd: +sd.toFixed(1), p10: Math.round(p10), chroma: +chr.toFixed(1), kind };
}
(async () => {
  const out = [];
  for (const p of c.products) {
    const imgs = [];
    for (const im of p.images) {
      const src = mediaSrc(im.src, im.local); const f = src && path.join(__dirname, '..', src);
      if (!f || !fs.existsSync(f)) { imgs.push({ src, missing: true }); continue; }
      imgs.push({ src: path.basename(src), role: im.role, ...(await measure(f)) });
    }
    out.push({ handle: p.handle, type: p.product_type, status: p.status, title: p.title, images: imgs });
  }
  fs.writeFileSync(path.join(__dirname, '..', 'catalog', 'image-audit.json'), JSON.stringify(out, null, 1));
  const first = {}; out.forEach((p) => { const k = p.images[0] ? p.images[0].kind || 'missing' : 'none'; first[k] = (first[k] || 0) + 1; });
  const anyStudio = out.filter((p) => p.images.some((i) => i.kind && i.kind !== 'interior')).length;
  console.log('first image:', first, '| products with at least one studio image:', anyStudio, '/', out.length);
})();
