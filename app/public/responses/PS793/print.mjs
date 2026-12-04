import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const kind = process.argv[2] === 'info' ? 'info' : 'request'
const code = basename(dirname(fileURLToPath(import.meta.url)))
const port = kind === 'info' ? 9345 : 9344
const pdfPath = new URL(`./${code}-${kind}.pdf`, import.meta.url)

const proc = spawn(chrome, [
  '--headless=new',
  '--disable-gpu',
  '--no-first-run',
  '--no-default-browser-check',
  `--remote-debugging-port=${port}`,
  'about:blank',
], { stdio: 'ignore' })

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function version() {
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`)
      if (res.ok) return await res.json()
    } catch {
      // Порт отладки ещё не открыт.
    }
    await sleep(100)
  }
  throw new Error('Chrome не открыл порт отладки')
}

const ver = await version()
const browser = new WebSocket(ver.webSocketDebuggerUrl)
await new Promise((resolve) => browser.addEventListener('open', resolve, { once: true }))

let seq = 0
const pending = new Map()
browser.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data)
  if (!msg.id || !pending.has(msg.id)) return
  const { resolve, reject } = pending.get(msg.id)
  pending.delete(msg.id)
  if (msg.error) reject(new Error(JSON.stringify(msg.error)))
  else resolve(msg.result)
})

function send(method, params = {}, sessionId) {
  const id = ++seq
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject })
    const payload = { id, method, params }
    if (sessionId) payload.sessionId = sessionId
    browser.send(JSON.stringify(payload))
  })
}

const htmlName = kind === 'info' ? 'guide.html' : 'blank.html'
const pageUrl = new URL(`./${htmlName}`, import.meta.url).href
const { targetId } = await send('Target.createTarget', { url: pageUrl })
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
await send('Page.enable', {}, sessionId)
await send('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true }, sessionId)
await send('Runtime.evaluate', {
  expression: `for (const a of document.links) {
    const href = a.getAttribute('href') || ''
    if (href.startsWith('/')) a.setAttribute('href', 'https://0err.ru' + href)
  }`,
}, sessionId)
await sleep(200)

const header = `<div></div>`
const footer = kind === 'info'
  ? `<div style="width:100%;height:100%;padding:0 12mm;box-sizing:border-box;font-size:11px;line-height:1.15;color:#242820;font-family:'Helvetica Neue',Arial,sans-serif;display:flex;justify-content:space-between;align-items:center;"><span style="font-weight:600;">Запрос № PS-793</span><span>Стр. <span class="pageNumber"></span> из <span class="totalPages"></span></span></div>`
  : `<div style="width:100%;height:100%;padding:0 9mm;box-sizing:border-box;font-size:11px;line-height:1.15;color:#242820;font-family:'Helvetica Neue',Arial,sans-serif;display:flex;justify-content:space-between;align-items:center;"><span style="display:flex;align-items:center;gap:8px;"><img src="data:image/png;base64,${readFileSync(new URL('./qr.png', import.meta.url)).toString('base64')}" style="width:56px;height:56px;"><span style="display:flex;flex-direction:column;justify-content:center;font-weight:600;"><span>Смотреть</span><span>мобильную версию</span></span></span><span style="align-self:center;">Стр. <span class="pageNumber"></span> из <span class="totalPages"></span></span></div>`

const pdf = await send('Page.printToPDF', {
  printBackground: true,
  preferCSSPageSize: true,
  displayHeaderFooter: true,
  headerTemplate: header,
  footerTemplate: footer,
  marginTop: 0.5,
  marginBottom: 0.86,
  marginLeft: 0.35,
  marginRight: 0.35,
}, sessionId)

writeFileSync(pdfPath, Buffer.from(pdf.data, 'base64'))
browser.close()
proc.kill()
console.log(pdfPath.pathname)
