import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { applyOgShell, OG_IMAGE, PRO_OG_SHELL } from '../../src/shared/og-shell'

const sampleShell = readFileSync(resolve(import.meta.dirname, '../../index.html'), 'utf8')

describe('OG-оболочка /pro', () => {
  it('меняет текстовые мета и оставляет картинку главной', () => {
    const html = applyOgShell(sampleShell, PRO_OG_SHELL)
    expect(html).toContain('<title>Аналитика может больше.</title>')
    expect(html).toContain(`property="og:title" content="${PRO_OG_SHELL.ogTitle}"`)
    expect(html).toContain(`property="og:description" content="${PRO_OG_SHELL.ogDescription}"`)
    expect(html).toContain(`property="og:url" content="https://0err.ru/pro/"`)
    expect(html).toContain(`property="og:image" content="${OG_IMAGE}"`)
    expect(html).not.toContain('Купить, продать или усилить бизнес.')
  })
})