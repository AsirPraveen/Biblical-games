// Plays the first minute on a running Android phone or emulator with real taps
// and the real Back button. Run: node android/phone_test.mjs app.apk shots
import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';

const [apk, shots] = process.argv.slice(2);
const APP = 'com.edenstudios.thelongway.test';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 1e8 });
const text = (...a) => adb(...a).toString().trim();
mkdirSync(shots, { recursive: true });

let socket, id = 0;
const waiting = new Map(), errors = [];

async function connect() {
  socket?.close();
  for (let i = 0; i < 60; i++) {
    try {
      const pid = text('shell', 'pidof', APP);
      adb('forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`);
      const pages = await (await fetch('http://127.0.0.1:9222/json')).json();
      const page = pages.find((p) => p.type === 'page');
      const s = new WebSocket(page.webSocketDebuggerUrl);
      await new Promise((ok, no) => { s.onopen = ok; s.onerror = no; });
      s.onmessage = (m) => {
        const d = JSON.parse(m.data);
        if (d.method === 'Runtime.exceptionThrown') {
          errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
        }
        waiting.get(d.id)?.(d);
      };
      socket = s;
      await call('Runtime.enable');
      return;
    } catch { await sleep(1000); }
  }
  throw new Error('The game did not start');
}
const call = (method, params = {}) => new Promise((ok, no) => {
  const n = ++id;
  const late = setTimeout(() => no(new Error(`${method} did not answer`)), 15000);
  waiting.set(n, (d) => { clearTimeout(late); waiting.delete(n); ok(d.result); });
  socket.send(JSON.stringify({ id: n, method, params }));
});
const ask = async (expression) =>
  (await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;

async function until(what, expression, seconds = 20) {
  for (let i = 0; i < seconds * 4; i++) {
    if (await ask(expression)) return console.log(`ok   ${what}`);
    await sleep(250);
  }
  throw new Error(`Never happened: ${what}. On screen: ${await ask('document.body.innerText')}`);
}
// How smoothly it runs. This virtual phone has no graphics chip, so it is the
// slowest phone the game will meet.
async function speed(where) {
  const [n, worst] = await ask(`new Promise((ok) => { let n = 0, worst = 0, last = performance.now(); const t = last;
    const f = (now) => { n++; worst = Math.max(worst, now - last); last = now;
      now - t < 2000 ? requestAnimationFrame(f) : ok([n / 2, Math.round(worst)]); }; requestAnimationFrame(f); })`);
  console.log(`     ${where}: ${Math.round(n)} frames a second, longest wait ${worst} ms`);
}
const has = (s) => `!!document.querySelector(${JSON.stringify(s)})`;
function check(what, ok) {
  if (!ok) throw new Error(`Wrong: ${what}`);
  console.log(`ok   ${what}`);
}
async function tap(selector) {
  const at = await ask(`(() => { const b = document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect();
    return b && [(b.x + b.width / 2) * devicePixelRatio, (b.y + b.height / 2) * devicePixelRatio]; })()`);
  if (!at) throw new Error(`Nothing to tap: ${selector}`);
  adb('shell', 'input', 'tap', ...at.map((n) => String(Math.round(n))));
  await sleep(500);
}
const shot = (name) => writeFileSync(`${shots}/${name}.png`, adb('exec-out', 'screencap', '-p'));
// The words can be there while the screen is still black.
async function seen(name) {
  for (let i = 0; i < 20; i++) {
    shot(name);
    if (statSync(`${shots}/${name}.png`).size > 40000) return console.log(`ok   ${name} can be seen`);
    await sleep(1000);
  }
  throw new Error(`Nothing to see: ${name}`);
}
const save = async () => JSON.parse(await ask('localStorage.long_way_v1') ?? 'null');
const back = () => adb('shell', 'input', 'keyevent', 'KEYCODE_BACK');
const start = () => adb('shell', 'am', 'start', '-W', '-n', `${APP}/com.edenstudios.thelongway.MainActivity`);
const inFront = () => text('shell', 'dumpsys', 'activity', 'activities')
  .split('\n').some((l) => /ResumedActivity/.test(l) && l.includes(APP));

try {
  // The first swipe-to-leave-full-screen tip would cover the game.
  adb('shell', 'settings', 'put', 'secure', 'immersive_mode_confirmations', 'confirmed');
  // The phone's own "System UI isn't responding" would cover the game and take
  // its taps. The game's own stops are looked for at the end.
  adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1');
  // A phone that has just started is busy with itself for a while.
  const load = () => Number(text('shell', 'cat', '/proc/loadavg').split(' ')[0]);
  for (let i = 0; i < 36 && load() > 3; i++) await sleep(5000);
  console.log(`     the phone is ready, load ${load()}`);
  adb('install', '-r', apk);
  adb('logcat', '-c');
  start();
  await connect();
  await until('title appears', has('.title .primary'), 40);
  await sleep(1500);
  const [w, h, sideways, full] = await ask(`[innerWidth, innerHeight,
    document.getElementById('app').classList.contains('sideways'), innerWidth * devicePixelRatio]`);
  console.log(`     screen ${w}x${h}, WebView ${await ask('navigator.userAgent.match(/Chrome.(\\d+)/)[1]')}`);
  check('landscape', w > h && !sideways);
  const size = text('shell', 'wm', 'size').match(/(\d+)x(\d+)/).slice(1).map(Number);
  check('fills the whole screen', Math.abs(full - Math.max(...size)) < 4);
  await seen('1-title');
  await speed('title');

  await tap('.title .primary');
  await until('name choice', "/Who walks/.test(document.body.innerText)");
  shot('2-name');
  await tap('.primary');
  await until('prologue', has('.plain'));
  await tap('.plain');
  await until('the first room', has('.world'));
  for (let i = 0; i < 60 && (i < 6 || await ask(has('.world.story'))); i++) {
    if (await ask(has('.world.story'))) await tap('.act');
    await sleep(400);
  }
  check('the opening scene ends', !(await ask(has('.world.story'))));
  shot('3-home');
  await speed('first room');

  const before = await save();
  await tap('.pad-right');
  await sleep(700);
  const after = await save();
  check(`walks right (${before.x} to ${after.x})`, after.x === before.x + 1);

  back();
  await until('Back opens the menu', has('.menu'));
  shot('4-menu');
  back();
  await until('Back closes the menu', `${has('.world')} && !${has('.menu')}`);

  adb('shell', 'input', 'keyevent', 'KEYCODE_HOME');
  await sleep(8000);
  start();
  await sleep(2000);
  check('still in the room after leaving and returning', await ask(has('.world')));

  adb('shell', 'input', 'keyevent', 'KEYCODE_HOME');
  await sleep(3000);
  adb('shell', 'am', 'force-stop', APP);
  start();
  await connect();
  await until('title after closing the app', has('.title .primary'), 40);
  await sleep(1000);
  await seen('5-continue');
  check('offers to continue', /Continue/.test(await ask('document.body.innerText')));
  const kept = await save();
  check('the save is kept', kept.x === after.x && kept.y === after.y && kept.map === after.map);

  back();
  await sleep(2500);
  check('Back on the title leaves the game', !inFront());
  check(`no errors in the game ${errors.join()}`, errors.length === 0);
  const log = text('logcat', '-d', '-s', 'AndroidRuntime:E');
  check('no crash', !log.includes(APP));
  const stuck = text('logcat', '-d', '-s', 'ActivityManager:E');
  check('never stopped responding', !stuck.includes(`ANR in ${APP}`));
  console.log('ALL PASSED');
  process.exit(0);
} catch (e) {
  console.error(`FAILED: ${e.stack}`);
  console.error('Game errors:', errors);
  try { shot('failed'); console.error(text('logcat', '-d', '-t', '150')); } catch {}
  process.exit(1);
}
