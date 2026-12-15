const MARK_SRC =
  '\\$\\s*\\d[\\d\\s.,]*\\s*(?:млрд|млн)?|' +
  '\\d[\\d\\s.,]*\\s*(?:млрд|млн|тыс\\.?)\\s*(?:₽|бел\\.?\\s*руб\\.?)?|' +
  '\\+?\\d{1,3}(?:[ \\u00a0]\\d{3})+\\s*₽|' +
  '\\d+(?:[.,]\\d+)?\\s*₽|' +
  '−?\\d+(?:[.,]\\d+)?\\s*[–-]\\s*\\d+(?:[.,]\\d+)?\\s*%|' +
  'до\\s+\\d+(?:[.,]\\d+)?\\s*%|' +
  '−?\\d+(?:[.,]\\d+)?\\s*%|' +
  'около\\s+\\d+(?:[.,]\\d+)?\\s*(?:лет|года)|' +
  'от\\s+\\d+\\s+до\\s+\\d+\\s*лет|' +
  '(?:\\d+(?:[.,]\\d+)?\\s*/\\s*)+\\d+(?:[.,]\\d+)?\\s*(?:года|лет)|' +
  '\\d+\\s*[–-]\\s*\\d+\\s*(?:года|лет)|' +
  '\\d+(?:[.,]\\d+)?\\s*(?:года|лет)|' +
  '\\d[\\d\\s]*\\s*(?:точек|точки|ресторанов|ресторана|франчайзи|франшиз|лайт|больших|вилл(?:а|ы)?|юнит(?:а|ов)?|лот(?:а|ов)?)|' +
  '\\d+\\s+раз|' +
  '\\d+\\s+в\\s+[А-ЯЁA-Z]|' +
  '\\d+\\s+на\\s+\\d{2}\\.\\d{2}\\.\\d{4}|' +
  '\\(\\+?\\d[\\d\\s.,]*\\)|' +
  '\\d+\\s+(?:дня|дней|крупных|малых)'

const YEAR = /^20\d{2}$/
const DATE = /^\d{2}\.\d{2}\.\d{4}$/
const SKIP_OPEN = /^<(?:th|h[1-6])\b/i
const SKIP_CLOSE = /^<\/(?:th|h[1-6])\b/i
const CELL_OPEN = /^<td\b/i
const CELL_CLOSE = /^<\/td\b/i

type Dot = { x: number; y: number; r: number; p: number; s: number }
type Live = { el: HTMLElement; canvas: HTMLCanvasElement; dots: Dot[]; w: number; h: number; ro?: ResizeObserver }

const live = new Set<Live>()
let raf = 0
let start = 0

function still(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

function color(el: HTMLElement): string {
  const styles = getComputedStyle(el)
  return styles.getPropertyValue('--spoiler-dot').trim() || styles.getPropertyValue('--light-on-ink').trim() || '#ebf1e5'
}

function seed(w: number, h: number): Dot[] {
  const n = Math.max(8, Math.round((w * h) / 18))
  const dots: Dot[] = []
  for (let i = 0; i < n; i++) {
    dots.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.5 + Math.random() * 1.35,
      p: Math.random() * Math.PI * 2,
      s: 0.55 + Math.random() * 1.4,
    })
  }
  return dots
}

function paint(item: Live, t: number) {
  const ctx = item.canvas.getContext('2d')
  if (!ctx) return
  const { w, h, dots } = item
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = color(item.el)
  for (const d of dots) {
    const a = still() ? 0.7 : 0.22 + 0.78 * (0.5 + 0.5 * Math.sin(t * d.s + d.p))
    const jx = still() ? 0 : Math.sin(t * 0.9 + d.p) * 1.1
    const jy = still() ? 0 : Math.cos(t * 0.7 + d.p) * 1.1
    ctx.globalAlpha = a
    ctx.beginPath()
    ctx.arc(d.x + jx, d.y + jy, d.r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function loop(now: number) {
  if (!start) start = now
  const t = (now - start) / 1000
  for (const item of live) paint(item, t)
  raf = live.size ? requestAnimationFrame(loop) : 0
}

function size(item: Live) {
  const rect = item.el.getBoundingClientRect()
  const dpr = Math.min(2, typeof devicePixelRatio === 'number' ? devicePixelRatio : 1)
  const w = Math.max(1, Math.round(rect.width))
  const h = Math.max(1, Math.round(rect.height))
  if (w === item.w && h === item.h) return
  item.w = w
  item.h = h
  item.canvas.width = Math.round(w * dpr)
  item.canvas.height = Math.round(h * dpr)
  item.canvas.style.width = `${w}px`
  item.canvas.style.height = `${h}px`
  const ctx = item.canvas.getContext('2d')
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
  item.dots = seed(w, h)
}

function drop(item: Live) {
  item.ro?.disconnect()
  item.canvas.remove()
  live.delete(item)
}

function attach(el: HTMLElement) {
  if (el.querySelector('canvas')) return
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  el.append(canvas)
  const item: Live = { el, canvas, dots: [], w: 0, h: 0 }
  size(item)
  if (typeof ResizeObserver !== 'undefined') {
    item.ro = new ResizeObserver(() => size(item))
    item.ro.observe(el)
  }
  live.add(item)
  if (!raf) raf = requestAnimationFrame(loop)
}

function wrapChunk(text: string, cell: boolean): string {
  const re = new RegExp(cell ? `${MARK_SRC}|\\d[\\d\\s.,]*` : MARK_SRC, 'gi')
  return text.replace(re, (chunk) => {
    const trim = chunk.trim()
    if (!trim || YEAR.test(trim) || /^20\d{2}/.test(trim) || DATE.test(trim)) return chunk
    return `<span class="tg-spoiler" aria-hidden="true">${chunk}</span>`
  })
}

export function spoilerText(text: string): string {
  return wrapChunk(text, false)
}

export function wrapSpoilers(html: string): string {
  let skip = 0
  let cell = 0
  return html.replace(/(<[^>]+>)|([^<]+)/g, (_all, tag: string | undefined, text: string | undefined) => {
    if (tag) {
      if (SKIP_OPEN.test(tag)) skip += 1
      else if (SKIP_CLOSE.test(tag) && skip) skip -= 1
      else if (CELL_OPEN.test(tag)) cell += 1
      else if (CELL_CLOSE.test(tag) && cell) cell -= 1
      return tag
    }
    return skip ? (text ?? '') : wrapChunk(text ?? '', cell > 0)
  })
}

const roots = new Set<HTMLElement>()

function prune() {
  for (const item of [...live]) {
    if (!item.el.isConnected) drop(item)
  }
  if (!live.size && raf) {
    cancelAnimationFrame(raf)
    raf = 0
  }
}

function onResize() {
  for (const item of live) size(item)
}

export function bindSpoilers(root: HTMLElement | null) {
  if (!root) return
  prune()
  roots.add(root)
  if (typeof window !== 'undefined' && roots.size === 1) {
    window.addEventListener('resize', onResize)
  }
  for (const node of root.querySelectorAll<HTMLElement>('.tg-spoiler')) attach(node)
}

export function unbindSpoilers() {
  for (const item of [...live]) drop(item)
  if (raf) cancelAnimationFrame(raf)
  raf = 0
  start = 0
  roots.clear()
  if (typeof window !== 'undefined') window.removeEventListener('resize', onResize)
}
