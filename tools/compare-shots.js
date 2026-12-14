// Side-by-side before/after composites: qa/before-r2 + qa/after-r2 -> qa/compare-r2 (top 2200 px of each).
const sharp = require('sharp'); const fs = require('fs'); const path = require('path');
// node tools/compare-r2.js [beforeDir afterDir outDir]  (defaults: round 2)
const [B, A, O] = process.argv.length > 4 ? process.argv.slice(2, 5) : ['qa/before-r2', 'qa/after-r2', 'qa/compare-r2']; fs.mkdirSync(O, { recursive: true });
const label = (t, w) => Buffer.from(`<svg width="${w}" height="56"><rect width="100%" height="100%" fill="#1E1B18"/><text x="20" y="37" font-family="Arial" font-size="26" fill="#fff">${t}</text></svg>`);
(async () => {
  for (const f of fs.readdirSync(A).filter((f) => fs.existsSync(path.join(B, f)))) {
    const parts = [];
    for (const [dir, t] of [[B, 'AVANT'], [A, 'APRÈS']]) {
      const m = await sharp(path.join(dir, f)).metadata(); const h = Math.min(m.height, 2200);
      parts.push({ buf: await sharp(path.join(dir, f)).extract({ left: 0, top: 0, width: m.width, height: h }).toBuffer(), w: m.width, h, t });
    }
    const gap = 24, W = parts[0].w + parts[1].w + gap, H = Math.max(parts[0].h, parts[1].h) + 56;
    await sharp({ create: { width: W, height: H, channels: 3, background: '#e8e6e3' } }).composite([
      { input: label(parts[0].t + ' — ' + f, parts[0].w), left: 0, top: 0 }, { input: parts[0].buf, left: 0, top: 56 },
      { input: label(parts[1].t, parts[1].w), left: parts[0].w + gap, top: 0 }, { input: parts[1].buf, left: parts[0].w + gap, top: 56 },
    ]).png().toBuffer().then((b) => sharp(b).resize({ width: Math.min(W, 2400) }).jpeg({ quality: 78 }).toFile(path.join(O, f.replace('.png', '.jpg'))));
  }
  console.log(fs.readdirSync(O).length + ' comparisons');
})();
