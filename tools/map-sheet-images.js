// Map floating images of the client workbook (XLSX export) to the product row they sit on.
// Usage: node tools/map-sheet-images.js sources/sheet/x sources/sheet/anchors.json
const fs = require('fs'), path = require('path');
const [dir, out] = process.argv.slice(2);
const wb = fs.readFileSync(path.join(dir, 'xl/workbook.xml'), 'utf8');
const names = [...wb.matchAll(/<sheet [^>]*name="([^"]+)"/g)].map(m => m[1]);
const res = [];
names.forEach((name, i) => {
  const n = i + 1;
  const rels = fs.readFileSync(path.join(dir, `xl/drawings/_rels/drawing${n}.xml.rels`), 'utf8');
  const rmap = {};
  for (const m of rels.matchAll(/<Relationship ([^>]*)\/>/g)) {
    const id = /Id="([^"]+)"/.exec(m[1])[1], t = /Target="([^"]+)"/.exec(m[1])[1];
    rmap[id] = path.basename(t);
  }
  const xml = fs.readFileSync(path.join(dir, `xl/drawings/drawing${n}.xml`), 'utf8');
  for (const a of xml.matchAll(/<xdr:(oneCellAnchor|twoCellAnchor)[\s\S]*?<\/xdr:\1>/g)) {
    const from = /<xdr:from><xdr:col>(\d+)<\/xdr:col>[\s\S]*?<xdr:row>(\d+)<\/xdr:row>/.exec(a[0]);
    const emb = /r:embed="([^"]+)"/.exec(a[0]);
    if (!from || !emb) continue;
    res.push({ sheet: name, col0: +from[1], row0: +from[2], image: rmap[emb[1]] });
  }
});
fs.writeFileSync(out, JSON.stringify(res, null, 1));
const c = {}; res.forEach(r => c[r.sheet] = (c[r.sheet] || 0) + 1);
console.log(res.length, c);
