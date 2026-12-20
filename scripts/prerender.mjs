// Turns the build into finished pages: the start page, one page per video, the 404 page and the sitemap.
// Search engines, link previews and visitors without JavaScript get the real content.
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { fill } from './fill.mjs';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
const { analytics, pages, siteMap, shown } = await import(new URL('dist-ssr/entry-server.js', root));
const template = await readFile(new URL('index.html', dist), 'utf8');

if (analytics && !/^G-[A-Z0-9]{6,}$/.test(analytics)) throw new Error(`prerender: "${analytics}" in src/data/analytics.ts is not a Measurement ID. It starts with G-.`);

const assets = await readdir(new URL('assets/', dist));
const font = assets.find((name) => /^host-.*\.woff2$/.test(name));
if (!font) throw new Error('prerender: the font is missing from dist/assets');
const preload = `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />`;

const counter = `\n    <script type="module" src="/assets/${assets.find((name) => /^visits-.*\.js$/.test(name))}"></script>`;

const all = pages();
const scripts = new Set();
for (const page of all) {
  let html = fill(template, { ...page, head: `${page.head}\n    ${preload}` });
  if (page.script !== 'main') html = html.replace(/\s*<script type="module"[^>]*><\/script>/, page.script ? counter : '').replace(/\s*<link rel="modulepreload"[^>]*>/g, '');
  for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) scripts.add(code.replace(/\r\n/g, '\n')); // browsers read Windows line ends the same way
  const target = new URL(page.file, dist);
  await mkdir(new URL('./', target), { recursive: true });
  await writeFile(target, html);
}
await writeFile(new URL('sitemap.xml', dist), siteMap());

// The security policy only allows the small scripts inside the pages that it knows by their fingerprints:
// the one in index.html that sets the colours, and the one after the headline (src/data/headlines.ts).
const policy = (await readFile(new URL('vercel.json', root), 'utf8')).match(/script-src ([^;]*)/)[1];
const needed = [...scripts].map((code) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`);
const listed = policy.match(/'sha256-[^']+'/g) ?? [];
const missing = needed.filter((hash) => !listed.includes(hash)), unused = listed.filter((hash) => !needed.includes(hash));
if (missing.length || unused.length) throw new Error(`prerender: a script inside the pages changed. In vercel.json, script-src needs ${missing.join(' ') || 'nothing new'}${unused.length ? ` and no longer needs ${unused.join(' ')}` : ''}.`);

// A video that was taken off the site keeps its files in public/, but they are not published.
for (const folder of ['media/', 'og/']) {
  for (const name of await readdir(new URL(folder, dist))) {
    if (!shown.includes(name.replace(/(-loop|-s)?\.\w+$/, ''))) await rm(new URL(folder + name, dist));
  }
}
await rm(new URL('dist-ssr/', root), { recursive: true, force: true });
console.log(`prerendered ${all.length} pages and the sitemap`);
