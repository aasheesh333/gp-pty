import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { build } from "../build.mjs";
import { pages, nav, site } from "../src/site.mjs";

const OUT = "dist-test";
const htmlFiles = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".html")) htmlFiles.push(p);
  }
}

test("build emits 12 pages plus 404", async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  const { pages: written } = await build({ outDir: OUT });
  assert.equal(written.length, 12);
  assert.equal(pages.length, 12);
  assert.ok(fs.existsSync(path.join(OUT, "404.html")));
  assert.ok(fs.existsSync(path.join(OUT, "sitemap.xml")));
  assert.ok(fs.existsSync(path.join(OUT, "assets/css/site.css")));
  htmlFiles.length = 0;
  walk(OUT);
});

test("every page has one h1, unique title, description and canonical", async () => {
  const titles = new Set();
  for (const p of pages) {
    const html = fs.readFileSync(path.join(OUT, p.file), "utf8");
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title && title.length > 10, `${p.file} title`);
    assert.ok(!titles.has(title), `${p.file} duplicate title`);
    titles.add(title);
    assert.match(html, /<meta name="description" content="[^"]{40,}"/);
    assert.match(html, /<link rel="canonical" href="https:\/\/gp\.dhanuksoftwares\.com/);
    assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${p.file} h1 count`);
  }
});

test("no unresolved tokens or placeholder text", () => {
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    assert.ok(!html.includes("{{"), `${file} has an unresolved token`);
    assert.ok(!/lorem ipsum/i.test(html), `${file} has lorem ipsum`);
  }
});

test("every local link and asset resolves", () => {
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    const refs = [
      ...html.matchAll(/(?:href|src)="(\/[^"#?]*)/g),
    ].map((m) => m[1]);
    for (const ref of refs) {
      if (ref === "/") {
        assert.ok(fs.existsSync(path.join(OUT, "index.html")), `${file} -> /`);
        continue;
      }
      const direct = path.join(OUT, ref);
      const asIndex = path.join(OUT, ref, "index.html");
      const asHtml = path.join(OUT, `${ref}.html`);
      assert.ok(
        fs.existsSync(direct) || fs.existsSync(asIndex) || fs.existsSync(asHtml),
        `${file} -> ${ref} missing`
      );
    }
  }
});

test("navigation marks the current page and covers the main sections", () => {
  for (const p of pages.filter((x) => nav.some((n) => n.key === x.nav))) {
    const html = fs.readFileSync(path.join(OUT, p.file), "utf8");
    const item = nav.find((n) => n.key === p.nav);
    assert.ok(
      html.includes(`href="${item.href}" aria-current="page"`),
      `${p.file} current nav`
    );
  }
  const home = fs.readFileSync(path.join(OUT, "index.html"), "utf8");
  for (const item of nav) assert.ok(home.includes(`href="${item.href}"`), item.href);
});

test("phone, WhatsApp and email are wired everywhere they appear", () => {
  const home = fs.readFileSync(path.join(OUT, "index.html"), "utf8");
  assert.ok(home.includes(`tel:${site.phoneHref}`));
  assert.ok(home.includes(`https://wa.me/${site.whatsapp}`));
  assert.ok(home.includes(`mailto:${site.email}`));
});

test("sitemap lists exactly the 12 canonical pages", () => {
  const xml = fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 12);
  for (const p of pages) {
    const url = p.slug ? `${site.base}/${p.slug}/` : `${site.base}/`;
    assert.ok(locs.includes(url), `sitemap missing ${url}`);
  }
});

test("css defines the visual system and reduced-motion fallback", () => {
  const css = fs.readFileSync(path.join(OUT, "assets/css/site.css"), "utf8");
  assert.match(css, /--ink:/);
  assert.match(css, /--coral:/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /\.reveal/);
});

test("js uses IntersectionObserver and respects reduced motion", () => {
  const js = fs.readFileSync(path.join(OUT, "assets/js/site.js"), "utf8");
  assert.match(js, /IntersectionObserver/);
  assert.match(js, /prefers-reduced-motion/);
});