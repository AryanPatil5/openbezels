/** One static page per device, with its own meta tags, plus a sitemap. */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const site = (process.env.SITE_URL ?? "https://aryanpatil5.github.io").replace(/\/$/, "");
const base = process.env.SITE_BASE ?? "/openbezels/";
const root = new URL("../", import.meta.url).pathname;
const { render, meta, pages } = (await import(`${root}.ssr/entry-server.js`)) as typeof import("../src/entry-server");
const template = readFileSync(`${root}dist/index.html`, "utf8");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

function page(id: string | undefined, path: string): string {
  const { title, description } = meta(id);
  const url = `${site}${base}${path}`;
  const image = `${site}${base}generated/og.png`;
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="openbezels" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Two phones framing a tide app, next to the words Frame any screenshot" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ");
  return template
    .replace("<!--head-->", () => head)
    .replace('<div id="root"><!--app--></div>', () => `<div id="root" data-rendered="1">${render(id)}</div>`);
}

writeFileSync(`${root}dist/index.html`, page(undefined, ""));
for (const id of pages) {
  mkdirSync(`${root}dist/${id}`, { recursive: true });
  writeFileSync(`${root}dist/${id}/index.html`, page(id, `${id}/`));
}
writeFileSync(`${root}dist/404.html`, page(undefined, ""));
const urls = ["", ...pages.map((p) => `${p}/`)];
writeFileSync(
  `${root}dist/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site}${base}${u}</loc></url>`).join("\n")}\n</urlset>\n`,
);
writeFileSync(`${root}dist/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${site}${base}sitemap.xml\n`);
rmSync(`${root}.ssr`, { recursive: true });
console.log(`${urls.length} pages`);
