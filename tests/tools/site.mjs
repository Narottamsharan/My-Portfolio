// Starts the preview server on a free port. It sends the same headers as Vercel.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const file = (name) => fileURLToPath(new URL(`../../${name}`, import.meta.url));

export const startSite = async (folder = file('dist')) => {
  if (!existsSync(path.join(folder, '404.html'))) throw new Error(`There is no finished site in ${folder}. Run "npm run build" first.`);
  const server = spawn(process.execPath, [file('scripts/serve.mjs'), folder, '0'], { stdio: ['ignore', 'pipe', 'inherit'] });
  const url = await new Promise((resolve, reject) => {
    server.stdout.on('data', (text) => { const found = /http:\/\/[\d.]+:\d+/.exec(text); if (found) resolve(found[0]); });
    server.on('exit', (code) => reject(new Error(`the preview server stopped with code ${code}`)));
  });
  return { url, port: new URL(url).port, running: () => server.exitCode === null, stop: () => server.kill() };
};
