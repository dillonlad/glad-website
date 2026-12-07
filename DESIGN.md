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

<!-- impeccable:design-map -->
Name: Glad Pharmacy
Colors: primary: logo-blue #4689c8; secondary: logo-green #5cb85c; tertiary: alert-bg #fff4e5; neutral: paper #ffffff; primary: navy #163d63; primary: navy-raised #1e4c78; primary: blue-deep #2b6aa6 (+12 more in the sidecar)
Fonts: Young Serif (hero, hero-compact, page-title, display, headline, feature, subhead, title-lg, title, service-name, title-sm, price); Atkinson Hyperlegible Next (lede, body-title, body, body-compact, small, label, tag, count); Nunito (logo-wordmark)
Spacing: gutter clamp(1rem, 4vw, 2.5rem), section clamp(4.5rem, 9vw, 8rem), wrap 76rem
Radius: hairline 2px, sm 3px, cap 4px, md 6px, pill-sm 1rem, pill 2rem, circle 50%
North Star: "The Logo, Unfolded"
Rules:
- The Logo Owns the Palette Rule. Every colour is the logo blue, the logo green, or a tint or deepening of one of them.
- The Amber Means Urgent Rule. Alert Amber appears only on the urgent-help alert, a safety message telling the reader when to get help elsewhere.
- The Deepen to Read Rule. The raw logo colours are for fills, marks and large display type on navy.
- The One Display Line Rule. Each section has one dominant Young Serif line.
- The Nunito Stays in the Logo Rule. Nunito exists only to set the wordmark; it never appears in page text.
- The Only Tickets Hang Rule. A shadow means "this is a tag hanging on a string." Cards, panels and buttons stay flat.
Elevation:
- Ticket: 0 2px 4px rgb(8 24 40 / 0.2), 0 16px 32px -10px rgb(8 24 40 / 0.45)
- Eyelet: 0 0 0 3px var(--green-deep), inset 0 1px 2px rgb(0 0 0 / 0.5)
- Toast: 0 12px 30px -6px rgb(0 0 0 / 0.4)
Don't:
- Don't use mesh, net, lace or any other pattern texture on any surface.
- Don't bring back the rejected "Lace Market" materials: bottle green, brass, cream paper or lace.
- Don't introduce a third accent hue; Alert Amber is for the urgent-help alert only.
- Don't use a stock-photo hero above a row of icon cards.
- Don't add shadows to anything that is not a hanging ticket (or the toast).
- Don't use Nunito outside the logo, or bold Young Serif.
- Don't restyle, recolour or re-letter the logo redraw.
Do:
- Do take every colour from the logo blue and logo green or their listed tints and deepenings.
- (+7 more)
Map: src/components/Brand.tsx
Full: .impeccable/design-full.md (read a section when you need its detail)
