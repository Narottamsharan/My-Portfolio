// The finished site in a real browser: it opens without errors, and the player, the filter and the colours work.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { DESKTOP, launch, PHONE } from '../tools/browser.mjs';
import { startSite } from '../tools/site.mjs';

let site, browser;
before(async () => { [site, browser] = await Promise.all([startSite(), launch()]); });
after(async () => { await browser?.close(); site?.stop(); });
const visit = async (t, path = '/', options) => {
  const page = await browser.open(options);
  t.after(() => page.close());
  await page.goto(site.url + path);
  return page;
};

for (const [name, screen] of Object.entries({ phone: PHONE, desktop: DESKTOP })) {
  for (const path of ['/', '/work/home-tour/', '/privacy/', '/404.html']) {
    test(`${path} on a ${name} has no errors and does not scroll sideways`, async (t) => {
      const page = await visit(t, path, { screen });
      await page.read('new Promise((done) => requestAnimationFrame(() => setTimeout(done, 100)))');
      assert.deepEqual(page.errors, []);
      assert.ok(await page.read('document.documentElement.scrollWidth <= innerWidth'), 'wider than the screen');
      assert.deepEqual(page.requests.filter(({ url }) => /^http/.test(url) && !url.startsWith(site.url)), [], 'it asked another site');
    });
  }
}

test('a video opens in the player with its own address, and closes again', async (t) => {
  const page = await visit(t);
  const id = await page.read(`document.querySelector('.work .v').dataset.id`);
  await page.click('.work .v');
  assert.equal(await page.read(`document.querySelector('.player').open`), true);
  assert.equal(await page.read('location.pathname'), `/work/${id}/`);
  assert.ok((await page.read(`document.querySelector('.player video').src`)).endsWith(`/media/${id}.mp4`));
  await page.key('ArrowRight');
  assert.notEqual(await page.read('location.pathname'), `/work/${id}/`);
  await page.key('Escape');
  await page.until(`!document.querySelector('.player').open && location.pathname === '/'`); // the address follows a moment later
  assert.equal(await page.read(`document.querySelectorAll('.player video').length`), 0);
  assert.deepEqual(page.errors, []);
});
test('an old link to a video still opens it', async (t) => {
  const page = await visit(t, '/#work/home-tour');
  assert.equal(await page.read(`document.querySelector('#player-title').textContent`), await page.read(`document.querySelector('.work .v[data-id=home-tour] b').firstChild.textContent.trim()`));
});
test('the filter shows one group, then all of them', async (t) => {
  const page = await visit(t);
  const seen = () => page.read(`[...document.querySelectorAll('.grp')].filter((g) => !g.hidden).map((g) => g.dataset.group)`);
  const all = await seen();
  await page.click(`.filter [data-group=${all[1]}]`);
  await page.until(`document.querySelectorAll('.grp:not([hidden])').length === 1`);
  assert.deepEqual(await seen(), [all[1]]);
  await page.click('.filter [data-group=all]');
  await page.until(`document.querySelectorAll('.grp:not([hidden])').length === ${all.length}`);
});
test('light colours are remembered', async (t) => {
  const page = await visit(t);
  assert.equal(await page.read('document.documentElement.dataset.theme'), 'dark');
  await page.click('.theme');
  await page.goto(`${site.url}/privacy/`);
  assert.equal(await page.read('document.documentElement.dataset.theme'), 'light');
});
test('without JavaScript the words, links and videos are there', async (t) => {
  const page = await visit(t, '/work/home-tour/', { script: false });
  const { root } = await page.tell('DOM.getDocument', { depth: -1 });
  for (const selector of ['h1', 'video[src][controls]', 'a[href^="mailto:"]', '.also a[href^="/work/"]']) {
    const { nodeId } = await page.tell('DOM.querySelector', { nodeId: root.nodeId, selector });
    assert.ok(nodeId, selector);
    await page.tell('DOM.getBoxModel', { nodeId }); // fails when it is not drawn
  }
});
