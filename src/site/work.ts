import { inGroup } from '@/src/data/videos';
import { $, $$, clamp, onScreen, phone, reduced, scrolling } from './dom';

// One row for every kind of job, or a wall with every video of one kind.
const groups = $$('.grp');
const filter = $('.filter');
let current = 'all';

const row = (group: HTMLElement) => $('.row', group);
const tiles = (group: HTMLElement) => $$('.v', group);

/** Switches the arrows on and off at the ends of a row. */
const checkEnds = (group: HTMLElement) => {
  const r = row(group);
  const far = r.scrollWidth - r.clientWidth;
  const [back, next] = $$<HTMLButtonElement>('.arr', group);
  back.hidden = next.hidden = far < 8;
  back.disabled = r.scrollLeft < 4;
  next.disabled = r.scrollLeft > far - 4;
};

/** Lines that fill the full width. Every video keeps its own shape, so nothing is cropped. */
const buildWall = (group: HTMLElement) => {
  const style = getComputedStyle(row(group));
  const gap = parseFloat(style.columnGap);
  const width = row(group).clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const all = tiles(group);
  const shapes = all.map((tile) => Number(tile.style.getPropertyValue('--ar')));
  const aim = clamp(width * 0.47, 300, 560);
  // The best line breaks: for every video, the cheapest way to end a line there.
  const cost = [0];
  const start = [0];
  const height = [0];
  for (let end = 1; end <= all.length; end++) {
    cost[end] = Infinity;
    for (let begin = 0; begin < end; begin++) {
      const h = (width - gap * (end - begin - 1)) / shapes.slice(begin, end).reduce((a, b) => a + b);
      const c = cost[begin] + Math.log(h / aim) ** 2;
      if (c < cost[end]) [cost[end], start[end], height[end]] = [c, begin, h];
    }
  }
  for (let end = all.length; end; end = start[end]) {
    const h = Math.floor(Math.min(height[end], aim * 1.6) * 20) / 20;
    all.slice(start[end], end).forEach((tile) => tile.style.setProperty('--h', `${h}px`));
  }
};

const layOut = () => groups.forEach((group) => {
  const id = group.dataset.group!;
  const open = id === current;
  group.hidden = current !== 'all' && !open;
  group.classList.toggle('open', open);
  $('.all', group).textContent = open ? 'Back to all work' : `See all ${inGroup(id).length}`;
  row(group).scrollLeft = 0;
  if (open) buildWall(group);
  if (!group.hidden) checkEnds(group);
});

// Only what is on screen takes part in the movement between the two views.
const nameTiles = (on: boolean) => groups.forEach((group) => {
  const r = row(group).getBoundingClientRect();
  [$('.kind', group), ...tiles(group)].forEach((box, i) => {
    const b = box.getBoundingClientRect();
    const seen = !group.hidden && b.bottom > 0 && b.top < innerHeight && (!i || (b.left > r.left - 4 && b.left < r.right - 8));
    box.style.viewTransitionName = on && seen ? `${group.dataset.group}-${i}` : '';
  });
});

export const pick = (id: string) => {
  if (id === current) return;
  current = id;
  $$('button', filter).forEach((button) => {
    const on = button.dataset.group === id;
    button.setAttribute('aria-pressed', String(on));
    if (on) filter.scrollTo({ left: button.offsetLeft - filter.offsetLeft - 60, behavior: scrolling });
  });
  const change = () => {
    nameTiles(false);
    layOut();
    if ($('.hd').getBoundingClientRect().top < (phone.matches ? 0 : 76)) $('#work').scrollIntoView({ behavior: 'instant' });
  };
  if (reduced || !document.startViewTransition) return change();
  nameTiles(true);
  const transition = document.startViewTransition(() => { change(); nameTiles(true); });
  transition.ready.catch(() => {});
  transition.finished.catch(() => {}).then(() => nameTiles(false));
};

const slide = (group: HTMLElement, direction: number) => {
  const r = row(group);
  const first = $('.v', r).offsetLeft;
  const to = r.scrollLeft + direction * r.clientWidth * 0.8;
  const stops = tiles(group).map((tile) => tile.offsetLeft - first);
  const left = stops.reduce((best, x) => (Math.abs(x - to) < Math.abs(best - to) ? x : best), direction > 0 ? r.scrollWidth : 0);
  r.scrollTo({ left, behavior: scrolling });
};

// With a mouse you can also pull a row sideways.
const startPulling = (box: HTMLElement) => {
  let pull: { row: HTMLElement; x: number; left: number; moved: boolean } | null = null;
  let justPulled = false;

  box.addEventListener('dragstart', (e) => e.preventDefault());
  box.addEventListener('pointerdown', (e) => {
    const r = (e.target as Element).closest<HTMLElement>('.row');
    if (e.pointerType === 'mouse' && !e.button && r && r.scrollWidth > r.clientWidth + 8) pull = { row: r, x: e.clientX, left: r.scrollLeft, moved: false };
  });
  addEventListener('pointermove', (e) => {
    if (!pull) return;
    const distance = e.clientX - pull.x;
    if (Math.abs(distance) > 6) pull.moved = true;
    if (!pull.moved) return;
    pull.row.classList.add('pull');
    pull.row.scrollLeft = pull.left - distance;
  });
  const drop = () => {
    if (!pull) return;
    pull.row.classList.remove('pull');
    if (pull.moved) {
      justPulled = true;
      setTimeout(() => { justPulled = false; });
    }
    pull = null;
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  // Letting go after a pull is not a click on the video.
  box.addEventListener('click', (e) => {
    if (!justPulled) return;
    e.preventDefault();
    e.stopPropagation();
  }, { capture: true });
};

export function startWork() {
  const box = $('.box');
  startPulling(box);
  groups.forEach((group) => {
    let waiting = 0;
    row(group).addEventListener('scroll', () => { waiting ||= requestAnimationFrame(() => { waiting = 0; checkEnds(group); }); }, { passive: true });
    tiles(group).forEach((tile) => onScreen.observe(tile));
  });
  box.addEventListener('click', (e) => {
    const target = e.target as Element;
    const group = target.closest<HTMLElement>('.grp');
    const arrow = target.closest<HTMLElement>('.arr');
    if (!group) return;
    if (target.closest('.all')) pick(group.dataset.group === current ? 'all' : group.dataset.group!);
    if (arrow) slide(group, Number(arrow.dataset.d));
  });
  filter.addEventListener('click', (e) => {
    const button = (e.target as Element).closest('button');
    if (button) pick(button.dataset.group!);
  });
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === width) return;
    width = innerWidth;
    layOut();
  });
  layOut();
}
