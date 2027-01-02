// The finished site over HTTP: headers, redirects, and every link and file the pages name.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import http from 'node:http';
import { after, before, test } from 'node:test';
import { startSite } from '../tools/site.mjs';

let site;
before(async () => { site = await startSite(); });
after(() => site.stop());
const dist = new URL('../../dist/', import.meta.url);
// fetch() tidies an address before it sends it, this does not.
const raw = (path, headers = {}) => new Promise((resolve, reject) => {
  http.get({ host: '127.0.0.1', port: site.port, path, headers, agent: false }, (answer) => {
    const parts = [];
    answer.on('data', (part) => parts.push(part)).on('end', () => resolve({ status: answer.statusCode, headers: answer.headers, body: Buffer.concat(parts) }));
  }).on('error', reject);
});
const pages = readdirSync(dist, { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.html'));

test('every page is protected by the security headers', async () => {
  for (const path of ['/', '/privacy/', '/nothing-here/']) {
    const { headers } = await raw(path);
    const policy = headers['content-security-policy'];
    assert.match(policy, /default-src 'none'/);
    assert.match(policy, /frame-ancestors 'none'/);
    assert.match(policy, /base-uri 'none'/);
    assert.doesNotMatch(/script-src ([^;]*)/.exec(policy)[1], /unsafe|\*|data:/);
    assert.equal(headers['x-content-type-options'], 'nosniff');
    assert.equal(headers['x-frame-options'], 'DENY');
    assert.ok(headers['referrer-policy'] && headers['permissions-policy']);
  }
});
test('old addresses lead on, missing ones say so', async () => {
  assert.equal((await raw('/work/')).headers.location, '/#work');
  const slash = await raw('/privacy?a=1');
  assert.deepEqual([slash.status, slash.headers.location], [308, '/privacy/?a=1']);
  assert.equal((await raw('/work/nothing-here/')).status, 404);
});
test('files outside the site stay out of reach', async () => {
  for (const path of ['/..%5c..%5cpackage.json', '/..%2fpackage.json', '/../package.json', '/%2e%2e/%2e%2e/package.json']) {
    const { status, body } = await raw(path);
    assert.ok(!body.includes('"devDependencies"'), path);
    assert.ok(status >= 300, `${path} answered ${status}`);
  }
});
test('a broken address does not stop the preview server', async () => {
  for (const path of ['/%E0', '/%', '/a%0d%0ab', '//', '/%00/']) await raw(path).catch(() => {});
  assert.ok(site.running(), 'the server stopped');
  assert.equal((await raw('/%E0')).status, 400);
  assert.equal((await raw('/')).status, 200);
});
test('a video can be fetched in parts', async () => {
  const path = `/media/${readdirSync(new URL('media/', dist)).find((f) => f.endsWith('-loop.mp4'))}`;
  const part = await raw(path, { Range: 'bytes=10-19' });
  assert.deepEqual([part.status, part.body.length], [206, 10]);
  assert.match(part.headers['content-range'], /^bytes 10-19\//);
  assert.equal((await raw(path, { Range: 'bytes=999999999-' })).status, 416);
});

test('every link, picture and video in the pages exists', async () => {
  const wanted = new Map();
  for (const page of pages) {
    const html = readFileSync(new URL(page, dist), 'utf8');
    const found = [...html.matchAll(/\s(?:href|src|poster)="(\/[^"]*)"/g)].map((m) => m[1]);
    for (const [, set] of html.matchAll(/\ssrcSet="([^"]*)"/gi)) found.push(...set.split(', ').map((s) => s.split(' ')[0]));
    for (const [, image] of html.matchAll(/og:image" content="https:\/\/narottamvisuals\.in([^"]*)"/g)) found.push(image);
    for (const address of found) wanted.set(address.split('#')[0], page);
  }
  assert.ok(wanted.size > 100, `only ${wanted.size} addresses found`);
  const answers = await Promise.all([...wanted].map(async ([path, page]) => ({ path, page, status: (await raw(path, { Range: 'bytes=0-0' })).status })));
  assert.deepEqual(answers.filter(({ status }) => status !== 200 && status !== 206), []);
});
test('every page has one title, one main heading and a description', () => {
  assert.ok(pages.length >= 28, `${pages.length} pages`);
  const titles = new Set();
  for (const page of pages) {
    const html = readFileSync(new URL(page, dist), 'utf8');
    for (const part of [/<title>/g, /<h1/g, /<meta name="description"/g]) assert.equal(html.match(part)?.length, 1, `${page}: ${part}`);
    titles.add(/<title>(.*?)<\/title>/.exec(html)[1]);
  }
  assert.equal(titles.size, pages.length, 'two pages share a title');
});
test('no key or password is in the published files', () => {
  const secret = /AIza[\w-]{30}|sk-[\w-]{20}|gh[pousr]_\w{30}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY/;
  for (const file of readdirSync(dist, { recursive: true }).filter((f) => /\.(html|js|css|xml|txt|json|map)$/.test(f))) assert.ok(!secret.test(readFileSync(new URL(file.replaceAll('\\', '/'), dist), 'utf8')), file);
});
