export interface ProcedureItem {
  id: string
  title: string
  body: string
}

export interface ProcedureGroup {
  title: string
  items: ProcedureItem[]
}

export interface ProcedureDoc {
  title: string
  groups: ProcedureGroup[]
}

interface Block {
  title: string
  lines: string[]
}

const NUMBERED = /^\d+\.\s+/

/** Делит текст процедуры на заголовок, группы и пункты аккордеона. */
export function parseProcedure(markdown: string): ProcedureDoc {
  const source = markdown.replace(/<style[\s\S]*?<\/style>/gi, '')
  const lines = source.split(/\r?\n/)
  let title = ''
  const blocks: Block[] = []
  let current: Block | null = null

  for (const line of lines) {
    const h1 = /^#\s+(.+)$/.exec(line)
    if (h1) {
      title = h1[1].trim()
      current = null
      continue
    }
    const h2 = /^##\s+(.+)$/.exec(line)
    if (h2) {
      current = { title: h2[1].trim(), lines: [] }
      blocks.push(current)
      continue
    }
    if (current) current.lines.push(line)
  }

  const groups: ProcedureGroup[] = []
  let bucket: ProcedureGroup | null = null
  let n = 0

  function item(itemTitle: string, body: string): ProcedureItem {
    n += 1
    return { id: `p-${n}`, title: itemTitle, body }
  }

  for (const block of blocks) {
    const parts = numberedParts(block.lines)
    if (parts) {
      groups.push({ title: block.title, items: parts.map((part) => item(part.title, part.body)) })
      bucket = null
      continue
    }
    if (block.lines.every((line) => line.trim() === '')) {
      bucket = { title: block.title, items: [] }
      groups.push(bucket)
      continue
    }
    if (!bucket) {
      bucket = { title: block.title, items: [] }
      groups.push(bucket)
    }
    bucket.items.push(item(block.title, block.lines.join('\n').trim()))
  }

  return { title, groups: groups.filter((group) => group.items.length > 0) }
}

function numberedParts(lines: string[]): { title: string; body: string }[] | null {
  const parts: { title: string; body: string[] }[] = []
  let current: { title: string; body: string[] } | null = null
  for (const line of lines) {
    const h3 = /^###\s+(.+)$/.exec(line)
    if (h3) {
      current = { title: h3[1].trim(), body: [] }
      parts.push(current)
      continue
    }
    if (!current) {
      if (line.trim()) return null
      continue
    }
    current.body.push(line)
  }
  if (parts.length === 0 || !parts.every((part) => NUMBERED.test(part.title))) return null
  return parts.map((part) => ({ title: part.title, body: part.body.join('\n').trim() }))
}
