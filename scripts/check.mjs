// Everything that has to be right before the site is published. It changes nothing outside dist/.
//   npm run check             types, tests, build, and the finished site in a real browser
//   npm run check -- --audit  also asks npm about known weaknesses in the packages (needs the internet)
// Ends with code 0 when all is well, 1 when something failed, 2 when it was called wrongly.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const extra = process.argv.slice(2);
if (extra.some((word) => word !== '--audit')) {
  console.log('Use: npm run check, or npm run check -- --audit');
  process.exit(2);
}

const run = (name, command) => new Promise((resolve) => {
  const start = Date.now();
  let said = '';
  const child = spawn(command, { shell: true, cwd: fileURLToPath(new URL('../', import.meta.url)) });
  for (const stream of [child.stdout, child.stderr]) stream.on('data', (text) => { said += text; });
  child.on('close', (code) => {
    console.log(`${code ? 'FAILED' : 'ok    '}  ${name}, ${((Date.now() - start) / 1000).toFixed(1)} s`);
    if (code) console.log(said.trim().replace(/^/gm, '        '));
    resolve(!code);
  });
});

// None of these needs another one, so they run side by side. Only the browser tests wait for the build.
const results = await Promise.all([
  run('types', 'npm run lint'),
  run('unit tests', 'npm test'),
  run('build', 'npm run build').then((built) => built && run('finished site in a browser', 'npm run test:site')),
  ...(extra.includes('--audit') ? [run('known weaknesses in packages', 'npm audit --audit-level=high')] : []),
]);
const good = results.every(Boolean);
console.log(good ? '\nAll checks passed.' : '\nSomething failed, see above. Do not publish yet.');
process.exit(good ? 0 : 1);
