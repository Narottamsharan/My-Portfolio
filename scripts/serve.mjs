// Shows the finished site from dist/ the way Vercel will serve it: same headers, same redirects, compressed.
//   npm run build && npm run preview      then open http://127.0.0.1:4173
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { brotliCompressSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.resolve(process.argv[2] || path.join(root, 'dist'));
const port = Number(process.argv[3] || 4173);
const config = JSON.parse(await readFile(path.join(root, 'vercel.json'), 'utf8').catch(() => '{}'));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };
const rules = (config.headers || []).map((rule) => [new RegExp(`^${rule.source}$`), rule.headers]);
const moves = new Map((config.redirects || []).map((rule) => [rule.source, rule]));
const packed = new Map();

http.createServer(async (request, response) => {
  let pathname, search, url;
  try {
    ({ pathname, search } = new URL(request.url, 'http://x'));
    url = decodeURIComponent(pathname);
  } catch { // an address like /%E0 means nothing
    response.writeHead(400, { 'Content-Type': 'text/plain' });
    return response.end('Bad address');
  }
  const headers = { 'Cache-Control': 'public, max-age=0, must-revalidate' };
  for (const [test, list] of rules) if (test.test(url)) for (const { key, value } of list) headers[key] = value;
  const redirect = (to) => { response.writeHead(308, { ...headers, Location: to + search }); response.end(); };
  const move = moves.get(url);
  if (move) { response.writeHead(move.permanent ? 308 : 307, { ...headers, Location: move.destination }); return response.end(); }
  if (config.trailingSlash && !url.endsWith('/') && !path.extname(url)) return redirect(`${pathname}/`);

  let file = path.join(dist, url);
  let status = 200;
  const inside = file === dist || file.startsWith(dist + path.sep);
  if (url.endsWith('/')) file = path.join(file, 'index.html');
  let info = inside ? await stat(file).catch(() => null) : null;
  if (!info?.isFile()) { file = path.join(dist, '404.html'); status = 404; info = await stat(file).catch(() => null); }
  let body = await readFile(file).catch(() => Buffer.from('Not found'));
  headers['Content-Type'] = types[path.extname(file)] || 'application/octet-stream';
  if (/text|javascript|json|xml|svg/.test(headers['Content-Type']) && /\bbr\b/.test(request.headers['accept-encoding'] || '')) {
    const key = `${file} ${info?.mtimeMs}`; // a new build gets packed again
    if (!packed.has(key)) packed.set(key, brotliCompressSync(body));
    body = packed.get(key);
    headers['Content-Encoding'] = 'br';
  }
  headers['Accept-Ranges'] = 'bytes';
  const range = !headers['Content-Encoding'] && status === 200 && /^bytes=(\d*)-(\d*)$/.exec(request.headers.range || '');
  if (range && (range[1] || range[2])) {
    const first = range[1] ? Number(range[1]) : Math.max(0, body.length - Number(range[2]));
    const last = range[1] && range[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
    if (first > last) { response.writeHead(416, { ...headers, 'Content-Range': `bytes */${body.length}` }); return response.end(); }
    headers['Content-Range'] = `bytes ${first}-${last}/${body.length}`;
    body = body.subarray(first, last + 1);
    status = 206;
  }
  response.writeHead(status, { ...headers, 'Content-Length': body.length });
  response.end(request.method === 'HEAD' ? undefined : body);
}).listen(port, '127.0.0.1', function () { console.log(`http://127.0.0.1:${this.address().port}`); }); // port 0 takes a free one
