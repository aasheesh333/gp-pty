import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { site, pages, nav } from "./src/site.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function canonicalFor(page) {
  return page.slug ? `${site.base}/${page.slug}/` : `${site.base}/`;
}

function renderNav(activeKey) {
  return `<ul class="nav-list">${nav
    .map((item) => {
      const current = item.key === activeKey ? ' aria-current="page"' : "";
      return `<li><a href="${item.href}"${current}>${esc(item.label)}</a></li>`;
    })
    .join("")}</ul>`;
}

function renderMobileNav(activeKey) {
  const all = [
    ["Home", "/", "home"],
    ["About", "/about/", "about"],
    ["Services", "/services/", "services"],
    ["Solar installation", "/solar/", "solar"],
    ["Water surveys &amp; boreholes", "/water/", "water"],
    ["Power plants", "/power-plants/", "power"],
    ["Welding &amp; fabrication", "/welding/", "welding"],
    ["Projects", "/projects/", "projects"],
    ["Sectors", "/sectors/", "sectors"],
    ["How we work", "/how-we-work/", "process"],
    ["Contact", "/contact/", "contact"],
  ];
  return `<ul class="site-menu" id="site-menu" popover="auto">
      <li class="menu-head">Menu</li>
      ${all
        .map(
          ([label, href, key]) =>
            `<li><a href="${href}"${key === activeKey ? ' aria-current="page"' : ""}>${label}</a></li>`
        )
        .join("")}
      <li class="menu-cta"><a class="btn btn-primary" href="/quote/">Get a quote <span class="arrow" aria-hidden="true">↗</span></a></li>
    </ul>`;
}

function renderFooter() {
  const services = [
    ["Solar installation", "/solar/"],
    ["Water surveys &amp; boreholes", "/water/"],
    ["Power plants", "/power-plants/"],
    ["Welding &amp; fabrication", "/welding/"],
  ]
    .map(([label, href]) => `<li><a href="${href}">${label}</a></li>`)
    .join("");
  const company = [
    ["About", "/about/"],
    ["Projects", "/projects/"],
    ["Sectors", "/sectors/"],
    ["How we work", "/how-we-work/"],
    ["Contact", "/contact/"],
    ["Get a quote", "/quote/"],
  ]
    .map(([label, href]) => `<li><a href="${href}">${label}</a></li>`)
    .join("");
  return `<footer class="site-footer">
    <div class="wrap footer-grid">
      <div class="footer-brand">
        <a class="brand" href="/" aria-label="${site.name} home">
          <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" role="img"><path d="M20 3 34.6 11.5v17L20 37 5.4 28.5v-17L20 3Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M13 24.5c0-4.4 7-11 7-11s7 6.6 7 11a7 7 0 0 1-14 0Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 15.5h16" stroke="currentColor" stroke-width="1.6"/></svg></span>
          <span class="brand-type"><strong>G.P</strong><small>Pty Ltd</small></span>
        </a>
        <p class="footer-line">${site.tagline} One accountable team for water, power and steel across Botswana.</p>
        <p class="footer-contact"><a href="tel:${site.phoneHref}">${site.phone}</a><br><a href="mailto:${site.email}">${site.email}</a></p>
      </div>
      <nav class="footer-col" aria-label="Services"><h2>Services</h2><ul>${services}</ul></nav>
      <nav class="footer-col" aria-label="Company"><h2>Company</h2><ul>${company}</ul></nav>
      <div class="footer-col">
        <h2>Visit / call</h2>
        <ul class="footer-plain">
          <li>${site.location}</li>
          <li>${site.hours}</li>
          <li><a href="https://wa.me/${site.whatsapp}" rel="noopener">WhatsApp us</a></li>
        </ul>
      </div>
    </div>
    <div class="wrap footer-bottom">
      <p>© ${new Date().getFullYear()} ${site.name}. All rights reserved.</p>
      <p class="demo-note">Demo website prepared by <a href="https://dhanuksoftwares.com" rel="noopener">Dhanuk Softwares</a>. Content is illustrative until approved by the client.</p>
    </div>
  </footer>`;
}

function jsonLd(page) {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "@id": `${site.base}/#business`,
        name: site.name,
        url: site.base,
        telephone: site.phone,
        email: site.email,
        description: site.description,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Palapye & Lerala",
          addressRegion: "Central District",
          addressCountry: "BW",
        },
        areaServed: "Botswana",
        knowsAbout: [
          "Water surveys",
          "Borehole drilling",
          "Solar installation",
          "Battery storage",
          "Power plants",
          "Welding",
          "Steel fabrication",
        ],
      },
      {
        "@type": "WebPage",
        "@id": canonicalFor(page),
        url: canonicalFor(page),
        name: page.title,
        description: page.description,
        isPartOf: { "@id": `${site.base}/#business` },
      },
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

const sitemap = () => {
  const urls = pages
    .map(
      (p) =>
        `  <url><loc>${canonicalFor(p)}</loc><lastmod>${new Date()
          .toISOString()
          .slice(0, 10)}</lastmod><priority>${p.key === "home" ? "1.0" : "0.7"}</priority></url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
};

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(src, dest);
    else fs.copyFileSync(src, dest);
  }
}

export async function build({ outDir = "dist" } = {}) {
  const out = path.join(root, outDir);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });

  const layout = read("src/layout.html");
  const written = [];

  for (const page of pages) {
    const body = read(`src/pages/${page.key}.html`);
    const html = layout
      .replaceAll("{{TITLE}}", esc(page.title))
      .replaceAll("{{DESCRIPTION}}", esc(page.description))
      .replaceAll("{{CANONICAL}}", canonicalFor(page))
      .replaceAll("{{JSONLD}}", jsonLd(page))
      .replaceAll("{{NAV}}", renderNav(page.nav))
      .replaceAll("{{NAV_MOBILE}}", renderMobileNav(page.nav))
      .replaceAll("{{FOOTER}}", renderFooter())
      .replaceAll("{{CONTENT}}", body)
      .replaceAll("{{ASSETV}}", site.assetVersion)
      .replaceAll("{{YEAR}}", String(new Date().getFullYear()))
      .replaceAll("{{PHONE}}", site.phone)
      .replaceAll("{{PHONE_HREF}}", site.phoneHref)
      .replaceAll("{{WHATSAPP}}", site.whatsapp)
      .replaceAll("{{EMAIL}}", site.email)
      .replaceAll("{{LOCATION}}", site.location);
    const target = path.join(out, page.file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, html);
    written.push(page.file);
  }

  // 404
  const notFound = layout
    .replaceAll("{{TITLE}}", "Page not found | G.P Pty Ltd")
    .replaceAll("{{DESCRIPTION}}", "The page you asked for does not exist.")
    .replaceAll("{{CANONICAL}}", `${site.base}/404.html`)
    .replaceAll("{{JSONLD}}", "")
    .replaceAll("{{NAV}}", renderNav(""))
    .replaceAll("{{NAV_MOBILE}}", renderMobileNav(""))
    .replaceAll("{{FOOTER}}", renderFooter())
    .replaceAll("{{CONTENT}}", read("src/pages/404.html"))
    .replaceAll("{{ASSETV}}", site.assetVersion)
    .replaceAll("{{YEAR}}", String(new Date().getFullYear()))
    .replaceAll("{{PHONE}}", site.phone)
    .replaceAll("{{PHONE_HREF}}", site.phoneHref)
    .replaceAll("{{WHATSAPP}}", site.whatsapp)
    .replaceAll("{{EMAIL}}", site.email)
    .replaceAll("{{LOCATION}}", site.location);
  fs.writeFileSync(path.join(out, "404.html"), notFound);

  copyDir(path.join(root, "assets"), path.join(out, "assets"));
  fs.copyFileSync(path.join(root, "assets/img/favicon.ico"), path.join(out, "favicon.ico"));
  fs.writeFileSync(path.join(out, "sitemap.xml"), sitemap());
  fs.writeFileSync(
    path.join(out, "robots.txt"),
    "User-agent: *\nDisallow: /\n"
  );

  return { pages: written };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { pages: written } = await build();
  console.log(`Built ${written.length} pages + 404 → dist/`);
}