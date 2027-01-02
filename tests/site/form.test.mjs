// The contact form in a real browser. EmailJS is answered by the test, so nothing is sent.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { launch } from '../tools/browser.mjs';
import { startSite } from '../tools/site.mjs';

let site, browser;
before(async () => { [site, browser] = await Promise.all([startSite(), launch()]); });
after(async () => { await browser?.close(); site?.stop(); });

const openForm = async (t, { status = 200, button = '.end [data-write=project]' } = {}) => {
  const page = await browser.open();
  t.after(() => page.close());
  await page.answer('api.emailjs.com', { status });
  await page.goto(site.url);
  await page.click(button);
  assert.equal(await page.read(`document.querySelector('.write').open`), true);
  return page;
};
const fillIn = async (page) => {
  await page.type('#name', 'Test Visitor');
  await page.type('#email', 'visitor@example.com');
  await page.type('#message', 'A test message');
};
const send = async (page) => {
  await page.click('.write [type=submit]');
  await page.until(`document.querySelector('.write .status').textContent !== '' && !document.querySelector('.write [type=submit]').disabled`);
  return page.read(`document.querySelector('.write .status').textContent`);
};
const sent = (page) => page.requests.filter(({ url, method }) => url.includes('api.emailjs.com') && method === 'POST').map(({ body }) => JSON.parse(body).template_params);

test('a message is sent once, and a second one has to wait', async (t) => {
  const page = await openForm(t);
  await fillIn(page);
  assert.match(await send(page), /Message sent/);
  assert.equal(sent(page).length, 2); // the message, and the automatic reply
  assert.equal(sent(page)[0].email, 'visitor@example.com');
  assert.equal(sent(page)[0].message, 'A test message');
  await fillIn(page);
  assert.match(await send(page), /Wait half a minute/);
  assert.equal(sent(page).length, 2);
  assert.deepEqual(page.errors, []); // the security policy lets the form through
});
test('two quick clicks send one message', async (t) => {
  const page = await openForm(t);
  await fillIn(page);
  await page.click('.write [type=submit]');
  await send(page);
  assert.equal(sent(page).length, 2);
});
test('an empty form or a wrong address sends nothing', async (t) => {
  const page = await openForm(t);
  await page.click('.write [type=submit]');
  await fillIn(page);
  await page.type('#email', 'not an address');
  await page.click('.write [type=submit]');
  assert.equal(await page.read(`document.querySelector('.write form').checkValidity()`), false);
  assert.equal(sent(page).length, 0);
});
test('a bot that fills in the hidden field sends nothing', async (t) => {
  const page = await openForm(t);
  await fillIn(page);
  await page.type('#website', 'https://spam.example');
  await send(page);
  assert.equal(sent(page).length, 0);
});
test('when sending fails, the text stays and the visitor hears about it', async (t) => {
  const page = await openForm(t, { status: 500 });
  await fillIn(page);
  assert.match(await send(page), /didn’t send/);
  assert.equal(await page.read(`document.querySelector('#message').value`), 'A test message');
});
test('a job offer is marked as one', async (t) => {
  const page = await openForm(t, { button: '.end [data-write=role]' });
  await fillIn(page);
  await send(page);
  assert.deepEqual([sent(page)[0].project_type, sent(page)[0].budget], ['Job opportunity', '']);
});
test('the visitor’s own mail app gets the text that is in the form now', async (t) => {
  const page = await openForm(t);
  const body = async () => {
    await page.read(`document.querySelector('.write .own').addEventListener('click', (e) => e.preventDefault(), { once: true })`);
    await page.click('.write .own');
    return new URL(await page.read(`document.querySelector('.write .own').href`)).searchParams.get('body');
  };
  await fillIn(page);
  assert.equal(await body(), 'A test message\r\n\r\nTest Visitor');
  await page.type('#message', '');
  assert.match(await body(), /Brand and country:/);
});
