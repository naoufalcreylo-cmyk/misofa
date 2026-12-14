// Optimized derivatives of every catalogue image (originals untouched).
//   node tools/make-derivatives.js [--force]  ->  media/<name>.jpg  (max 1600px, JPEG q82 progressive, sRGB, alpha flattened on white)
// Names: sheet photo  -> misofa-<imageNN>.jpg (name used in the CSV with the Shopify Files base URL)
//        site photo   -> site-<wooId>_<index>.jpg
// Sheet photos come in every proportion (0.6 to 2.3) on their own studio backdrop. They are brought to a common 4:3
// canvas by repeating their outermost pixel rows/columns (the backdrop) — product pixels are never resized, cropped
// or retouched, nothing is upscaled. When the repeated edge is not a plain backdrop (product touching the edge, rug, pattern),
// the image keeps its original proportions and is listed in media/canvas-review.csv.
const sharp = require('sharp'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..'); const OUT = path.join(ROOT, 'media'); fs.mkdirSync(OUT, { recursive: true });
const FORCE = process.argv.includes('--force');
const RATIO = 4 / 3;
const ROUGH_MAX = +(process.env.ROUGH_MAX || 2.5);
const cat = require('../catalog/catalog.json');
const jobs = new Map();
for (const p of cat.products) for (const im of p.images) {
  const sheet = im.src.startsWith('sheet/');
  const name = sheet ? 'misofa-' + path.basename(im.local).replace(/\.\w+$/, '.jpg') : 'site-' + path.basename(im.local);
  if (fs.existsSync(path.join(ROOT, im.local))) jobs.set(name, { src: im.local, sheet });
}
async function edgeRoughness(buf, side) {
  // mean absolute step between neighbouring pixels along the strip that will be repeated.
  // A studio backdrop (flat or smooth gradient) scores ~0-2; a rug, a wall pattern or the product itself scores higher.
  const m = await sharp(buf).metadata();
  const regs = side === 'x' ? [{ left: 0, top: 0, width: 1, height: m.height }, { left: m.width - 1, top: 0, width: 1, height: m.height }]
    : [{ left: 0, top: 0, width: m.width, height: 1 }, { left: 0, top: m.height - 1, width: m.width, height: 1 }];
  let worst = 0;
  for (const reg of regs) {
    const px = await sharp(buf).extract(reg).greyscale().raw().toBuffer();
    let sum = 0; for (let i = 1; i < px.length; i++) sum += Math.abs(px[i] - px[i - 1]);
    worst = Math.max(worst, sum / (px.length - 1));
  }
  return worst;
}
(async () => { let done = 0, skipped = 0, bytes = 0; const review = []; const list = [...jobs];
  const work = async ([name, job]) => { const o = path.join(OUT, name); if (fs.existsSync(o) && !FORCE) { skipped++; return; }
    let buf = await sharp(path.join(ROOT, job.src)).rotate().flatten({ background: '#ffffff' }).resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).toColorspace('srgb').toBuffer();
    if (job.sheet) {
      const m = await sharp(buf).metadata(); const r = m.width / m.height;
      if (Math.abs(r - RATIO) > 0.02) {
        const ext = { top: 0, bottom: 0, left: 0, right: 0 };
        let side;
        if (r < RATIO) { const nw = Math.round(m.height * RATIO); ext.left = Math.floor((nw - m.width) / 2); ext.right = nw - m.width - ext.left; side = 'x'; }
        else { const nh = Math.round(m.width / RATIO); ext.top = Math.floor((nh - m.height) / 2); ext.bottom = nh - m.height - ext.top; side = 'y'; }
        const rough = await edgeRoughness(buf, side);
        if (rough > ROUGH_MAX) review.push([name, job.src, r.toFixed(2), rough.toFixed(2), 'kept original ratio']);
        else {
          buf = await sharp(buf).extend({ ...ext, extendWith: 'copy' }).toBuffer();
          buf = await sharp(buf).resize(1600, 1200, { fit: 'inside', withoutEnlargement: true }).toBuffer();
        }
      }
    }
    await sharp(buf).jpeg({ quality: 82, progressive: true, mozjpeg: true }).toFile(o);
    bytes += fs.statSync(o).size; done++; };
  for (let i = 0; i < list.length; i += 8) await Promise.all(list.slice(i, i + 8).map(work));
  if (done) fs.writeFileSync(path.join(OUT, 'canvas-review.csv'), 'file,source,original_ratio,edge_roughness,decision\n' + review.map(r => r.join(',')).join('\n') + '\n');
  console.log(`derivatives: ${done} new, ${skipped} existing, ${(bytes / 1e6).toFixed(1)} MB new; ${review.length} sheet images to review (media/canvas-review.csv)`); })();
