# 09 — Merchandising round

This round follows [08](08-refinement.md). Every change is in the Shopify theme (`theme/`, `dist/misofa-theme.zip`) and in the catalogue import (`catalog/shopify-products.csv`). The Vercel site renders that same theme and catalogue.

Before/after composites for the homepage, every dropdown, the collection, product, search, cart, contact and showroom pages, at 1440, 768 and 390 px, are in `qa/compare-r3/`. The raw screenshots (`qa/before-r3/`, `qa/after-r3/`, 57 MB) are kept locally and not committed; regenerate them with `node tools/shots-r3.js <url> <dir>`.

## 1. What the inspection found

| Area | State before this round |
|---|---|
| Salon menu text-only | Correct |
| Dropdown panel | White, but it faded in from transparent: during the first frames the hero showed through. Links were 15 px, in one undifferentiated list. |
| Homepage breadth | About two thirds of the page was about the salon. The only product row was 4 coffee tables in a carousel, after the configuration photos. |
| Configuration guide | Three 4:5 interior photos, about 700 px tall, with filler text (« Chaque modèle est présenté avec ses dimensions et son prix »). |
| Product imagery | Cards sat on a grey `#f5f5f4` box. 45 main photos carried a grey studio backdrop (220–250); 42 were interiors. Rows mixed all three. |
| Section spacing | Up to 122 px between sections at 1440 px. |

## 2. Menus

- **Panel:** opaque white (`#fff`), never faded. It has a 1 px border and a restrained two-layer shadow, sits flush under its trigger (checked: same x position), and is sized by its content.
- **Links:** 16 px, 40 px tall, with a grey hover and focus background and a visible focus outline. « Voir tout … » sits under a divider with an arrow.
- **Salon:** two titled columns, « Salons & assises » (Salons d'angle, Salons en U, Canapés, Fauteuils & poufs) and « Tables & meubles » (Tables basses, Tables d'appoint, Meubles TV). The panel measures 482 × 262 px.
- **Other departments:** a single short list (Décoration: Miroirs, Luminaires).
- **Groups are native Shopify menus:** a level-2 item holding level-3 links becomes a column heading, editable in *Navigation*. The collection subnav and the breadcrumbs skip these headings.
- **Mobile:** text accordion with indented links. Group titles appear as small labels, with product counts. The desktop columns are not reproduced in the drawer.
- **Behaviour:** an invisible bridge covers the gap between trigger and panel, so moving the pointer down never closes it. Keyboard, Escape and focus return are unchanged and tested.

## 3. Homepage: order and purpose

| # | Section | Shopping purpose |
|---|---|---|
| A | **Hero** (ORLANDO, the showroom interior) | Brand and place. It is now the medium height, so products start higher. |
| B | **Explorer les collections** | Eight shortcuts: Salons, Fauteuils, Tables basses, Tables à manger, Chaises, Lits, Chevets, Rangements. White 4:3 product images; small pieces keep a smaller scale. |
| C | **La sélection MISOFA** | Eight pieces from eight departments, in a 4 × 2 grid (2 columns on mobile): salon KAREN, canapé MOON, fauteuil SERENITY, table basse LUNELA, table SYRA, chaise CADY, lit ALBA, buffet ORGA. It makes no sales or popularity claim. |
| D | **Le salon, selon vos envies** | Choose the shape first: four collection links, each with a one-line description, the live model count and the lowest price. Then one model of each shape (BENTLEY, BALERO U, BERKELEY, fauteuil MOON). The large photos are gone. |
| E | **Autour de la table** | The verified showroom photo of table ZENITH and chairs CLARA, with hotspots. Beside it, the same two pieces as cards tagged « Sur la photo », plus table ECHEC and chaise ORIGA (not tagged). Buttons lead to Tables à manger, Chaises and Buffets. A note says each piece is sold separately. This is the page's shoppable room (brief item H): it is the only scene whose pieces are confirmed, so the two items are combined. |
| F | **Pour la chambre** | A real photo of the CLOUD bed (captioned « En photo : lit CLOUD »), with 2 beds and 2 bedside tables, and links to Lits, Tables de chevet and Armoires. |
| G | **Les pièces qui complètent l'intérieur** | A different composition: collection links in a side column (Buffets, Consoles, Bibliothèques, Meubles TV, Miroirs, Luminaires, with counts and prices), beside 6 pieces. |
| I | **Showroom**, then **Avant de commander** | Real showroom photo, address, hours and contacts. The five general questions follow, now at the bottom, as a closed list. |

- **No repeats:** 27 distinct products appear, none twice.
- **Collection links:** every one leads to a non-empty collection (15 links checked).
- **Editable:** all sections are in the Theme Editor. The new `featured-products` section (« Pièces à la une ») is used four times, with hand-picked products or a collection, and four compositions.

## 4. White product presentation

- **Product discovery:** a white 4:3 image, piece complete, centred, at a scale set by product type.
  - `tools/make-white-images.js` makes 176 derivatives (`media/white-*.jpg`) from the studio photos of active products. It evens grey backdrops to white, keeps the furniture's own tones and shadow, and never enlarges past the source.
  - The catalogue import uses them in place of the originals, so cards, galleries, cart lines and search results all share them. The originals are untouched.
  - 110 of the 158 active products now lead with a white image. All 26 product cards in the homepage selections use one (checked).
- **Editorial inspiration:** interior photos, used only for the hero, the dining scene, the bedroom feature and the showroom. A card whose only photo is an interior fills its frame instead of floating in white.
- **Not converted:** 46 products have no usable cutout. The list is in [06](06-outstanding.md); none appears on the homepage.

## 5. Rhythm and copy

- **Section gap:** now `clamp(40px, 5.2vw, 80px)`, which gives 75 px at 1440 px and 40 px at 390 px. The compact and airy settings were scaled the same way.
- **Copy:** short, factual French. I removed the filler sentences, invented no history, services, materials or testimonials, and used no Signature Meubles headings or sequence.

## 6. Across the store

- **Collection pages:** white cards, a text subnav of real collections (« Tout », Salons d'angle … Meubles TV, with headings skipped), and correct breadcrumbs.
- **Product pages:** the gallery opens on the white image in its true 4:3 ratio.
- **Search, cart, drawer:** 4:3 white thumbnails.
- **Contact and showroom:** the Showroom page's « Dans l'espace d'exposition » uses the new room layout (photo, card tagged « Sur la photo », sold-separately note).

## 7. Checks

| Check | Result |
|---|---|
| `node tools/validate-theme.js` | 0 errors, 0 warnings |
| `node tools/qa-flows.js` | 95 / 95 |
| Salon menu text-only, grouped, opaque white, 16 px links, aligned under trigger, inside viewport | pass |
| Homepage cards span ≥ 8 product types | pass (13) |
| Early selection of 8 pieces | pass |
| White images in homepage selections | 26 / 26 |
| Product selections on the homepage | 4 |
| No empty collection promoted | pass (15 links) |
| No product repeated across sections | pass (27 products) |
| Search, variants, cart, checkout handoff, sold-out states, no-JS add to cart | pass |
| Overflow at 390 / 768 / 1440 px, CLS ≤ 0.003, axe | pass |

## 8. Still needed (see 06)

- Studio cutouts on white for the 46 products listed.
- Product descriptions, materials and finishes.
- Policy texts.
- Confirmation of the bedroom caption and the dining hotspots.
- Landscape hero photo of 2000 px or more.

**External Shopify setup still required:**
- Upload `media/white-*.jpg` and `media/dept-*.jpg` with the other Files.
- Build the main menu with the two Salon headings, as in [03](03-navigation-collections-redirects.md).
- Import the catalogue CSV.
- Install the theme ZIP.
