# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript (client-side SPA). React Router to be added as pages arrive. Later integrations: the FastAPI routers in the sibling `glad-pharmacy-chatbot` project, and e-commerce (the current site runs WooCommerce; `glad-pharmacy-chatbot/woocommerce_manager.py` already talks to it). No API calls or live forms yet.

## Users

Two audiences with equal weight on the home page:

- **Local patients** of the Lowdham and Calverton branches (Nottinghamshire villages): collecting or nominating repeat prescriptions, using NHS Pharmacy First, booking flu/COVID vaccinations, getting free blood pressure checks, asking a pharmacist for advice. Often older, often on a phone.
- **Shoppers** buying health and wellbeing products online or in store: vitamins and supplements, skin care, hair and beauty, baby care, pain/allergy relief, pet care.

## Product Purpose

The public website for Glad Pharmacy, an independent two-branch community pharmacy group. It replaces gladpharmacy.co.uk with a much nicer version. Success: a visitor quickly finds the right branch, opening hours and phone number; understands which free NHS services they can walk in for; signs up for prescription collection/delivery; and can browse and buy products.

## Positioning

An independent, family-run local pharmacy (superintendent pharmacist Girish Lad) in two named villages, offering the full set of free NHS pharmacy services plus a shop. The current site's line "Ask your pharmacist, not the Internet." is its clearest stance: real local pharmacists who know you, over anonymous online advice.

## Operating Context

- Two branches:
  - Lowdham: 49 Main Street, Lowdham, Nottingham, NG14 7AB. 0115 966 3228. Mon–Fri 9am–6pm, Sat 9am–1pm, Sun closed. Both branches: weekdays 1–2pm some services may not be available (staff lunch).
  - Calverton: 3–5 St. Wilfrids Square, Calverton, Nottingham, NG14 6FP. 0115 965 2377. Mon–Fri 9am–6pm, Sat 9am–1pm, Sun closed.
- Contact channels: phone, WhatsApp (https://wa.me/message/OCKI47GMGYRFM1), contact form, Facebook (https://www.facebook.com/lowdhampharmacy/). No public email address is known.
- Prescription nomination via the NHS App.
- Existing booking app for some services: https://app.gladpharmacy.uk/pharmacy-service. Pet marketplace: https://app.gladpharmacy.co.uk/marketplace.

## Capabilities and Constraints

- NHS services: Pharmacy First, Free Repeat Prescription Collection & Delivery, Flu Vaccination, COVID Vaccination, New Medicines Service, Free Blood Pressure Check, Diabetes (Type 2 risk) Screening, Minor Ailment Service.
- Other services: Travel Health (advice and products; travel vaccinations by appointment).
- Shop categories: Vitamins & Supplements, Skin Care, Hair & Beauty, Baby Care; Pet care via the marketplace.
- Regulatory: GPhC registered. Superintendent Pharmacist Girish Lad, GPhC 2034712. Lowdham Pharmacy GPhC 1035688. Glad Pharmacy Calverton GPhC 1089938. Legal entity G.M. Lad Ltd. These must appear on the site (UK online pharmacy requirement).
- Undecided: company number, e-commerce platform for the new site, checkout, accounts, delivery terms beyond prescriptions, vaccination season dates.

## Brand Commitments

- Name: "Glad Pharmacy" (also "Glad Pharmacy Group"). The Lowdham branch is also known as "Lowdham Pharmacy".
- Logo (shared by the owner, Dec 2026): "GladPharmacy" wordmark with "Glad" in blue and "Pharmacy" in green, a green underline that turns up into the y, and a ring split blue/green around a plus cross split green/blue. Logo blue ≈ #4689C8, logo green ≈ #5CB85C. The site uses these colours prominently and shows the logo in the header. The original artwork file is not yet in the repo; src/components/Brand.tsx holds an SVG redraw to be replaced by the real file.
- The owner disliked the lace/mesh pattern: do not use mesh or net textures.

## Evidence on Hand

- Real: addresses, phones, hours, GPhC numbers, service list, shop categories, and six featured products with prices from the current site (Allevia 120mg 15 £6.49; Treathay Fexofenadine 120mg 10 £3.99 / 30 £6.99; ThermaCare Back Heat Wraps 2 £10.00; T-Gel Therapeutic Shampoo Oily Hair 250ml £8.51; T-Gel Therapeutic Shampoo 125ml £6.97).
- Repeat prescription service (from the current site's sign-up form): automatic ordering or ordering via NHS App/GP/phone; collection from either branch or free delivery (delivered via Lowdham Pharmacy); patients choose to be notified by WhatsApp, phone, text or email.
- Booking site https://app.gladpharmacy.uk/pharmacy-service lists: Blood Pressure Checks, Contraceptive Pill Repeat Supply, Erectile Dysfunction, NHS COVID-19 Vaccination, NHS Flu Vaccination for At-Risk Groups, Pharmacy First (all seven conditions), Private Flu Vaccine, Travel Health Vaccination, Weight Loss & Management. No deep links per service.
- Mobile app (Dec 2026): "Glad Pharmacy" by APPANDTAP LIMITED (Google Play id com.glad.pharmacy.app). Its listing says it lets patients order repeat NHS prescriptions, book services such as travel vaccinations and flu jabs, and message the pharmacy. Download smart link (also the owner's QR code): https://appandtap.com/download-app/a01c724c-0467-4e1a-8323-b3615e602f3c. Whether it's on the App Store is unverified.
- Service page content is paraphrased from nhs.uk (checked 4 December 2026), with sources listed per service in src/data/services.ts.
- Absent, do not fabricate: testimonials, review ratings, patient counts, years-established claims, awards, an email address, delivery fees, product photography, staff photos.

## Product Principles

1. Local and findable first: branch, hours and phone are never more than a glance away.
2. Free NHS help is the headline service; say plainly what you can walk in for.
3. A pharmacist, not a chatbot wall: the human advice channel stays prominent even as automation arrives.
4. Shop and services share one home without either feeling like an afterthought.
5. Regulatory trust is shown, not claimed: GPhC details are visible and linked.

## Accessibility & Inclusion

Older and less technical patients are a core audience: WCAG 2.2 AA, generous text sizes and tap targets, tel: links, plain language.
