// Build the MISOFA catalogue from the two sources, reproducibly.
//   node tools/build-catalog.js
// Inputs : catalog/source-rows.json (client workbook, via tools/read-workbook.js)
//          catalog/site-products.json (misofa.ma WooCommerce Store API export)
//          catalog/overrides.json (reviewed decisions)
// Outputs: catalog/catalog.json            normalized products + collections (also used by the local preview)
//          catalog/reconciliation.csv      one line per source record: decision, conflicts, flags
//          catalog/shopify-products.csv    Shopify product CSV (images: see docs/import-workflow.md)
//          catalog/asset-manifest.csv      every image: product, role, source, file
//          catalog/redirects.csv           old misofa.ma URLs -> new Shopify paths
//          catalog/collections.json        smart-collection definitions (rules by product type)
const fs = require('fs'); const path = require('path');
const L = require('./lib-catalog');
const ROOT = path.resolve(__dirname, '..');
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const rows = J('catalog/source-rows.json'); const site = J('catalog/site-products.json'); const O = J('catalog/overrides.json');
const siteById = Object.fromEntries(site.map(p => [p.id, p]));
const strip = s => L.dec((s || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const slug = s => L.fold(s).toLowerCase().replace(/'/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const fr = n => n == null ? '' : n.toLocaleString('fr-FR', { minimumFractionDigits: 2 }).replace(/ /g, ' ');

// ---------------------------------------------------------------- product types, collections, navigation
const TITLE_PREFIX = { "Salon d'angle": 'Salon', 'Salon en U': 'Salon', 'Chaise': 'Chaise', 'Table basse': 'Table basse', 'Table à manger': 'Table à manger',
  "Table d'appoint": "Table d'appoint", 'Buffet': 'Buffet', 'Meuble TV': 'Meuble TV', 'Console': 'Console', 'Canapé': 'Canapé', 'Fauteuil': 'Fauteuil', 'Pouf': 'Pouf',
  'Lit': 'Lit', 'Table de chevet': 'Table de chevet', 'Armoire': 'Armoire', 'Bibliothèque': 'Bibliothèque', 'Miroir': 'Miroir', 'Coussin': 'Coussin', 'Objet décoratif': '', 'Luminaire': '' };
// Shopify Standard Product Taxonomy names (Product category column); checked against the taxonomy "Furniture" branch
const TAXONOMY = { "Salon d'angle": 'Furniture > Sofas > Sectional Sofas', 'Salon en U': 'Furniture > Sofas > Sectional Sofas', 'Canapé': 'Furniture > Sofas', 'Fauteuil': 'Furniture > Chairs > Arm Chairs, Recliners & Sleeper Chairs',
  'Pouf': 'Furniture > Ottomans', 'Chaise': 'Furniture > Chairs > Kitchen & Dining Room Chairs', 'Table basse': 'Furniture > Tables > Accent Tables > Coffee Tables', "Table d'appoint": 'Furniture > Tables > Accent Tables > End Tables',
  'Table à manger': 'Furniture > Tables > Kitchen & Dining Room Tables', 'Buffet': 'Furniture > Cabinets & Storage > Buffets & Sideboards', 'Meuble TV': 'Furniture > Entertainment Centers & TV Stands',
  'Console': 'Furniture > Tables > Accent Tables > Sofa Tables', 'Lit': 'Furniture > Beds & Accessories > Beds & Bed Frames', 'Table de chevet': 'Furniture > Tables > Nightstands',
  'Armoire': 'Furniture > Cabinets & Storage > Armoires & Wardrobes', 'Bibliothèque': 'Furniture > Shelving > Bookcases & Standing Shelves', 'Miroir': 'Home & Garden > Decor > Mirrors',
  'Coussin': 'Home & Garden > Decor > Throw Pillows', 'Objet décoratif': 'Home & Garden > Decor', 'Luminaire': 'Home & Garden > Lighting' };
// Navigation model. Children list the product types they collect; a child without active products is not created in the menu.
// group: optional menu heading (a level-2 menu item holding level-3 links in Shopify Navigation; no collection of its own)
const G1 = 'Salons & assises', G2 = 'Tables & meubles';
const NAV = [
  { title: 'Salon', handle: 'salon', children: [
    { title: 'Salons d’angle', handle: 'salons-d-angle', types: ["Salon d'angle"], group: G1 }, { title: 'Salons en U', handle: 'salons-en-u', types: ['Salon en U'], group: G1 },
    { title: 'Canapés', handle: 'canapes', types: ['Canapé'], group: G1 }, { title: 'Fauteuils & poufs', handle: 'fauteuils', types: ['Fauteuil', 'Pouf'], group: G1 },
    { title: 'Tables basses', handle: 'tables-basses', types: ['Table basse'], group: G2 }, { title: 'Tables d’appoint', handle: 'tables-d-appoint', types: ["Table d'appoint"], group: G2 },
    { title: 'Meubles TV', handle: 'meubles-tv', types: ['Meuble TV'], group: G2 }] },
  { title: 'Salle à manger', handle: 'salle-a-manger', children: [
    { title: 'Tables à manger', handle: 'tables-a-manger', types: ['Table à manger'] }, { title: 'Chaises', handle: 'chaises', types: ['Chaise'] },
    { title: 'Buffets', handle: 'buffets', types: ['Buffet'] }] },
  { title: 'Chambre', handle: 'chambre', children: [
    { title: 'Lits', handle: 'lits', types: ['Lit'] }, { title: 'Matelas', handle: 'matelas', types: ['Matelas'] },
    { title: 'Tables de chevet', handle: 'tables-de-chevet', types: ['Table de chevet'] }, { title: 'Commodes', handle: 'commodes', types: ['Commode'] }] },
  { title: 'Rangements', handle: 'rangements', children: [
    { title: 'Armoires', handle: 'armoires', types: ['Armoire'] }, { title: 'Bibliothèques', handle: 'bibliotheques', types: ['Bibliothèque'] },
    { title: 'Consoles', handle: 'consoles', types: ['Console'] }] },
  { title: 'Décoration', handle: 'decoration', children: [
    { title: 'Miroirs', handle: 'miroirs', types: ['Miroir'] }, { title: 'Coussins', handle: 'coussins', types: ['Coussin'] },
    { title: 'Objets décoratifs', handle: 'objets-decoratifs', types: ['Objet décoratif'] }, { title: 'Luminaires', handle: 'luminaires', types: ['Luminaire'] }] },
  { title: 'Extérieur', handle: 'exterieur', children: [] },
];
const PRIMARY = {}; for (const n of NAV) for (const c of n.children) for (const t of c.types) PRIMARY[t] = c.handle;
const DESCRIPTIONS = { // collection intros: factual, no promise
  'salon': 'Salons d’angle, salons en U, canapés, fauteuils et tables pour le séjour.', 'salons-d-angle': 'Salons d’angle MISOFA, avec leurs dimensions d’encombrement.',
  'salons-en-u': 'Salons en U pour les grands séjours.', 'canapes': 'Canapés MISOFA.', 'fauteuils': 'Fauteuils et poufs.', 'tables-basses': 'Tables basses, rondes, carrées et rectangulaires.',
  'tables-d-appoint': 'Tables d’appoint à placer près d’un canapé ou d’un fauteuil.', 'meubles-tv': 'Meubles TV.', 'salle-a-manger': 'Tables à manger, chaises et buffets.',
  'tables-a-manger': 'Tables à manger, rectangulaires et rondes.', 'chaises': 'Chaises de salle à manger.', 'buffets': 'Buffets et enfilades.', 'chambre': 'Lits et tables de chevet.',
  'lits': 'Lits.', 'tables-de-chevet': 'Tables de chevet.', 'rangements': 'Armoires, bibliothèques et consoles.', 'armoires': 'Armoires.', 'bibliotheques': 'Bibliothèques et étagères.',
  'consoles': 'Consoles.', 'decoration': 'Miroirs, coussins et objets de décoration.', 'miroirs': 'Miroirs.', 'coussins': 'Coussins.', 'objets-decoratifs': 'Objets décoratifs.', 'luminaires': 'Luminaires.' };

// ---------------------------------------------------------------- sheet rows -> grouped products
const recon = []; const flags = (r, ...f) => r.flags.push(...f.filter(Boolean));
const keyOf = (type, model, dims) => `${type || '?'}|${model}|${dims || ''}`;
const sheetRecs = rows.map(r => { const m = L.sheetModel(r); const key = keyOf(m.type, m.model, r.dimensions_raw);
  return { kind: 'sheet', r, key, type: m.type, model: m.model, flags: [], conflicts: [] }; });
const byRowId = Object.fromEntries(sheetRecs.map(s => [s.r.source_id, s]));
for (const [dup, keep] of Object.entries(O.sheet_duplicate_rows)) if (!dup.startsWith('_')) { byRowId[dup].duplicateOf = keep; flags(byRowId[dup], `ligne en double de ${keep} (mêmes nom, dimensions, prix) : fusionnée, photo ajoutée à la galerie`); }
for (const [alias, target] of Object.entries(O.sheet_aliases)) if (!alias.startsWith('_')) { const a = sheetRecs.find(s => s.key === alias); if (a) { a.aliasOf = target; flags(a, `même produit que « ${target.split('|')[1]} » (même prix) : fusionné`); } }

for (const s of sheetRecs) {
  const { r } = s;
  // price checks (sheet is the source of truth for prices; inconsistencies block live import)
  if (r.price_initial == null) flags(s, 'prix initial manquant');
  if (r.price_promo != null && r.price_initial != null) {
    if (r.price_promo > r.price_initial) { s.blocking = `PRIX PROMO ${fr(r.price_promo)} > PRIX INITIAL ${fr(r.price_initial)}`; }
    const calc = Math.round((1 - r.price_promo / r.price_initial) * 100);
    if (r.discount_raw != null && r.discount_raw !== '') { const given = Math.round(+r.discount_raw * 100); s.discount_given = given; s.discount_calc = calc;
      if (Math.abs(given - calc) > 1) flags(s, `REMISE affichée ${given} % ≠ calculée ${calc} %`); }
    else flags(s, `REMISE vide (calculée : ${calc} %)`);
  }
  if (!r.sheet_images.length) flags(s, 'pas de photo dans le tableau');
  if (r.dimensions_raw && /,/.test(r.dimensions_raw)) flags(s, 'dimension décimale (virgule) conservée telle quelle');
  if (r.dimensions_raw && !/CM/i.test(r.dimensions_raw)) flags(s, 'unité absente dans DIMENSIONS (cm supposé non affiché)');
  if (r.dimensions_raw && (L.dimParts(r.dimensions_raw).length === 3)) flags(s, '3 valeurs de dimension : signification à confirmer (ne pas lire la 3e comme hauteur)');
  const corr = Object.entries(O.name_corrections).find(([from]) => from !== '_doc' && s.model === from);
  if (corr) { flags(s, `orthographe proposée : ${corr[0]} → ${corr[1]}`); s.displayModel = corr[1]; } else s.displayModel = s.model;
  if (s.model.includes('MANHATAN')) s.displayModel = 'MANHATTAN';
  const draft = O.draft_reasons[s.key]; if (draft) s.blocking = s.blocking ? s.blocking + ' ; ' + draft : draft;
  if (!s.type) s.blocking = s.blocking || 'famille de produit non indiquée';
}

// group: same type + same display model (exact) -> one product, one variant per dimension string
const groups = new Map();
for (const s of sheetRecs) {
  if (s.duplicateOf) continue;
  const target = s.aliasOf ? sheetRecs.find(x => x.key === s.aliasOf) : s;
  const gk = `${target.type}|${target.displayModel}`;
  if (!groups.has(gk)) groups.set(gk, { type: target.type, model: target.displayModel, recs: [] });
  groups.get(gk).recs.push(s);
}

const products = []; const assets = []; const usedSite = new Set(); const handles = new Set();
const uniqHandle = h => { let x = h, i = 2; while (handles.has(x)) x = `${h}-${i++}`; handles.add(x); return x; };
const SHEET_MEDIA = 'sources/sheet/x/xl/media/';
function siteImages(p, handle) { return p.images.map((im, i) => ({ src: im.src, alt: '', source: `site#${p.id} image ${i + 1}`, file: null, width: 1254, height: 1254, local: `sources/site/full/${p.id}_${i}.jpg` })); }

for (const g of groups.values()) {
  const prefix = TITLE_PREFIX[g.type] ?? '';
  const title = (prefix ? prefix + ' ' : '') + g.model;
  const handle = uniqHandle(slug(title));
  const recs = g.recs.filter(s => !s.aliasOf); const aliases = g.recs.filter(s => s.aliasOf);
  const variantRecs = recs; // one per distinct dimension string
  const hasDims = variantRecs.some(s => s.r.dimensions_raw);
  if (variantRecs.length > 1) for (const s of variantRecs) flags(s, `regroupé en variante « Dimensions » avec ${variantRecs.length - 1} autre(s) ligne(s) du même nom`);
  const images = []; const variantImage = {};
  const addImg = (im, role) => { if (!images.find(x => x.src === im.src)) images.push({ ...im, role }); return images.find(x => x.src === im.src); };
  for (const s of [...variantRecs, ...aliases, ...sheetRecs.filter(x => x.duplicateOf && variantRecs.some(v => v.r.source_id === x.duplicateOf))]) {
    for (const f of s.r.sheet_images) { const im = addImg({ src: `sheet/${f}`, alt: '', source: `tableau ${s.r.source_id}`, local: SHEET_MEDIA + f }, 'studio');
      if (!variantImage[s.key] && !s.duplicateOf && !s.aliasOf) variantImage[s.key] = im.src; }
  }
  // site match (identity) -> supplementary images + conflicts
  const siteIds = [];
  for (const s of [...variantRecs, ...aliases]) {
    const id = O.site_matches[s.key]; if (!id) continue; const p = siteById[id]; siteIds.push(id); usedSite.add(id); s.site = id;
    const m = L.money(p); const desc = strip(p.description);
    if (m.regular !== s.r.price_initial) s.conflicts.push(`prix initial : tableau ${fr(s.r.price_initial)} / site ${fr(m.regular)}`);
    if (m.sale !== (s.r.price_promo ?? s.r.price_initial)) s.conflicts.push(`prix promo : tableau ${fr(s.r.price_promo)} / site ${fr(m.sale)}`);
    if (m.regular === m.sale && s.r.price_promo != null && s.r.price_promo < s.r.price_initial) s.conflicts.push('le site n’affiche pas de remise');
    if (desc && s.r.dimensions_raw && L.dimParts(desc).join('x') !== L.dimParts(s.r.dimensions_raw).join('x')) s.conflicts.push(`dimensions : tableau ${s.r.dimensions_raw} / site ${desc}`);
    const siteName = L.dec(p.name).trim(); if (L.siteModel(siteName) !== s.model) s.conflicts.push(`nom : tableau ${s.r.name} / site ${siteName}`);
    const cats = p.categories.map(c => c.slug); if (!cats.some(c => (L.SITE_CAT_TYPES[c] || []).includes(g.type))) s.conflicts.push(`catégorie : tableau ${g.type} / site ${cats.join(', ')}`);
    else if (g.type.startsWith('Salon') && cats.includes(g.type === 'Salon en U' ? 'salons-dangle' : 'salons-u')) s.conflicts.push(`catégorie : tableau ${g.type} / site ${cats.join(', ')}`);
    for (const im of siteImages(p)) addImg(im, 'site');
  }
  const status = g.recs.some(s => s.blocking) || !images.length ? 'draft' : 'active';
  if (!images.length) for (const s of g.recs) s.blocking = (s.blocking ? s.blocking + ' ; ' : '') + 'aucune photo disponible';
  const variants = variantRecs.map((s, i) => {
    const price = s.blocking && s.r.price_promo > s.r.price_initial ? s.r.price_initial : (s.r.price_promo ?? s.r.price_initial);
    const compare = s.r.price_promo != null && s.r.price_promo < s.r.price_initial ? s.r.price_initial : null;
    return { id: hash(s.key) * 10 + i, sku: `MSF-${slug(g.model).toUpperCase()}${variantRecs.length > 1 ? '-' + slug(s.r.dimensions_raw || String(i + 1)).toUpperCase() : ''}`.slice(0, 40),
      option1: hasDims ? (s.r.dimensions_raw || '—') : 'Default Title', option2: null, option3: null, title: hasDims ? (s.r.dimensions_raw || '—') : 'Default Title',
      price: Math.round(price * 100), compare_at_price: compare ? Math.round(compare * 100) : null, available: true, inventory_management: null, inventory_policy: 'deny', image_src: variantImage[s.key] || null, source_id: s.r.source_id, stable_key: s.key };
  });
  // gallery order: first the studio photo of the first variant (complete silhouette for grids), then site photos (ambiance), then other studio photos
  const first = images.filter(i => i.src === variants[0].image_src); const rest = images.filter(i => i.src !== variants[0].image_src);
  const ordered = [...first, ...rest.filter(i => i.role === 'site'), ...rest.filter(i => i.role !== 'site')];
  ordered.forEach((im, i) => { im.position = i + 1; im.alt = `${title}${im.role === 'site' ? ' — photo ' + (i + 1) : ''}`; });
  const dimsMeta = variantRecs.length === 1 ? variantRecs[0].r.dimensions_raw : null;
  const tags = [`source:tableau`, ...(siteIds.length ? ['source:site'] : []), ...(variants.some(v => v.compare_at_price) ? ['promo'] : [])];
  products.push({ id: hash(handle), handle, title, product_type: g.type || '', vendor: 'MISOFA', status, tags,
    body_html: '', options: [{ name: hasDims ? 'Dimensions' : 'Title', position: 1, values: variants.map(v => v.option1) }], variants,
    images: ordered.map(({ role, ...im }) => ({ ...im, role })), taxonomy: TAXONOMY[g.type] || '',
    metafields: { modele: g.model, source_name: [...new Set(g.recs.map(s => s.r.name))].join(' | '), dimensions: dimsMeta, collection_principale: PRIMARY[g.type] || '', source_ids: [...g.recs.map(s => s.r.source_id), ...siteIds.map(i => 'site#' + i)].join('; ') },
    _recs: g.recs, _site: siteIds });
}

// ---------------------------------------------------------------- site-only products
const siteRecs = [];
for (const p of site) {
  const id = String(p.id); const name = L.dec(p.name).trim(); const cats = p.categories.map(c => c.slug);
  const rec = { kind: 'site', p, name, flags: [], conflicts: [] }; siteRecs.push(rec);
  if (usedSite.has(p.id)) { rec.decision = 'fusionné avec la ligne du tableau'; continue; }
  if (O.site_duplicates_of_matched[id]) { rec.decision = `doublon sur le site de ${O.site_duplicates_of_matched[id]} : non importé`; continue; }
  if (O.site_unresolved[id]) { rec.decision = 'NON IMPORTÉ — à arbitrer : ' + O.site_unresolved[id]; continue; }
  if (O.site_junk[id]) { rec.decision = 'non importé (fiche vide) : ' + O.site_junk[id]; continue; }
  let type = O.site_only_types[id]?.[0];
  if (!type) type = cats.includes('coussin') ? 'Coussin' : cats.includes('accessoire-deco') ? 'Objet décoratif' : null;
  if (O.site_only_types[id]?.[1] === 'photo') rec.flags.push('famille déduite de la photo (le titre ne la précise pas)');
  const m = L.money(p); const desc = strip(p.description);
  // model: text before the comma + descriptors after it, minus category words; "N PLACE(S)" kept as seat count
  let [head, ...tail] = L.fold(name).split(/\s*,\s*/); let extra = tail.join(' ');
  let places = null; const pm = (head + ' ' + extra).match(/(\d)\s*PLACES?/); if (pm) places = +pm[1];
  const CAT_WORDS = /\b(TABLES? DE SALLE A MANGER|TABLES? BASSES?|TABLES? A MANGER|TABLES? MANGER|TABLES? D'APPOINTS?|TABLE DE CHEVET\d*|CANAPE|FAUTEUIL|POUF|CONSOLE?|ARMOIRE|MIROIR|\d\s*PLACES?)\b/g;
  let model = `${head} ${extra}`.replace(CAT_WORDS, ' ').replace(/\s+/g, ' ').trim();
  const generic = /^(ACCESSOIRES?( DECO)?( DUO| TRIO)?|COUSSIN.*|TABLEAUX|ABAT JOUR|)$/.test(model);
  let title;
  if (type === 'Objet décoratif' || type === 'Coussin' || type === 'Luminaire') title = name.charAt(0) + name.slice(1).toLowerCase().replace(/\s+/g, ' ');
  else title = `${TITLE_PREFIX[type] || ''} ${model}`.trim() + (places && /CANAPE|PLACE/.test(L.fold(name)) && !/PLACES?$/.test(model) && /PLACE/.test(L.fold(head)) ? ` ${places} place${places > 1 ? 's' : ''}` : '');
  const handle = uniqHandle(slug(title) || 'produit-' + id);
  let blocking = null;
  if (!type) blocking = 'famille inconnue';
  if (m.sale === 0) blocking = 'prix 0 sur le site';
  if (!p.images.length) blocking = (blocking ? blocking + ' ; ' : '') + 'aucune photo';
  if (generic && (type === 'Objet décoratif' || type === 'Coussin')) blocking = (blocking ? blocking + ' ; ' : '') + 'titre non distinctif (plusieurs fiches portent le même nom) : nommer l’objet';
  if (!model && !['Objet décoratif', 'Coussin', 'Luminaire'].includes(type)) blocking = (blocking ? blocking + ' ; ' : '') + 'nom de modèle absent';
  if (type === 'Canapé ou fauteuil') blocking = 'famille non identifiable (pas de photo)';
  rec.flags.push('produit présent uniquement sur le site actuel (absent du tableau) : prix du site');
  if (desc && /\d\s*cm.*\d\s*cm/i.test(desc)) rec.flags.push('plusieurs dimensions pour un seul prix : tailles à confirmer');
  const status = blocking ? 'draft' : 'active';
  rec.decision = status === 'active' ? 'importé (site uniquement)' : 'importé en BROUILLON : ' + blocking;
  const images = p.images.map((im, i) => ({ src: im.src, alt: `${title} — photo ${i + 1}`, source: `site#${p.id} image ${i + 1}`, local: `sources/site/full/${p.id}_${i}.jpg`, width: 1254, height: 1254, position: i + 1, role: 'site' }));
  const compare = m.sale < m.regular ? m.regular : null;
  products.push({ id: hash(handle), handle, title, product_type: type || '', vendor: 'MISOFA', status, tags: ['source:site', ...(compare ? ['promo'] : [])], body_html: '',
    options: [{ name: 'Title', position: 1, values: ['Default Title'] }],
    variants: [{ id: p.id * 10, sku: `MSF-W${p.id}`, option1: 'Default Title', option2: null, option3: null, title: 'Default Title', price: Math.round(m.sale * 100), compare_at_price: compare ? Math.round(compare * 100) : null, available: p.is_in_stock, inventory_management: null, inventory_policy: 'deny', image_src: null, source_id: 'site#' + p.id, stable_key: 'site#' + p.id }],
    images, taxonomy: TAXONOMY[type] || '',
    metafields: { modele: model || null, source_name: name, dimensions: desc && /\d/.test(desc) && desc.length < 60 ? desc : null, collection_principale: PRIMARY[type] || '', places: places && /CANAPE|FAUTEUIL|PLACE/.test(L.fold(name)) ? places : null, source_ids: 'site#' + p.id },
    _site: [p.id], _siteRec: rec, _blocking: blocking });
  rec.handle = handle;
}

// ---------------------------------------------------------------- collections (hide empty), outputs
const active = products.filter(p => p.status === 'active');
const collections = [];
for (const n of NAV) {
  const kids = n.children.map(c => ({ ...c, product_handles: active.filter(p => c.types.includes(p.product_type)).map(p => p.handle) }));
  const all = [...new Set(kids.flatMap(k => k.product_handles))];
  collections.push({ handle: n.handle, title: n.title, parent: null, description: DESCRIPTIONS[n.handle] || '', disjunctive: true,
    rules: n.children.flatMap(c => c.types.map(t => ({ column: 'type', relation: 'equals', condition: t }))), product_handles: all, in_menu: all.length > 0 });
  for (const k of kids) collections.push({ handle: k.handle, title: k.title, parent: n.handle, description: DESCRIPTIONS[k.handle] || '', disjunctive: true,
    rules: k.types.map(t => ({ column: 'type', relation: 'equals', condition: t })), product_handles: k.product_handles, in_menu: k.product_handles.length > 0 });
}
collections.push({ handle: 'promotions', title: 'Prix remisés', parent: null, description: 'Pièces dont le prix de vente est inférieur au prix initial.', disjunctive: false,
  rules: [{ column: 'tag', relation: 'equals', condition: 'promo' }], product_handles: active.filter(p => p.tags.includes('promo')).map(p => p.handle), in_menu: false, merchant_controlled: true });
// collection images: first ambiance (site) photo of a product in it, else first product photo
for (const c of collections) { const ps = c.product_handles.map(h => products.find(p => p.handle === h)); const amb = ps.flatMap(p => p.images.filter(i => i.role === 'site')).find(Boolean); c.image = (amb || ps[0]?.images[0] || {}).src || null; }

const W = (f, s) => { fs.writeFileSync(path.join(ROOT, f), s); console.log('wrote', f); };
const csvCell = v => { if (v == null) return ''; const s = String(v); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csv = rowsArr => '﻿' + rowsArr.map(r => r.map(csvCell).join(',')).join('\n') + '\n';

// White product presentation (tools/make-white-images.js): an image with a white derivative is imported as that
// derivative (im.white); the original stays in sources/ and media/. A single-variant product whose first photo is an
// interior but which has a studio photo further on gets the studio photo first, so cards show the piece itself.
{
  const wfile = path.join(ROOT, 'catalog/white-images.json');
  const white = fs.existsSync(wfile) ? JSON.parse(fs.readFileSync(wfile, 'utf8')).filter(r => r.white) : [];
  const mediaName = im => im.src.startsWith('sheet/') ? 'misofa-' + path.basename(im.src).replace(/\.(png|jpe?g)$/i, '.jpg') : im.local ? 'site-' + path.basename(im.local) : null;
  for (const p of products) {
    for (const im of p.images) { const w = white.find(r => r.handle === p.handle && r.src === mediaName(im)); if (w) im.white = w.white; else delete im.white; }
    if (p.variants.length === 1 && p.images.length > 1 && !p.images[0].white) {
      const k = p.images.findIndex(im => im.white);
      if (k > 0) { const [im] = p.images.splice(k, 1); p.images.unshift(im); p.images.forEach((x, i) => { x.position = i + 1; }); }
    }
  }
}
// catalog.json (preview + docs). Image "src" for sheet photos = theme-preview path; CSV uses the Files placeholder.
const strip_ = p => { const { _recs, _site, _siteRec, _blocking, ...rest } = p; return rest; };
W('catalog/catalog.json', JSON.stringify({ built: new Date().toISOString(), sources: { sheet: 'Google Sheet 1SBGbDnITN5TSaChenxX8WkLoPApI9U3X375AiDM-ZM4 (export XLSX)', site: 'misofa.ma /wp-json/wc/store/v1/products' },
  nav: NAV, products: products.map(strip_), collections }, null, 1));
W('catalog/collections.json', JSON.stringify(collections.map(({ product_handles, ...c }) => ({ ...c, products_count: product_handles.length })), null, 1));

// reconciliation
const R = [['source', 'source_id', 'nom_source', 'dimensions_source', 'prix_initial', 'prix_promo', 'remise_source', 'decision', 'produit_shopify', 'statut', 'type', 'correspondance_site', 'conflits', 'remarques']];
for (const p of products) if (p._recs) for (const s of p._recs) R.push(['tableau', s.r.source_id, s.r.name_raw.trim(), s.r.dimensions_raw, s.r.price_initial, s.r.price_promo, s.discount_given != null ? s.discount_given + ' %' : '',
  s.duplicateOf ? 'fusionné (doublon)' : s.aliasOf ? 'fusionné (même produit)' : p.variants.length > 1 ? 'variante' : 'produit', p.handle, p.status, p.product_type, s.site ? 'site#' + s.site + ' ' + L.dec(siteById[s.site].name) : '',
  s.conflicts.join(' | '), [s.blocking ? 'BLOQUANT : ' + s.blocking : '', ...s.flags].filter(Boolean).join(' | ')]);
for (const s of sheetRecs.filter(x => x.duplicateOf)) R.push(['tableau', s.r.source_id, s.r.name_raw.trim(), s.r.dimensions_raw, s.r.price_initial, s.r.price_promo, '', 'fusionné (doublon de ' + s.duplicateOf + ')', products.find(p => p._recs && p._recs.some(x => x.r.source_id === s.duplicateOf))?.handle, '', s.type, '', '', s.flags.join(' | ')]);
for (const s of siteRecs) { const m = L.money(s.p); const prod = products.find(p => p._site && p._site.includes(s.p.id));
  R.push(['site', 'site#' + s.p.id, s.name, strip(s.p.description), m.regular, m.sale, '', s.decision, prod?.handle || '', prod?.status || 'non importé', prod?.product_type || '', s.p.permalink, '', s.flags.join(' | ')]); }
W('catalog/reconciliation.csv', csv(R));

// Shopify CSV. Sheet photos: {{FILES_BASE}} placeholder until uploaded (tools/apply-files-base.js); site photos: public misofa.ma URLs.
const imgUrl = im => im.white ? `{{FILES_BASE}}${im.white}` : im.src.startsWith('sheet/') ? `{{FILES_BASE}}misofa-${im.file || path.basename(im.src).replace(/\.(png|jpe?g)$/i, '.jpg')}` : im.src;
const H = ['Handle', 'Title', 'Body (HTML)', 'Vendor', 'Product Category', 'Type', 'Tags', 'Published', 'Option1 Name', 'Option1 Value', 'Variant SKU', 'Variant Grams', 'Variant Inventory Tracker', 'Variant Inventory Policy', 'Variant Fulfillment Service',
  'Variant Price', 'Variant Compare At Price', 'Variant Requires Shipping', 'Variant Taxable', 'Image Src', 'Image Position', 'Image Alt Text', 'Variant Image', 'Status',
  'Modèle (product.metafields.misofa.modele)', 'Dimensions (product.metafields.misofa.dimensions)', 'Collection principale (product.metafields.misofa.collection_principale)', 'Places (product.metafields.misofa.places)', 'Nom source (product.metafields.misofa.source_name)', 'Sources (product.metafields.misofa.source_ids)'];
const P = [H];
for (const p of products) {
  const n = Math.max(p.variants.length, p.images.length);
  for (let i = 0; i < n; i++) { const v = p.variants[i]; const im = p.images[i]; const f = i === 0;
    P.push([p.handle, f ? p.title : '', f ? p.body_html : '', f ? p.vendor : '', f ? p.taxonomy : '', f ? p.product_type : '', f ? p.tags.join(', ') : '', f ? 'TRUE' : '',
      f ? p.options[0].name : '', v ? v.option1 : '', v?.sku || '', v ? 0 : '', '', v ? 'deny' : '', v ? 'manual' : '', v ? (v.price / 100).toFixed(2) : '', v?.compare_at_price ? (v.compare_at_price / 100).toFixed(2) : '',
      v ? 'TRUE' : '', v ? 'TRUE' : '', im ? imgUrl(im) : '', im ? im.position : '', im ? im.alt : '', v?.image_src ? imgUrl(p.images.find(x => x.src === v.image_src)) : '', f ? p.status : '',
      f ? p.metafields.modele || '' : '', f ? p.metafields.dimensions || '' : '', f ? p.metafields.collection_principale : '', f ? p.metafields.places || '' : '', f ? p.metafields.source_name : '', f ? p.metafields.source_ids : '']); }
}
W('catalog/shopify-products.csv', csv(P));

// asset manifest
const A = [['produit', 'statut', 'position', 'role', 'source', 'fichier_original', 'url_import', 'variante']];
for (const p of products) for (const im of p.images) A.push([p.handle, p.status, im.position, im.role === 'site' ? 'photo du site (ambiance ou studio)' : 'photo studio du tableau', im.source, im.local, imgUrl(im), p.variants.filter(v => v.image_src === im.src).map(v => v.option1).join(' / ')]);
W('catalog/asset-manifest.csv', csv(A));

// redirects (WooCommerce permalinks -> Shopify)
const D = [['Redirect from', 'Redirect to', 'note']];
for (const s of siteRecs) { const from = new URL(s.p.permalink).pathname.replace(/\/$/, ''); const prod = products.find(p => p._site && p._site.includes(s.p.id) && p.status === 'active');
  const dupOf = O.site_duplicates_of_matched[String(s.p.id)]; const dupProd = dupOf && products.find(p => p._recs && p._recs.some(x => x.key === dupOf));
  const typeCol = c => ({ 'salons-dangle': 'salons-d-angle', 'salons-u': 'salons-en-u', 'chaises': 'chaises', 'table-de-salle-a-manger': 'tables-a-manger', 'tables-basses-dappoints': 'tables-basses', 'buffets-consoles': 'buffets', 'armoires-bibliotheques': 'bibliotheques', 'canapes-fauteuils': 'canapes', 'commodes-tables-de-chevet': 'tables-de-chevet', 'lits-matelas': 'lits', 'miroirs-accessoires': 'miroirs', 'coussin': 'coussins', 'accessoire-deco': 'objets-decoratifs' }[c]);
  const fallback = '/collections/' + (typeCol(s.p.categories[0]?.slug) || 'all');
  D.push([from, prod ? '/products/' + prod.handle : dupProd ? '/products/' + dupProd.handle : fallback, prod ? '' : dupProd ? 'doublon' : 'produit non publié : vers la collection']); }
for (const [old, to] of Object.entries({ 'salons-dangle': 'salons-d-angle', 'salons-u': 'salons-en-u', 'chaises': 'chaises', 'table-de-salle-a-manger': 'tables-a-manger', 'tables-basses-dappoints': 'tables-basses', 'buffets-consoles': 'buffets', 'armoires-bibliotheques': 'rangements', 'canapes-fauteuils': 'salon', 'commodes-tables-de-chevet': 'tables-de-chevet', 'lits-matelas': 'lits', 'miroirs-accessoires': 'miroirs', 'coussin': 'decoration', 'accessoire-deco': 'decoration', 'outdoor': 'all' }))
  D.push(['/product-category/' + old, '/collections/' + to, 'catégorie']);
D.push(['/shop', '/collections/all', ''], ['/contact', '/pages/contact', ''], ['/wishlist', '/', 'liste de souhaits supprimée'], ['/my-account', '/account', '']);
W('catalog/redirects.csv', csv(D));

// summary
const cnt = (a, f) => a.filter(f).length;
console.log(`products ${products.length}: active ${cnt(products, p => p.status === 'active')}, draft ${cnt(products, p => p.status === 'draft')}; from sheet ${cnt(products, p => p._recs)}, site-only ${cnt(products, p => !p._recs)}`);
console.log('collections in menu:', collections.filter(c => c.in_menu).map(c => `${c.handle}(${c.product_handles.length})`).join(' '));
console.log('empty (hidden):', collections.filter(c => !c.in_menu && !c.merchant_controlled).map(c => c.handle).join(' '));
