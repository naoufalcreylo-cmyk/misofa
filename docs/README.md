# MISOFA — Shopify theme and catalogue: delivery

Status as of 14 December 2026. Nothing has been published, imported or connected to a store.
No MISOFA Shopify store was available during the work, so everything below was built and tested on a local preview.
The domain and the current misofa.ma site have not been touched.

## What is where

| Deliverable | Location |
|---|---|
| Theme source (Online Store 2.0) | `theme/` |
| Theme ZIP, ready for *Online Store > Themes > Add theme > Upload zip file* | `dist/misofa-theme.zip` |
| Screenshots at 390, 768 and 1440 px, plus open states (dropdowns, mobile menu, search, filters, cart drawer) | `qa/shots/` (current), `qa/before/` (previous design) |
| Source findings, conflicts and reconciliation | [01-sources-and-conflicts.md](01-sources-and-conflicts.md), `catalog/reconciliation.csv` |
| Catalogue mapping and import workflow | [02-catalogue-import.md](02-catalogue-import.md) |
| Navigation, collections, filters and redirects | [03-navigation-collections-redirects.md](03-navigation-collections-redirects.md) |
| Merchant editing guide (French, for the MISOFA team) | [04-guide-marchand.md](04-guide-marchand.md) |
| Validation report | [05-validation-report.md](05-validation-report.md) |
| Outstanding assets, decisions and store configuration | [06-outstanding.md](06-outstanding.md) |
| Visual revision on the Nook reference (differences, compliance table, screenshots) | [07-nook-redesign.md](07-nook-redesign.md) |
| Refinement round: departments, text menus, homepage, product and collection pages (before/after) | [08-refinement.md](08-refinement.md), `qa/compare-r2/` |
| Merchandising round: grouped menus, full-catalogue homepage, white product images (before/after) | [09-merchandising.md](09-merchandising.md), `qa/compare-r3/` |
| Improvement round 4: 4-column collections, tidy multi-size dimensions, ranked preview search, mobile announcement (before/after) | [10-improvement-r4.md](10-improvement-r4.md), `qa/r4/compare/` |
| Brand files: original logo, dark derivative, favicon | `brand/` |
| Optimized images (492 files, 60 MB) | `media/` |
| Tools: rebuild the catalogue, images, preview and tests | `tools/` (see 02 and 05) |

## Status by item

**Completed and tested locally**
- The theme: homepage, collection, product, cart, search, pages (contact, showroom, L'univers MISOFA), 404, blog and article, password, gift card, and classic customer-account templates.
- Interaction tests: 72 of 72 pass. They cover the mega menu, mobile menu, search, filters and sorting, variants, cart add/update/remove, the checkout handoff, sold-out states, keyboard use, overflow, layout shift and axe accessibility checks. See `qa/flows.json`.
- Static theme validation: 0 errors, 0 warnings (`qa/theme-validation.json`).
- Catalogue preparation: 236 products (158 active, 78 drafts). Also the reconciliation table, product CSV, asset manifest, redirects and collection rules.

**Completed, not testable without a store**
- Shopify's real checkout. The test stops at the handoff: a form posting to `/cart` with `name=checkout`.
- Real Search & Discovery filters and complementary products. The preview emulates both.
- The CSV import itself.

**External setup still required.** Each step is listed in [06-outstanding.md](06-outstanding.md):
- Create the store or development theme and upload the ZIP.
- Upload the photos to Files, then run `tools/apply-files-base.js` and import the CSV.
- Create the metafield definitions, menus, smart collections and filters.
- Import the redirects and set the money format.
- Answer the open catalogue decisions.

| [10-refonte-360.md](10-refonte-360.md) | Refonte « Cadre » : direction, constats, changements, images, tests, publication |
| [11-refonte-arcade.md](11-refonte-arcade.md) | Deuxième refonte « Arcade » : diagnostic, direction, pages, images et fidélité, tests, publication |
| [12-refonte-atelier.md](12-refonte-atelier.md) | Troisième refonte « Atelier » : palette élargie, emprise au sol, en-tête 1024 px, « Autour de la table », « En détail », briefs images, tests |
| [13-refonte-signature.md](13-refonte-signature.md) | Étape « Signature » : nouvelle typographie (Bricolage Grotesque + Figtree), rédaction réécrite, tests |
