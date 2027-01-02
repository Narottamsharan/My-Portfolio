// What leaves the contact form. A stand-in takes the place of EmailJS, so nothing is sent.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { after, before, beforeEach, mock, test } from 'node:test';
import { loader } from '../tools/load.mjs';

const FORM = { name: 'Asha Rao', email: 'asha@example.com', project_type: 'Other', budget: '', message: 'Hello' };
let src, email;
before(async () => { src = await loader({ '@emailjs/browser': fileURLToPath(new URL('../tools/emailjs.mjs', import.meta.url)) }); });
after(() => src.close());
beforeEach(async () => {
  mock.timers.reset();
  mock.timers.enable({ apis: ['Date'], now: 1_800_000_000_000 });
  globalThis.outbox = [];
  src.forget();
  email = await src.load('/src/lib/email.ts');
});

test('a message goes to the inbox, then a short reply to the sender', async () => {
  await email.sendMessage(FORM);
  assert.equal(outbox.length, 2);
  assert.deepEqual(outbox[0].fields, FORM);
  assert.deepEqual(outbox[1].fields, { name: FORM.name, email: FORM.email });
  assert.notEqual(outbox[0].template, outbox[1].template);
});
test('the reply never carries the text of the message', async () => {
  await email.sendMessage({ ...FORM, message: 'buy now' });
  assert.ok(!JSON.stringify(outbox[1].fields).includes('buy now'));
});
test('a name carries no link, tag or second line', async () => {
  await email.sendMessage({ ...FORM, name: '  Asha\r\nBcc: x <b> https://bad.example/a WWW.bad.example  ' });
  assert.doesNotMatch(outbox[0].fields.name, /[\r\n<>]|https?:|www\./i);
  assert.match(outbox[0].fields.name, /^Asha/);
});
test('long text is cut to the limits', async () => {
  await email.sendMessage({ ...FORM, name: 'n'.repeat(500), message: 'm'.repeat(9000) });
  assert.equal(outbox[0].fields.name.length, email.LIMITS.name);
  assert.equal(outbox[0].fields.message.length, email.LIMITS.message);
});
test('a second message has to wait half a minute', async () => {
  await email.sendMessage(FORM);
  mock.timers.setTime(Date.now() + 29_000);
  await assert.rejects(email.sendMessage(FORM), { message: 'wait' });
  assert.equal(outbox.length, 2);
  mock.timers.setTime(Date.now() + 1_001);
  await email.sendMessage(FORM);
  assert.equal(outbox.length, 4);
});
test('a message that failed can be sent again at once', async () => {
  outbox.fail = () => true;
  await assert.rejects(email.sendMessage(FORM), { message: 'refused' });
  assert.equal(outbox.length, 1, 'no reply after a failure');
  outbox.fail = undefined;
  await email.sendMessage(FORM);
});
test('a reply that fails does not look like a lost message', async () => {
  outbox.fail = (template) => template !== outbox[0].template;
  await email.sendMessage(FORM);
});
