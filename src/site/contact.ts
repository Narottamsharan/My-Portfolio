import { mailto, ROLE_TYPE, type Kind } from '@/src/data/mail';
import { PERSONAL_INFO } from '@/src/data/personal';
import { sendMessage } from '@/src/lib/email';
import { $, $$, plainClick, reduced, root } from './dom';
import { track } from './visits';

// ---------- the form
const HINT: Record<Kind, string> = {
  role: 'The role, the company and when it starts. A link to the job post is enough.',
  project: 'Your brand and country, what the video is for, its length and when you need it.',
};

function startForm() {
  const dialog = $<HTMLDialogElement>('.write');
  const form = $<HTMLFormElement>('form', dialog);
  const message = $<HTMLTextAreaElement>('#message', form);
  const status = $('.status', form);
  const button = $<HTMLButtonElement>('[type=submit]', form);
  const own = $<HTMLAnchorElement>('.own', form);
  let started = ''; // the first line that the player's button wrote
  const choose = (kind: string) => { $<HTMLInputElement>(`[name=kind][value=${kind}]`, form).checked = true; };

  const changed = () => {
    const kind = new FormData(form).get('kind') as Kind;
    message.placeholder = HINT[kind];
    own.href = mailto(kind);
  };
  form.addEventListener('change', changed);

  // What someone already wrote goes along into their own mail app, so nothing is typed twice.
  own.addEventListener('click', () => {
    const { kind, name, message: text } = Object.fromEntries(new FormData(form)) as Record<string, string>;
    own.href = mailto(kind as Kind, undefined, text.trim() ? [text.trim(), name.trim()].filter(Boolean).join('\n\n') : undefined);
  });

  // Every button with data-write opens the form. With Ctrl, or without this script, it starts a normal email.
  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLElement>('[data-write]');
    if (!link || !plainClick(e)) return;
    e.preventDefault();
    $$<HTMLVideoElement>('.player video').forEach((video) => video.pause());
    choose(link.dataset.write!);
    if (message.value.trim() === started) {
      started = link.dataset.about ? `I’d like a video like “${link.dataset.about}”.` : '';
      message.value = started && `${started}\n`;
    }
    status.textContent = '';
    changed();
    dialog.showModal();
    root.classList.add('lock');
    $('#name', form).focus();
    track(link.dataset.write === 'role' ? 'open_form_role' : 'open_form_project', { from: link.closest('.player') ? 'player' : link.closest('section')?.classList[0] ?? 'page' });
  });
  dialog.addEventListener('close', () => { if (!$<HTMLDialogElement>('.player').open) root.classList.remove('lock'); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog || (e.target as Element).closest('.x')) dialog.close(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const role = data.kind === 'role';
    button.disabled = true;
    button.textContent = 'Sending…';
    status.textContent = '';
    try {
      // Only bots fill in the website field, and their message is dropped.
      if (!data.website) {
        await sendMessage({
          name: data.name,
          email: data.email,
          message: data.message,
          project_type: role ? ROLE_TYPE : data.project_type,
          budget: role ? '' : data.budget,
        });
        track('generate_lead', { lead_source: data.kind });
      }
      form.reset();
      started = '';
      choose(data.kind);
      status.textContent = 'Message sent. I’ll reply within 24 hours.';
    } catch (error) {
      track('form_failed', { reason: error instanceof Error && error.message === 'wait' ? 'too soon' : 'not sent' });
      status.textContent = error instanceof Error && error.message === 'wait'
        ? 'Your last message just arrived. Wait half a minute before you send another.'
        : `Your message didn’t send. Press “Use my own mail app”: your text is already in it. Or write to ${PERSONAL_INFO.email}.`;
    } finally {
      button.disabled = false;
      button.textContent = 'Send message';
    }
  });
}

// ---------- the envelope in the menu: once the page has arrived, the contact details light up
function startDetails() {
  const details = $('.addr');
  const email = $('.to', details);
  let off = 0;
  $('.reach').addEventListener('click', () => {
    let y = -1;
    let same = 0;
    let frames = 0;
    const wait = () => {
      same = scrollY === y ? same + 1 : 0;
      y = scrollY;
      if (same < 10 && ++frames < 600) return requestAnimationFrame(wait);
      details.classList.remove('ping');
      void details.offsetWidth; // starts the glow again when it is still running
      details.classList.add('ping');
      email.focus({ preventScroll: true });
      clearTimeout(off);
      off = window.setTimeout(() => details.classList.remove('ping'), 2600);
    };
    requestAnimationFrame(wait);
  });

  const copy = $('.copy', details);
  let back = 0;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
      copy.textContent = 'Copied';
      track('copy_email');
    } catch {
      getSelection()?.selectAllChildren(email);
      copy.textContent = 'Selected';
    }
    clearTimeout(back);
    back = window.setTimeout(() => { copy.textContent = 'Copy'; }, 2200);
  });
}

// ---------- the last headline: one word rolls over every two seconds
function startHeadline() {
  const roll = $('.roll');
  const words = $$('i', roll);
  let said = 0;
  const say = (i: number) => {
    const before = (i - 1 + words.length) % words.length;
    words.forEach((word, k) => { word.className = k === i ? 'now' : k === before ? 'was' : ''; });
    roll.style.width = `${words[i].offsetWidth}px`;
    said = i;
  };
  say(0);
  document.fonts.ready.then(() => say(said));
  addEventListener('resize', () => say(said));
  if (reduced) return;
  setInterval(() => {
    if (!document.hidden && $('.end').classList.contains('live') && $('.mail').classList.contains('on')) say((said + 1) % words.length);
  }, 2100);
}

export function startContact() {
  startForm();
  startDetails();
  startHeadline();
}
