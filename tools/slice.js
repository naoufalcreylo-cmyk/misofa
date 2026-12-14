// Slice a tall screenshot into segments. Usage: node tools/slice.js in.png segHeight [outWidth]
const sharp = require('sharp');
const [f, seg = 2400, ow = 0] = process.argv.slice(2);
(async () => { const m = await sharp(f).metadata(); let i = 0;
  for (let y = 0; y < m.height; y += +seg) { const h = Math.min(+seg, m.height - y); let s = sharp(f).extract({ left: 0, top: y, width: m.width, height: h }); if (+ow) s = s.resize(+ow); const o = f.replace('.png', `-s${i++}.png`); await s.toFile(o); console.log(o); } })();
