import { writeFileSync } from 'node:fs';

const BASE = 'http://localhost:3001';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const list = await (await fetch('http://127.0.0.1:9222/json/list')).json();
const page = list.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
ws.onmessage = (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
};
await new Promise((r) => (ws.onopen = r));
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

const evalIn = async (expression) => {
  const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  return res.result?.result?.value;
};
const shot = async (name) => {
  const res = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(name, Buffer.from(res.result.data, 'base64'));
};
const wheel = async (dy) =>
  send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 720, y: 450, deltaX: 0, deltaY: dy, pointerType: 'mouse' });

await send('Page.navigate', { url: BASE });
await sleep(6000);

const probe = () =>
  evalIn(`(() => {
    const el = document.querySelector('.about-text');
    if (!el) return { scrollY: Math.round(window.scrollY), noAboutText: true };
    const r = el.getBoundingClientRect();
    const flicker = document.querySelector('.about-flicker');
    const hint = document.querySelector('.scroll-hint');
    const c = el.querySelector('canvas');
    const view = window.__probeView || (window.__probeView = {});
    return {
      scrollY: Math.round(window.scrollY),
      rect: {x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height)},
      transform: getComputedStyle(el).transform,
      flicker: flicker ? getComputedStyle(flicker).opacity : 'none',
      hint: hint ? Number(getComputedStyle(hint).opacity).toFixed(2) : 'none',
      canvas: c ? c.width + 'x' + c.height : 'none',
    };
  })()`);

let shotIndex = 0;
const tag = process.argv[2] || 'x';
for (let i = 0; i < 24; i++) {
  await wheel(300);
  await sleep(220);
  const p = await probe();
  if (p.scrollY > 700 && shotIndex < 6) {
    console.log(`${tag} step ${i}`, JSON.stringify(p));
    await shot(`.tmp-${tag}-${shotIndex++}.png`);
  }
}
console.log(tag, 'final', JSON.stringify(await probe()));
process.exit(0);
