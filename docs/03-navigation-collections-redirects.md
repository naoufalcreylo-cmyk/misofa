# 03 — Navigation, collections, filters, redirects

## Collections (automated, by product type)

The rules for all 28 collections are in `catalog/collections.json`: handle, title, description, conditions and image.
The CSV import cannot create collections, so create each one in *Products > Collections > Create collection > Automated*.
- Use "Product type is equal to …".
- Use **any condition** for universes, which group several types.

| Universe (level 1) | Pieces | Collections (level 2) |
|---|---|---|
| Salon `salon` | 86 | Salons d'angle 19 · Salons en U 4 · Canapés 7 · Fauteuils & poufs 8 · Tables basses 34 · Tables d'appoint 12 · Meubles TV 2 |
| Salle à manger `salle-a-manger` | 46 | Tables à manger 20 · Chaises 18 · Buffets 8 |
| Chambre `chambre` | 10 | Lits 3 · Tables de chevet 7 |
| Rangements `rangements` | 13 | Armoires 1 · Bibliothèques 5 · Consoles 7 |
| Décoration `decoration` | 3 | Miroirs 2 · Luminaires 1 |

- **Defined but empty today.** Matelas, Commodes, Coussins, Objets décoratifs and Extérieur. Keep them out of the menu until they have active products.
  - The theme also hides any menu link to an empty collection automatically.
- **Hidden on purpose.** Coussins and Objets décoratifs: their site listings are drafts with non-distinctive titles.
- **No children's or office furniture** exists in either source, so there is no collection for it.
- **`promotions`** is an automated collection with the condition "Tag is equal to promo": tag a product `promo` to add it to this merchant-run selection. Leave it out of the menu.

## Menus (Online Store > Navigation)

**main-menu** ("Menu principal"): the handle must stay `main-menu`, because breadcrumbs and collection chips read it.
```
Salon                  → /collections/salon
  Salons & assises     → /collections/salon   (heading: level 2 item holding level 3 links)
    Salons d'angle     → /collections/salons-d-angle
    Salons en U        → /collections/salons-en-u
    Canapés            → /collections/canapes
    Fauteuils & poufs  → /collections/fauteuils
  Tables & meubles     → /collections/salon   (heading)
    Tables basses      → /collections/tables-basses
    Tables d'appoint   → /collections/tables-d-appoint
    Meubles TV         → /collections/meubles-tv
Salle à manger   → /collections/salle-a-manger
  Tables à manger / Chaises / Buffets
Chambre          → /collections/chambre
  Lits / Tables de chevet
Rangements       → /collections/rangements
  Armoires / Bibliothèques / Consoles
Décoration       → /collections/decoration
  Miroirs / Luminaires
```
- **Headings.** A level 2 item that holds level 3 links is shown as a column heading in the dropdown (« Salons & assises », « Tables & meubles ») and as a small label in the mobile accordion. Its own link is not shown; point it at the department collection. Departments without headings (Salle à manger, Chambre…) get a single short list. The collection subnav and the breadcrumbs skip headings and use their links.
- Each universe link points to its own collection. That collection is the "Voir tout (n)" link in the mega menu and "Tout Salon" in the mobile accordion.
- Add Extérieur only when it has products.

**menu-secondaire**: L'univers MISOFA → `/pages/l-univers-misofa` · Showroom → `/pages/showroom` · Contact → `/pages/contact`

**footer** ("Boutique"): the five universes. **footer-service** ("MISOFA"): Contact · Showroom · Recherche. **footer-legal**: the policy pages, once written in *Settings > Policies*.

### Pages to create (Online Store > Pages)

| Title | Handle | Template |
|---|---|---|
| L'univers MISOFA | `l-univers-misofa` | `page.univers` |
| Showroom | `showroom` | `page.showroom` |
| Contact | `contact` | `page.contact` |

Page bodies can stay empty: the sections carry the content. Text written in a page body appears under the title.

## Filters (Search & Discovery app > Filters)

Enable: **Product type**, **Price**, **Availability**.
- The theme shows a filter only when it can narrow the list: two or more populated values, or a filter already active.
- So Availability appears only once some products are sold out, and Type only in collections that mix types.
- **Do not add filters for empty attributes** (material, colour, finish): no source supplies them.
  - Add each one only when its metafield is filled for the products concerned.

## Complementary products (Search & Discovery > Product recommendations)

Product pages show "Pour compléter" from these complementary products, and fall back to Shopify's related products.
Suggested pairs, all photographed together or within the same range:
- ZENITH tables with CLARA chairs (photographed together at the showroom).
- Each salon d'angle with tables basses of the same range.
- Buffet ORGA, console WAVY and miroir WAVY together.

**To confirm by MISOFA:** the ZENITH / CLARA pairing used in the homepage "Composer un intérieur" scene.

## Redirects (Online Store > Navigation > URL Redirects > Import)

`catalog/redirects.csv` holds 207 rows (`Redirect from`, `Redirect to`):
- `/product/<slug>` → `/products/<handle>`
- `/product-category/<slug>` → `/collections/<handle>`

Notes:
- Site listings that were not imported, or were merged into another product, redirect to their collection, or to the merged product.
- Import the redirects **after** the products and collections exist.
- The domain stays on the current site until MISOFA decides to switch. Redirects only take effect once misofa.ma points to Shopify.

## Money format (Settings > General > Store currency > Change formatting)

- HTML with currency: `{{amount_no_decimals_with_space_separator}} DH`
- HTML without currency: `{{amount_no_decimals_with_space_separator}} DH`

These render prices as "15 550 DH", which is what the screenshots show.
