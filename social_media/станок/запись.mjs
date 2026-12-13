// Снимок кадра сторис: те же шаги, что ручная запись ролика.
// Аргументы: порт DevTools и папка кадров.
// Ошибка печатается одной строкой «ОШИБКА: …», без хвоста Node.js.
import fs from 'fs';
import http from 'node:http';

const port = process.argv[2];
const dir = process.argv[3];
if (!port || !dir) {
  console.error('ОШИБКА: нужны порт DevTools и папка кадров');
  process.exit(1);
}

function fail(e) {
  const text = e && e.message ? e.message : String(e);
  console.error('ОШИБКА: ' + text.split('\n')[0]);
  process.exit(1);
}

const needle = process.argv[4] || 'генератор.html';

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

async function record(send) {
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false,
  });
  const waited = await send('Runtime.evaluate', {
    expression: `new Promise((resolve, reject) => {
      const t0 = Date.now();
      const tick = () => {
        if (window.STORIS_READY === true) {
          resolve('ready');
          return;
        }
        const el = document.querySelector('.parks');
        const box = el && el.getBoundingClientRect();
        if (box && box.width > 0) {
          resolve('ready');
          return;
        }
        if (Date.now() - t0 > 15000) reject(new Error('кадр не появился'));
        else setTimeout(tick, 50);
      };
      tick();
    })`,
    awaitPromise: true,
    returnByValue: true,
  });
  function out(s){ fs.writeSync(1, s + '\n'); }
  out('ready ' + valueOf(waited, 'кадр не появился'));

  const durMsg = await send('Runtime.evaluate', {
    expression: 'String(window.STORIS_MS||16000)',
    returnByValue: true,
  });
  const dur = Math.round(Number(valueOf(durMsg, '16000')) / 1000);
  out('story ' + dur);
  const alpha = valueOf(await send('Runtime.evaluate', {
    expression: 'window.STORIS_ALPHA === true',
    returnByValue: true,
  }), 'false') === true;
  const events = valueOf(await send('Runtime.evaluate', {
    expression: 'window.STORIS_EVENTS ? JSON.stringify(window.STORIS_EVENTS) : ""',
    returnByValue: true,
  }), '');
  if (alpha) {
    await send('Emulation.setDefaultBackgroundColorOverride', {
      color: { r: 0, g: 0, b: 0, a: 0 },
    });
  }
  fs.mkdirSync(dir, { recursive: true });
  if (events) fs.writeFileSync(`${dir}/events.json`, events);
  const fps = 30, frames = fps * dur;
  const ext = alpha ? 'png' : 'jpg';
  for (let i = 0; i <= frames; i++) {
    const ms = (i / fps) * 1000;
    await send('Runtime.evaluate', {
      expression: `(() => {
        for (const a of document.getAnimations()) { a.pause(); a.currentTime = ${ms}; }
        if (typeof window.seekStory === 'function') window.seekStory(${ms});
        return document.getAnimations().length;
      })()`,
      returnByValue: true,
    });
    await send('Runtime.evaluate', {
      expression: `new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`,
      awaitPromise: true,
    });
    const shot = await send('Page.captureScreenshot', alpha ? {
      format: 'png', fromSurface: true, omitBackground: true,
      clip: { x: 0, y: 0, width: 1080, height: 1920, scale: 1 },
    } : {
      format: 'jpeg', quality: 95, fromSurface: true,
      clip: { x: 0, y: 0, width: 1080, height: 1920, scale: 1 },
    });
    if (!shot.data) throw new Error('снимок кадра пустой');
    fs.writeFileSync(`${dir}/f${String(i).padStart(4, '0')}.${ext}`, Buffer.from(shot.data, 'base64'));
    if (i % 10 === 0 || i === frames) out('frame ' + i);
  }
  out('done ' + (frames + 1));
}

try {
  let last;
  for (let attempt = 0; attempt < 4; attempt++) {
    const page = await findPage();
    const session = attach(page);
    try {
      await session.opened;
      await record(session.send);
      session.ws.close();
      last = null;
      break;
    } catch (e) {
      last = e;
      try { session.ws.close(); } catch {}
      const msg = e && e.message ? e.message : String(e);
      const again = /closed|destroyed|detached|inspect|нет связи|пустой/i.test(msg);
      if (!again || attempt === 3) break;
      await new Promise(r => setTimeout(r, 400));
    }
  }
  if (last) fail(last);
} catch (e) {
  fail(e);
}
