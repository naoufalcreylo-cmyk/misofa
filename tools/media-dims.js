// Writes catalog/media-dims.json: { "<file name>": [width, height] } for every image in media/.
// The local preview (and its Vercel deployment, which does not bundle media/) uses it so images carry
// their real proportions, as they do on Shopify. Re-run after adding or regenerating media.
const sharp = require('sharp'); const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'media');
(async () => {
  const out = {};
  for (const f of fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()) {
    const m = await sharp(path.join(dir, f)).metadata(); out[f] = [m.width, m.height];
  }
  fs.writeFileSync(path.join(__dirname, '..', 'catalog', 'media-dims.json'), JSON.stringify(out));
  console.log(Object.keys(out).length + ' images');
})();
