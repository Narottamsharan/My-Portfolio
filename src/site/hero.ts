import { cover, inGroup, loop, pictureSize } from '@/src/data/videos';
import { $, $$, move, onScreen, reduced, scrolling } from './dom';
import { pick } from './work';

const random = <T>(from: T[]) => from[Math.floor(Math.random() * from.length)];

// Every visit shows other videos: each box works through its whole group before one comes back,
// and another box starts open. Only this browser remembers what it has shown.
function choose(groups: string[]) {
  let past: Record<string, string[]> = {};
  try { past = JSON.parse(localStorage.getItem('seen') ?? '{}') ?? {}; } catch { /* storage is off */ }
  const before = (key: string) => (Array.isArray(past[key]) ? past[key] : []);

  const videos = groups.map((group) => {
    const all = inGroup(group);
    let shown = before(group);
    let left = all.filter((v) => !shown.includes(v.id));
    if (!left.length) {
      shown = shown.slice(-1);
      left = all.filter((v) => v.id !== shown[0]);
    }
    const video = random(left.length ? left : all);
    past[group] = [...shown, video.id];
    return video;
  });
  const first = random(groups.filter((group) => group !== before('first')[0]));
  past.first = [first];
  try { localStorage.setItem('seen', JSON.stringify(past)); } catch { /* storage is off */ }
  return { videos, first: groups.indexOf(first) };
}

function startGroups() {
  const row = $('.cats');
  const panels = $$('.panel', row);
  const { videos, first } = choose(panels.map((panel) => panel.dataset.group!));
  let big = first;
  let visible = false;

  panels.forEach((panel, i) => {
    const picture = Object.assign(new Image(), { className: 'now', alt: '', src: cover(videos[i]), ...pictureSize(videos[i]) });
    const film = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'none', src: loop(videos[i]) });
    panel.prepend(picture, film);
  });

  const show = (i: number) => {
    big = i;
    panels.forEach((panel, k) => {
      panel.classList.toggle('on', k === i);
      move(panel, k === i && visible);
    });
  };
  const under = (e: Event) => panels.indexOf((e.target as Element).closest<HTMLElement>('.panel')!);

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; show(big); }).observe(row);
  row.addEventListener('pointerover', (e) => {
    const i = under(e);
    if (e.pointerType === 'mouse' && i >= 0 && i !== big) show(i);
  });
  row.addEventListener('focusin', (e) => {
    const i = under(e);
    if (i >= 0 && i !== big && panels[i].matches(':focus-visible')) show(i);
  });
  row.addEventListener('click', (e) => {
    const i = under(e);
    if (i < 0) return;
    e.preventDefault();
    if (i !== big) return show(i);
    pick(panels[i].dataset.group!);
    $('#work').scrollIntoView({ behavior: scrolling });
  });
  show(big);
}

// The headline's button counts down like a real one, then talks back.
function startSkip() {
  const button = $('.skip');
  const text = $('span', button);
  const lines = ['Skip ad', 'Nice try.', 'Still here?', 'So hire me.'];
  let turn = 0;
  let left = 5;

  const say = (line: string) => {
    text.textContent = line;
    button.classList.toggle('ready', line === lines[0]);
    if (!reduced) text.animate([{ transform: 'translateY(55%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  if (!reduced) {
    say(`Skip in ${left}`);
    const timer = setInterval(() => {
      if (document.hidden) return;
      if (turn) return clearInterval(timer);
      left--;
      say(left ? `Skip in ${left}` : lines[0]);
      if (!left) clearInterval(timer);
    }, 1000);
  }
  button.addEventListener('click', () => {
    if (turn === 3) $('.top .hire').click();
    turn = (turn + 1) % 4;
    say(lines[turn]);
  });
}

export function startHero() {
  $('.big').classList.add('picked'); // normally the script after the headline has done this already
  startGroups();
  startSkip();
  onScreen.observe($('.pick .reel'));
}
