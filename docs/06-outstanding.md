# 06 — Outstanding: store setup, assets and decisions

## A. Store setup (in this order)

The setup has to be done in MISOFA's Shopify store. The Shopify store connected during this work belongs to another business and was not used.

1. **Create or open the store.**
   - Currency: MAD. Language: French.
   - Money format: `{{amount_no_decimals_with_space_separator}} DH` (see 03).
2. **Upload `dist/misofa-theme.zip`** as an unpublished theme. Do not publish it until step 12.
3. **Create the metafield definitions** (table in 02).
4. **Upload the photos to Files:**
   - all `media/misofa-image*.jpg`;
   - the 13 theme images listed at the end of 02.
5. **Fill in the photo URLs:** run `node tools/apply-files-base.js "<Files URL>/" --check`.
6. **Import `catalog/shopify-products.ready.csv`**, then run `node tools/catalog-diff.js --save`.
7. **Create the 28 automated collections** from `catalog/collections.json`. A script on the Admin API can do this once an access token for MISOFA's store is provided.
8. **Create the menus** `main-menu`, `menu-secondaire`, `footer`, `footer-service` and `footer-legal`, and the pages `l-univers-misofa`, `showroom` and `contact` with their templates (03).
9. **Install Search & Discovery:** filters (Product type, Price, Availability) and complementary products (03).
10. **In the theme editor:**
    - Re-select any homepage images that did not attach.
    - Check that "Composer un intérieur" points to ZENITH and CLARA.
11. **Policies and other settings:**
    - Write the policies (*Settings > Policies*): returns, shipping, terms, privacy.
    - Set up shipping zones, payment methods and taxes.
    - If prices include VAT, tick "All prices include tax". The "Prix TTC" line then appears under the price; otherwise it is hidden.
12. **Test on the development theme:** an order through checkout, Lighthouse, and `shopify theme check`.
13. **Import the redirects** (`catalog/redirects.csv`).
14. **Publish the theme.**
15. **Switch the domain** only when MISOFA decides to. This is outside this delivery.

## B. Decisions MISOFA needs to make

| # | Decision | Where |
|---|---|---|
| 1 | Confirm the name corrections: PYRAMIDE (sheet: BYRAMIDE), MANHATTAN (MANHATAN), CADY (CADY DESING) | 01 |
| 2 | Choose the price, dimensions or family for the 27 sheet/site conflicts. The sheet is used today. Examples: VIERA (dimensions and family), BETTY, ARNO; the chairs whose site price has no discount | 01, `reconciliation.csv` |
| 3 | Correct NUMA: its promo price (49 990) is above its initial price (10 000). The product is a draft until then. | 01 |
| 4 | State TOTEM 2's family | draft |
| 5 | Decide on the 10 site products that were not imported: LIMOU, MADERA, MARIAH 100 cm, CLARA table 130, SYRA, OPALE RONDE, VALIA, VALIA GM, SEDIA PM, HARMONY 1 | 01 |
| 6 | Name the 73 draft site listings (cushions and decorative objects with identical titles), or leave them unpublished | `reconciliation.csv` |
| 7 | Confirm that ZENITH and CLARA are photographed together. The pairing is inferred from the photo. | homepage |
| 8 | Confirm the "7 jours sur 7" fact in L'univers MISOFA. It is derived from the posted hours (Monday–Saturday, Sunday). | homepage |
| 9 | Confirm the hero caption "salon ORLANDO" (photo of the ORLANDO listing) and the collage captions, identified from the site listings' photos | homepage |
| 10 | Say whether the site's "artisan workshop / hand-finished" claims can be used. They are not used today. | 01 |

## C. Content and assets to supply

- **Product descriptions:** the source sheet and site give none for most products, so product pages show the title, price, dimensions and the verified metafields only.
- **Policies:** no refund, shipping, privacy or terms text was found in the sources. Write them in *Settings > Policies*; the theme already styles those pages and links them in the footer once they exist.
- **Product photos for the white presentation.** 46 of the 158 active products have no usable white image, so their cards still show an interior or a tight grey studio shot. They fall into three cases:
  - **Interior photos only:** for example the bibliothèques NOBILI, KLAY, HIVE, BO-DAD and RUCHE; buffets BARI, NICOLA and PYRAMIDE; the TV unit PYRAMIDE; the mirror VIBES; the bedside tables LUXIO and FANCY 3 and 4; salons CHARMY, LEGNO and CASABLANCA U.
  - **Piece touching the frame:** 17 studio photos, for example salon ARNO, chaise DALIA and table BOHÈME RONDE.
  - **Source under 640 px:** for example salon ME-TIME, chaise BOSS and tables basses OLISA and STEP.
  
  The lists are in `catalog/white-images.json` and `catalog/image-audit.json`. A complete cutout on white, at least 1600 px wide, would let each join the white system: re-run `tools/make-white-images.js`, then `tools/build-catalog.js`. None of these products is used on the homepage.
- **Mixed dimension text:** some site products store all sizes in one dimension field, for example CLOUD (« 90 × 200 cm 120 × 200 cm … ») and canapé ELITE. Cards cut it to one line; separate variants or a clean metafield would read better.
- **Homepage confirmations:** the pieces linked to the room photo (`site-15591_3.jpg`) and the configuration photos come from the product pages they belong to. MISOFA should confirm each hotspot and caption before launch.
- **Delivery and installation terms:** zones, lead times and costs. The product-page section stays hidden until it is written.
- **Care advice:** per material, or one general text.
- **Product information:** materials, upholstery, finishes, seats and configurations, at least for the salons. These rows are hidden while empty.
- **Photos:**
  - Separate photos for products that share an image (CLARA 240 / OPALE 220, SCALA, GLORIA, GALET, ZENO, NOYA).
  - Sheet photos for DIVANO EN U and CHAISE CADY.
  - Landscape photos of 2000 px or more for the full-width hero. The site photos stop at 1254 px and are square, so the hero is a crop shown slightly upscaled on wide screens (about 1.15× at 1440 px).
- **Logo:** a vector file (SVG or PDF) would be sharper than the 1387 px PNG used to build the dark version. The original white version is kept in `brand/`.
- **Text for the L'univers MISOFA page:** history, values and team. The current texts state only verified facts.
- **Instagram:** the account could not be viewed (login wall). Any Instagram content has to be supplied directly.
- **Stock:** if quantities are to be tracked, the stock figures per variant. The sold-out states are ready.
