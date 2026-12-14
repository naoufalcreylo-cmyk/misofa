# 08 — Refinement round

This round follows the visual revision in [07](07-nook-redesign.md). Every change is in the Shopify theme (`theme/`, `dist/misofa-theme.zip`). The Vercel site renders that same theme through the local preview. Before/after composites for each view at 1440, 768 and 390 px are in `qa/compare-r2/`. The raw screenshots are in `qa/before-r2/` and `qa/after-r2/`.

## 1. Explorer par rayon

**Cause of the grey boxes:** the source photos, not the CSS. Two of the six photos (`misofa-image3`, `misofa-image24`) were shot on a light-grey backdrop, about 241–249 out of 255. The others are white. The section itself sets no background.

**Fix:** `tools/make-dept-images.js` creates `media/dept-*.jpg` derivatives and leaves the originals untouched. For each photo it:
- evens the backdrop to white from the top and bottom bands;
- trims the photo to the piece;
- scales each piece to a similar visual area, never stretched and upscaled by 1.25× at most;
- centres it on a white 1200 × 900 canvas.

**Layout:** six items in one row from 1100 px. Three columns on tablet, two on mobile. Media boxes are 4:3, so labels share one baseline.

## 2. Menus déroulants

- Text only. Salon lists Salons d'angle, Salons en U, Canapés, Fauteuils & poufs, Tables basses, Tables d'appoint and Meubles TV, then « Voir tout le salon ».
- The panel is as tall as its links, with two columns above five links. It is kept inside the viewport near the right edge.
- The other departments work the same way, with matching « Voir toute la chambre » and similar labels.
- Mobile uses an indented text accordion.
- Images, product counts and the image settings were removed.
- Keyboard handling is unchanged and tested: Enter opens, Tab enters the panel, Escape closes and returns focus. When closed the panel is `hidden`, so no invisible layer can catch clicks.

## 3. Homepage

New order: hero, departments, **Angle, U ou canapé ?**, **Autour du canapé**, **Une salle à manger, pièce par pièce**, **Avant de commander**, showroom.

- The editorial collage and the spotlight were removed from the homepage because they repeated the image/text pattern and the same salons. Their section files remain available in the editor.
- **Configuration guide** (new section): three salon shapes, each with a one-sentence factual description. The model count and lowest price are computed from the collection.
- **Selection:** coffee tables, side tables and TV units, so it does not repeat the configuration guide. The QA checks that no product appears in two homepage sections.
- **Room:** full-width photo with hotspots, then « Sur la photo » and « Pour compléter » lists. A visible note says each piece is sold separately at its own price.
- **Buying guide** (new section): five general measuring and choosing questions, kept apart from a « Avec MISOFA » box that offers only contact channels. It contains no delivery, warranty or service promises.
- **Showroom:** title and text, a wide photo, then address and route, opening hours, and advice contacts. The « Acheter » column was removed.

No bestseller, review or popularity claim appears anywhere.

## 4. Product page

- The gallery follows the main photo's real ratio, clamped between 1:1 and 3:2. The 4:3 studio photos therefore fill the frame without bands.
- The dimension summary sits under the title, then the price block with any strikethrough price and discount.
- **An option with one value is not shown as a choice.** VIERA shows « 435 × 270 × 160 cm » as text. ZENITH keeps its two real size variants as pills, and the legend shows the selected value.
- The WhatsApp link carries the product name, the selected configuration and the variant URL. It updates when the variant changes.
- The sticky mobile purchase bar, sold-out states and complementary products are unchanged and tested.

## 5. Collection and supporting pages

- **Headings:** proportionate `page-title` headings on every template (collection, search, cart, pages, account, 404, blog, gift card).
- **Collection subcategories:** a compact text tab row (« Tout », then the subcategories) that scrolls horizontally on mobile, replacing the pill chips. Filter drawer, sort, grid and empty state are unchanged.
- **Contact:** channels list (WhatsApp, phone, e-mail) and a showroom block that can be turned off. The duplicate showroom section was removed.
- **L'univers MISOFA:** the h1 now comes first.
- **Policies:** policy pages get the same typography, but their text does not exist yet (see 06).

## 6. Checks

| Check | Result |
|---|---|
| `node tools/validate-theme.js` | 0 errors, 0 warnings |
| `node tools/qa-flows.js` (needs the sold-out preview on port 4201) | 87 / 87 |
| No horizontal overflow, 11 pages × 390 / 768 / 1440 | pass |
| Layout shift (CLS) on home, collection, product | ≤ 0.003 |
| axe accessibility, one h1 per page | pass |
| Dropdown text-only, sized to content, inside viewport | pass (Salon 450 × 238 px) |
| No product repeated across homepage sections | pass (24 distinct products) |
| Single-value dimension not shown as a choice | pass |
| WhatsApp message includes product and selected size | pass |
| No `shopify://` or empty links, every homepage link 200 | pass |

New checks this round: text-only menu, « Voir tout le salon », no duplicate products, sold-separately note, fixed-dimension display, selected-value legend and WhatsApp product name.

## 7. Still needed from MISOFA

- **Product descriptions, materials and finishes:** the sources contain none for most products.
- **Policy texts:** returns, shipping, terms, privacy.
- **Landscape photos** of 2000 px or more for the hero.
- **Room photo:** confirm the pieces linked to its hotspots.
- **Configuration photos:** confirm the captions.

See [06](06-outstanding.md) for the full list.
