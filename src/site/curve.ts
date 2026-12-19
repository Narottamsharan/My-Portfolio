import { $, $$, clamp, reduced, root } from './dom';

// The curve in the About section. It sets the easing of every movement on the page.
const points = [0.7, 0, 0.2, 1];

/** The curve for element.animate(). */
export const easing = (duration = 700) => ({ duration, easing: root.style.getPropertyValue('--ease') || 'ease' });

/** The height of the curve at x, for movements that follow the scroll position. */
export const ease = (x: number) => {
  const [x1, y1, x2, y2] = points;
  const at = (t: number, p: number, q: number) => 3 * (1 - t) ** 2 * t * p + 3 * (1 - t) * t * t * q + t ** 3;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 18; i++) {
    const middle = (low + high) / 2;
    if (at(middle, x1, x2) < x) low = middle;
    else high = middle;
  }
  return at((low + high) / 2, y1, y2);
};

export function startCurve() {
  const svg = $<SVGSVGElement>('.curve svg');
  const handles = $$<SVGGElement>('.h', svg);
  const arms = $$('.arm', svg);
  const X = (v: number) => 30 + v * 200;
  const Y = (v: number) => 150 - v * 110;

  const draw = () => {
    const [x1, y1, x2, y2] = points;
    $('.ln', svg).setAttribute('d', `M30 150C${X(x1)} ${Y(y1)} ${X(x2)} ${Y(y2)} 230 40`);
    arms[0].setAttribute('d', `M30 150L${X(x1)} ${Y(y1)}`);
    arms[1].setAttribute('d', `M230 40L${X(x2)} ${Y(y2)}`);
    handles.forEach((handle, i) => {
      const x = points[i * 2];
      const y = points[i * 2 + 1];
      handle.setAttribute('transform', `translate(${X(x)} ${Y(y)})`);
      handle.setAttribute('aria-valuenow', String(Math.round(x * 100)));
      handle.setAttribute('aria-valuetext', `${Math.round(x * 100)} across, ${Math.round(y * 100)} up`);
    });
    root.style.setProperty('--ease', `cubic-bezier(${points.map((n) => Number(n.toFixed(3))).join(',')})`);
  };
  const put = (i: number, x: number, y: number) => {
    points[i * 2] = clamp(x, 0, 1);
    points[i * 2 + 1] = clamp(y, -0.3, 1.3);
    draw();
  };

  handles.forEach((handle, i) => {
    let held = false;
    handle.addEventListener('pointerdown', (e) => {
      handle.setPointerCapture(e.pointerId);
      held = true;
      e.preventDefault();
      handle.focus({ preventScroll: true });
    });
    handle.addEventListener('pointermove', (e) => {
      if (!held) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
      put(i, (p.x - 30) / 200, (150 - p.y) / 110);
    });
    const done = () => {
      if (held && !reduced) $$('.about .t:not(.curve)').forEach((t) => t.animate([{ transform: 'scale(.93)' }, { transform: 'none' }], easing()));
      held = false;
    };
    handle.addEventListener('pointerup', done);
    handle.addEventListener('pointercancel', done);
    handle.addEventListener('keydown', (e) => {
      const step = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!step) return;
      e.preventDefault();
      put(i, points[i * 2] + step[0] * 0.05, points[i * 2 + 1] + step[1] * 0.05);
    });
  });
  draw();
}
