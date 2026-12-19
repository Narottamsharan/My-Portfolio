import { ease } from './curve';
import { $, $$, clamp, phone, reduced, root, still, touch } from './dom';

// Two scenes follow the scroll position: the frame that comes apart in Skills, and the last screen that unfolds.
// Both move on the page's own curve. In the plain version everything is simply open and flat.

const part = (p: number, from: number, to: number) => ease(clamp((p - from) / (to - from), 0, 1));

// Where the mouse is, and the same values a little later, so the tilt feels heavy.
const mouse = { x: 0, y: 0, onMail: 0 };
const tilt = { stackX: 0, stackY: 0, mailX: 0, mailY: 0 };

interface Scene { el: HTMLElement; value: number | null; live: boolean; read(): number; paint(p: number): void }

// ---------- skills
const steps = $('.steps');
const items = $$('li', steps);
const stack = $('.stack');
const layers = $$('.layer', stack);
const segments = $('.seg');
const count = items.length;
let step = -1;

const setStep = (i: number, whole: boolean) => {
  stack.classList.toggle('whole', whole);
  if (i === step) return;
  step = i;
  items.forEach((item, k) => {
    item.classList.toggle('on', k === i);
    $('.st', item).setAttribute('aria-expanded', String(k === i || still.matches));
    $('.more', item).inert = k !== i && !still.matches;
  });
  $$('i', segments).forEach((s, k) => s.classList.toggle('on', k <= i));
  layers.forEach((layer, k) => layer.classList.toggle('on', k === i));
};

const skills: Scene = {
  el: $('.skills'),
  value: null,
  live: false,
  read() {
    const r = this.el.getBoundingClientRect();
    const run = r.height - innerHeight;
    return run > 80 ? clamp(-r.top / run, 0, 1) : clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1);
  },
  paint(p) {
    const apart = part(p, 0, 0.12) * (1 - part(p, 0.9, 1));
    const at = clamp(((p - 0.12) / 0.78) * count, 0, count - 0.001);
    setStep(Math.floor(at), p < 0.03 || p > 0.95);
    stack.style.transform = `rotateX(${(8 * apart - tilt.stackY * 5).toFixed(2)}deg) rotateY(${(-36 * apart + tilt.stackX * 7).toFixed(2)}deg)`;
    layers.forEach((layer, k) => {
      const near = clamp(1.15 - Math.abs(k + 0.5 - at), 0, 1);
      const depth = (k - (count - 1) / 2) * 0.37 * apart + k * 0.002;
      layer.style.transform = `translate3d(0, calc(var(--w) * ${(-0.06 * near * apart).toFixed(4)}), calc(var(--w) * ${depth.toFixed(4)}))`;
    });
  },
};

// ---------- the last screen
const mail = $('.mail');
const city = $('.city');
const next = $('.next');
let endHeight = 0;

const end: Scene = {
  el: $('.end'),
  value: null,
  live: false,
  read() {
    const r = this.el.getBoundingClientRect();
    const vh = innerHeight;
    endHeight = r.height;
    return phone.matches
      ? clamp((vh * 0.95 - r.top) / (r.height - vh * 0.05), 0, 1)
      : clamp((vh * 0.8 - r.top) / (r.height - vh * 0.2), 0, 1);
  },
  paint(p) {
    let a = part(p, 0.04, 0.62);
    let b = part(p, 0.46, 0.84);
    let c = part(p, 0.64, 0.98);
    if (phone.matches) { // on a phone only the big box moves
      const vh = innerHeight;
      const top = vh * 0.95 - p * (endHeight - vh * 0.05);
      a = part((vh * 0.95 - top - mail.offsetTop) / (vh * 0.7), 0, 1);
      b = c = 1;
    }
    mail.style.transform = `rotateX(${((1 - a) * -64 - tilt.mailY * 2 * a).toFixed(2)}deg) rotateY(${(tilt.mailX * 2 * a).toFixed(2)}deg) scale(${(0.8 + 0.2 * a).toFixed(4)})`;
    mail.classList.toggle('on', a > 0.4);
    city.style.transform = phone.matches ? '' : `rotateY(${((1 - b) * 96).toFixed(2)}deg)`;
    city.style.visibility = b < 0.02 ? 'hidden' : '';
    next.style.transform = `rotateX(${((1 - c) * -96).toFixed(2)}deg)`;
    next.style.visibility = c < 0.02 ? 'hidden' : '';
  },
};

// ---------- one loop for both. It runs only while something still has to move.
const scenes = [skills, end];
const anyLive = () => scenes.some((scene) => scene.live);
let waiting = 0;
let last = 0;

const frame = (now: number) => {
  waiting = 0;
  const k = 1 - Math.exp(-Math.min(50, now - last || 16) / 90);
  last = now;
  let more = false;

  const goal = { stackX: mouse.x, stackY: mouse.y, mailX: mouse.x * mouse.onMail, mailY: mouse.y * mouse.onMail };
  let away = 0;
  for (const key of Object.keys(goal) as (keyof typeof goal)[]) {
    tilt[key] += (goal[key] - tilt[key]) * k * 0.6;
    away += Math.abs(goal[key] - tilt[key]);
  }
  if (away > 0.002) more = anyLive();

  for (const scene of scenes) {
    if (!scene.live) continue; // until you come near, it simply lies flat
    const to = scene.read();
    scene.value = scene.value === null || Math.abs(to - scene.value) < 0.0004 ? to : scene.value + (to - scene.value) * k;
    if (scene.value !== to) more = true;
    scene.paint(scene.value);
  }
  if (more) kick();
};

const kick = () => {
  if (waiting || still.matches) return;
  if (performance.now() - last > 100) last = performance.now() - 16;
  waiting = requestAnimationFrame(frame);
};

const choose = () => {
  root.classList.toggle('still', still.matches);
  if (!still.matches) return kick();
  scenes.forEach((scene) => { scene.value = null; });
  [stack, ...layers, mail, city, next].forEach((el) => { el.style.transform = ''; el.style.visibility = ''; });
  mail.classList.add('on');
  step = -1;
  setStep(0, true);
};

export function startScenes() {
  if (!reduced) {
    const observer = new IntersectionObserver((entries) => entries.forEach((e) => {
      const scene = scenes.find((s) => s.el === e.target)!;
      scene.live = e.isIntersecting;
      scene.el.classList.toggle('live', scene.live);
      if (scene.live) kick();
    }), { rootMargin: '10% 0px' });
    scenes.forEach((scene) => observer.observe(scene.el));
    addEventListener('scroll', () => { if (anyLive()) kick(); }, { passive: true });
    addEventListener('resize', kick);
    if (!touch) {
      addEventListener('pointermove', (e) => {
        if (!anyLive()) return;
        mouse.x = (e.clientX / innerWidth) * 2 - 1;
        mouse.y = (e.clientY / innerHeight) * 2 - 1;
        mouse.onMail = (e.target as Element).closest?.('.mail') ? 1 : 0;
        kick();
      }, { passive: true });
    }
  }
  // A click on a skill scrolls to the place where it comes apart.
  steps.addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLElement>('.st');
    if (!button || still.matches) return;
    const r = skills.el.getBoundingClientRect();
    const share = 0.12 + (0.78 * (Number(button.dataset.step) + 0.5)) / count;
    scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * share, behavior: 'smooth' });
  });
  still.addEventListener('change', choose);
  choose();
}
