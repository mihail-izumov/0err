import { marked } from 'marked'
import { withSiteBase } from '../shared/site-base'
import { widgetNames } from '../widgets/names'

marked.setOptions({ gfm: true, breaks: false })

const OLD_SITE = 'https://runscale.ru'

const ON_SITE = ['/checkup', '/radar', '/how-it-works', '/apply', '/archive', '/legal', '/responses', '/requests']

function staysOnSite(path: string): boolean {
  if (path === '/' || path === '') return true
  return ON_SITE.some((root) => path === root || path.startsWith(`${root}/`) || path.startsWith(root))
}

export interface HtmlBlock {
  kind: 'html'
  html: string
}

export interface WidgetBlock {
  kind: 'widget'
  name: string
}

export type PageBlock = HtmlBlock | WidgetBlock

export interface RenderedPage {
  title: string
  blocks: PageBlock[]
  css: string
}

export function rewriteLinks(html: string): string {
  const hrefs = html.replace(/href="(\/[^"]*)"/g, (_match, href: string) => {
    const hashAt = href.indexOf('#')
    const path = hashAt >= 0 ? href.slice(0, hashAt) : href
    const hash = hashAt >= 0 ? href.slice(hashAt) : ''
    const clean = path.replace(/\.html$/, '')
    if (staysOnSite(clean)) {
      return `href="${withSiteBase(clean, import.meta.env.BASE_URL)}${hash}"`
    }
    return `href="${OLD_SITE}${clean}${hash}"`
  })
  return hrefs.replace(/src="(\/[^"]*)"/g, (_match, src: string) => {
    if (src.startsWith('//')) return `src="${src}"`
    return `src="${withSiteBase(src, import.meta.env.BASE_URL)}"`
  })
}

export function renderMarkdown(source: string): RenderedPage {
  const withoutScripts = source.replace(/<script[\s\S]*?<\/script>/gi, '')
  const styles: string[] = []
  const withoutStyles = withoutScripts.replace(/<style[\s\S]*?<\/style>/gi, (block) => {
    styles.push(block.replace(/<\/?style[^>]*>/gi, ''))
    return ''
  })

  const frontmatter = withoutStyles.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  let title = ''
  let body = withoutStyles
  if (frontmatter) {
    const titleLine = frontmatter[1].match(/^title:\s*(.+)$/m)
    if (titleLine) title = titleLine[1].trim().replace(/^['"]|['"]$/g, '')
    body = withoutStyles.slice(frontmatter[0].length)
  }

  body = body.replace(/<\/?ClientOnly>/g, '')

  const widget = /<([A-Z][A-Za-z0-9]*)(\s[^<>]*)?\s*\/>/g
  const blocks: PageBlock[] = []
  let last = 0
  for (const match of body.matchAll(widget)) {
    const name = match[1]
    const start = match.index ?? 0
    pushHtml(blocks, body.slice(last, start))
    if (widgetNames.has(name)) blocks.push({ kind: 'widget', name })
    last = start + match[0].length
  }
  pushHtml(blocks, body.slice(last))

  if (!title) {
    const heading = body.match(/^#\s+(.+)$/m)
    if (heading) title = heading[1].replace(/<[^>]+>/g, '').trim()
  }

  return { title, blocks, css: styles.join('\n') }
}

function pushHtml(blocks: PageBlock[], source: string) {
  if (!source.trim()) return
  const html = rewriteLinks(marked.parse(source, { async: false }) as string)
  if (!html.trim()) return
  blocks.push({ kind: 'html', html })
}
