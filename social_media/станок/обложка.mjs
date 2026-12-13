// Один PNG второго кадра сторис (все цифры посажены). Аргументы: порт DevTools, файл, страница.
import fs from 'fs';
import http from 'node:http';

const port = process.argv[2];
const out = process.argv[3];
const needle = process.argv[4] || 'генератор-вариант-2.html';
if (!port || !out) {
  console.error('ОШИБКА: нужны порт DevTools и путь к PNG');
  process.exit(1);
}

function fail(e) {
  const text = e && e.message ? e.message : String(e);
  console.error('ОШИБКА: ' + text.split('\n')[0]);
  process.exit(1);
}

function storyTab(tabs) {
  return tabs.find(t => {
    if (t.type !== 'page' || !t.webSocketDebuggerUrl) return false;
    let url = t.url || '';
    try { url = decodeURIComponent(url); } catch {}
    return url.includes(needle);
  });
}

function getJson(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      let buf = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { buf += c; });
      res.on('end', () => {
        if (res.statusCode !== 200) {
          reject(new Error('http ' + res.statusCode));
          return;
        }
        try { resolve(JSON.parse(buf)); }
        catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.setTimeout(2000, () => { req.destroy(new Error('timeout')); });
  });
}

async function findPage() {
  let last = [];
  for (let i = 0; i < 40; i++) {
    try {
      last = await getJson(`http://127.0.0.1:${port}/json/list`);
      const page = storyTab(last);
      if (page) return page;
    } catch {}
    await new Promise(r => setTimeout(r, 250));
  }
  throw new Error('страница сториз не открылась');
}

function attach(page) {
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let seq = 0;
  const waiters = new Map();
  const opened = new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', () => reject(new Error('нет связи с Chrome')), { once: true });
  });
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (!msg.id || !waiters.has(msg.id)) return;
    const { resolve, reject } = waiters.get(msg.id);
    waiters.delete(msg.id);
    if (msg.error) reject(new Error(msg.error.message || 'Chrome отклонил команду'));
    else resolve(msg.result || {});
  });
  function send(method, params = {}) {
    const id = ++seq;
    return new Promise((resolve, reject) => {
      waiters.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }
  return { ws, opened, send };
}

function valueOf(msg, what) {
  const details = msg && msg.exceptionDetails;
  if (details) {
    const text = (details.exception && details.exception.description) || details.text || what;
    throw new Error(String(text).split('\n')[0]);
  }
  const inner = msg && msg.result;
  if (!inner || inner.value == null) throw new Error(what);
  return inner.value;
}

async function capture(send) {
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false,
  });
  await send('Runtime.evaluate', {
    expression: `new Promise((resolve, reject) => {
      const t0 = Date.now();
      const tick = () => {
        if (window.STORIS_READY === true) { resolve('ok'); return; }
        if (Date.now() - t0 > 15000) reject(new Error('кадр не появился'));
        else setTimeout(tick, 50);
      };
      tick();
    })`,
    awaitPromise: true,
    returnByValue: true,
  });
  const shotMsg = await send('Runtime.evaluate', {
    expression: `(async () => {
      if (typeof window.storisCoverPng === 'function') return window.storisCoverPng();
      const ms = window.COVER_MS || 9440;
      if (typeof seekStory === 'function') seekStory(ms);
      if (typeof draw === 'function') draw();
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      return null;
    })()`,
    awaitPromise: true,
    returnByValue: true,
  });
  const dataUrl = valueOf(shotMsg, 'обложка не собралась');
  if (!dataUrl || !String(dataUrl).startsWith('data:image/png')) {
    const cap = await send('Page.captureScreenshot', {
      format: 'png', fromSurface: true,
      clip: { x: 0, y: 0, width: 1080, height: 1920, scale: 1 },
    });
    if (!cap.data) throw new Error('снимок пустой');
    fs.writeFileSync(out, Buffer.from(cap.data, 'base64'));
    console.log('cover', out);
    return;
  }
  const b64 = String(dataUrl).replace(/^data:image\/png;base64,/, '');
  fs.writeFileSync(out, Buffer.from(b64, 'base64'));
  console.log('cover', out);
}

try {
  const page = await findPage();
  const session = attach(page);
  await session.opened;
  await capture(session.send);
  session.ws.close();
} catch (e) {
  fail(e);
}