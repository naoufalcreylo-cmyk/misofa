// Department shortcut images: one consistent white presentation from mixed studio sources.
//   node tools/make-dept-images.js [name ...]     (defaults to the homepage set)
// For each source in media/ it writes media/dept-<name>.jpg. Originals are never modified.
//  1. Flat-field correction: each row is divided by the backdrop level at that height (medians of a top
//     and a bottom band, interpolated). A grey or graded studio backdrop becomes white, while the furniture keeps its relative
//     tones, texture and shadow. Already-white sources are unchanged (division by 255).
//     Then a highlight roll-off eases near-white pixels (darkest channel above 234) to pure white.
//  2. Trim to the furniture and its shadow (pixels darker than 250 or visibly coloured, ignoring isolated noise).
//  3. Place it on a white 1200x900 canvas: scaled to cover about 42% of the canvas (bounded by 98% x 82%),
//     centred horizontally, standing on a common floor line at 92% of the height. Upscaling capped at 1.25x.
// The script prints, for each image, the backdrop it measured, so the correction can be checked.
const sharp = require('sharp');
const path = require('path');
const MEDIA = path.join(__dirname, '..', 'media');
const DEFAULT = ['misofa-image3', 'site-17875_0', 'misofa-image64', 'misofa-image24', 'site-16195_0', 'misofa-image107',
  'site-17765_0', 'misofa-image49'];
const CW = 1200, CH = 900, FIT_W = 0.98, FIT_H = 0.82, AREA = 0.42, FLOOR = 0.92;

async function one(name) {
  // sheet photos: read the original PNG (the media/ derivative is padded to 4:3 by edge extension)
  const m = name.match(/^misofa-image(\d+)$/);
  const orig = m && path.join(__dirname, '..', 'sources', 'sheet', 'x', 'xl', 'media', 'image' + m[1] + '.png');
  const src = orig && require('fs').existsSync(orig) ? orig : path.join(MEDIA, name + '.jpg');
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info; const C = 3;
  const med = (a) => { a.sort((x, y) => x - y); return a[a.length >> 1]; };
  // backdrop: median of a top band and a bottom band (full width), interpolated per row.
  // Bands are used rather than side strips because furniture can touch the left and right edges.
  const band = Math.max(3, Math.round(H * 0.03));
  const bandMed = (y0) => [0, 1, 2].map((c) => { const v = []; for (let y = y0; y < y0 + band; y++) for (let x = 0; x < W; x += 2) v.push(data[(y * W + x) * C + c]); return Math.max(200, med(v)); });
  const bt = bandMed(0), bb = bandMed(H - band);
  const sm = new Float32Array(H * 3), bg = sm;
  for (let y = 0; y < H; y++) for (let c = 0; c < 3; c++) sm[y * 3 + c] = bt[c] + (bb[c] - bt[c]) * (y / (H - 1));
  const out = Buffer.alloc(W * H * C);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) {
    const i = (y * W + x) * C + c; out[i] = Math.min(255, Math.round(data[i] * 255 / sm[y * 3 + c]));
  }
  // highlight roll-off: only pixels whose darkest channel is above 234 are eased towards white
  // (removes residual backdrop gradients; furniture tones below that level are untouched)
  for (let i = 0; i < W * H * C; i += C) {
    const mn = Math.min(out[i], out[i + 1], out[i + 2]);
    if (mn <= 234) continue;
    const t = Math.min(1, (mn - 234) / 14), k = t * t * (3 - 2 * t);
    for (let c = 0; c < 3; c++) out[i + c] = Math.round(out[i + c] + (255 - out[i + c]) * k);
  }
  // bounding box of the furniture (+ shadow)
  const rowN = new Uint32Array(H), colN = new Uint32Array(W);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * C, r = out[i], g = out[i + 1], b = out[i + 2];
    const mn = Math.min(r, g, b), mx = Math.max(r, g, b);
    if (mn < 250 || mx - mn > 12) { rowN[y]++; colN[x]++; }
  }
  const minR = Math.max(2, W * 0.004), minC = Math.max(2, H * 0.004);
  let top = 0, bot = H - 1, left = 0, right = W - 1;
  while (top < H && rowN[top] < minR) top++; while (bot > top && rowN[bot] < minR) bot--;
  while (left < W && colN[left] < minC) left++; while (right > left && colN[right] < minC) right--;
  const pad = Math.round(Math.min(W, H) * 0.01);
  top = Math.max(0, top - pad); left = Math.max(0, left - pad); bot = Math.min(H - 1, bot + pad); right = Math.min(W - 1, right + pad);
  const bw = right - left + 1, bh = bot - top + 1;
  // perceived-scale normalisation: every piece covers about the same share of the canvas (AREA),
  // within the fit box, so a long sofa is not dwarfed by a chair and a bed does not dominate a row
  const scale = Math.min(CW * FIT_W / bw, CH * FIT_H / bh, Math.sqrt(AREA * CW * CH / (bw * bh)), 1.25);
  const tw = Math.round(bw * scale), th = Math.round(bh * scale);
  const obj = await sharp(out, { raw: { width: W, height: H, channels: 3 } }).extract({ left, top, width: bw, height: bh })
    .resize(tw, th, { kernel: 'lanczos3' }).png().toBuffer();
  const ox = Math.round((CW - tw) / 2), oy = Math.max(0, Math.round(CH * FLOOR - th));
  await sharp({ create: { width: CW, height: CH, channels: 3, background: '#ffffff' } })
    .composite([{ input: obj, left: ox, top: oy }]).jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(MEDIA, 'dept-' + name + '.jpg'));
  const b0 = [0, 1, 2].map((c) => Math.round(bg[(H >> 1) * 3 + c]));
  console.log(`${name}: backdrop mid-row ${b0.join(',')} | object ${bw}x${bh} -> ${tw}x${th} (x${scale.toFixed(2)})`);
}
(async () => { for (const n of (process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT)) await one(n); })();
