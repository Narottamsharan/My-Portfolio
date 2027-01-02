// Google Analytics only starts when it may. The test opens the site under its real name, which leads to this
// computer, and answers in Google's place.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { launch } from '../tools/browser.mjs';
import { startSite } from '../tools/site.mjs';

const HOST = 'narottamvisuals.in';
let site, browser;
before(async () => {
  site = await startSite();
  browser = await launch({ hosts: { [HOST]: site.port } });
});
after(async () => { await browser?.close(); site?.stop(); });

const visit = async (t, options, url = `http://${HOST}/privacy/`) => {
  const page = await browser.open(options);
  t.after(() => page.close());
  await page.answer('googletagmanager.com', { type: 'text/javascript', body: '' });
  await page.goto(url);
  return page;
};
const google = (page) => page.requests.filter(({ url }) => /google/.test(new URL(url).hostname)).length;
// The page waits for a quiet moment before it loads Google's script, three seconds at most.
const counted = async (page) => { const end = Date.now() + 5000; while (!google(page) && Date.now() < end) await new Promise((r) => { setTimeout(r, 25); }); return google(page) > 0; };
// Counting would have been prepared in this list long before the script is asked for.
const prepared = (page) => page.read('Boolean(window.dataLayer?.length)');
const asked = (page) => page.read(`Boolean(document.querySelector('.ask'))`);

test('outside Europe a visit is counted, until the visitor stops it', async (t) => {
  const page = await visit(t, { zone: 'Asia/Kolkata' });
  assert.ok(await counted(page));
  await page.click('.count button');
  await page.goto(`http://${HOST}/`);
  assert.equal(await prepared(page), false);
});
for (const zone of ['Europe/Berlin', 'Atlantic/Canary', 'Asia/Nicosia', 'Africa/Ceuta', 'America/Martinique', 'Indian/Reunion']) {
  test(`${zone}: nothing is counted before a yes`, async (t) => {
    const page = await visit(t, { zone }, `http://${HOST}/`);
    assert.equal(await prepared(page), false);
    assert.equal(google(page), 0);
    assert.equal(await asked(page), true);
  });
}
test('in Europe, yes starts counting and no is remembered', async (t) => {
  const yes = await visit(t, { zone: 'Europe/Paris' }, `http://${HOST}/`);
  await yes.click('.ask [value=yes]');
  assert.ok(await counted(yes));
  const no = await visit(t, { zone: 'Europe/Paris' }, `http://${HOST}/`);
  await no.click('.ask [value=no]');
  await no.goto(`http://${HOST}/`);
  assert.deepEqual([await asked(no), await prepared(no), google(no)], [false, false, 0]);
});
test('a browser that asks for privacy is not counted', async (t) => {
  const page = await visit(t, { before: `Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true })` });
  assert.equal(await prepared(page), false);
});
test('this computer and previews are not counted', async (t) => {
  const page = await visit(t, {}, site.url);
  assert.equal(await prepared(page), false);
});
