---
version: 1
slug: "src-components-servicepages-tsx"
primary_target: "src/components/ServicePages.tsx"
related_targets: []
---

## Scope

Service pages: /services (index) and /services/:slug (nine service detail pages), in src/components/ServicePages.tsx with content in src/data/services.ts. Visitor mode: Read. The reader wants to know whether a service is for them, what happens, what it costs, and how to get it. The pages extend the established home world (DESIGN.md "The Logo, Unfolded"): no new identity.

## Direction contract

THESIS: Each service gets a plain, trustworthy explainer. A navy title band carries a green facts ticket (cost, who it's for, how to get it) and the one action. The page refuses the generic wall of NHS-copied text.

OWN-WORLD: Inherited from the home page. A navy hero field, a green chamfered ticket with an eyelet, white reading body, sky and mint tints, Young Serif headings and Atkinson body text. The new elements are a numbered steps rail (mint discs, dashed logo-blue connector), a two-column facts table with a sky header, and an amber "get urgent help" alert. The alert is the one new colour, used for safety only.

STORY: The reader sees the facts at a glance, reads who qualifies, then what happens, and then books on the external booking site (app.gladpharmacy.uk) where the service is bookable. Otherwise they call, WhatsApp or walk in. NHS sources and the check date close every page.

FIRST VIEWPORT: Breadcrumb, then the tag and the large Young Serif title with the lede on the left. The facts ticket sits on the right, with the booking (or call) button inside it. On phones, a white booking button sits under the lede so the action is above the fold.

FORM: Extension of the established home world; no roll of its own. It inherits the home direction contract (seed:85f7a0cbfc0aa6c7, brand-pinned by the user). The home page's direction contract governs, along with the user's request "recreate them with more detail about each service using nhs data/info… link from the homescreen… link to the external booking site where appropriate".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Constraints

Claims come only from nhs.uk (checked 4 December 2026) or the existing gladpharmacy.co.uk pages. Unknowns are told as "ask us", never invented. Booking links go only to services that the booking site lists: Pharmacy First, blood pressure, flu (NHS and private), COVID-19 and travel. The New Medicine Service, diabetes screening, minor ailments and repeat prescriptions use phone, WhatsApp or walk-in. Flu and COVID eligibility and dates change every season and need re-checking.
