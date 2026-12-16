/** Open Graph для статических HTML-оболочек (корень, `/pro` и `/start`). */

export const OG_IMAGE = 'https://0err.ru'

export type OgShellMeta = {
  /** Подкаталог в `dist/` (`pro` → `dist/pro/index.html`). */
  distDir: string
  title: string
  description: string
  ogTitle: string
  ogDescription: string
  ogUrl: string
  ogSiteName: string
}

export const PRO_OG_SHELL: OgShellMeta = {
  distDir: 'pro',
  title: 'Аналитика может больше.',
  description:
    'Стандарт бизнес-аналитики и сопровождение сделок M&A. Ваш бэк-офис, коннекторы Ранскеил и до 50% с каждого проекта.',
  ogTitle: 'Аналитика может больше.',
  ogDescription:
    'Стандарт бизнес-аналитики и сопровождение сделок M&A. Ваш бэк-офис, коннекторы Ранскеил и до 50% с каждого проекта.',
  ogUrl: 'https://0err.ru',
  ogSiteName: 'Честная цифра',
}

export const START_OG_SHELL: OgShellMeta = {
  distDir: 'start',
  title: 'Гид по системе Честной цифры',
  description:
    'Чекапы сделок, интерактивные мультиссылки вместо PDF и технологии Ранскеил. Разобраться за 2 минуты и выбрать точку входа.',
  ogTitle: 'Гид по системе Честной цифры',
  ogDescription:
    'Чекапы сделок, интерактивные мультиссылки вместо PDF и технологии Ранскеил. Разобраться за 2 минуты и выбрать точку входа.',
  ogUrl: 'https://0err.ru',
  ogSiteName: 'Честная цифра',
}

function replaceMeta(html: string, attr: 'name' | 'property', key: string, content: string): string {
  const re = new RegExp(
    `<meta ${attr}="${key}" content="[^"]*" */?>`,
    'i',
  )
  const tag = `<meta ${attr}="${key}" content="${content.replace(/"/g, '&quot;')}" />`
  if (!re.test(html)) throw new Error(`og-shell: нет meta ${attr}=${key}`)
  return html.replace(re, tag)
}

function replaceTitle(html: string, title: string): string {
  const re = /<title>[^<]*<\/title>/i
  if (!re.test(html)) throw new Error('og-shell: нет <title>')
  return html.replace(re, `<title>${title}</title>`)
}

/** Подставляет текстовые OG-мета в собранную оболочку; `og:image` не трогает. */
export function applyOgShell(html: string, meta: OgShellMeta): string {
  let next = html
  next = replaceTitle(next, meta.title)
  next = replaceMeta(next, 'name', 'description', meta.description)
  next = replaceMeta(next, 'property', 'og:site_name', meta.ogSiteName)
  next = replaceMeta(next, 'property', 'og:title', meta.ogTitle)
  next = replaceMeta(next, 'property', 'og:description', meta.ogDescription)
  next = replaceMeta(next, 'property', 'og:url', meta.ogUrl)
  if (!next.includes(OG_IMAGE)) {
    throw new Error('og-shell: в оболочке нет og:image главной')
  }
  return next
}
