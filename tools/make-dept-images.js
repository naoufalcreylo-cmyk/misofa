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
const { whiten, place } = require('./lib-whiten');
const path = require('path');
const MEDIA = path.join(__dirname, '..', 'media');
const DEFAULT = ['misofa-image3', 'site-17875_0', 'misofa-image64', 'misofa-image24', 'site-16195_0', 'misofa-image107',
  'site-17765_0', 'misofa-image49', 'site-16378_0'];
const CW = 1200, CH = 900, FIT_W = 0.98, FIT_H = 0.82, AREA = 0.42, FLOOR = 0.92;
// small pieces keep a smaller share, so a bedside table does not read as large as a sofa
const AREA_BY_NAME = { 'site-16378_0': 0.27 };

async function one(name) {
  // sheet photos: read the original PNG (the media/ derivative is padded to 4:3 by edge extension)
  const m = name.match(/^misofa-image(\d+)$/);
  const orig = m && path.join(__dirname, '..', 'sources', 'sheet', 'x', 'xl', 'media', 'image' + m[1] + '.png');
  const src = orig && require('fs').existsSync(orig) ? orig : path.join(MEDIA, name + '.jpg');
  const w = await whiten(src);
  const r = await place(w, { CW, CH, FIT_W, FIT_H, AREA: AREA_BY_NAME[name] || AREA, FLOOR, MAX_UP: 1.25 });
  require('fs').writeFileSync(path.join(MEDIA, 'dept-' + name + '.jpg'), r.buf);
  console.log(`${name}: backdrop mid-row ${w.backdrop.join(',')} | object ${w.bw}x${w.bh} -> ${r.tw}x${r.th} (x${r.scale.toFixed(2)})`);
}
(async () => { for (const n of (process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT)) await one(n); })();
