// Measures how fast the finished site opens, in the Chrome or Edge on this computer. Takes about a minute.
//   npm run build && npm run measure              all pages, 5 visits each
//   npm run measure -- 9                          more visits, for a steadier number
//   npm run measure -- 5 --against C:/old/dist    an older build too, visit by visit in turn
//   npm run measure -- 5 --files                  names every file as well
// Every visit starts with an empty cache. The phone has a slow connection and a processor slowed down four times.
// These are numbers from a test, not from real visitors. Compare them only with others from the same computer.
// Nothing else heavy should run at the same time, so the visits go one after another.
import { DESKTOP, launch, PHONE } from '../tests/tools/browser.mjs';
import { startSite } from '../tests/tools/site.mjs';

const words = process.argv.slice(2);
const visits = Number(/^\d+$/.test(words[0]) ? words[0] : 5);
const old = words.includes('--against') ? words[words.indexOf('--against') + 1] : '';
if (!visits || (words.includes('--against') && !old)) { console.log('Use: npm run measure -- <number of visits> --against <folder> --files'); process.exit(1); }
const DEVICES = {
  phone: { screen: PHONE, latency: 150, speed: 1.6, slower: 4 },
  desktop: { screen: DESKTOP, latency: 40, speed: 10, slower: 1 },
};
const PAGES = ['/', '/work/home-tour/'];
const QUIET = 1000; // after loading, for late shifts and pictures

const watch = `window.__m = { lcp: 0, what: '', cls: 0, blocked: 0 };
new PerformanceObserver((l) => l.getEntries().forEach((e) => { __m.lcp = e.startTime; __m.what = (e.url || e.element?.className || e.element?.tagName || '').split('/').pop(); })).observe({ type: 'largest-contentful-paint', buffered: true });
new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) __m.cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
new PerformanceObserver((l) => l.getEntries().forEach((e) => { __m.blocked += Math.max(0, e.duration - 50); })).observe({ type: 'longtask', buffered: true });`;

const sites = { ...(old && { before: await startSite(old) }), now: await startSite() };
const browser = await launch();
const visit = async (site, path, { screen, latency, speed, slower }) => {
  const page = await browser.open({ screen, before: watch });
  try {
    await page.tell('Network.emulateNetworkConditions', { offline: false, latency, downloadThroughput: speed * 125_000, uploadThroughput: speed * 125_000 });
    await page.tell('Emulation.setCPUThrottlingRate', { rate: slower });
    await page.goto(site.url + path);
    await new Promise((resolve) => { setTimeout(resolve, QUIET); });
    return await page.read(`(() => {
      const files = performance.getEntriesByType('resource'), [nav] = performance.getEntriesByType('navigation');
      const still = files.filter((f) => !/\\.mp4/.test(f.name));
      return { ...__m, fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0, load: nav.loadEventEnd, files: still.length + 1,
        kb: (still.reduce((n, f) => n + f.transferSize, nav.transferSize)) / 1024, list: still.map((f) => [f.name.split('/').pop(), Math.round(f.transferSize / 1024)]) };
    })()`);
  } finally { await page.close(); }
};
const middle = (list) => { const s = [...list].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

try {
  for (const site of Object.values(sites)) await visit(site, '/', DEVICES.desktop); // warms up the browser and the server, and does not count
  console.log(`Middle of ${visits} visits (lowest to highest). Files and size without videos.`);
  for (const [device, how] of Object.entries(DEVICES)) for (const path of PAGES) {
    const all = Object.fromEntries(Object.keys(sites).map((name) => [name, []]));
    for (let i = 0; i < visits; i++) for (const name in sites) all[name].push(await visit(sites[name], path, how));
    for (const [name, runs] of Object.entries(all)) {
      const show = (key, digits = 0) => { const list = runs.map((r) => r[key]); return `${middle(list).toFixed(digits)} (${Math.min(...list).toFixed(digits)} to ${Math.max(...list).toFixed(digits)})`; };
      console.log(`\n${device} ${path}${old ? `, ${name}` : ''}\n  first paint ms    ${show('fcp')}\n  largest paint ms  ${show('lcp')}  ${[...new Set(runs.map((r) => r.what))].join(', ')}\n  loaded ms         ${show('load')}\n  layout shift      ${show('cls', 4)}\n  blocked ms        ${show('blocked')}\n  files             ${show('files')}\n  size KB           ${show('kb')}`);
      if (words.includes('--files')) console.log(`  ${runs[0].list.map((f) => f.join(' ')).join(', ')}`);
    }
  }
} finally { await browser.close(); Object.values(sites).forEach((site) => site.stop()); }
