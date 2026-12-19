import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { fill } from './scripts/fill.mjs';
import type { Output } from './src/entry-server';

// "npm run dev" shows the same finished pages as the build does, drawn again for every visit.
const finishedPages = (): Plugin => ({
  name: 'finished-pages',
  apply: 'serve',
  transformIndexHtml: {
    order: 'pre',
    async handler(html, { server, originalUrl = '/' }) {
      const all: Output[] = (await server!.ssrLoadModule('/src/entry-server.tsx')).pages();
      const address = originalUrl.split(/[?#]/)[0];
      const page = all.find((p) => p.path === address || p.path === `${address}/`) ?? all[all.length - 1];
      const filled = fill(html, page);
      if (page.script === 'main') return filled;
      return filled.replace('<script type="module" src="/src/main.ts"></script>', `<link rel="stylesheet" href="/src/styles/site.css" />${page.script && '<script type="module" src="/src/site/visits.ts"></script>'}`);
    },
  },
  handleHotUpdate({ file, server }) {
    if (file.endsWith('.css')) return;
    server.ws.send({ type: 'full-reload' });
    return [];
  },
});

export default defineConfig({
  plugins: [react(), finishedPages()],
  resolve: {
    alias: { '@': path.resolve(__dirname, '.') },
  },
  build: {
    // visits.ts is also a file of its own, because the video pages load nothing else.
    rollupOptions: { input: { index: path.resolve(__dirname, 'index.html'), visits: path.resolve(__dirname, 'src/site/visits.ts') } },
  },
  server: {
    // AI Studio switches file watching off with DISABLE_HMR, to prevent flickering while an agent edits.
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : { ignored: ['**/video-inbox/**', '**/design-proposal/**', '**/public/media/**'] },
  },
});
