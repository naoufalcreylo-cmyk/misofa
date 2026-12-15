# 10 — Improvement round 4 (independent review)

This round follows [09](09-merchandising.md). It was done on branch `improvement-r4` from a fresh audit
of the rendered site, not from the previous round's task list. The deployed preview
(https://misofama.vercel.app/) matches the previous commit and was left untouched.

Before/after composites: `qa/compare-r4/` — raw shots in `qa/r4/before` and `qa/r4/after`
(home, collection, product, search, all dropdown states, mobile menu, at 1440 / 768 / 390 px).
Regenerate with `node tools/shot.js` and `node tools/shot-states.js <url> <prefix>`.

## 1. What the audit confirmed and what it found

Confirmed working from round 3, no change needed: the two-row header with the search field,
Mona Sans loaded from Google Fonts (checked in `document.fonts`), the opaque white grouped
dropdowns sized to their content, the mobile text accordions with group labels and counts,
the homepage's eight-department selection, the white-image system (110 of 158 active products).

Found and fixed:

| Area | Before | After |
|---|---|---|
| Collection grid | 3 columns on desktop while search used 4; 86-piece salon took 8 tall rows | 4 columns (template + section default); the same page is ~30 % shorter, consistent with search |
| Multi-size products | lit ALBA / CLOUD showed the raw metafield « 140 × 200 cm 160 × 200 cm 180 × 200 cm » on cards and under the PDP title | Cards and PDP header show « 3 dimensions » (existing locale string); the PDP specs list each size on its own line |
| Dimension formatting | canapé MOON showed « 300cm » | « 300 cm » (dims snippet normalises a stuck lowercase « cm ») |
| Preview search | « table » returned 124 results led by salons d'angle (substring match over tags) | Ranked search: product family, then model name, then tags, then description. « table » now leads with dining tables |
| Announcement bar on mobile | Full hours wrapped to two lines | One line: « Showroom à Casablanca, Californie » (new `text_short` setting, merchant-editable) |

## 2. Files changed

- `theme/templates/collection.json`, `theme/sections/main-collection.liquid` — 4 columns.
- `theme/snippets/product-card.liquid` — multi-size metafield → « N dimensions ».
- `theme/sections/main-product.liquid` — same rule under the title; specs list one size per line.
- `theme/snippets/dims.liquid` — lowercase « cm » spacing.
- `theme/sections/announcement.liquid`, `theme/assets/misofa.css` — short mobile text.
- `tools/preview/server.js` — ranked search (preview emulation only; the theme itself is unchanged for Shopify search).
- `tools/shot-states.js` — dropdown / mobile-menu screenshot helper (kept for future rounds).
- `dist/misofa-theme.zip` — rebuilt.

## 3. Checks

| Check | Result |
|---|---|
| `node tools/validate-theme.js` | 0 errors, 0 warnings |
| `node tools/qa-flows.js http://localhost:4400` (with the sold-out instance on :4201) | 95 / 95 |
| Dropdowns opaque, grouped, aligned, sized to content | pass (states re-captured) |
| Mobile accordion, touch targets | pass |
| Overflow 390 / 768 / 1440, CLS, axe | pass (part of qa-flows) |

## 4. Round 4b — hero, trust strip, promotions, richer product page

Requested after review: a new homepage banner, and a product page that felt too short.

| Area | Before | After |
|---|---|---|
| Hero | Dark, saturated orange salon photo (ORLANDO), one CTA | Bright showroom photo (salon ARNO, `site-15644_1`), two CTAs (« Découvrir la collection » / « Visiter le showroom »), caption re-linked to `salon-arno` |
| Trust strip | — | Ajoutée sous le hero (adresse showroom, conseil WhatsApp, prix TTC), puis **retirée sur décision du client** : section et styles supprimés |
| Promotions | Discounts only visible as −% badges, scattered | New « Les bonnes affaires » grid after the selection: 4 families (fauteuil BERKELEY, canapé WAVE, table AREA, chaise ROMA, −51 à −60 %), each with « Vous économisez X DH » (new `show_savings` option on featured-products / price snippet) |
| Product page | Purchase panel, specs, related same-family rail only | New « Pour compléter » section (`product-complements`): cross-family pairing via merchant-editable collections (chaise → tables à manger, lit → chevets, salon → table basse, buffet → miroirs…), works without Search & Discovery. New « Voir les pièces au showroom » block in the buy panel (address, hours, link) |

Files added: `theme/sections/product-complements.liquid` (`service-points.liquid`, added then removed on client request).
Updated: `theme/templates/index.json`, `theme/templates/product.json`, `theme/sections/main-product.liquid`,
`theme/sections/featured-products.liquid`, `theme/snippets/price.liquid`, `theme/snippets/product-card.liquid`,
`theme/locales/fr.default.json` (`product.savings`), `theme/assets/misofa.css`. `dist/misofa-theme.zip` rebuilt.

Checks after round 4b: `validate-theme.js` 0 errors / 0 warnings; `qa-flows.js` 95 / 95.
Before/after: `qa/r4/compare2/` (home 1440 / 768 / 390).

## 5. Known limits (unchanged from 06 / 09)

- 46 active products still have no usable white cutout (interior-only photos, pieces touching the
  source frame, sources under 640 px). Cards for these keep the interior or grey studio photo —
  visible e.g. on « table » search results for BOHÈME. Needs new photography, not code.
- Checkout is not emulated locally; cart and drawer are emulated by the preview server.
- The ranked search is a preview approximation of Shopify's storefront search.

## 6. Round 4c — rich, separate L'univers MISOFA and Showroom pages

- **L'univers MISOFA** (`/pages/l-univers-misofa`) : hero (salon en U + mur d'art), brand story,
  « Cinq univers pour toute la maison » (tuiles blanches Salon / Salle à manger / Chambre / Rangements / Décoration),
  collage « Trois pièces de la maison » (photos d'intérieur liées aux collections), bloc showroom en fin de page.
- **Showroom** (`/pages/showroom`) : hero avec deux CTA (« Itinéraire » Google Maps, « Nous contacter »),
  bloc adresse/horaires/contact, scène « Dans l'espace d'exposition » (canapé ÉLITE), galerie « L'espace en images »
  (3 photos), « Les familles exposées ».
- **Images uniques** : audit des 32 images éditoriales des templates — chaque photo n'apparaît que sur une seule
  page (vérifié par script ; les vignettes produits des cartes restent naturellement partagées).
- Les deux pages étaient déjà liées dans le menu (L'univers MISOFA, Showroom) — liens vérifiés.

Checks : validate-theme 0/0, qa-flows 95/95. ZIP rebuilt. Shots: `qa/r4/after4/`.

## 7. Round 4d — store location section on the Showroom page

- New `store-location` section (inspired by a competitor layout, redone in the MISOFA system):
  address / hours / phone rows with icons, « Itinéraire » (real Google Maps listing) and WhatsApp
  buttons, and an interactive keyless Google Maps embed centred on the showroom address.
- It replaces the plain info columns on `/pages/showroom` and sits at the end of the page (hero → exposition → galerie → familles → localisation) ; all texts are merchant-editable.
- Checks: validate-theme 0/0, qa-flows 95/95. Shots: `qa/r4/after5/`.
