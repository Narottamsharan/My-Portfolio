// Makes the one-page PDF profile again after you changed a job, a skill or a pick in src/data:  npm run profile
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { printPdf } from './chrome.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = `${root}design-proposal/narottam-sharan-profile.pdf`; // not on the site: people download public/narottam-sharan-resume.pdf
const font = `data:font/woff2;base64,${readFileSync(`${root}src/assets/host.woff2`).toString('base64')}`;

const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { profile } = await vite.ssrLoadModule('/src/entry-server.tsx');
  printPdf(profile(font), out);
} finally {
  await vite.close();
}
const pages = (readFileSync(out, 'latin1').match(/\/Type\s*\/Page\b/g) ?? []).length;
console.log(`Made design-proposal/narottam-sharan-profile.pdf, ${pages} page${pages === 1 ? '' : 's'}`);
if (pages !== 1) {
  console.log('It should fit on one page. Shorten a text in src/data.');
  process.exit(1);
}
