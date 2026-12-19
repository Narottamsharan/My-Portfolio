// Prints a page to PDF or takes a picture of it, with the Chrome or Edge that is already installed.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const chrome = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(existsSync);

const run = (html, flags) => {
  if (!chrome) throw new Error('Chrome or Edge is needed for this.');
  const dir = mkdtempSync(path.join(tmpdir(), 'portfolio-'));
  try {
    const page = path.join(dir, 'page.html');
    writeFileSync(page, html);
    execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--allow-file-access-from-files', '--virtual-time-budget=4000', `--user-data-dir=${path.join(dir, 'profile')}`, ...flags, pathToFileURL(page).href], { stdio: 'ignore', timeout: 60000 });
  } finally {
    try { rmSync(dir, { recursive: true, force: true }); } catch { /* Chrome may still hold a file for a moment */ }
  }
};

export const printPdf = (html, file) => run(html, ['--no-pdf-header-footer', `--print-to-pdf=${file}`]);

/** A PNG, at least this tall: the window is larger than the picture, so cut it to size afterwards. */
export const takePicture = (html, file, width, height) => run(html, [`--window-size=${width},${height + 200}`, `--screenshot=${file}`]);
