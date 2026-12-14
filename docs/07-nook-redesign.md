# Visual revision on the Nook reference (Wonder theme, Nook preset)

The Nook demo (wonder-theme-interior.myshopify.com) was used as the visual and interaction reference. The code is original MISOFA theme code in `theme/`. No Nook photograph, asset or code is used. MISOFA keeps its logo, products, photography, French copy and business information.

## What the Vercel site is

https://misofama.vercel.app runs the local Liquid preview (`tools/preview`) as a serverless function. It renders the real theme files in `theme/` with the catalogue in `catalog/catalog.json`.

It is a demonstration, not the store, and it is not indexed (`X-Robots-Tag: noindex`). The preview emulates the following, but they are only real once the theme is installed on Shopify:
- cart
- predictive search
- filters
- checkout handoff

Every change described here was made in the theme itself. `dist/misofa-theme.zip` and the `shopify-theme` branch carry it.

## Main differences found before the revision

| Area | Before | Nook | Now |
|---|---|---|---|
| Typography | Jost (display) + Figtree | Mona Sans 400/500, restrained sizes | Mona Sans everywhere (Shopify font library `mona_sans_n4` / `mona_sans_n5`); headings at 500; body 16/24 |
| Header | One row, search icon only | Two rows; 680×48 rounded search field; nav row with chevrons | Same structure. Field "Que recherchez-vous ?" with inline predictive panel; account (if customer accounts are on); cart; departments with chevrons, then Showroom / Contact / L'univers MISOFA |
| Dropdowns | Two text columns + image for every department | Image tiles (Living room) or text columns (Dining room) | Salon = image tiles, one per collection. Others = text columns with counts + department photo. Choice is a header setting |
| Hero | Split layout, offset frame, large white space | Wide landscape photo, text lower left | "Grande image" section, about 632 px tall on desktop, lower-left overlay, gradient behind the text only |
| Below the hero | Numbered mosaic of 6 tiles | "Shop by Department": centered heading, small cut-out photos | "Explorer par rayon": six cut-out photos on white (Salons, Fauteuils, Tables à manger, Chaises, Lits, Rangements). 3-column grid on mobile |
| Editorial | Spotlight + story text block | Collage, rich text, featured collections | Collage of three showroom photos (Salons d'angle, Tables à manger, Canapés). Selection, spotlight and shop-the-room kept; the long story block is removed from the homepage (still on L'univers MISOFA) |
| Cards and controls | Serif-like display titles, square buttons | Title 16/400, price 16/500, pill buttons | Same metrics; pill buttons, quantity and size options; underlined text tabs |

## Compliance

| Requirement | Change made | Verification performed | Remaining limitation |
|---|---|---|---|
| Mona Sans everywhere | Theme setting defaults `mona_sans_n5` (headings) / `mona_sans_n4` (text). CSS uses only `--f-head` / `--f-body` | In Chrome: `document.fonts.check('500 16px "Mona Sans"')` = true; loaded faces Mona Sans 400 and 500; computed `font-family` of body and h1 = "Mona Sans" | In the preview the font comes from Google Fonts (same family). On Shopify it comes from the Shopify font library. Check once in the editor that "Mona Sans" is selected |
| Restrained headings, no manifesto hero | Display size clamp 2–3.6 rem at weight 500. Product h1 26–32 px. Section h2 26–38 px | h1 measured at 50.6 px at 1440 px (Nook: 57.6 px) | None |
| Two-level desktop header, central rounded search | `sections/header.liquid` rewritten: logo / 680×48 search field / account + cart; nav row below | QA: field visible and the search icon hidden at 1440 px; placeholder "Que recherchez-vous ?" | Account icon appears only if customer accounts are enabled |
| No demo entries; only real secondary links | Row 2 = main menu, then the secondary menu (L'univers MISOFA, Showroom, Contact) | Visual check; all homepage links return 200 in the preview | The three pages must exist in Shopify (see 03) |
| Dropdowns image-led or text-led | `mega--tiles` for the departments listed in the "Rayons affichés en vignettes" setting (default `salon`); text columns elsewhere | QA: opens on hover, Enter, Tab into panel, Escape closes and returns focus; closes on pointer leave | Tile photos use each collection's image, or else its first product photo. Set collection images in Shopify for the cleanest result |
| Search usable from the keyboard | Focus opens the suggestions; typing loads predictive results; Escape closes without clearing; Enter goes to `/search` | QA: 7 search checks including Escape and Enter, and the mobile dialog at 390 px | Predictive ranking in the preview is approximate. Shopify's own ranking applies on the store |
| Wide hero with lower-left overlay | `sections/hero-banner.liquid`: image, optional mobile image, focal point, overlay strength, label, heading, 1–2 links, "En photo" caption | Screenshots at 1440 / 768 / 390 px; text contrast on the gradient | The photo (salon ORLANDO) is a 1254 px square crop, shown about 1.15× upscaled at 1440 px. A 2000 px landscape photo would be sharper. Static (no slideshow), so no controls are needed |
| Department row below the hero | `sections/department-list.liquid`. Blocks skip empty collections | QA: every shortcut page lists products (salon 86, fauteuils, tables-a-manger, chaises, lits, rangements) | The six photos must be uploaded to *Content > Files* (list in 02) |
| Invalid `shopify://collections` link | Mosaic removed. New sections only link to collections, or fall back to `routes.collections_url` | QA: no `shopify:` or empty href on the homepage; every internal homepage link returns 200 | None |
| Product cards | Type 11 px caps, title 16/400, price 16/500 (+0.03em), pill discount badge | Visual check against Nook card metrics | Card ratio stays 4:3 (setting). 1:1 is available, but would show bands around the sheet photos that have a grey backdrop |
| Collection pages | Same functions (sub-collection chips, filters, sort, count, mobile drawer), restyled (pill sort, rounded fields) | QA: filter via URL + chip, sort ascending, empty collection, mobile filter drawer, no overflow | None |
| Product page | Restyled title, price, size pills, quantity, buttons. No invented angles: thumbnails appear only when a product has more than one photo | QA: variant → URL, price, dimensions, form id, WhatsApp text, gallery; zoom; sticky bar; sold-out | Products with one photo show one photo; extra photos must come from MISOFA |
| Cart / checkout handoff | Unchanged logic | QA: add, count, quantity, remove; the drawer and cart page post to `/cart` with `name=checkout` | Real checkout only on Shopify |
| Footer | Unchanged content (address, hours, phone, e-mail, itinerary), new type | Visual check | Policy links appear once policies are written in Shopify |
| Catalogue untouched | No change in `catalog/` or the import CSV | `git diff --stat catalog/` is empty | — |
| Accessibility | Labels, `aria-expanded`/`aria-controls`, focus return, one h1, skip link | axe (WCAG A/AA) on 8 page/width combinations; QA "one h1" | — |
| Theme validity | 3 new sections + 1 snippet; 2 old sections removed (not referenced) | `node tools/validate-theme.js`: 0 errors, 0 warnings. `node tools/qa-flows.js`: 80/80 | Run `shopify theme check` once the Shopify CLI is available |

## Screenshots

- Before: `qa/before/` (previous design).
- After: `qa/after/` (home, collection, product, showroom at 1440, 768 and 390 px; full homepage at 1440 and 390 px).
- Nook at the same widths: `qa/nook/` (local only: these captures contain Nook demo assets and are not pushed to the public repository).
- Side by side (before / after / Nook): `qa/compare-home-1440.png`, `qa/compare-home-768.png`, `qa/compare-home-390.png` (local only, same reason).
