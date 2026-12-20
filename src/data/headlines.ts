// The headline next to the "Skip ad" button. Every visit shows one of these, never the same one twice in a row.
// The first one is written into the page itself: search engines, link previews and visitors without JavaScript see it.
// size: how much wider a line may be set, so that each one fills the tile like the others. It never makes the tile taller.
// Check a new line on a 320 px phone: it must stay inside the tile.
// After a change, the build says which fingerprint to write into script-src in vercel.json.
export const HEADLINES = [
  { setup: ['Your thumb was', 'about to scroll.'], hit: 'Gotcha.', size: 1.33 },
  { setup: ['Your thumb', 'scrolls fast.'], hit: 'I’m faster.', size: 1.28 },
  { setup: ['The skip button', 'has one enemy.'], hit: 'Hi, it’s me.', size: 1.23 },
  { setup: ['Hook in two seconds.', 'Cut on the beat.'], hit: 'Repeat.', size: 1 },
];

const lines = JSON.stringify(HEADLINES.map(({ setup, hit, size }) => [...setup, hit, size])).replace(/</g, '\\u003c');

// Runs right after the headline while the page is still being read. Until it has run, the headline stays out of sight
// (main.css), so the line written into the page never flashes by. If it fails, hero.ts shows the headline anyway.
export const pickHeadline = `(() => {
  const lines = ${lines}, big = document.currentScript.previousElementSibling;
  try {
    let last = -1;
    try { last = +(localStorage.getItem('line') ?? -1); } catch {}
    if (!(last >= 0 && last < lines.length)) last = -1;
    let n = Math.floor(Math.random() * (lines.length - (last < 0 ? 0 : 1)));
    if (last >= 0 && n >= last) n++;
    try { localStorage.setItem('line', n); } catch {}
    const [one, two, hit, size] = lines[n], setup = big.querySelectorAll('.set > span');
    setup[0].textContent = one;
    setup[1].textContent = two;
    big.querySelector('.hit').textContent = hit;
    big.style.setProperty('--k', size);
  } finally { big.classList.add('picked'); }
})();`;
