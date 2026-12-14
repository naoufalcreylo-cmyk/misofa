# 02 — Catalogue mapping and import workflow

## Result

| | Count |
|---|---|
| Source records | 314 (125 sheet rows + 189 site listings) |
| Shopify products | 236: **158 active**, 78 drafts |
| From the sheet / site-only | 111 / 125 |
| Variants | 248 (10 products with size variants) |
| Images | 734 references, 492 unique optimized files in `media/` |
| Redirects | 207 |

## Field mapping

| Shopify column | Source |
|---|---|
| Handle | `<famille>-<modèle>` in lower case, stable across runs (e.g. `table-a-manger-zenith`) |
| Title | Family + model, with the corrected spelling (see 01) |
| Type | Family. It drives the smart collections. |
| Product category | Shopify taxonomy (Furniture > …) |
| Option1 "Dimensions" | The sheet dimension string, unchanged (e.g. `220*110 CM`); one variant per size |
| Variant Price | PRIX PROMO |
| Variant Compare At Price | PRIX INITIAL, only when it is higher than the price |
| Body (HTML) | Empty. No description was invented; the site descriptions only repeated the dimensions. |
| Image Src | Sheet photo first (`{{FILES_BASE}}misofa-imageNN.jpg`), then site photos (public misofa.ma URLs) |
| Variant Image | The photo of that size, when the sheet has one |
| Status | `active`, or `draft` when a record is incomplete or ambiguous |
| Inventory | Not tracked (no stock data was supplied) |
| Metafield `misofa.modele` | Model name (e.g. ZENITH), shown as the card and product title |
| Metafield `misofa.dimensions` | Dimension string for single-size products |
| Metafield `misofa.collection_principale` | Handle of the main collection, used for breadcrumbs |
| Metafield `misofa.places` | Number of seats, only when stated in a source |
| Metafields `misofa.source_name`, `misofa.source_ids` | Traceability: the original name and the row or listing IDs |

The product page also reads these optional metafields, which are empty today and filled in by the merchant later:
- `misofa.configuration`, `misofa.matieres`, `misofa.revetement`, `misofa.finition`
- `misofa.entretien`, `misofa.livraison`

An empty field is never shown.

### Metafield definitions to create (Settings > Custom data > Products)

| Namespace and key | Type | Name |
|---|---|---|
| misofa.modele | Single line text | Modèle |
| misofa.dimensions | Single line text | Dimensions |
| misofa.collection_principale | Single line text | Collection principale |
| misofa.places | Integer | Places |
| misofa.configuration | Single line text | Configuration |
| misofa.matieres | Multi-line text | Matières |
| misofa.revetement | Single line text | Revêtement |
| misofa.finition | Single line text | Finition |
| misofa.entretien | Rich text | Entretien |
| misofa.livraison | Rich text | Livraison et installation |
| misofa.source_name | Single line text | Nom source (interne) |
| misofa.source_ids | Single line text | Identifiants source (interne) |

Create the definitions **before** the import, so the CSV columns land in typed fields.

## Images

- **Derivatives.** `tools/make-derivatives.js` produces the derivatives:
  - Longest side up to 1600 px, never upscaled; JPEG quality 82 (mozjpeg); sRGB; transparency flattened on white.
- **4:3 canvas for sheet photos.** Sheet photos come in every proportion, from 0.6 to 2.3. They are brought to a common 4:3 canvas by repeating their outer backdrop pixels.
  - The product itself is never cropped, resized or retouched.
  - 6 photos whose edge is not a plain backdrop keep their original proportions (listed in `media/canvas-review.csv`).
- **Asset manifest.** `catalog/asset-manifest.csv` maps every image to its product, position, role, source file and import URL.
- **Site photos** are referenced at their public misofa.ma URL, so Shopify downloads them during the import.
  - misofa.ma must stay online until the import has finished.

## Import workflow (repeatable)

1. **Refresh the sources** (whenever the sheet changes; the client keeps adding rows):
   - Download the sheet as XLSX to `sources/sheet/workbook.xlsx`.
   - Run `node tools/map-sheet-images.js`, then `node tools/read-workbook.js`.
2. **Review new rows.** Run `node tools/match-report.js` and record decisions in `catalog/overrides.json`.
3. **Build:**
   - `node tools/build-catalog.js` writes `catalog/*` (products CSV, reconciliation, manifest, redirects, collections).
   - `node tools/make-derivatives.js` creates only the new images.
4. **Check the change report.**
   - Run `node tools/catalog-diff.js`. It writes `catalog/changes.csv`: new products, changed titles, prices, status or images, and products absent from the sources.
   - `reconciliation.csv` lists every source row with its decision.
   - Handles are stable (`stable_key` = family | model | dimensions), so a re-run updates the same products.
5. **Upload the photos.** In Shopify admin, *Content > Files*, upload all `media/misofa-image*.jpg` files without renaming them.
6. **Fill in the photo URLs.**
   - Copy the URL of one uploaded file, keeping everything up to `/files/`.
   - Run `node tools/apply-files-base.js "https://cdn.shopify.com/s/files/1/…/files/" --check`.
   - This writes `catalog/shopify-products.ready.csv`. `--check` confirms every URL is reachable.
7. **Import.** *Products > Import*, choose `shopify-products.ready.csv`.
   - On re-imports, tick "Overwrite products with matching handles".
   - After a successful import, run `node tools/catalog-diff.js --save` so the next report compares against what is in the store.
   - Nothing is ever deleted: Shopify's CSV import does not delete products. A product missing from the sources stays in Shopify unchanged; the change report lists it so it can be archived by hand.
8. Check the draft products and decide on each (see 06).

Shopify downloads each `Image Src` during the import, so every image URL must be public. Files CDN and misofa.ma URLs are.

## White product images

Product cards and galleries use one white presentation. The originals in `sources/` and `media/` are never modified.
- `node tools/audit-product-images.js` classifies every image as `white`, `studio-grey` (a studio backdrop of 220–250) or `interior`, and writes `catalog/image-audit.json`.
- `node tools/make-white-images.js` writes `media/white-<name>.jpg` for every studio image of an active product:
  - the backdrop is evened to white, and residue near the frame edges, away from the piece, is feathered;
  - the furniture keeps its tones, texture and shadow;
  - the piece is trimmed and centred on a 4:3 white canvas, with a share of the canvas set by product type (a chair is not scaled like a sofa);
  - it is never enlarged: a small source gets a smaller canvas.
  
  Skipped images keep their original, and `catalog/white-images.json` lists them: interior photos, pieces cut by the source frame (17) and sources that are too small (8).
- `node tools/build-catalog.js` imports each white derivative in place of its original (`{{FILES_BASE}}white-…jpg`). A single-variant product whose first photo is an interior gets its studio photo first.
- Result: 110 of the 158 active products lead with a white image; 176 white images in all.
- **Upload** every `media/white-*.jpg` to *Content > Files* together with the sheet photos, before `tools/apply-files-base.js`.

## Theme images (Files)

These images are used by the homepage and page templates. Upload them to *Content > Files* under the same names, then re-select them in the theme editor if they do not appear automatically:

`site-15686_2.jpg` (hero, salon ORLANDO); `dept-misofa-image3.jpg`, `dept-site-17875_0.jpg`, `dept-misofa-image49.jpg`, `dept-misofa-image64.jpg`, `dept-misofa-image24.jpg`, `dept-site-16195_0.jpg`, `dept-site-16378_0.jpg`, `dept-misofa-image107.jpg` (department row); `site-16195_4.jpg` (bedroom); `site-15591_3.jpg` (shop the room), `site-16047_1.jpg`, `site-16047_2.jpg` (showroom), `site-15508_1.jpg` (L'univers MISOFA). All are in `media/`.

The `dept-*.jpg` files are derivatives made by `node tools/make-dept-images.js` from the original product photos, which stay untouched. The script evens out the light-grey studio backdrop of two sources (`misofa-image3`, `misofa-image24`) to white, trims each piece to its outline, gives every piece a similar visual weight and centres it on a white 1200 × 900 canvas. It never stretches a photo and upscales by 1.25× at most. To change a department photo, add its source name to the script and run it again.

After adding or regenerating images, run `node tools/media-dims.js` so the local preview knows their real proportions (`catalog/media-dims.json`).
