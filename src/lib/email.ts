// The contact form. These ids are public by design: the browser needs them. What stops other
// people from using them is the list of allowed domains and the captcha in the EmailJS dashboard.
const SERVICE_ID = 'service_tp228vj';
const CONTACT_TEMPLATE_ID = 'template_6c848kr';
const AUTO_REPLY_TEMPLATE_ID = 'template_mtps97d';
const PUBLIC_KEY = '_iN_Z1PifU03pU2qC';

export const LIMITS = { name: 80, email: 254, message: 4000 };
const PAUSE = 30_000;
let lastSent = 0;

export interface ContactFormData {
  name: string;
  email: string;
  project_type: string;
  budget: string;
  message: string;
}

const clean = (text: string, max: number) => text.trim().slice(0, max);
// The name ends up in the automatic reply, so it may not carry a link or a second line.
const cleanName = (text: string) => clean(text.replace(/[\r\n<>]/g, ' ').replace(/https?:\/\/\S*|www\.\S*/gi, ''), LIMITS.name);

/** Resolves once the message has arrived. Rejects with 'wait' when one was sent a moment ago. */
export async function sendMessage(form: ContactFormData) {
  if (Date.now() - lastSent < PAUSE) throw new Error('wait');
  const { default: emailjs } = await import('@emailjs/browser');
  const options = { publicKey: PUBLIC_KEY, blockHeadless: true };
  const name = cleanName(form.name);
  const email = clean(form.email, LIMITS.email);
  await emailjs.send(
    SERVICE_ID,
    CONTACT_TEMPLATE_ID,
    { name, email, project_type: form.project_type, budget: form.budget, message: clean(form.message, LIMITS.message) },
    options,
  );
  lastSent = Date.now();
  // The message has arrived. A failed automatic reply is not the visitor's problem.
  await emailjs.send(SERVICE_ID, AUTO_REPLY_TEMPLATE_ID, { name, email }, options).catch(() => {});
}
