// Product media on one white 4:3 presentation ("product discovery" images).
//   node tools/audit-product-images.js   (classifies every image: white / studio-grey / interior)
//   node tools/make-white-images.js [handle ...]
// For every image of an active product classified as a studio photo, writes media/white-<name>.jpg:
//   - backdrop evened to white, furniture tones, texture and shadow untouched (tools/lib-whiten.js);
//   - trimmed to the piece and centred on a 4:3 white canvas (nudged slightly down);
//   - scale set by product type (a chair keeps a chair's presence, a corner sofa a sofa's);
//   - never enlarged beyond the source pixels: a small source gets a proportionally smaller canvas, so
//     the composition is the same and nothing is upscaled into blur.
// Skipped (the original is kept and listed in catalog/white-images.json):
//   - interior photos; - pieces cut by the edge of the source frame; - sources too small (< 640 px canvas).
// Originals in sources/ and media/ are never modified.
const fs = require('fs'); const path = require('path');
const { whiten, place } = require('./lib-whiten');
const ROOT = path.join(__dirname, '..'); const MEDIA = path.join(ROOT, 'media');
const audit = require('../catalog/image-audit.json'); const catalog = require('../catalog/catalog.json');
// share of the canvas covered by the piece's bounding box, by type
const AREA = {
  "Salon d'angle": 0.50, 'Salon en U': 0.50, 'Canapé': 0.46, Lit: 0.50, 'Fauteuil': 0.38, Pouf: 0.28, Chaise: 0.30,
  'Table à manger': 0.42, 'Table basse': 0.36, "Table d'appoint": 0.26, 'Table de chevet': 0.27,
  Buffet: 0.42, Console: 0.38, 'Meuble TV': 0.42, 'Bibliothèque': 0.44, Armoire: 0.44, Miroir: 0.34, Luminaire: 0.32,
};
const FULL = { CW: 1600, CH: 1200 }, MIN_CW = 640;
const BASE = { FIT_W: 0.92, FIT_H: 0.84, FLOOR: null };
async function one(p, im, report) {
  const local = (catalog.products.find((x) => x.handle === p.handle).images.find((i) => require('./preview/drops.js').mediaSrc(i.src, i.local).endsWith(im.src)) || {}).local;
  const m = im.src.match(/^misofa-image(\d+)\.jpg$/);
  const src = m ? path.join(ROOT, 'sources/sheet/x/xl/media/image' + m[1] + '.png') : local && path.join(ROOT, local);
  if (!src || !fs.existsSync(src)) return report.push({ handle: p.handle, src: im.src, skipped: 'source missing' });
  const w = await whiten(src);
  const cut = Object.entries(w.touches).filter(([k, v]) => v && k !== 'top').map(([k]) => k);
  if (cut.length) return report.push({ handle: p.handle, src: im.src, skipped: 'piece touches the frame: ' + cut.join(',') });
  const area = AREA[p.type] || 0.32;
  // scale needed on the full canvas; if it would enlarge the source, shrink the canvas instead
  const need = Math.min(FULL.CW * BASE.FIT_W / w.bw, FULL.CH * BASE.FIT_H / w.bh, Math.sqrt(area * FULL.CW * FULL.CH / (w.bw * w.bh)));
  const k = Math.min(1, 1 / need); const CW = Math.round(FULL.CW * k / 4) * 4, CH = CW * 3 / 4;
  if (CW < MIN_CW) return report.push({ handle: p.handle, src: im.src, skipped: `source too small (${w.W}x${w.H}, would need a ${CW}px canvas)` });
  const r = await place(w, { CW, CH, ...BASE, AREA: area, MAX_UP: 1 });
  const name = 'white-' + im.src; fs.writeFileSync(path.join(MEDIA, name), r.buf);
  report.push({ handle: p.handle, src: im.src, white: name, canvas: CW + 'x' + CH, backdrop: w.backdrop.join(','), scale: +r.scale.toFixed(2) });
}
(async () => {
  const only = process.argv.slice(2); const report = [];
  for (const p of audit.filter((x) => x.status === 'active' && (!only.length || only.includes(x.handle))))
    for (const im of p.images) {
      if (!im.kind || im.missing) continue;
      if (im.kind === 'interior') { report.push({ handle: p.handle, src: im.src, skipped: 'interior photo' }); continue; }
      await one(p, im, report);
    }
  const file = path.join(ROOT, 'catalog/white-images.json');
  const prev = only.length && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).filter((r) => !only.includes(r.handle)) : [];
  fs.writeFileSync(file, JSON.stringify(prev.concat(report), null, 1));
  const made = report.filter((r) => r.white).length, sk = {};
  report.filter((r) => r.skipped).forEach((r) => { const k = r.skipped.split(/[(:]/)[0].trim(); sk[k] = (sk[k] || 0) + 1; });
  console.log(`${made} white images; skipped:`, sk);
})();
