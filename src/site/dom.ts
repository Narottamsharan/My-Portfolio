export const $ = <T extends Element = HTMLElement>(selector: string, from: ParentNode = document) => from.querySelector(selector) as T;
export const $$ = <T extends Element = HTMLElement>(selector: string, from: ParentNode = document) => [...from.querySelectorAll<T>(selector)];
export const root = document.documentElement;

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = matchMedia('(hover: none)').matches;
export const phone = matchMedia('(max-width: 680px)');
/** Short windows and reduced motion get the plain version of the 3D scenes. */
export const still = matchMedia('(prefers-reduced-motion: reduce), (max-height: 520px)');
export const scrolling: ScrollBehavior = reduced ? 'auto' : 'smooth';

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
export const escape = (text: string) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** False for clicks that should open a new tab or window. */
export const plainClick = (e: MouseEvent) => !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

// With data saver or reduced motion the covers stay still.
const calm = reduced || Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

/** Starts or stops the silent preview inside a tile. The cover stays until the preview really plays. */
export const move = (tile: Element, on: boolean) => {
  const video = $<HTMLVideoElement>('video', tile);
  if (!video) return;
  if (!on || calm) return video.pause();
  video.muted = true;
  video.play().then(() => video.classList.add('now'), () => {});
};

/** Plays the preview of everything it observes while at least half of it is on screen. */
export const onScreen = new IntersectionObserver((entries) => entries.forEach((e) => move(e.target, e.isIntersecting)), { threshold: 0.5 });
