---
version: 1
slug: "src-components-blogpages-tsx"
primary_target: "src/components/BlogPages.tsx"
related_targets: ["src/content/blog"]
---

## Scope

Health advice blog: /blog (index) and /blog/:slug (articles), in src/components/BlogPages.tsx. Articles are Markdown files in src/content/blog/*.md, loaded at build time. Visitor mode: Read. The reader (often older, often on a phone) wants friendly, trustworthy, practical health advice and to know which of our services can help. Extends the established home world (DESIGN.md "The Logo, Unfolded"): no new identity.

## Direction contract

THESIS: A warm, readable pharmacist's guide, not a content-farm listicle. One generous reading column, plain language, and every service mention is a real link into our service pages. It refuses the grey wall of SEO text with stock photos.

OWN-WORLD: Inherited. A navy title band like the service pages, a white reading body in a single column of about 66ch, Young Serif headings (never bold), Atkinson body at 1.1875rem or larger with 1.7 line height. Article links use blue-deep with an underline. A mint "Pharmacist's tip" box for tips. The amber urgent-help alert only for "when to get help" (the existing amber rule). Flat cards on the index; only tickets cast shadows.

STORY: The reader finds the article, reads the advice in short sections, sees when to get urgent help, then taps through to a service (flu jab, Pharmacy First, minor ailments) or asks a pharmacist.

FIRST VIEWPORT: Breadcrumb, then the tag, the large Young Serif title, the summary lede and a byline row (author, date, reading time) on the navy band. The first paragraph of the body starts right under the band. On phones the title wraps comfortably at about 2.5rem.

FORM: Extension of the established world and of the service-page article pattern; no roll of its own (seed: none (pinned) — "create me a blog with 1 initial .md blog article", extending the existing pages).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Constraints

Health claims follow nhs.uk; no invented statistics. Article copy is UK English for an older audience: light, warm, plain. Author credit stays "the Glad Pharmacy team" until the pharmacy confirms a named pharmacist author or reviewer. Client-rendered for now; prerendering per-article HTML for link previews is a known follow-up.
