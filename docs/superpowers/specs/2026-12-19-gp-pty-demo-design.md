# G.P Pty Ltd Demo Site — Design

**Status:** Approved in chat 2026-12-19.
**Client:** G.P Pty Ltd (Gabatshwane Phuthego), Botswana · +267 72 870 427.
**Purpose:** A 12-page sales demo for the client, hosted on Dhanuk Softwares infrastructure.

## Intent

Show G.P Pty Ltd as one credible engineering partner for water, power and steel:
groundwater surveys and boreholes, solar and battery systems, power plants, and
welding/fabrication. The look and motion take cues from solarpro.co.bw (dark navy,
editorial serif, coral accent, animated system diagram) but the layout, copy,
illustrations and code are original.

## Goals

- 12 fast, responsive, accessible static pages.
- A signature animated hero that explains the integrated offer.
- A working WhatsApp/phone enquiry path with no backend.
- Deploy on Coolify at `https://gp.dhanuksoftwares.com` with automatic HTTPS.
- Reusable build: content lives in page files, shared layout/nav/footer in one place.

## Non-goals / anti-goals

- No CMS, no database, no login, no payment.
- No copied Solarpro markup, copy, images or brand assets.
- No invented certifications, registrations, client logos or named testimonials.
- Not a production client site: demo content is illustrative and marked in the footer.

## Constraints

- Static output only; Node 22 build with no runtime dependencies; nginx image.
- English copy; phone/WhatsApp `+267 72 870 427`; placeholder email `hello@gppty.co.bw`.
- Canonicals point at `https://gp.dhanuksoftwares.com`; demo is `noindex,nofollow`.
- Respect `prefers-reduced-motion`; all interactive controls keyboard-accessible.

## Page map (12)

1. `/` Home — animated hero, services, proof, process, sectors, CTA.
2. `/about/` About — story, mission, values, founder, approach.
3. `/services/` Services — four offers in depth, linked.
4. `/solar/` Solar Installation.
5. `/water/` Water Surveys & Boreholes.
6. `/power-plants/` Power Plants & Backup Power.
7. `/welding/` Welding & Fabrication.
8. `/projects/` Projects — six representative case studies.
9. `/sectors/` Sectors — farms, lodges, mines, homes, businesses, institutions.
10. `/how-we-work/` How We Work — five-step process, guarantees, FAQs.
11. `/contact/` Contact — phone, WhatsApp, email, hours, service area.
12. `/quote/` Get a Quote — service/site/budget form that hands off to WhatsApp.

Plus `404.html`, `sitemap.xml`, `robots.txt`.

## Visual system

- **Palette:** ink `#07131f`, navy `#0b2033`, cream `#f5efe4`, coral `#f2613f`,
  sand `#d8c7a5`, water `#3aa6a0`, steel `#91a5b3`.
- **Type:** Spectral (display, incl. italic) + Archivo (UI/body).
- **Texture:** blueprint grid, hairline rules, soft grain, coral underline accents.
- **Imagery:** original inline/local SVG scenes and abstract project plates; no stock
  photos, so the demo is self-contained and licence-clean.

## Motion

- Hero: “one system” schematic — sun arc, PV array, inverter/battery, borehole pump
  and tank, workshop — with animated flow dots, live output bars, a time-of-day
  slider and Day / Night / Load-shedding scenarios; pause control.
- Scroll reveal with stagger; animated counters; sector marquee; sticky nav with
  scroll-progress line; card lift and arrow-slide hovers.
- All motion has a reduced-motion fallback; the hero works without JS.

## Approach chosen

Hand-built static HTML/CSS/JS with a tiny Node build (shared layout, meta and asset
hashing-free clean URLs), shipped as an nginx Docker image and deployed by Coolify.

Rejected:
- WordPress/Elementor — heavier, slower, weaker control of the custom motion.
- Next.js/Astro — build weight and dependency surface for 12 static pages.

## Hosting

- Repo: `github.com/aasheesh333/gp-pty` (public), Dockerfile build pack.
- Coolify: new project `G.P Pty Ltd`, production environment, app `gp-pty-demo`.
- DNS: Cloudflare `gp` A record → `148.113.44.36`, DNS-only (grey cloud).
- TLS: Coolify/Traefik Let’s Encrypt.

## Open items owned by the client later

Real registration details, email domain, project photos, certifications and
approved testimonials replace the illustrative demo content.