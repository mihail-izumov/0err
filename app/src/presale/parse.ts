import { marked } from 'marked'

export type LegalSection = {
  id: string
  title: string
  body: string
}

export type ParsedLegal = {
  preamble: string
  sections: LegalSection[]
}

const ANCHORS: Record<string, string> = {
  'заявка на чекап': 'request',
  'порядок оплаты и сборов': 'payment',
  'старт чекапа': 'start-checkup',
  'доставка результатов чекапа': 'delivery',
  'приемка результатов чекапа': 'acceptance',
  'приёмка результатов чекапа': 'acceptance',
}

const NUMBERED = /^(\d+)\.\s+###\s+(.+)$/
const HASHED = /^(#{1,4})\s+(.+)$/

function heading(line: string): { level: number; title: string } | null {
  const numbered = line.match(NUMBERED)
  if (numbered) return { level: 3, title: numbered[2] }
  const hashed = line.match(HASHED)
  if (!hashed) return null
  return { level: hashed[1].length, title: hashed[2] }
}

function presentTitle(raw: string): { id?: string; title: string } {
  let id: string | undefined
  for (const match of raw.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) {
    const key = match[1].trim().toLowerCase()
    if (ANCHORS[key]) id = ANCHORS[key]
  }
  let title = raw.replace(/`/g, '').replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, '$1')
  title = title.replace(/^\d{2}(?=\p{Lu})/u, '').replace(/\s+/g, ' ').trim()
  if (!id && /cookies/i.test(title)) id = 'cookies'
  return { id, title }
}

function unique(id: string, used: Set<string>): string {
  let next = id
  let n = 2
  while (used.has(next)) next = `${id}-${n++}`
  used.add(next)
  return next
}

/** Делит юридический markdown на вступление и разделы аккордеона. */
export function parseLegal(markdown: string, subheads = false): ParsedLegal {
  const lines = markdown.replaceAll('\t', '').split(/\r?\n/)
  const pre: string[] = []
  const buckets: { title: string; body: string[] }[] = []
  let mode: 'pre' | 'tldr' | 'body' = 'pre'
  let current: { title: string; body: string[] } | null = null

  for (const raw of lines) {
    const line = raw.trim()
    if (line === '## Главное за минуту') {
      mode = 'tldr'
      continue
    }
    const head = heading(line)
    if (subheads && head?.level === 4 && current) {
      mode = 'body'
      const shown = presentTitle(head.title)
      const mark = shown.id ? `<span id="${shown.id}"></span>` : ''
      current.body.push(`#### ${mark}${shown.title}`)
      continue
    }
    const isSection = !!head && head.level === 3
    if (isSection && head) {
      mode = 'body'
      if (current) buckets.push(current)
      current = { title: head.title, body: [] }
      continue
    }
    if (mode === 'tldr') continue
    if (mode === 'pre') {
      if (!line || line === '---' || /^#{1,2}\s/.test(line) || /^Редакция от/.test(line)) continue
      pre.push(line)
      continue
    }
    if (!current || line === '---') continue
    current.body.push(line)
  }
  if (current) buckets.push(current)

  const used = new Set<string>()
  const sections = buckets.map((bucket, index) => {
    const shown = presentTitle(bucket.title)
    const id = unique(shown.id ?? `p-${index + 1}`, used)
    return { id, title: shown.title, body: bucket.body.join('\n').trim() }
  })
  return { preamble: pre.join('\n\n').trim(), sections }
}

/** Собирает html и оставляет ссылки на документы внутри приложения. */
export function renderMarkdown(markdown: string): string {
  const html = marked.parse(markdown, { async: false, gfm: true }) as string
  return html.replaceAll('https://0err.ru/legal/', '/legal/')
}
