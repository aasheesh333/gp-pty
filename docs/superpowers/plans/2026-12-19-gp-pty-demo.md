# G.P Pty Ltd Demo Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a 12-page animated demo site for G.P Pty Ltd at `https://gp.dhanuksoftwares.com`.

**Architecture:** A dependency-free Node build reads page bodies plus metadata and injects them into one shared layout, writing clean-URL static output to `dist/`. Original CSS/JS provide the visual system and motion. nginx serves `dist/` from a Docker image deployed by Coolify.

**Tech Stack:** Node 22 (`node:test`, `fs`), HTML/CSS/vanilla JS, nginx:alpine, Docker, Coolify, Cloudflare DNS.

**Spec:** `docs/superpowers/specs/2026-12-19-gp-pty-demo-design.md`

## Global Constraints

- Exactly 12 content pages + `404.html`.
- Phone/WhatsApp: `+267 72 870 427`; email `hello@gppty.co.bw`.
- Canonical base: `https://gp.dhanuksoftwares.com`; robots `noindex, nofollow`.
- No external JS/CSS frameworks; fonts may load from Google Fonts with a system fallback.
- Every page: unique title, meta description, one `h1`, working nav, footer.
- No unresolved `{{TOKEN}}` in output; every local `href`/`src` resolves.
- `prefers-reduced-motion` disables decorative motion; no-JS hero remains readable.
- Commit after each task.

## Review Focus

- A visitor with JS disabled must still see every section and the hero explainer.
- Long service names (e.g. “Water Surveys & Boreholes”) must not overflow nav/cards at 320px.
- The quote form must never silently fail: it must open WhatsApp with the composed message.
- Screen-reader users must be able to operate the hero slider/scenarios and know state.
- The Docker image must serve clean URLs and 404 without leaking directory listings.

---

### Task 1: Build engine, shared layout, tests

**Files:** `build.mjs`, `src/layout.html`, `src/pages/*.html`, `tests/build.test.mjs`, `package.json`, `.gitignore`

**Interfaces:** `build({ outDir = "dist" })` returns `{ pages: string[] }`; page files start with `<!--meta {json} -->`.

- [ ] Write `tests/build.test.mjs`: asserts 12 pages, unique titles, one `h1`, no `{{`, all local links/assets resolve.
- [ ] Run `node --test` and confirm failure (no build yet).
- [ ] Implement `build.mjs` + layout + 12 stub pages with meta.
- [ ] Run `node --test`; all pass.
- [ ] Commit.

### Task 2: Design system, header/footer, motion core

**Files:** `assets/css/site.css`, `assets/js/site.js`, `src/layout.html`

- [ ] Add failing test: CSS defines `--ink`, `.reveal`, `@media (prefers-reduced-motion)`; JS exports nothing but contains `IntersectionObserver`.
- [ ] Implement tokens, type scale, buttons, cards, nav (desktop + mobile), footer, reveal/counter/marquee/progress JS.
- [ ] Test + visual check at 320/768/1440.
- [ ] Commit.

### Task 3: Home page and animated hero

**Files:** `src/pages/home.html`, `assets/js/hero.js`, `assets/img/hero-*.svg`

- [ ] Test: home contains hero slider, three scenario buttons, pause button, four service links.
- [ ] Implement SVG system scene, slider, scenarios, flow animation, output bars, service/proof/process/sector sections.
- [ ] Test; check reduced motion and no-JS.
- [ ] Commit.

### Task 4: Services (index + 4 detail pages)

**Files:** `src/pages/services.html`, `solar.html`, `water.html`, `power-plants.html`, `welding.html`

- [ ] Test: each page has its `h1`, quote CTA, and cross-links.
- [ ] Write service-specific sections, process, specs, FAQs.
- [ ] Test + commit.

### Task 5: About, Projects, Sectors, How We Work

**Files:** `src/pages/about.html`, `projects.html`, `sectors.html`, `how-we-work.html`

- [ ] Test: project count ≥ 6, sector list ≥ 6, FAQ items ≥ 4.
- [ ] Implement content and layouts.
- [ ] Test + commit.

### Task 6: Contact and Quote

**Files:** `src/pages/contact.html`, `quote.html`, `assets/js/quote.js`

- [ ] Test: WhatsApp number present; form has service/site/details; submit handler composes `wa.me` URL.
- [ ] Implement contact cards, service-area panel, quote form with validation and WhatsApp handoff.
- [ ] Test + commit.

### Task 7: SEO, a11y, 404, sitemap

**Files:** `build.mjs`, `src/pages/404.html`, `assets/img/*`

- [ ] Test: sitemap has 12 URLs, canonical matches, 404 is noindex, skip link present on every page.
- [ ] Implement metadata, JSON-LD LocalBusiness, OG tags, sitemap, robots, 404.
- [ ] Test + commit.

### Task 8: Container, GitHub, Coolify, DNS, verification

**Files:** `Dockerfile`, `nginx.conf`, `.dockerignore`, `README.md`

- [ ] Build image locally and `curl` container on 8080 for `/` and `/water/`.
- [ ] Push repo `aasheesh333/gp-pty`.
- [ ] Create Coolify project/environment/app; set FQDN `https://gp.dhanuksoftwares.com`; deploy.
- [ ] Add Cloudflare `gp` A → `148.113.44.36` (DNS only).
- [ ] Verify HTTPS 200, title, 12 pages, mobile screenshot; report link.