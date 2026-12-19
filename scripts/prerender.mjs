// Turns the build into finished pages: the start page, one page per video, the 404 page and the sitemap.
// Search engines, link previews and visitors without JavaScript get the real content.
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { fill } from './fill.mjs';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
const { analytics, pages, siteMap, shown } = await import(new URL('dist-ssr/entry-server.js', root));
const template = await readFile(new URL('index.html', dist), 'utf8');

// The security policy only allows the one small script inside the page that it knows by its fingerprint.
const inline = template.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\r\n/g, '\n'); // browsers read Windows line ends the same way
const hash = `'sha256-${createHash('sha256').update(inline).digest('base64')}'`;
if (!(await readFile(new URL('vercel.json', root), 'utf8')).includes(hash)) throw new Error(`prerender: the script in index.html changed. Write ${hash} into script-src in vercel.json.`);

if (analytics && !/^G-[A-Z0-9]{6,}$/.test(analytics)) throw new Error(`prerender: "${analytics}" in src/data/analytics.ts is not a Measurement ID. It starts with G-.`);

const assets = await readdir(new URL('assets/', dist));
const font = assets.find((name) => /^host-.*\.woff2$/.test(name));
if (!font) throw new Error('prerender: the font is missing from dist/assets');
const preload = `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />`;

const counter = `\n    <script type="module" src="/assets/${assets.find((name) => /^visits-.*\.js$/.test(name))}"></script>`;

const all = pages();
for (const page of all) {
  let html = fill(template, { ...page, head: `${page.head}\n    ${preload}` });
  if (page.script !== 'main') html = html.replace(/\s*<script type="module"[^>]*><\/script>/, page.script ? counter : '').replace(/\s*<link rel="modulepreload"[^>]*>/g, '');
  const target = new URL(page.file, dist);
  await mkdir(new URL('./', target), { recursive: true });
  await writeFile(target, html);
}
await writeFile(new URL('sitemap.xml', dist), siteMap());

// A video that was taken off the site keeps its files in public/, but they are not published.
for (const folder of ['media/', 'og/']) {
  for (const name of await readdir(new URL(folder, dist))) {
    if (!shown.includes(name.replace(/(-loop|-s)?\.\w+$/, ''))) await rm(new URL(folder + name, dist));
  }
}
await rm(new URL('dist-ssr/', root), { recursive: true, force: true });
console.log(`prerendered ${all.length} pages and the sitemap`);
