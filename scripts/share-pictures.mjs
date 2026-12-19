// Draws the pictures that WhatsApp, LinkedIn and others show for a link, 1200 x 630.
//   npm run videos               makes the missing ones for the videos
//   node scripts/share-pictures.mjs   makes the one for the start page and the phone icon again
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { takePicture } from './chrome.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const data = (file, type) => `data:${type};base64,${readFileSync(path.join(root, file)).toString('base64')}`;
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const cover = (id) => data(`public/media/${id}.webp`, 'image/webp');

const page = (body, css = '') => `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Host; src: url(${data('src/assets/host.woff2', 'font/woff2')}); font-weight: 300 800; }
* { box-sizing: border-box; margin: 0; }
body { position: relative; width: 1200px; height: 630px; padding: 20px; display: flex; gap: 18px; background: #0f1a17; color: #edf4f1; font: 400 27px/1.35 Host; overflow: hidden; }
.tile { border-radius: 32px; overflow: hidden; background: #1a2a25; }
img { display: block; width: 100%; height: 100%; object-fit: cover; }
.words { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 44px; }
b { font-weight: 600; letter-spacing: -.04em; line-height: 1; text-wrap: balance; }
p { color: #abbfb7; } p span { color: #edf4f1; font-weight: 600; }
${css}</style>${body}`;

const save = async (html, file) => {
  const png = path.join(root, `${file}.tmp.png`);
  try {
    takePicture(html, png, 1200, 630);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-frames:v', '1', '-vf', 'crop=1200:630:0:0', ...(file.endsWith('.jpg') ? ['-q:v', '3'] : []), '-update', '1', path.join(root, file)]);
  } finally { rmSync(png, { force: true }); }
};

export const sharePicture = async ({ id, title, ar }) => {
  const size = title.length > 24 ? 70 : 84;
  const words = `<div class="words tile"><b style="font-size:${size}px">${escape(title)}</b><p>Edited by <span>Narottam Sharan</span><br>narottamvisuals.in</p></div>`;
  await save(page(`${words}<div class="tile" style="flex:none;width:${ar > 1 ? 600 : Math.min(470, Math.round(590 * ar))}px"><img src="${cover(id)}"></div>`), `public/og/${id}.jpg`);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const photo = data('public/images/profile/hoodie-green-1000.webp', 'image/webp');
  await save(page(`<div class="tile" style="flex:none;width:450px"><img src="${photo}" style="object-position:50% 40%"></div>
    <div class="words tile" style="background:#f6ab7a;color:#1f110a"><p style="color:inherit;font-size:34px;line-height:1.25">You skip the gym.<br>You skip ads.<b style="display:block;font-size:112px;margin:18px 0 0 -5px;letter-spacing:-.05em">Now try me.</b></p>
    <p style="color:inherit"><span style="color:inherit;font-size:34px">Narottam Sharan</span><br>Performance video editor and motion designer</p></div>`), 'public/og.jpg');
  const icon = readFileSync(path.join(root, 'public/favicon.svg'), 'utf8').replace(/rx="\d+"/, '');
  const png = path.join(root, 'public/icon.tmp.png');
  takePicture(`<style>* { margin: 0 } svg { display: block; width: 180px; height: 180px }</style>${icon}`, png, 600, 180);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-frames:v', '1', '-vf', 'crop=180:180:0:0', '-update', '1', path.join(root, 'public/apple-touch-icon.png')]);
  rmSync(png);
  console.log('Made public/og.jpg and public/apple-touch-icon.png');
}
