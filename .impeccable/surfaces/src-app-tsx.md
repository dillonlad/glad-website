---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

## Scope

Home page of glad-website (src/App.tsx and children). Visitor mode: Persuade. Audience: local patients of Lowdham and Calverton plus shoppers, with equal weight. Actions: call or find a branch, sign up for free repeat prescription collection and delivery, browse the shop by department (store directory fed by the shop API, fetched just before it scrolls into view), ask a pharmacist (phone or WhatsApp). No live contact form yet.

## Direction contract

THESIS: Glad Pharmacy as its own logo, turned into a page. The ring-and-cross mark is the signature object that the branch tickets hang from, and the green underline closes the hero and the contact heading. The page refuses the stock-photo hero above icon cards.

OWN-WORLD: The logo blue #4689C8 and logo green #5CB85C, deepened to navy #163D63 for the hero and contact fields, blue-deep #2B6AA6 for actions and links, and green-deep #2E7D32 for text. White pages with sky (#EEF4FA) and mint (#EAF6EA) tints. Green hanging tickets with a chamfered top and a punched eyelet carry the facts: branch status and product prices. Display type is Young Serif, body is Atkinson Hyperlegible Next, and Nunito is used only in the redrawn logo. No mesh or net textures.

STORY: The visitor sees which branch is open now and taps to call it. They learn which free NHS services they can walk in for, Pharmacy First first. They sign up for prescription delivery and browse the shop. GPhC registration details are visible at the close.

FIRST VIEWPORT: A white header with the full-colour logo at left. Below it, a navy field: the headline "Ask your pharmacist, not the Internet." in white, with the turn in logo green, set large across the left. The logo mark, enlarged, sits top right and bleeds off the top edge. Two green branch tickets hang from the mark on white strings, each with its live open/closed state, a seven-day hours strip with a now marker, and a tap-to-call number, which is the primary action. A green underline that turns up at its end draws in along the base of the hero.

FORM: The roll assigned grounded candidate 7 (Lace Market Pattern Book), seed:85f7a0cbfc0aa6c7. The user then replaced its material in their own words ("don't know what the mesh-patterned design is… use the colour scheme from [the logo] a bit more and also include the logo"), so it is now pinned to the brand. The topology is kept from the roll: hanging tickets, the hours timeline with a now marker, one dominant display line per section, and one flat field per section.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Constraints

No invented testimonials, ratings, counts, email address or delivery fees. The logo is an SVG redraw in src/components/Brand.tsx until the original file is supplied. WCAG 2.2 AA with large tap targets. Signature interaction: the live open-now status and hours strip on each ticket. Motion: one load sequence in which the hero underline draws in, with reduced-motion respected.
