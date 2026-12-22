---
version: 1
slug: "src-components-collectpage-tsx"
primary_target: "src/components/CollectPage.tsx"
related_targets: []
---

## Scope

The prescription collection page, /collect, in src/components/CollectPage.tsx. It posts to POST /website/prescription-collection (glad-pharmacy-chatbot). Visitor mode: Operate. A patient, or someone collecting for them, tells the pharmacy which branch they're coming to and when. The page extends the established home world (DESIGN.md "The Logo, Unfolded"): no new identity. It's linked from the home hero with one quiet text link.

## Direction contract

THESIS: Telling us you're coming should feel like being handed a collection ticket. The form fills in a green hanging ticket as you answer, so you can see what we'll see. The page refuses the generic boxed web form with a "Submit" button.

OWN-WORLD: Inherited. The navy title band and crumbs come from the service pages. The body is white, with the su-radio choice cards (2px rule border, sky when chosen) and Atkinson labels. The one signature is the green chamfered ticket with its eyelet, which carries the live summary: who's collecting, who it's for, the branch and when. It's the only shadowed thing on the page.

STORY: Choose a branch (with its live open or closed status). Say whether it's for you or someone else (giving your own name if it's someone else). Give the patient's name and postcode. Choose when: either "I'm leaving now", which locks today and the nearest 10 minutes, or a day and time from that branch's opening hours. Then send. The ticket becomes the confirmation, with directions and the phone number.

FIRST VIEWPORT: Crumbs, then the Young Serif title "Coming to collect a prescription?" and a one-line lede on navy. Below the band, the form starts at once in the left column with the branch choice. The ticket hangs sticky in the right column. At one column (64rem and below) the ticket is hidden while the form is being filled, so the send button is the last thing; once sent, it shows below the confirmation.

FORM: Extension of the established home world; no roll of its own. seed: none (pinned) — "build the collection page on the website… include a link to it on the home page somewhere visible but not too over-the-top". The home page's direction contract (seed:85f7a0cbfc0aa6c7, brand-pinned) governs.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Constraints

Times are UK local time and limited to the branch's weekly opening hours in src/data/site.ts (bank holidays aren't in that data). The API accepts dates up to 30 days ahead; the page offers 14. The API takes no phone or email, so the copy never promises a call back or that the prescription will be ready.
