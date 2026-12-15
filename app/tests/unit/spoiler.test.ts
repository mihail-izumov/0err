import { describe, expect, it } from 'vitest'
import { spoilerText, wrapSpoilers } from '../../src/vaffel-case/spoiler'

describe('спойлер цифр', () => {
  it('прячет выручку, точки и проценты', () => {
    const html = spoilerText('Презентация: 130 точек и 1 млрд ₽ в 2024. ROI 120%.')
    expect(html).toContain('class="tg-spoiler"')
    expect(html).toContain('130 точек')
    expect(html).toContain('1 млрд ₽')
    expect(html).toContain('120%')
    expect(html).not.toMatch(/tg-spoiler"[^>]*>2024/)
    expect(html).not.toContain('role="button"')
  })

  it('не трогает год в заголовке и виды теста', () => {
    const html = wrapSpoilers('<h2>План на 2025 год</h2><p>7 видов теста и 27 начинок. Средний чек 1 000 ₽.</p>')
    expect(html).toContain('<h2>План на 2025 год</h2>')
    expect(html).toContain('7 видов теста')
    expect(html).toContain('tg-spoiler')
    expect(html).toContain('1 000 ₽')
  })

  it('прячет сумму в ячейке таблицы', () => {
    const html = wrapSpoilers('<td>3 518 685 ₽</td>')
    expect(html).toMatch(/tg-spoiler[^>]*>3 518 685 ₽/)
  })

  it('прячет план лайт и больших', () => {
    const html = spoilerText('70 франшиз, 50 лайт и 20 больших')
    expect(html).toContain('70 франшиз')
    expect(html).toContain('50 лайт')
    expect(html).toContain('20 больших')
    expect(html.match(/tg-spoiler/g)?.length).toBe(3)
  })

  it('прячет 400 ₽ и рост в разах', () => {
    const html = spoilerText('рост в 10 раз. Чек 400 ₽.')
    expect(html).toContain('10 раз')
    expect(html).toContain('400 ₽')
    expect(html.match(/tg-spoiler/g)?.length).toBe(2)
  })

  it('прячет виллы, сутки и срок через косую', () => {
    const html = spoilerText('29 вилл, сутки $180, загрузка 80%, окупаемость 8 / 7,4 / 6,6 года в 2026.')
    expect(html).toContain('29 вилл')
    expect(html).toContain('$180')
    expect(html).toContain('80%')
    expect(html).toContain('8 / 7,4 / 6,6 года')
    expect(html).not.toMatch(/tg-spoiler"[^>]*>2026/)
    expect(html.match(/tg-spoiler/g)?.length).toBe(4)
  })

  it('в ячейке прячет число ресторанов, год оставляет', () => {
    const html = wrapSpoilers('<td>130</td><td>2016</td>')
    expect(html).toMatch(/tg-spoiler[^>]*>130/)
    expect(html).toContain('<td>2016</td>')
  })
})
