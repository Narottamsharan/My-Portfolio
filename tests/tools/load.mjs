// Loads a file from src/ the way the build does, so tests can use it without a browser.
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../../', import.meta.url));

/** `alias` swaps a package for a stand-in, for example the one that sends email. */
export const loader = async (alias = {}) => {
  const vite = await createServer({
    root,
    appType: 'custom',
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    resolve: { alias },
  });
  return {
    load: (file) => vite.ssrLoadModule(file),
    /** The next load() runs the file again from the start. */
    forget: () => vite.moduleGraph.invalidateAll(),
    close: () => vite.close(),
  };
};
