---
name: Glad Pharmacy
description: An independent two-branch community pharmacy in Lowdham and Calverton, drawn from its own blue-and-green logo.
colors:
  logo-blue: "#4689c8"
  logo-green: "#5cb85c"
  navy: "#163d63"
  navy-raised: "#1e4c78"
  paper: "#ffffff"
  sky: "#eef4fa"
  mint: "#eaf6ea"
  ink: "#10263b"
  ink-soft: "#3f5568"
  on-navy: "#ffffff"
  on-navy-soft: "#c9d8e8"
  blue-deep: "#2b6aa6"
  green-deep: "#2e7d32"
  rule: "rgb(16 38 59 / 0.14)"
  rule-navy: "rgb(255 255 255 / 0.18)"
  green-lift: "#6dc46d"
  mint-press: "#def0de"
  alert-bg: "#fff4e5"
  alert-edge: "#b45309"
typography:
  hero:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "clamp(2.9rem, 7.4vw, 5.5rem)"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.025em"
  hero-compact:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "clamp(2.3rem, 10.5vw, 2.9rem)"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.025em"
  page-title:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "clamp(2.5rem, 5.5vw, 4.25rem)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  display:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "clamp(2.75rem, 7vw, 5.5rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "clamp(2rem, 4.2vw, 3.25rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.015em"
  feature:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "clamp(2.25rem, 3.6vw, 3rem)"
    fontWeight: 400
    lineHeight: 1.05
  subhead:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "clamp(1.625rem, 2.6vw, 2.125rem)"
    fontWeight: 400
    lineHeight: 1.08
  title-lg:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1.08
  title:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.12
  service-name:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "clamp(1.375rem, 2vw, 1.625rem)"
    fontWeight: 400
    lineHeight: 1.12
  title-sm:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.12
  price:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 400
    lineHeight: 1
    fontFeature: "tnum"
  lede:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.1875rem, 1.6vw, 1.3125rem)"
    fontWeight: 400
    lineHeight: 1.5
  body-title:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 800
    lineHeight: 1.3
  body:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
  body-compact:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.4
  small:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1.45
  tag:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: "0.01em"
  count:
    fontFamily: "Atkinson Hyperlegible Next, Segoe UI, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "tnum"
  logo-wordmark:
    fontFamily: "Nunito, Arial Rounded MT Bold, sans-serif"
    fontWeight: 800
rounded:
  hairline: "2px"
  sm: "3px"
  cap: "4px"
  md: "6px"
  pill-sm: "1rem"
  pill: "2rem"
  circle: "50%"
spacing:
  gutter: "clamp(1rem, 4vw, 2.5rem)"
  section: "clamp(4.5rem, 9vw, 8rem)"
  wrap: "76rem"
components:
  button-white:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navy}"
    rounded: "{rounded.md}"
    padding: "0.7rem 1.35rem"
    height: "3rem"
  button-white-hover:
    backgroundColor: "{colors.sky}"
  button-line:
    textColor: "{colors.on-navy}"
    rounded: "{rounded.md}"
    padding: "0.7rem 1.35rem"
    height: "3rem"
  button-blue:
    backgroundColor: "{colors.blue-deep}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "0.7rem 1.35rem"
    height: "3rem"
  button-blue-hover:
    backgroundColor: "{colors.navy}"
  button-green:
    backgroundColor: "{colors.logo-green}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.7rem 1.35rem"
    height: "3rem"
  button-navy:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.on-navy}"
    rounded: "{rounded.md}"
    padding: "0.7rem 1.35rem"
    height: "3rem"
  button-navy-hover:
    backgroundColor: "{colors.ink}"
  ticket:
    backgroundColor: "{colors.logo-green}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "2.1rem 1.25rem 1.15rem"
  ticket-call:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.on-navy}"
    rounded: "{rounded.md}"
    padding: "0.65rem 0.9rem"
    height: "3.25rem"
  chip-category:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.5rem 0.95rem"
    height: "2.75rem"
  tag-free:
    backgroundColor: "{colors.logo-green}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.25rem 0.65rem"
  tag-seasonal:
    textColor: "{colors.blue-deep}"
    rounded: "{rounded.md}"
    padding: "0.25rem 0.65rem"
  tag-private:
    backgroundColor: "{colors.blue-deep}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "0.25rem 0.65rem"
  card-pharmacy-first:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "2rem 2.25rem 2.25rem"
  service-hero:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.on-navy}"
    padding: "1.5rem 0 clamp(3rem, 5vw, 4rem)"
  facts-ticket:
    backgroundColor: "{colors.logo-green}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "2.3rem 1.4rem 1.4rem"
  step-disc:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.green-deep}"
    rounded: "{rounded.circle}"
    size: "2.25rem"
  facts-table-header:
    backgroundColor: "{colors.sky}"
    textColor: "{colors.navy}"
    typography: "{typography.label}"
    padding: "0.75rem 0.9rem"
  alert-urgent:
    backgroundColor: "{colors.alert-bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "1.25rem 1.4rem"
  ask-aside:
    backgroundColor: "{colors.sky}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "1.5rem"
  more-services-link:
    textColor: "{colors.ink}"
    height: "3.25rem"
    padding: "0.6rem 0"
  card-service-feature:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "2rem clamp(1.5rem, 3vw, 2.25rem)"
  card-service-feature-hover:
    backgroundColor: "{colors.mint-press}"
---

# Design System: Glad Pharmacy

## Overview

**Creative North Star: "The Logo, Unfolded"**

Glad Pharmacy's own logo, opened out into a page. The blue and green of the ring-and-cross mark are the whole palette: the logo blue deepens to navy for the two big fields (hero and contact) and to blue-deep for actions and links; the logo green carries the facts on hanging tickets and deepens to green-deep wherever it must be read as text on white. The mark itself, enlarged, is the page's signature object, and the logo's underline (a long green rule that turns up at its end) closes the hero and the contact heading.

The page is calm and plain-spoken. Each section is one flat field (white, sky, mint panel or navy) with one dominant serif display line. Facts that matter, which branch is open now, when, what it costs, sit on green hanging tickets with a chamfered top and a punched eyelet. The world rejects the stock-photo hero above a row of icon cards, and it uses no mesh, net or lace textures: an earlier "Lace Market" bottle-green, brass and lace direction was rejected by the owner and replaced by this brand-pinned one.

The logo is an SVG redraw (`src/components/Brand.tsx`) made from a supplied image. It is pending replacement with the original artwork file; until then the redraw is the reference geometry and must not be restyled.

**Key Characteristics:**
- Two-colour brand palette (logo blue, logo green) with derived navy and deep tones; no third accent.
- Flat fields, one per section; depth only on the hanging tickets.
- Young Serif display over Atkinson Hyperlegible Next body; Nunito only inside the logo.
- Green hanging tickets with a chamfered top and eyelet carry live status and prices.
- The green underline swoosh as the closing gesture of a heading.
- No mesh, net or lace textures anywhere.

## Colors

A two-hue brand palette taken straight from the logo, deepened for fields and legibility, set on white with pale sky and mint tints.

### Primary
- **Logo Blue** (`logo-blue`): the blue half of the ring-and-cross mark and the "Glad" of the wordmark; also the dashed prescription thread and link underline colour. Decorative and brand use only; never body text on white.
- **Navy** (`navy`): the deep field derived from the logo blue. Hero and contact backgrounds, the call button inside each ticket, the hours fill bars, and the add-to-basket button. **Navy Raised** (`navy-raised`) is the one lifted panel on navy (the WhatsApp block).
- **Blue Deep** (`blue-deep`): logo blue deepened to carry white text and to read as a link on white. Primary sign-up and booking buttons, service links, the "private" tag, focus outlines, caret and scrollbar.

### Secondary
- **Logo Green** (`logo-green`): the green half of the mark, "Pharmacy" in the wordmark, the swoosh, ticket bodies, the "free" tag, the basket count, the WhatsApp button, text selection, and the turn of the hero headline on navy. Always paired with ink text when it is a fill.
- **Green Deep** (`green-deep`): logo green deepened for text on white or mint (the Pharmacy First title, the featured service name, step numbers, check icons, the "open now" line in the ask aside) and for the eyelet ring on tickets.
- **Green Lift** (`green-lift`): logo green lifted one step; the hover fill of the green WhatsApp button only.

### Safety
- **Alert Amber** (`alert-bg` fill, `alert-edge` 2px border and warning icon): the "get urgent help" box on service pages, and nothing else. It is the one hue outside the logo, reserved for safety messages (when to call 999, 111 or a GP instead).

### Neutral
- **Paper** (`paper`): page background, header, white buttons on navy.
- **Sky** (`sky`): pale blue tint for the prescriptions field and hover fills.
- **Mint** (`mint`): pale green tint for the Pharmacy First panel, the services index feature card and the step discs. **Mint Press** (`mint-press`) is the feature card's hover fill.
- **Ink** (`ink`): body text, text on green, footer field, toast.
- **Ink Soft** (`ink-soft`): secondary copy on white and sky.
- **On Navy / On Navy Soft** (`on-navy`, `on-navy-soft`): primary and secondary text on navy and ink fields.
- **Rule / Rule Navy** (`rule`, `rule-navy`): 1px hairlines on light and dark fields.

### Named Rules
**The Logo Owns the Palette Rule.** Every colour is the logo blue, the logo green, or a tint or deepening of one of them. No third hue, no brass, no bottle green. The single exception is Alert Amber, under the Amber Means Urgent Rule.

**The Amber Means Urgent Rule.** Alert Amber appears only on the urgent-help alert, a safety message telling the reader when to get help elsewhere. Never use it for promotion, emphasis, seasonal notices or decoration; if it appears anywhere else, it stops meaning danger.

**The Deepen to Read Rule.** The raw logo colours are for fills, marks and large display type on navy. Text on white uses blue-deep or green-deep; text on a logo-green fill is always ink.

## Typography

**Display Font:** Young Serif (with Georgia, serif)
**Body Font:** Atkinson Hyperlegible Next (with Segoe UI, system-ui, sans-serif)
**Logo Font:** Nunito 800, inside the redrawn logo only

**Character:** A warm, slightly old-fashioned single-weight serif for headings and prices, over a highly legible sans built for low-vision readers. All three faces are self-hosted woff2 with `font-display: swap`.

### Hierarchy
The ramp below is the whole set of sizes in use; a new surface picks a step from it rather than adding one.

Young Serif (400 throughout):
- **Hero** (`hero`, max 13ch): the one home hero line; its turn is set in logo green. **Hero Compact** (`hero-compact`) is the same line on phones.
- **Page Title** (`page-title`, max 16ch): the h1 in the service hero band (service pages, services index, not-found).
- **Display** (`display`): the contact heading.
- **Headline** (`headline`, max 20ch): one per home section.
- **Feature** (`feature`): the Pharmacy First panel title and the services index feature card name, in green-deep.
- **Subhead** (`subhead`): section headings inside a service page and the "More services" heading, in navy.
- **Title Large** (`title-lg`): branch names on tickets, product prices on phones; the contact phone number grows from it to the price size.
- **Title** (`title`): product names, prescription steps, contact names, the ask aside heading.
- **Service Name** (`service-name`): service rows on the home page and the services index.
- **Title Small** (`title-sm`): footer headings.
- **Price** (`price`, tabular figures): product prices on tickets.

Atkinson Hyperlegible Next:
- **Lede** (`lede`, 34–58ch): the intro paragraph under a hero, page title or section headline. Fixed-size ledes use its 1.1875rem floor.
- **Body Title** (`body-title`, 800): step titles, the urgent-help alert title, the ticket call number and the mobile nav links. Bold sans, not serif, so it reads as part of the copy.
- **Body** (`body`): running copy, max 68ch on service pages.
- **Body Compact** (`body-compact`): body on phones, button text, facts ticket answers and facts table cells.
- **Small** (`small`): ticket status lines, shop notes, the sources heading, the aside's access line.
- **Label** (`label`, 700–800): breadcrumbs, facts ticket terms (800), table headers (800), sources, branch status and notes. Never uppercase, never tracked out.
- **Tag** (`tag`): Free, Seasonal and Private tags, hours-strip day letters.
- **Count** (`count`): the basket count pill only.

### Named Rules
**The One Display Line Rule.** Each section has one dominant Young Serif line. Young Serif ships at one weight (400); never fake bold it.

**The Nunito Stays in the Logo Rule.** Nunito exists only to set the wordmark; it never appears in page text.

## Layout

A single centred column (`wrap`, max 76rem) with a fluid gutter (clamp(1rem, 4vw, 2.5rem)) and section padding of clamp(4.5rem, 9vw, 8rem). Sections stack as full-bleed flat fields: navy hero, white services, sky prescriptions, white shop, navy contact, ink footer. Two-up sections split 5fr / 7fr (services, prescriptions). The hero is a two-column grid where the headline spans both columns, the enlarged mark sits top right and bleeds off the top edge, and two branch tickets hang beneath it at staggered heights. The home shop section is a two-column store directory of departments.

Two route templates extend the home page. **/services/:slug** (the service detail page): a navy service hero band (breadcrumb, then the copy column at 1.5fr beside the facts ticket at 1fr, bottom-aligned), a white reading body split into a main column (max 68ch) and a sticky ask aside (16–22rem, top 6.25rem), then a sky "More services" band before the footer. **/services** (the index): the same hero band without a ticket, then a 5fr / 7fr split of the sticky feature card beside the service rows. Service-page vertical rhythm is tighter than the home page: body padding clamp(3rem, 6vw, 4.5rem), blocks spaced clamp(2.5rem, 4vw, 3.25rem). At 64rem every service grid stacks, the aside and feature card stop sticking, the ticket caps at 30rem, and a white booking button appears under the lede (the ticket's own booking button hides) so the action stays above the fold.

The sticky white header (min 4.75rem) holds the logo, nav and basket. Breakpoints: at 72rem the nav (five links) collapses behind a menu button; at 64rem two-up grids stack, the hero mark shrinks to 10rem and the strings are dropped; at 40rem the mark shrinks to 6.5rem, tickets stack, the store directory goes to one column, hero buttons go full width, and the prescription thread turns vertical.

## Elevation & Depth

Flat by default. Fields are separated by colour, not shadow, and hairline rules divide lists. Depth is reserved for the things that hang: the green tickets (branch, product and service facts) carry a two-layer drop shadow, and their eyelets are inset as punched holes. The only other shadow is the basket toast. The service page's sky aside, mint feature card and amber alert are flat.

### Shadow Vocabulary
- **Ticket** (`box-shadow: 0 2px 4px rgb(8 24 40 / 0.2), 0 16px 32px -10px rgb(8 24 40 / 0.45)`): branch and product tickets only.
- **Eyelet** (`box-shadow: 0 0 0 3px var(--green-deep), inset 0 1px 2px rgb(0 0 0 / 0.5)`): the punched hole near the top of each ticket.
- **Toast** (`box-shadow: 0 12px 30px -6px rgb(0 0 0 / 0.4)`): the fixed basket confirmation.

### Named Rules
**The Only Tickets Hang Rule.** A shadow means "this is a tag hanging on a string." Cards, panels and buttons stay flat.

## Shapes

Gently rounded corners throughout (`md`, 6px) on buttons, tickets, panels, the aside, the alert and the feature card. The small steps are functional: `hairline` (2px) for the focus outline and the hours now-marker, `sm` (3px) for the hours bars, `cap` (4px) for the rounded left end of the swoosh rule. Pills: `pill` (2rem) on category chips, `pill-sm` (1rem) on the basket count. `circle` (50%) for eyelets, status dots, thread rings and step discs. No other radii. The ticket silhouette is the system's one distinctive shape: a rectangle with both top corners chamfered at 1.1rem and a round eyelet punched at top centre. Circles recur from the logo: eyelets, status dots and the prescription thread's ring markers. The swoosh is a single round-capped stroke that runs flat and turns up at its right end. Borders are 2px where they define a control (outline button, Pharmacy First panel, seasonal tag inset) and 1px hairlines elsewhere.

## Components

### Buttons
Solid, friendly and large.
- **Shape:** gently rounded (6px), minimum height 3rem, 2px border slot, Atkinson 700 at 1.0625rem, optional trailing icon.
- **On navy:** white (navy text, sky on hover) and line (2px white outline, faint white wash on hover).
- **On light:** blue (blue-deep, navy on hover) for sign-up, navy (ink on hover) for add to basket, green (logo green with ink text) for WhatsApp.
- **Active:** nudges down 1px. Transitions 0.2s on the out-expo curve.

### Branch Ticket (signature)
A green hanging tag that answers "is it open, and how do I call?" Chamfered top, navy eyelet, branch name in Young Serif, then a live status line with a dot (filled ink with a white halo when open, hollow when closed, always with a text label). Below it, the tap-to-call row: a full-width navy button with phone icon and tabular number, the primary action. Then the hours strip: seven vertical tracks (Mon to Sun) on an 8:00 to 19:00 scale, each filled navy for its opening span; today's track is ringed in ink and its day label underlined, and a white bar with an ink outline marks the current time. A text summary of hours and a hairline-topped directions link close the ticket. In the hero the tickets hang from the mark on thin white strings at staggered heights.

### Store Directory (home shop section)
The home page's way into the shop, read like the department board by a shop's door. Under the section heading and a blue "Browse the shop" button, a navy shelf rail (an 8px top rule) heads two columns of ruled rows, one per department: the department name in Young Serif (1.375–1.625rem, navy, blue-deep with a logo-blue underline on hover) linking to its aisle, its product count in green-deep bold tabular figures, and a blue-deep arrow that nudges right on hover. Beneath it, up to three subcategories as small blue-deep underlined links, then "and n more" in ink-soft. Rows are flat (no cards, no shadow) and divided by hairlines. A last row links out to the pet marketplace with an up-right arrow. The departments come from the shop API and are fetched only when the section is about a screen away; until then sky placeholder rows of the same height pulse gently, so nothing shifts when they fill in. If the request fails, a sky panel says so with a "Try again" outline button. At 40rem the directory becomes one column.

### Shop Aisles (/shop)
The shop is walked like the pharmacy's own aisles. A white head holds the page title ("Walk the aisles.", or the category name) with a compact search, a breadcrumb back to "All aisles", then a sideways-scrolling row of **aisle signs**: navy plates (3px corners, label weight) for the departments, the current one turned logo green with ink text. Each department or subcategory is a **shelf**: a serif shelf title with a "See all n" link, a navy **shelf rail** (an 8px bar) and, hanging from it on thin ink-soft strings, a row of **mint product tickets**. Category and search results use the same tickets in a grid, each row with its own rail segment.

- **Mint Product Ticket**: the ticket silhouette (both top corners chamfered, white eyelet with the green-deep ring, ticket shadow, because it hangs) in mint rather than logo green, so the green price tag reads on it. Photo panel (5:4, white, "No photo yet" on sky when missing), product name in body bold, stock line, Pharmacy medicine badge, then the price tag and a full-width add button. When a product is not in stock the add button is a flat white disabled "Out of stock" button with a hairline border. On hover a ticket swings 1.25° on its string, not under reduced motion. The product page's price ticket is the same mint ticket.
- **Price Tag**: a small swing tag in logo green with ink text and a white eyelet on the left, chamfered on its left corners (0.55rem), the price in Young Serif with tabular figures and any "was" price beside it. With no price it becomes **Price in store**: the same shape drawn as a 1.5px green-deep outline over mint, the outline built as two stacked clipped shapes so the chamfers never break it.
- Loading holds the layout: sky skeleton shelves and tickets pulse gently (off under reduced motion). The shelf and aisle-sign scrollbars are thin, logo blue on sky.

### Tags
Small status labels on service rows and above a service page title: Free (logo green, ink text), Seasonal (blue-deep 2px inset outline and text), Private (blue-deep fill, white text; formerly "Book"). 6px corners, 800 weight. Exactly these three; a tag states what the service is, never a call to action.

### Service Hero Band
The navy field that opens every service route. A breadcrumb (label size, on-navy-soft separators, on-navy 600 links) sits above the tag, the page title and the lede in on-navy-soft. On detail pages the facts ticket hangs in the right column. Focus rings switch to logo green inside it.

### Facts Ticket (signature)
The branch ticket's sibling: the same green chamfered tag with eyelet and ticket shadow, holding a definition list of three facts, Cost, Who it's for and How to get it. Terms are label 800, answers body-compact, rows divided by a slightly stronger ink hairline. A full-width navy button closes it: "Book" to the external booking site where the service is bookable, otherwise a call button for the first branch. It is the page's one action above the fold.

### Steps Rail
A numbered ordered list for "what happens". Each step has a 2.25rem mint disc with a 2px logo-green inset ring and a green-deep tabular numeral, and a 2px dashed logo-blue line runs disc to disc (the prescription thread's dash, turned vertical). Step titles are body-title; step copy is ink-soft.

### Facts Table
A two-column table for eligibility or comparison: a sky header row with navy label-800 text over a 2px logo-blue underline, row headers in 700 ink, cells in ink-soft, 1px hairlines between rows. Cell padding tightens on phones.

### Urgent-Help Alert
A flat Alert Amber box (2px alert-edge border, 6px corners) with a warning icon in alert-edge and a body-title heading, then a short list of when to call 999, 111 or a GP. One per page at most, safety content only.

### Book or Ask Us Aside
A sticky flat sky panel beside the reading column. Title in Young Serif navy, the access line in ink-soft, a full-width blue booking button with a note where bookable, then a hairline-divided list of both branches: name in 800, a live open/closed line from the UK clock (green-deep 700 when open, ink-soft when closed), and a tap-to-call link with tabular figures. A WhatsApp link closes it. All links are blue-deep, 2.75rem tall.

### More Services Grid
A sky band of links to the other services in an auto-fill grid (15rem minimum columns). Each link is a 3.25rem hairline-ruled row: service name in 700 with a blue-deep arrow that slides 3px on hover.

### Services Index Feature Card
The Pharmacy First lead on /services: a whole-card link in mint with a 2px logo-green border, the service name in feature size green-deep, a short line in lede size, the Pharmacy First conditions listed with green-deep check icons below a faint green rule, and an underlined blue-deep "Find out more" line with an arrow. Mint Press on hover. Flat, sticky beside the service rows on wide screens.

### Chips
Shop category links as pills: 2.75rem tall, 1.5px inset ink-at-30% outline, sky fill on hover, external links marked with an up-right arrow.

### Pharmacy First Panel
Mint fill with a 2px logo-green border, title in green-deep display, a hairline-divided checklist with green-deep check icons.

### Prescription Thread
Three steps joined by a 2px dashed logo-blue line, each marked by a white ring with a 4px logo-green border; horizontal on wide screens, vertical on phones.

### Navigation
White sticky header with a hairline bottom rule. Nav links are 600 weight with blue-deep text and underline on hover; at 72rem and below they open as a stacked panel beneath the header from a menu button. The basket is a 3rem icon button with a logo-green count pill.

### Logo, Mark and Swoosh
The full logo is the ring-and-cross mark (blue upper-left ring and cross arms, green lower-right) beside a Nunito 800 "Glad" in logo blue and "Pharmacy" in logo green, underlined by the green swoosh. The mark alone is enlarged as the hero's signature object. The standalone swoosh draws in once along the base of the hero (1.6s) and sits static under the contact heading. The logo is an SVG redraw pending the original file.

## Do's and Don'ts

### Do:
- **Do** take every colour from the logo blue and logo green or their listed tints and deepenings.
- **Do** use blue-deep or green-deep for text on white, and ink for text on any logo-green fill.
- **Do** put live, factual information (open status, hours, prices, a service's cost and access) on green hanging tickets with the chamfered top and eyelet.
- **Do** pick font sizes and radii from the documented ramp and scale; a new surface does not add steps.
- **Do** keep one flat field and one Young Serif display line per section.
- **Do** keep tap targets at least 2.75rem, and 3rem for buttons.
- **Do** keep the one load motion (the hero swoosh drawing in) and honour reduced motion, which disables all animation and transitions.
- **Do** treat the logo in `Brand.tsx` as an SVG redraw pending the original artwork; swap in the original file when supplied rather than editing the redraw.

### Don't:
- **Don't** use mesh, net, lace or any other pattern texture on any surface.
- **Don't** bring back the rejected "Lace Market" materials: bottle green, brass, cream paper or lace.
- **Don't** introduce a third accent hue; Alert Amber is for the urgent-help alert only.
- **Don't** use a stock-photo hero above a row of icon cards.
- **Don't** add shadows to anything that is not a hanging ticket (or the toast).
- **Don't** use Nunito outside the logo, or bold Young Serif.
- **Don't** restyle, recolour or re-letter the logo redraw.
