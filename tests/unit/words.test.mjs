// The small functions and the lists that every page is made from.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { loader } from '../tools/load.mjs';

let src, videos, mail, page, entry;
before(async () => {
  src = await loader();
  [videos, mail, page, entry] = await Promise.all(['/src/data/videos.ts', '/src/data/mail.ts', '/src/data/page.ts', '/src/entry-server.tsx'].map(src.load));
});
after(() => src.close());
const json = (file) => JSON.parse(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));

test('time writes minutes and two-digit seconds', () => {
  for (const [seconds, text] of [[0, '0:00'], [9, '0:09'], [59, '0:59'], [60, '1:00'], [83, '1:23'], [600, '10:00']]) assert.equal(videos.time(seconds), text);
});
test('time never shows 60 seconds', () => {
  assert.equal(videos.time(59.7), '1:00');
  assert.equal(videos.time(119.5), '2:00');
});
test('a picture keeps its shape, with even sizes', () => {
  assert.deepEqual(videos.pictureSize({ ar: 0.5625 }), { width: 540, height: 960 });
  assert.deepEqual(videos.pictureSize({ ar: 16 / 9 }, 270), { width: 480, height: 270 });
  assert.equal(videos.isWide({ ar: 1 }), false);
});
test('facts leave out what is not known', () => {
  const video = { ...videos.VIDEOS[0], client: '', year: '', tools: [] };
  assert.deepEqual(videos.facts(video).map(([name]) => name), ['Type']);
});
test('an email link keeps every sign and line of the text', () => {
  const text = 'A & B? 100% #1\nसाल "2026"';
  const link = new URL(mail.mailto('project', 'Cut & colour', text));
  assert.equal(link.protocol, 'mailto:');
  assert.equal(link.searchParams.get('subject'), 'Cut & colour');
  assert.equal(link.searchParams.get('body'), text.replace('\n', '\r\n'));
  assert.match(new URL(mail.mailto('role')).searchParams.get('body'), /Company:/);
});

test('every video has its page text, in the same order', () => {
  // The pages and the sitemap pair both lists by position.
  assert.deepEqual(json('src/data/video-pages.json').map((v) => v.id), json('src/data/videos.json').map((v) => v.id));
});
test('every video has a known group, a length, a shape and all its files', () => {
  const groups = json('src/data/groups.json').map((g) => g.id);
  const ids = videos.VIDEOS.map((v) => v.id);
  assert.equal(new Set(ids).size, ids.length, 'two videos have the same id');
  for (const v of videos.VIDEOS) {
    assert.ok(groups.includes(v.group), `${v.id}: group "${v.group}"`);
    assert.ok(Number.isInteger(v.seconds) && v.seconds > 0 && v.ar > 0, v.id);
    for (const file of [videos.full(v), videos.loop(v), videos.cover(v), videos.thumb(v), `/og/${v.id}.jpg`]) assert.ok(existsSync(new URL(`../../public${file}`, import.meta.url)), `${file} is missing`);
  }
});
test('the videos named on the start page are on the site', () => {
  assert.equal(page.PICKS.length, 3);
  for (const skill of page.SKILLS) assert.ok(videos.findVideo(skill.proof), `${skill.name}: ${skill.proof}`);
});

test('a page text cannot break out of the HTML or the data for Google', async () => {
  const { videoHead } = await src.load('/src/seo.ts');
  const bad = '"><script>alert(1)</script>&';
  const head = videoHead({ ...videos.VIDEOS[0], title: bad, text: bad }, { id: 'x', page: bad, uploaded: '2026-01-01', story: [bad] });
  assert.equal(head.match(/<script/g).length, 1);
  assert.match(head, /<title>&quot;&gt;&lt;script&gt;/);
  const data = JSON.parse(/ld\+json">(.*)<\/script>/.exec(head)[1]);
  assert.equal(data['@graph'][0].name, bad);
});
test('the sitemap lists the start page and every video, and nothing else', () => {
  const places = [...entry.siteMap().matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(places, ['/', ...videos.VIDEOS.map(videos.address)].map((p) => `https://narottamvisuals.in${p}`));
});
test('quotes that no client has confirmed stay off the site', async () => {
  const { TESTIMONIALS } = await src.load('/src/data/testimonials.ts');
  const shown = entry.pages()[0].body;
  for (const quote of TESTIMONIALS.filter((q) => !q.verified)) assert.ok(!shown.includes(quote.name), quote.name);
});
