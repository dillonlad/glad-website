---
version: 1
slug: "src-components-shop-shoppage-tsx"
primary_target: "src/components/shop/ShopPage.tsx"
related_targets: ["src/components/shop"]
---

## Scope

Decision (2026-12-07): the owner chose **Aisles**. Index, Counter and the ?design= switcher were removed; /shop is the Aisles design only. Read the contract below for the Aisles parts.

The online shop at /shop (src/components/shop/), built three ways for the owner to compare: Index, Aisles and Counter, switched with ?design=. Visitor mode: Operate (find a product, read its price, add it). Audience: shoppers and local patients, often older and on a phone. Data: the /website/shop API (≈2,800 products, 13 departments, 44 subcategories). Every product is currently out of stock; 518 have no price ("Price in store"). Add to basket opens the existing "not ready" dialog.

## Direction contract

THESIS: One catalogue, three ways in. Index finds by what you know (name, barcode, PIP code, A–Z). Aisles walks the shop's departments like its shelves. Counter starts from what is wrong, the way you would ask at the pharmacy counter. Each refuses the generic left-filter grid of white cards.

OWN-WORLD: The site's world, unchanged: logo blue and green, navy fields, sky and mint tints, Young Serif display, Atkinson body, green chamfered tickets with an eyelet carrying prices. Index: navy search band, dense ruled rows, a small green price tag per row, an A–Z rail. Aisles: department rails where mint product tickets hang on strings from a navy shelf rail. Counter: a navy side rail of departments and needs, a sky "counter" panel with the category's description and an ask-a-pharmacist action, mint ticket cards.

STORY: A visitor searches or browses, sees the price and stock state at once, opens a product for details, and adds it (the not-ready dialog explains checkout is coming). Pharmacy-only items say a pharmacist checks the order.

FIRST VIEWPORT: Header; the design switcher as a slim segmented bar. Index: navy band with a large search field and the A–Z rail, then the first ruled results. Aisles: aisle-sign department pills, then the first two departments' hanging-ticket rails. Counter: side rail at left; "What can we help with?" with need buttons, then products.

FORM: dealt structures 6 (A–Z formulary index), 3 (aisle shelf rails), 5 (counter, need-led), built all three at the owner's request instead of locking one. seed:b7ea55fef5cd1e63

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Constraints

No invented claims, ratings, stock or delivery promises. Prices and stock only from the API. WCAG 2.2 AA, 44px tap targets, standard controls (search input, buttons, links, select, pagination). Filters live in the URL so switching design keeps them. Product pages at /shop/product/<slug> are shared by all three designs.
