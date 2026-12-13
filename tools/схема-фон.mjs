// Схема Excalidraw → вертикальный mp4 для фона титров.
// node tools/схема-фон.mjs файл.excalidraw [--фон белый|тёмный] [--куда путь.mp4]
// Кадр 1080×1920, 30 кадров в секунду. Сетка точек стоит, рисунок идёт поверх.
// Кадры снимает social_media/станок/запись.mjs, ролик собирает ffmpeg.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGE_DIR = path.join(ROOT, 'tools/схема');
const DIST = path.join(PAGE_DIR, 'dist');
const CLONE = path.join(ROOT, 'tools/excalidraw-animate');
const VITE = path.join(CLONE, 'node_modules/vite/bin/vite.js');
const RECORD = path.join(ROOT, 'social_media/станок/запись.mjs');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function fail(text) {
  console.error('ОШИБКА: ' + text);
  process.exit(1);
}

function say(line) {
  fs.writeSync(1, line + '\n');
}

function argValue(name) {
  const i = process.argv.indexOf(name);
  if (i === -1) return '';
  return process.argv[i + 1] || '';
}

function freePort(start, end) {
  return new Promise((resolve, reject) => {
    const tryPort = (p) => {
      if (p > end) {
        reject(new Error('нет свободного порта'));
        return;
      }
      const server = net.createServer();
      server.once('error', () => tryPort(p + 1));
      server.listen(p, '127.0.0.1', () => {
        server.close(() => resolve(p));
      });
    };
    tryPort(start);
  });
}

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { ...opts, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    child.stdout.on('data', (b) => { out += b; });
    child.stderr.on('data', (b) => { err += b; });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve({ out, err });
      else {
        const lines = (err || out).trim().split('\n').filter(Boolean);
        const tail = lines.slice(-8).join(' | ');
        reject(new Error(tail || cmd + ' завершился с ' + code));
      }
    });
  });
}

function runLive(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { ...opts, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    let buf = '';
    child.stdout.on('data', (b) => {
      const text = String(b);
      out += text;
      buf += text;
      let cut;
      while ((cut = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, cut).replace(/\r$/, '');
        buf = buf.slice(cut + 1);
        if (line) say(line);
      }
    });
    child.stderr.on('data', (b) => { err += b; });
    child.on('error', reject);
    child.on('close', (code) => {
      if (buf.trim()) say(buf.trim());
      if (code === 0) resolve({ out, err });
      else {
        const lines = (err || out).trim().split('\n').filter(Boolean);
        const tail = lines.slice(-8).join(' | ');
        reject(new Error(tail || cmd + ' завершился с ' + code));
      }
    });
  });
}

function sourcesNewer() {
  const built = path.join(DIST, 'кадр.html');
  if (!fs.existsSync(built)) return true;
  const stamp = fs.statSync(built).mtimeMs;
  for (const name of ['кадр.html', 'кадр.ts', 'vite.config.mjs']) {
    if (fs.statSync(path.join(PAGE_DIR, name)).mtimeMs > stamp) return true;
  }
  return false;
}

function serve(port, scenePath) {
  const types = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.json': 'application/json; charset=utf-8',
    '.woff2': 'font/woff2',
    '.map': 'application/json',
  };
  const server = http.createServer((req, res) => {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = decodeURIComponent(url.pathname);
    if (pathname === '/сцена.excalidraw') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      fs.createReadStream(scenePath).pipe(res);
      return;
    }
    let rel = pathname;
    if (rel.endsWith('/')) rel += 'кадр.html';
    const file = path.resolve(DIST, '.' + rel);
    if (!file.startsWith(DIST + path.sep) && file !== DIST) {
      res.writeHead(403);
      res.end();
      return;
    }
    fs.readFile(file, (error, buf) => {
      if (error) {
        res.writeHead(404);
        res.end('нет файла');
        return;
      }
      res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
      res.end(buf);
    });
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

function waitPort(port) {
  const deadline = Date.now() + 20000;
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (err) => {
      if (settled) return;
      settled = true;
      if (err) reject(err);
      else resolve();
    };
    const tick = () => {
      if (settled) return;
      if (Date.now() > deadline) {
        finish(new Error('Chrome не открыл порт записи'));
        return;
      }
      let again = false;
      const retry = () => {
        if (again || settled) return;
        again = true;
        setTimeout(tick, 200);
      };
      const req = http.get({ host: '127.0.0.1', port, path: '/json/version', timeout: 1000 }, (res) => {
        res.resume();
        if (res.statusCode === 200) finish();
        else retry();
      });
      req.on('error', retry);
      req.on('timeout', () => {
        req.destroy();
        retry();
      });
    };
    tick();
  });
}

const sceneArg = process.argv.slice(2).find((a) => !a.startsWith('--') && a !== argValue('--фон') && a !== argValue('--куда'));
if (!sceneArg) {
  fail('нужен файл .excalidraw. Пример: node tools/схема-фон.mjs схема.excalidraw --фон белый');
}
const scenePath = path.resolve(sceneArg);
if (!fs.existsSync(scenePath)) fail('нет файла ' + scenePath);
const theme = argValue('--фон') || 'белый';
if (!['белый', 'тёмный', 'темный', 'dark', 'white'].includes(theme)) {
  fail('фон: белый или тёмный');
}
const themeQuery = theme === 'dark' || theme === 'тёмный' || theme === 'темный' ? 'тёмный' : 'белый';
const stem = path.basename(scenePath).replace(/\.excalidraw$/i, '');
const defaultName = themeQuery === 'тёмный' ? `${stem}-тёмный.mp4` : `${stem}.mp4`;
const outPath = path.resolve(argValue('--куда') || path.join(os.homedir(), 'Downloads', defaultName));

if (!fs.existsSync(VITE)) {
  fail('нет зависимостей excalidraw-animate. В tools/excalidraw-animate: npx pnpm@11.3.0 install');
}
if (!fs.existsSync(CHROME)) fail('нет Google Chrome');
const ffmpeg = await run('which', ['ffmpeg']).then((r) => r.out.trim()).catch(() => '/opt/homebrew/bin/ffmpeg');
if (!fs.existsSync(ffmpeg)) fail('нет ffmpeg');

if (sourcesNewer()) {
  say('страница');
  await run(process.execPath, [VITE, 'build', '--config', path.join(PAGE_DIR, 'vite.config.mjs')], {
    cwd: ROOT,
  }).catch((e) => fail(e.message || 'vite не собрал страницу'));
}

const httpPort = await freePort(8810, 8820).catch(() => fail('нет порта для страницы'));
const dbg = await freePort(9240, 9248).catch(() => fail('нет порта для записи'));
const frames = fs.mkdtempSync(path.join(os.tmpdir(), 'schema-frames-'));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'schema-chrome-'));
const server = await serve(httpPort, scenePath);
const pageUrl = `http://127.0.0.1:${httpPort}/кадр.html?запись=1&фон=${encodeURIComponent(themeQuery)}`;

let chromeErr = '';
try { execFileSync('pkill', ['-f', 'schema-chrome-'], { stdio: 'ignore' }); } catch {}
const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${dbg}`,
  '--remote-debugging-address=127.0.0.1',
  '--remote-allow-origins=*',
  `--user-data-dir=${profile}`,
  '--window-size=1080,1920',
  '--force-device-scale-factor=1',
  '--hide-scrollbars',
  '--disable-background-timer-throttling',
  '--no-first-run',
  '--disable-gpu',
  pageUrl,
], { detached: true, stdio: ['ignore', 'ignore', 'pipe'] });
chrome.stderr.on('data', (b) => { chromeErr += b; });

function stop() {
  try { process.kill(-chrome.pid, 'SIGKILL'); } catch {}
  try { chrome.kill('SIGKILL'); } catch {}
  try { server.close(); } catch {}
  fs.rmSync(frames, { recursive: true, force: true });
  fs.rmSync(profile, { recursive: true, force: true });
}

try {
  await waitPort(dbg);
  say('кадры');
  const recorded = await runLive(process.execPath, [
    '--import', path.join(PAGE_DIR, 'тишина-tos.mjs'),
    RECORD, String(dbg), frames, 'кадр.html',
  ]);
  const story = recorded.out.match(/^story (\d+)\s*$/m);
  const nframes = story ? Number(story[1]) * 30 : 0;
  if (!nframes) fail('запись не сказала длину ролика');
  say('сборка');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await run(ffmpeg, [
    '-y', '-framerate', '30', '-start_number', '0',
    '-i', path.join(frames, 'f%04d.jpg'),
    '-frames:v', String(nframes),
    '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17',
    '-color_range', 'tv', '-colorspace', 'bt709',
    '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-movflags', '+faststart',
    outPath,
  ]);
  if (!fs.existsSync(outPath) || fs.statSync(outPath).size < 10000) {
    fail('ffmpeg не собрал ролик');
  }
  say(outPath);
} catch (e) {
  const tail = (chromeErr || '').trim().split('\n').slice(-3).join(' ');
  console.error('ОШИБКА: ' + (e && e.message ? e.message : String(e)) + (tail ? ' ' + tail : ''));
  process.exitCode = 1;
} finally {
  stop();
}
