// Candidate matches sheet row <-> site product, for manual review (writes catalog/match-candidates.json)
const fs = require('fs'); const L = require('./lib-catalog');
const rows = require('../catalog/source-rows.json'); const site = require('../catalog/site-products.json');
const strip = s => L.dec((s || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const out = [];
for (const r of rows) {
  const { model, type } = L.sheetModel(r);
  const cands = site.filter(p => { const k = L.siteModel(p.name); return (k === model || k === model + ' L' || k.replace(/ /g, '') === model.replace(/ /g, '')) && p.categories.some(c => (L.SITE_CAT_TYPES[c.slug] || []).includes(type)); })
    .map(p => { const m = L.money(p); const d = strip(p.description); return { id: p.id, name: L.dec(p.name), cat: p.categories.map(c => c.slug).join('+'), regular: m.regular, sale: m.sale, desc: d,
      priceMatch: m.regular === r.price_initial && m.sale === r.price_promo, saleMatch: m.sale === r.price_promo, dimMatch: !!r.dimensions_raw && L.dimParts(d).join('x').includes(L.dimParts(r.dimensions_raw).join('x')) }; });
  out.push({ source_id: r.source_id, name: r.name, model, type, dims: r.dimensions_raw, price: [r.price_initial, r.price_promo], cands });
}
fs.writeFileSync('catalog/match-candidates.json', JSON.stringify(out, null, 1));
for (const o of out) console.log(o.source_id.padEnd(14), (o.type || '?').padEnd(15), o.model.padEnd(20), String(o.dims).padEnd(15), o.price.join('/').padEnd(12), o.cands.map(c => `#${c.id} ${c.name} [${c.regular}/${c.sale}]${c.priceMatch ? ' P=' : c.saleMatch ? ' s=' : ''}${c.dimMatch ? ' D=' : ''} ${c.desc}`).join(' || ') || '—');
