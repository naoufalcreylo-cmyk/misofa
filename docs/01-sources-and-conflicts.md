# 01 — Sources, findings and conflicts

## Sources inspected

| Source | Access | What was used |
|---|---|---|
| Client Google Sheet "LES SALONS D'ANGELES 12", all 7 tabs | Read through the Sheets connector, plus a full XLSX export (`sources/sheet/workbook.xlsx`) | Names, dimensions, initial and promotional prices, displayed discount, and 123 product photos (floating images, mapped to rows through the drawing anchors) |
| misofa.ma (WooCommerce) | Public Store API (`/wp-json/wc/store/v1/…`), plus home and contact pages | 189 products, 14 categories, 381 full-size photos; contact details, opening hours, address; Instagram and TikTok links |
| sketch-design.ma | Public pages; screenshots in `research/refs/` | Benchmark only: room-scene grid, showroom block. Nothing reused. |
| Shopify Wonder theme, Nook preset | Public demo; screenshots in `research/refs/` | Pattern reference only: bento collection tiles, tabbed rails, spotlight, shop-the-room. No code or assets reused. |
| Instagram @misofa.ma | Linked from misofa.ma | **Not inspected.** The public page returns a login wall with no content. Nothing in the theme comes from Instagram. |
| Signature Meubles project | Local | Organisation method only. No branding, names, data, settings or design reused. |

The sheet tabs were all read. Two blank cells in the photo column of an export do not mean "no photo": the photos are floating images, retrieved from the XLSX.

**Photos that could not be retrieved:**
- **DIVANO EN U** (Feuil2) has no image in the sheet. Its site photos are used.
- **CHAISE CADY** (Feuil3) has no image in the sheet. Its site photos are used.

Every other sheet row has its photo.

## Tabs and columns

- **Tabs:** Feuil1 salons d'angle (19), Feuil2 salons en U (3), Feuil3 chaises (17), Feuil4 tables basses (37), Feuil5 tables à manger (21), Feuille 1 tables d'appoint (12), Feuille 2 buffets / meubles TV / consoles (15).
- **Columns:** PHOTO, NOM DU MODÉLE, DIMENSIONS, PRIX INITIAL, PRIX PROMO, REMISE. Feuil3 has no dimensions column.
- **Parsing:** French decimal commas and non-breaking spaces are handled. Dimension strings are kept exactly as written (e.g. `435*270*160 CM`). The theme displays them as `435 × 270 × 160 cm` and never labels any value as height.

## Rules applied

1. **The sheet is primary** for the fields it supplies: name, dimensions and prices.
   - The site supplements only on a reviewed match (`catalog/overrides.json`, about 50 pairs). It adds extra photos, and the product family when the sheet lacks it.
2. **Conflicts are recorded, not hidden.** Each conflict keeps both values and their sources in `catalog/reconciliation.csv` (column `conflits`).
   - The import uses the sheet value, per rule 1. Every conflict below is listed for confirmation before going live.
3. **Prices:**
   - PRIX PROMO becomes the price; PRIX INITIAL becomes the compare-at price.
   - The discount shown is computed from those two figures, never copied from REMISE.
   - A promo price higher than the initial price blocks the product: it is imported as a draft.
4. **Nothing is invented.** No materials, stock, reviews, warranties, delivery promises or manufacturing claims.
   - The site's "artisan workshop / hand-finished" wording is not used, because it is unverified.
5. **Variants** group only true sizes of one model, for example ZENITH 220 × 110 and 130.
6. **Drafts.** Incomplete or ambiguous records are imported as drafts, never published:
   - 73 site listings with non-distinctive titles (e.g. "COUSSIN", "OBJET DÉCORATIF"); one of them is also priced 0 on the site.
   - 1 with no model name, 2 with an unknown family, TOTEM 2 (family not stated in the sheet), and NUMA (price inconsistency).
   - Total: 78 drafts.

## Issues found in the sheet

| Issue | Rows | Handling |
|---|---|---|
| Promo price above initial price | NUMA (49 990 promo vs 10 000 initial) | Draft, blocked; owner to correct |
| Duplicate row | MARIAH 110 (Feuil4!R62 = R56) | Merged |
| Same product under two names | CADY / CADY DESING | Merged as CADY |
| Spelling | BYRAMIDE, MANHATAN, DESING, D'APOINT, D'PPOINT | Corrected in titles (PYRAMIDE, MANHATTAN, CADY, D'APPOINT). **Owner to confirm** |
| Displayed REMISE differs from the computed discount | KYOTO, VALIA, GLORIA 90, VENISE, AREA (45 vs 54 %), MARIAH table d'appoint (50 vs 62 %), PYRAMIDE TV 180 (55 vs 43 %), SANDRO | The computed value is shown on the site |
| Photo reused for different products | CLARA 240 / OPALE 220 (same image); SCALA, GLORIA, GALET, ZENO and NOYA rows | Kept as supplied; **owner to send distinct photos** |
| Family not stated | TOTEM 2 (photo shows a cabinet) | Draft |

## Sheet ↔ site conflicts (imported with the sheet value — to confirm)

| Row | Product | Conflict |
|---|---|---|
| Feuil1!R26 | SALON BETTY | Initial price 38 000 vs 33 000; promo 22 450 vs 19 990; dimensions 350×350 vs 350×340 |
| Feuil1!R38 | SALON VIERA | Initial price 45 000 vs 44 990; dimensions 435×270×160 vs 280×470×160; family "angle" (sheet) vs "U" (site) |
| Feuil1!R50 | SALON ARNO | Family "angle" (sheet) vs "U" (site) |
| Feuil1!R56, R74, R110 | LOREN, ME-TIME, BALERO PM | Small differences in the initial price |
| Feuil1!R86 | ORLANDO | Dimensions written in the opposite order (242×314 vs 314×242) |
| Feuil3 | OSAKA, KYOTO, VITA, VIVO, ELIO, CADY, ELVANO | Sheet shows initial price and discount; the site shows a single lower price with no discount (ELVANO is at 0 on the site) |
| Feuil4!R104 | HARMONY RONDE 1 | 120 cm vs 120×30 cm |
| Feuil4!R134 | SCALA | 100 cm vs "100×100 cm 70×70 cm" |
| Feuil5!R98, R110 | AREA, BRIELLA | Price differences |
| Feuille 1!R26 | DENISE | 60 cm vs GM 60×60×47 / PM 60×60×36 |
| Feuille 1!R50, R56 | JASMIN 45 / 65 | Price differences; site names "JASMIN PM / GM" |

## Site products not imported (decision needed)

- **10 to arbitrate:**
  - LIMOU (which size?), MADERA (size and price differ), MARIAH 100 cm (size not in the sheet).
  - CLARA table 130 cm, SYRA, OPALE RONDE, VALIA, VALIA GM.
  - SEDIA PM (same size and prices as MARIAH table d'appoint 40: the same product renamed?).
  - HARMONY 1.
- **2 duplicates** of already-matched products: SCALA, STAR.
- **2 empty listings:** price 0, no name.

Detail is in `catalog/reconciliation.csv` (column `decision`).
