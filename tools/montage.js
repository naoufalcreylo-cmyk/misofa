// Contact sheet of catalogue images with labels. Usage: node tools/montage.js catalog/source-rows.json <mediaDir> <out.jpg> [from] [to]
const sharp = require('sharp'), path = require('path');
const [rowsF, media, out, from = 0, to = 999] = process.argv.slice(2);
const rows = require(path.resolve(rowsF)).slice(+from, +to);
const T = 220, H = 250, C = 8;
(async () => {
  const comps = [];
  for (const [i, r] of rows.entries()) {
    const x = (i % C) * T, y = Math.floor(i / C) * H;
    if (r.sheet_images[0]) {
      const buf = await sharp(path.join(media, r.sheet_images[0])).flatten({ background: '#fff' }).resize(T - 10, T - 10, { fit: 'contain', background: '#fff' }).toBuffer();
      comps.push({ input: buf, left: x + 5, top: y + 5 });
    }
    const label = `${r.source_id.replace('Feuille ', 'F')} ${r.name}`.slice(0, 34).replace(/&/g, '&amp;').replace(/'/g, '&apos;');
    comps.push({ input: Buffer.from(`<svg width="${T}" height="30"><text x="4" y="18" font-family="Arial" font-size="11" fill="#c00">${label}</text></svg>`), left: x, top: y + T });
  }
  await sharp({ create: { width: C * T, height: Math.ceil(rows.length / C) * H, channels: 3, background: '#fff' } }).composite(comps).jpeg({ quality: 70 }).toFile(out);
  console.log(out);
})();
