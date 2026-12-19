import { $, $$, root } from './dom';

export function startHeader() {
  const button = $('.theme');
  const mark = () => button.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));
  mark();
  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch { /* storage is off */ }
    mark();
  });

  // The menu marks where you are. On a phone it steps aside for the last section, which has the same buttons.
  const links = $$<HTMLAnchorElement>('.top nav a');
  const places = new IntersectionObserver((entries) => entries.forEach((e) => {
    const link = links.find((l) => l.hash === `#${e.target.id}`);
    if (!e.isIntersecting) return link?.removeAttribute('aria-current');
    links.forEach((l) => l.removeAttribute('aria-current'));
    link?.setAttribute('aria-current', 'true');
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['#work', '#skills', '#about'].forEach((id) => places.observe($(id)));
  new IntersectionObserver(([e]) => root.classList.toggle('closing', e.isIntersecting), { rootMargin: '0px 0px -55% 0px' }).observe($('.mail'));

  const past = () => root.classList.toggle('past', scrollY > 20);
  addEventListener('scroll', past, { passive: true });
  past();
}
