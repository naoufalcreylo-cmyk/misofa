# 05 — Validation report

All tests ran on 14 December 2026 against the local preview (`node tools/preview/server.js 4200`), in Chrome via playwright-core.

The preview renders the real theme files with Liquid. It emulates these parts of Shopify:
- JSON templates and section groups, and the Section Rendering API.
- The Ajax Cart API, predictive search and recommendations.
- Storefront filters and sorting.

It does not emulate checkout, the Shopify image CDN or the Shopify font CDN.

## Results

| Check | Tool | Result |
|---|---|---|
| Theme structure and schemas, template ↔ schema settings and blocks, snippets, assets, 155 translation keys | `node tools/validate-theme.js` → `qa/theme-validation.json` | **0 errors, 0 warnings** |
| Interaction flows | `node tools/qa-flows.js` → `qa/flows.json` | **72 / 72 passed** |
| Liquid render errors on all page types | Preview | None |

### Interaction checks (all passed)

- **Mega menu:**
  - Opens on hover and closes on leave.
  - Opens with Enter; Tab moves into the panel.
  - Escape closes it and returns focus.
  - Lists collections with counts and "Voir tout (n)".
- **Mobile navigation:**
  - The drawer opens and the accordion reveals the collections.
  - Secondary links are present.
  - Escape closes it and focus returns to the burger.
- **Search:**
  - The dialog opens with focus in the field.
  - Predictive results appear (product and collection).
  - Enter leads to the results page; an empty search shows the empty state.
- **Collection:**
  - The filter drawer shows only populated facets.
  - A filter is applied through the URL, with its active chip.
  - Price-ascending sort is verified on the returned prices.
  - An empty collection shows the empty state.
  - Empty collections are absent from the menu.
- **Product:**
  - Choosing a variant updates the URL, price, dimensions row, form variant id and gallery image.
  - The WhatsApp link carries the product name, the chosen size and the product URL.
  - Zoom opens and closes with Escape.
- **Cart:**
  - Add opens the drawer with the count at 1 and the chosen size shown.
  - Quantity +1 updates the line and the count.
  - Remove shows the empty state and hides the count.
  - The cart page add, update and remove flow works.
- **Checkout handoff:** the drawer and the cart page both post to `/cart` with `name=checkout`.
  - That is Shopify's native route to checkout. Checkout itself is not testable locally.
- **Without JavaScript:** the native product form adds to the cart and lands on `/cart`.
- **Sold out** (preview started with `MISOFA_SOLDOUT`, because the catalogue has no stock data):
  - The button is disabled with "Épuisé" and the card shows a flag.
  - A sold-out size is marked; switching back to an available size re-enables the button.
- **Mobile sticky purchase bar:** hidden at the top; shown once the purchase block has scrolled away.
- **Horizontal overflow:** none at 390, 768 and 1440 px across 11 page types.
- **Layout shift (CLS):** at most 0.001 on the homepage, a collection and a product page.
- **Accessibility, axe-core WCAG 2.0/2.1 A and AA:** no violations on the homepage (desktop and mobile), a collection, a product (desktop and mobile), the cart, contact and search.
  - Exactly one `h1` per page.
  - The first Tab reaches the skip link, which moves focus to the content.
- **Console:** no JavaScript errors.

## Performance (local preview, indicative)

| Page | Requests | Transferred | of which images | LCP (local) |
|---|---|---|---|---|
| Home, 390 px | 19 | 2.3 MB | 2.1 MB | 1.1 s |
| Collection Salon, 390 px | 24 | 1.0 MB | 0.8 MB | 0.9 s |
| Product ZENITH, 390 px | 32 | 2.5 MB | 2.3 MB | 0.6 s |

- **The image weight is an upper bound.**
  - The preview serves the 1600 px file for every `srcset` width.
  - On Shopify, `image_url` + `image_tag` serve the width the screen needs, so a 390 px phone receives files roughly 3 to 4 times lighter.
  - Measure again with Lighthouse on the development theme.
- **Code weight:** CSS 40 KB and JS 23 KB, unminified and with no dependencies. The script is deferred.
  - Fonts: two families from the Shopify font library, with `font-display: swap`; the body and heading fonts are preloaded.
- **Loading:**
  - Only the hero image (and the first product photo) load eagerly with `fetchpriority=high`; everything else is lazy.
  - Recommendations load when they approach the viewport.

## SEO and structured data

- Each page has a canonical URL, title and meta description.
- Open Graph and Twitter tags come from the `meta-tags` snippet.
- **JSON-LD:**
  - A single `FurnitureStore` block on the homepage only.
  - On product pages, Shopify's own `structured_data` filter, once per page (no duplication).
- **Breadcrumbs** follow the main menu and `misofa.collection_principale`.
- The password page is `noindex`.

## Not verified here

These have to be checked on a development theme once the store exists:
- The real checkout.
- Search & Discovery filters and complementary products.
- Shopify Files URLs.
- Money format.
- Lighthouse on the CDN.
- `shopify theme check` with the official CLI.

## Re-running

```
npm install
node tools/preview/server.js 4200
MISOFA_SOLDOUT=chaise-clara,table-a-manger-zenith#1 node tools/preview/server.js 4201
node tools/validate-theme.js
node tools/qa-flows.js
node tools/shot.js http://127.0.0.1:4200/ qa/shots/home 390,768,1440 --full
```
