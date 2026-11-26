import { writeFileSync } from 'node:fs';

const BASE = 'http://localhost:3001';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function connect(url) {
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
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  return { send, url };
}

const shot = async (send, name) => {
  const res = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(name, Buffer.from(res.result.data, 'base64'));
};

const evaluate = async (send, expression) => {
  const res = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  return res.result?.result?.value;
};

const wheel = async (send, deltaY) => {
  await send('Input.dispatchMouseEvent', {
    type: 'mouseWheel',
    x: 720,
    y: 450,
    deltaX: 0,
    deltaY,
    pointerType: 'mouse',
  });
};

const { send } = await connect(BASE);
await send('Page.navigate', { url: BASE });
await sleep(6000);

const probe = () =>
  evaluate(
    send,
    `(() => {
      const el = document.querySelector('.about-text');
      const flicker = document.querySelector('.about-flicker');
      const canvas = document.querySelector('.about-text canvas');
      const r = el ? el.getBoundingClientRect() : null;
      return {
        scrollY: Math.round(window.scrollY),
        aboutText: r ? {x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height)} : null,
        transform: el ? getComputedStyle(el).transform : null,
        flickerOpacity: flicker ? getComputedStyle(flicker).opacity : null,
        canvas: canvas ? {w: canvas.width, h: canvas.height} : null,
        hintOpacity: getComputedStyle(document.querySelector('.scroll-hint')).opacity,
        pinned: !!document.querySelector('.pin-spacer'),
      };
    })()`
  );

console.log('at load:', JSON.stringify(await probe()));
await shot(send, '.tmp-shot-0.png');

for (let i = 0; i < 14; i++) {
  await wheel(send, 400);
  await sleep(120);
}
await sleep(1200);
console.log('after scroll 1:', JSON.stringify(await probe()));
await shot(send, '.tmp-shot-1.png');

for (let i = 0; i < 16; i++) {
  await wheel(send, 400);
  await sleep(120);
}
await sleep(1200);
console.log('after scroll 2:', JSON.stringify(await probe()));
await shot(send, '.tmp-shot-2.png');

process.exit(0);
