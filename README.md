# G.P Pty Ltd — demo site

A 12-page demo website for **G.P Pty Ltd**, a Botswana water, solar, power and
fabrication company. Static HTML/CSS/JS with a tiny Node build, served by nginx
and deployed on Coolify at `https://gp.dhanuksoftwares.com`.

## Local

```bash
node build.mjs          # writes dist/
node --test tests/*.test.mjs
node scripts/serve.mjs  # http://127.0.0.1:8090
```

No dependencies. Node 22+.

## Structure

```
src/site.mjs          site facts, nav, page metadata
src/layout.html       shared head, header, nav, footer, scripts
src/pages/*.html      one body per page
assets/css/site.css   design system + responsive + motion
assets/js/site.js     progress, reveal fallback, counters, menu
assets/js/hero.js     animated hero model
assets/js/quote.js    quote form → WhatsApp handoff
build.mjs             renders dist/, sitemap, robots, 404
```

Clean URLs: `src/pages/water.html` → `/water/index.html`. The nav and footer are
generated, so edit them in `build.mjs` / `site.mjs`.

## Content rules

- Demo is `noindex, nofollow` and `robots.txt` disallows all until launch.
- Phone/WhatsApp: +267 72 870 427. Email is a placeholder until the client
  provides a domain.
- Project case studies and stats are illustrative; replace with approved
  references before launch.
- Footer credits Dhanuk Softwares.

## Deploy

Any Docker host:

```bash
docker build -t gp-pty-demo .
docker run --rm -p 8080:80 gp-pty-demo
```

Coolify: Dockerfile build pack, port 80, domain `gp.dhanuksoftwares.com`,
DNS A record → `148.113.44.36` (DNS only), Let's Encrypt handled by Coolify.