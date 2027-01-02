// Drives the Chrome or Edge that is already installed, over its own debugging connection. No package is needed.
// It can reach this computer only: every other address is unknown to it, so a test can never send a real
// email or count a visit. What the site asks from outside is answered by page.answer().
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chrome } from '../../scripts/chrome.mjs';

const LIMIT = 10_000;
const FIRST_LIMIT = 45_000; // a browser that has just started can take several seconds before its very first page
export const PHONE = { width: 390, height: 844, deviceScaleFactor: 3, mobile: true };
export const DESKTOP = { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false };

/** `hosts` maps a name to this computer, for example { 'narottamvisuals.in': '4173' }. */
export const launch = async ({ hosts = {} } = {}) => {
  if (!chrome) throw new Error('Chrome or Edge is needed for these tests.');
  const dir = mkdtempSync(path.join(tmpdir(), 'portfolio-test-'));
  const rules = [...Object.entries(hosts).map(([name, port]) => `MAP ${name} 127.0.0.1:${port}`), 'MAP * ~NOTFOUND', 'EXCLUDE 127.0.0.1'].join(', ');
  const browser = spawn(chrome, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check',
    '--mute-audio', '--hide-scrollbars', '--disable-extensions', '--disable-background-networking', '--disable-features=HttpsUpgrades,HttpsFirstBalancedModeAutoEnable',
    '--disable-blink-features=AutomationControlled', // EmailJS refuses automated browsers, and the form is what is tested here
    `--host-resolver-rules=${rules}`, 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const address = await new Promise((resolve, reject) => {
    let said = '';
    browser.stderr.on('data', (text) => { said += text; const found = /DevTools listening on (ws:\S+)/.exec(said); if (found) resolve(found[1]); });
    browser.on('exit', () => reject(new Error(`the browser did not start: ${said.slice(-400)}`)));
    setTimeout(() => reject(new Error('the browser did not start in time')), 20_000).unref();
  });
  const socket = new WebSocket(address);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });

  let started = false; // true once this browser has loaded a page
  let last = 0;
  const waiting = new Map();
  const listeners = new Map(); // one per open page
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) return listeners.get(message.sessionId)?.(message.method, message.params);
    const { resolve, reject } = waiting.get(message.id);
    waiting.delete(message.id);
    if (message.error) reject(new Error(message.error.message)); else resolve(message.result);
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    waiting.set(++last, { resolve, reject });
    socket.send(JSON.stringify({ id: last, method, params, sessionId }));
  });

  /** A new page with empty storage, as for a first visit. */
  const open = async ({ screen = DESKTOP, zone = 'Asia/Kolkata', script = true, before = '' } = {}) => {
    const { browserContextId } = await send('Target.createBrowserContext');
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const tell = (method, params) => send(method, params, sessionId);
    const errors = [], requests = [], handlers = [];
    let answers = [];
    listeners.set(sessionId, (method, params) => {
      handlers.forEach((handler) => handler(method, params));
      if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
      if (method === 'Log.entryAdded' && params.entry.level === 'error') errors.push(`${params.entry.text} ${params.entry.url ?? ''}`);
      if (method === 'Network.requestWillBeSent') requests.push({ url: params.request.url, method: params.request.method, body: params.request.postData });
      if (method === 'Fetch.requestPaused') {
        const { request, requestId } = params;
        const answer = answers.find(({ part }) => request.url.includes(part));
        const headers = [{ name: 'Access-Control-Allow-Origin', value: '*' }, { name: 'Access-Control-Allow-Headers', value: '*' }, { name: 'Content-Type', value: answer.type }];
        tell('Fetch.fulfillRequest', { requestId, responseCode: request.method === 'OPTIONS' ? 204 : answer.status, responseHeaders: headers, body: Buffer.from(answer.body).toString('base64') }).catch(() => {});
      }
    });
    await Promise.all([
      tell('Page.enable'), tell('Runtime.enable'), tell('Log.enable'), tell('Network.enable', { maxPostDataSize: 65536 }),
      tell('Emulation.setDeviceMetricsOverride', screen),
      tell('Emulation.setTimezoneOverride', { timezoneId: zone }),
      ...(script ? [] : [tell('Emulation.setScriptExecutionDisabled', { value: true })]),
      ...(before ? [tell('Page.addScriptToEvaluateOnNewDocument', { source: before })] : []),
    ]);

    const once = (name, test = () => true, limit = LIMIT) => new Promise((resolve, reject) => {
      const late = setTimeout(() => { stop(); reject(new Error(`${name} did not happen in time`)); }, limit);
      const handler = (method, params) => { if (method === name && test(params)) { stop(); resolve(params); } };
      const stop = () => { clearTimeout(late); handlers.splice(handlers.indexOf(handler), 1); };
      handlers.push(handler);
    });
    const read = async (code) => {
      const { result, exceptionDetails } = await tell('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true, userGesture: true });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    };
    const until = async (code) => {
      const end = Date.now() + LIMIT;
      while (!(await read(code))) {
        if (Date.now() > end) throw new Error(`Still not true after ${LIMIT / 1000} seconds: ${code}`);
        await new Promise((resolve) => { setTimeout(resolve, 25); });
      }
    };
    return {
      tell, read, until, once, errors, requests,
      async goto(url) {
        const loaded = once('Page.loadEventFired', undefined, started ? LIMIT : FIRST_LIMIT);
        await tell('Page.navigate', { url });
        await loaded;
        started = true;
      },
      /** Answers every request whose address contains `part`, instead of the real service. */
      async answer(part, { status = 200, body = 'OK', type = 'text/plain' } = {}) {
        answers = [{ part, status, body, type }, ...answers.filter((a) => a.part !== part)];
        await tell('Fetch.enable', { patterns: answers.map((a) => ({ urlPattern: `*${a.part}*` })) });
      },
      click: (selector) => read(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) throw new Error('not found: ' + ${JSON.stringify(selector)}); el.click(); })()`),
      type: (selector, text) => read(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); el.value = ${JSON.stringify(text)}; el.dispatchEvent(new Event('input', { bubbles: true })); })()`),
      async key(key) {
        await tell('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: { Escape: 27, ArrowRight: 39, ArrowLeft: 37 }[key] });
        await tell('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key });
      },
      async close() {
        listeners.delete(sessionId);
        await send('Target.disposeBrowserContext', { browserContextId });
      },
    };
  };

  return {
    open,
    async close() {
      const gone = new Promise((resolve) => { browser.once('exit', resolve); });
      send('Browser.close').catch(() => {});
      await gone;
      socket.close();
      try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* Chrome may still hold a file for a moment */ }
    },
  };
};
