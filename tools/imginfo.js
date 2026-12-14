// Print size/format of images. Usage: node tools/imginfo.js <files...>
const sharp = require('sharp');
(async () => { for (const f of process.argv.slice(2)) { try { const m = await sharp(f).metadata(); console.log(`${f}\t${m.width}x${m.height}\t${m.format}\t${m.hasAlpha ? 'alpha' : ''}`); } catch (e) { console.log(f, 'ERR', e.message); } } })();
