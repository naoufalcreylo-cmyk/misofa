// Shared normalisation for the MISOFA catalogue (sheet rows + current WooCommerce site).
const dec = s => String(s || '').replace(/&#8217;|&#039;|&#39;/g, "'").replace(/&#38;|&amp;/g, '&').replace(/&#8211;/g, '-').replace(/&nbsp;/g, ' ');
const fold = s => dec(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’`]/g, "'").toUpperCase().replace(/\s+/g, ' ').trim();

// Sheet tab -> product type (tab content verified 2026-12-14: one furniture family per tab)
const TAB_TYPE = { 'Feuil1': "Salon d'angle", 'Feuil2': 'Salon en U', 'Feuil3': 'Chaise', 'Feuil4': 'Table basse', 'Feuil5': 'Table à manger', 'Feuille 1': "Table d'appoint", 'Feuille 2': null };
// Category words written in the sheet names (removed to get the model name); typos seen in the sheet are listed explicitly
const PREFIXES = [
  [/^SALON /, null], [/^CHAISE /, null], [/^TABLE BASSE /, null], [/^TABLE A MANGER /, null],
  [/^TABLE D'A?P?POINT /, null], [/^TABLE D'APOINT /, null], [/^TABLE D'PPOINT /, null],
  [/^BUFFET /, 'Buffet'], [/ BUFFET$/, 'Buffet'], [/^CONSOLE /, 'Console'], [/ MEUBLE TV$/, 'Meuble TV'], [/^MEUBLE TV /, 'Meuble TV'],
];
function sheetModel(row) {
  let n = fold(row.name), type = TAB_TYPE[row.sheet];
  for (const [re, t] of PREFIXES) if (re.test(n)) { n = n.replace(re, ' ').trim(); if (t) type = t; }
  return { model: n, type };
}
// Site name -> model key: text before the first comma/period, minus category words and sizes
function siteModel(name) {
  let n = fold(name).split(/\s*[,.]\s*/)[0];
  n = n.replace(/\b(TABLE DE SALLE A MANGER|TABLES? BASSES?|TABLES? A MANGER|TABLES? D'APPOINTS?|TABLE MANGER|TABLE DE CHEVET\d*|CANAPE \d PLACES?|FAUTEUIL|POUF)\b/g, ' ')
       .replace(/\b\d+ ?CM\b/g, ' ').replace(/^SALON (U )?/, '').replace(/\s+/g, ' ').trim();
  return n;
}
const SITE_CAT_TYPES = {
  'salons-dangle': ["Salon d'angle"], 'salons-u': ['Salon en U'], 'chaises': ['Chaise'], 'canapes-fauteuils': ['Chaise'],
  'tables-basses-dappoints': ['Table basse', "Table d'appoint", 'Buffet'], 'table-de-salle-a-manger': ['Table à manger'],
  'buffets-consoles': ['Buffet', 'Meuble TV', 'Console'], 'commodes-tables-de-chevet': ['Console'],
};
// "450*190 CM" -> ["450","190"] ; French decimal comma kept as a string ("226,5")
const dimParts = s => (fold(s).match(/\d+(?:[.,]\d+)?/g) || []);
const money = p => { const m = 10 ** p.prices.currency_minor_unit; return { regular: +p.prices.regular_price / m, sale: +p.prices.sale_price / m }; };
module.exports = { dec, fold, sheetModel, siteModel, SITE_CAT_TYPES, dimParts, money, TAB_TYPE };
