import { describe, expect, it } from 'vitest'
import { renderMarkdown } from '../../src/content/render'

describe('renderMarkdown', () => {
  it('берёт заголовок из шапки и убирает vue-блоки', () => {
    const page = renderMarkdown(`---
title: Чекап
---

<script setup>
const x = 1
</script>

# Чекап

Текст страницы.

<CheckupHowWorks />
`)
    expect(page.title).toBe('Чекап')
    expect(page.blocks.some((block) => block.kind === 'html' && block.html.includes('Текст страницы'))).toBe(true)
    expect(page.blocks.some((block) => block.kind === 'widget' && block.name === 'CheckupHowWorks')).toBe(true)
    expect(page.blocks.some((block) => block.kind === 'html' && block.html.includes('const x'))).toBe(false)
  })

  it('оставляет страницы сайта в приложении', () => {
    const page = renderMarkdown('[Как работаем](/how-it-works)\n\n[Заявка](/apply)\n\n[Чужое](/brew)')
    const html = page.blocks.find((block) => block.kind === 'html')
    expect(html?.kind === 'html' && html.html).toContain('href="/how-it-works"')
    expect(html?.kind === 'html' && html.html).toContain('href="/apply"')
    expect(html?.kind === 'html' && html.html).toContain('https://runscale.ru/brew')
  })
})
