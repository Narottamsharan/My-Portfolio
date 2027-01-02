// Everything about the videos on the site. Each video is a file in video-inbox/<group>/ with a text file beside it.
//
//   npm run videos                         puts new and changed videos, texts and previews on the site
//   npm run videos -- list                 shows them with numbers
//   npm run videos -- remove 4 "Home tour" takes videos off the site, by number or title
//   npm run videos -- back "Home tour"     puts one back
//   npm run videos -- first 7              moves a video to the front of its group
//
// The text file has the same name as the video. Every line in it is optional:
//   Title: Petrol vs diesel          the name on the card (otherwise the file name)
//   Client: Name                     Year: 2026               Tools: Premiere Pro, After Effects
//   Preview: 2.0-3.9, 18.7-20.9      the moments the moving preview shows, in seconds
//   Cover: 20.1                      the still picture, in seconds
//   Order: 1                         its place in the group
//   Page: Petrol vs diesel, reel     the title of its own page in Google, 46 letters at most
//   Hide: yes                        keeps it off the site
// After that: the caption, an empty line, then the text for the video's own page, one paragraph per block.
//
// Originals are never changed or deleted. Converting needs ffmpeg, the share picture needs Chrome or Edge.
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { sharePicture } from './share-pictures.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const inbox = path.join(root, 'video-inbox');
const media = path.join(root, 'public/media');
const og = path.join(root, 'public/og');
const listFile = path.join(root, 'src/data/videos.json');
const pagesFile = path.join(root, 'src/data/video-pages.json');
const madeFile = path.join(inbox, 'made.json');

const run = promisify(execFile);
const big = { maxBuffer: 64 * 1024 * 1024 };
const json = async (file, empty) => (existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : empty);
const rows = (list) => `[\n${list.map((x) => `  ${JSON.stringify(x)}`).join(',\n')}\n]\n`;
const time = (s) => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`; // the same as in src/data/videos.ts
const megabytes = async (file) => `${((await stat(file)).size / 1e6).toFixed(1)} MB`;
const groups = await json(path.join(root, 'src/data/groups.json'));
const made = await json(madeFile, {});

// ---------- the text files
const FIELD = /^(title|client|year|tools|preview|cover|order|youtube|uploaded|page|hide)\s*:\s*(.*)$/i;
const slug = (name) => name.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

const readNote = async (file) => {
  const note = { blocks: [] };
  let block = [];
  const end = () => { if (block.length) note.blocks.push(block.join(' ')); block = []; };
  for (const line of (await readFile(file, 'utf8')).replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const field = line.match(FIELD);
    if (field) note[field[1].toLowerCase()] = field[2].trim();
    else if (line.trim()) block.push(line.trim());
    else end();
  }
  end();
  return note;
};
const setField = async (file, name, value) => {
  const lines = (await readFile(file, 'utf8')).split(/\r?\n/);
  const at = lines.findIndex((line) => line.match(FIELD)?.[1].toLowerCase() === name.toLowerCase());
  if (at >= 0) lines.splice(at, 1, ...(value ? [`${name}: ${value}`] : []));
  else if (value) lines.splice(Math.max(0, lines.findLastIndex((line) => FIELD.test(line)) + 1), 0, `${name}: ${value}`);
  await writeFile(file, lines.join('\n'));
};

const findVideos = async () => {
  const found = [];
  for (const group of groups) {
    const dir = path.join(inbox, group.id);
    await mkdir(dir, { recursive: true });
    const files = await readdir(dir);
    const videos = files.filter((f) => /\.(mp4|mov|mkv|webm|m4v)$/i.test(f));
    for (const name of new Set([...videos, ...files.filter((f) => /\.txt$/i.test(f))].map((f) => path.parse(f).name))) {
      const text = path.join(dir, `${name}.txt`);
      // A video without a text file gets one, with today as its date.
      if (!existsSync(text)) await writeFile(text, `Title: ${name}\nYear: ${new Date().getFullYear()}\nUploaded: ${new Date().toISOString().slice(0, 10)}\n\n`);
      const file = videos.find((f) => path.parse(f).name === name);
      found.push({ id: slug(name), group, text, source: file && path.join(dir, file), note: await readNote(text) });
    }
  }
  const twice = found.find((v, i) => found.findIndex((w) => w.id === v.id) !== i);
  if (twice) throw new Error(`Two videos are called "${twice.id}". Rename one of them.`);
  return found;
};

// ---------- converting
const ffmpeg = (args) => run('ffmpeg', ['-v', 'error', '-y', ...args], big);
const size = (n) => `scale='if(gt(iw,ih),-2,min(${n},iw))':'if(gt(iw,ih),min(${n},ih),-2)':flags=lanczos`;

const convert = async ({ id, source, note, group }) => {
  const out = (end) => path.join(media, id + end);
  const before = made[id] || {};
  const info = source && await stat(source);
  const now = { ...before, ...(info && { bytes: info.size }), preview: note.preview || '', cover: note.cover || '' };
  const whole = !existsSync(out('.mp4')) || (info && info.size !== before.bytes);
  const small = whole || !existsSync(out('-loop.mp4')) || now.preview !== before.preview;
  const still = small || ['.webp', '-s.webp'].some((e) => !existsSync(out(e))) || now.cover !== before.cover;
  if (!whole && !small && !still) return;
  if (!source) throw new Error(`the original is not in video-inbox/${group.id}, so nothing can be made from it`);

  const probe = JSON.parse((await run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,color_transfer:format=duration', '-of', 'json', source], big)).stdout);
  const stream = probe.streams[0];
  const seconds = Number(probe.format.duration);
  // iPhone HDR would look washed out, so it is turned into normal colours first.
  const hdr = /2084|b67/.test(stream.color_transfer || '') ? 'zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,' : '';
  const parts = now.preview ? now.preview.split(',').map((p) => p.split('-').map(Number)) : [[Math.max(0, Math.min(seconds * 0.2, seconds - 4)), Math.min(seconds, seconds * 0.2 + 4)]];
  if (parts.some(([a, b]) => !(b > a) || b > seconds + 0.2)) throw new Error(`the Preview times don't fit a ${seconds.toFixed(1)} second video`);

  if (whole) await ffmpeg(['-i', source, '-map', '0:v:0', '-map', '0:a:0?', '-vf', `${hdr}${size(720)},format=yuv420p`, '-fpsmax', '30', '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-maxrate', '2600k', '-bufsize', '5200k', '-force_key_frames', 'expr:gte(t,n_forced*2)', '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-map_metadata', '-1', '-movflags', '+faststart', out('.mp4')]);
  if (small) await ffmpeg([...parts.flatMap(([a, b]) => ['-ss', String(a), '-t', (b - a).toFixed(2), '-i', source]), '-filter_complex', `${parts.map((_, i) => `[${i}:v]${hdr}${size(480)},setsar=1,fps=30,format=yuv420p[p${i}]`).join(';')};${parts.map((_, i) => `[p${i}]`).join('')}concat=n=${parts.length}:v=1[o]`, '-map', '[o]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-maxrate', '1300k', '-bufsize', '2600k', '-map_metadata', '-1', '-movflags', '+faststart', out('-loop.mp4')]);
  for (const [end, n] of [['.webp', 540], ['-s.webp', 270]]) await ffmpeg(['-ss', now.cover || String(parts[0][0]), '-i', source, '-frames:v', '1', '-vf', `${hdr}${size(n)},format=yuv420p`, '-c:v', 'libwebp', '-quality', '80', out(end)]);
  await rm(path.join(og, `${id}.jpg`), { force: true }); // made again below, from the new cover
  made[id] = { ...now, seconds: Math.round(seconds), ar: Number((stream.width / stream.height).toFixed(4)) };
  console.log(`${group.name}: ${id}, ${time(seconds)}${whole ? `, ${await megabytes(source)} became ${await megabytes(out('.mp4'))}` : ', new preview and cover'}`);
};

// ---------- the lists the site reads
const save = async (videos) => {
  const on = videos
    .filter((v) => made[v.id] && !/^yes$/i.test(v.note.hide || '') && existsSync(path.join(media, `${v.id}.mp4`)))
    .sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group) || (Number(a.note.order) || 99) - (Number(b.note.order) || 99));
  const list = on.map(({ id, group, note, text }) => {
    const { seconds, ar } = made[id];
    const title = note.title || path.parse(text).name;
    if ((note.page || title).length > 46) console.log(`Note: the Page title of "${title}" is long, Google will cut it.`);
    return { id, title, group: group.id, seconds, ar, year: note.year || '', client: note.client || '', tools: (note.tools || '').split(',').map((t) => t.trim()).filter(Boolean), text: note.blocks[0] || '' };
  });
  await writeFile(listFile, rows(list));
  await writeFile(pagesFile, rows(on.map(({ id, note }, i) => ({ id, page: note.page || list[i].title, uploaded: note.uploaded || '', story: note.blocks.slice(1) }))));
  await writeFile(madeFile, `${JSON.stringify(Object.fromEntries(Object.entries(made).sort()), null, 1)}\n`);
  await mkdir(og, { recursive: true });
  for (const video of list) if (!existsSync(path.join(og, `${video.id}.jpg`))) await sharePicture(video);
  return list;
};
const show = (list) => list.forEach((v, i) => console.log(`${String(i + 1).padStart(3)}  ${v.title}  (${groups.find((g) => g.id === v.group).name}, ${time(v.seconds)})`));

const [what = 'update', ...names] = process.argv.slice(2);
const list = await json(listFile, []);
if (what === 'list') { show(list); process.exit(); }
if (!['update', 'remove', 'back', 'first'].includes(what) || (what !== 'update' && !names.length)) {
  console.log('Use: list, remove <number or title>, back <title>, first <number or title>, or nothing to update the site.');
  process.exit(1);
}

let videos = await findVideos();
if (what !== 'update') {
  const picked = names.map((name) => {
    const id = /^\d+$/.test(name) ? list[Number(name) - 1]?.id : undefined;
    const hits = videos.filter((v) => (id ? v.id === id : (v.note.title || '').toLowerCase() === name.toLowerCase() || v.id === slug(name)));
    if (hits.length !== 1) { console.log(`I can't find one video called "${name}". Nothing was changed. The list is:`); show(list); process.exit(1); }
    return hits[0];
  });
  for (const video of picked) {
    if (what === 'remove') await setField(video.text, 'Hide', 'yes');
    if (what === 'back') await setField(video.text, 'Hide', '');
    if (what === 'first') {
      const rest = list.filter((v) => v.group === video.group.id && v.id !== video.id).map((v) => videos.find((w) => w.id === v.id));
      for (const [i, v] of [video, ...rest].entries()) await setField(v.text, 'Order', String(i + 1));
    }
  }
  videos = await findVideos();
}

await mkdir(media, { recursive: true });
const todo = [...videos];
let failed = 0;
await Promise.all([1, 2, 3].map(async () => {
  for (let v = todo.shift(); v; v = todo.shift()) {
    await convert(v).catch((error) => { failed++; console.log(`Could not make ${v.id}: ${String(error.stderr || error.message).trim().slice(-300)}`); });
  }
}));
const after = await save(videos);
if (what !== 'update') show(after);
// The start page names a few videos for recruiters and for the skills. Say so when one of them is gone.
const words = await readFile(path.join(root, 'src/data/page.ts'), 'utf8');
for (const v of list.filter((v) => !after.some((w) => w.id === v.id) && words.includes(`'${v.id}'`))) console.log(`Note: "${v.title}" is still named in src/data/page.ts. Choose another video there.`);
console.log(`${after.length} videos on the site${failed ? `, ${failed} failed` : ''}.`);
process.exit(failed ? 1 : 0);
