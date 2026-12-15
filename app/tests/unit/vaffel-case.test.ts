import { readdirSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CASE_ROWS } from '../../src/invest/catalog'
import { CASE_IDS, CASE_SCOPE, isCaseId } from '../../src/vaffel-case/catalog'
import { CASE_MD, DECK_MD, SALES_MD } from '../../src/vaffel-case/sources'
import { renderMarkdown } from '../../src/presale/parse'
import { wrapSpoilers } from '../../src/vaffel-case/spoiler'

const root = resolve(import.meta.dirname, '../../src/vaffel-case')

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = resolve(dir, name)
    return statSync(path).isDirectory() ? files(path) : [path]
  })
}

describe('кейс инвестпроекта Vaffel', () => {
  it('держит реалистичность, сеть, точки, франшизу, конкурентов и вход', () => {
    expect(CASE_IDS).toEqual(['realism', 'network', 'points', 'franchise', 'rivals', 'offer'])
    expect(CASE_SCOPE.map((item) => item.title)).toEqual([
      'Реалистичность плана',
      'Цифры сети',
      'Собственные точки',
      'Франшиза',
      'Конкуренты',
      'Вход деньгами',
    ])
    expect(isCaseId('realism')).toBe(true)
    expect(isCaseId('network')).toBe(true)
    expect(isCaseId('sales')).toBe(false)
  })

  it('в модалках есть оба слоя цифр, таблица точек и нет файла презентации', () => {
    const network = renderMarkdown(CASE_MD.network)
    expect(network).toContain('130')
    expect(network).toContain('1 млрд')
    expect(network).toContain('26,45')
    expect(network).toContain('49')
    expect(network).toContain('500 млн')
    expect(renderMarkdown(CASE_MD.points)).toContain('3 518 685')
    expect(renderMarkdown(CASE_MD.franchise)).toContain('120%')
    expect(renderMarkdown(CASE_MD.rivals)).toContain('Британские Пекарни')
    expect(renderMarkdown(CASE_MD.offer)).toContain('25–35%')
    expect(renderMarkdown(CASE_MD.realism)).toContain('55%')
    expect(renderMarkdown(CASE_MD.realism)).toContain('70–75%')
    expect(renderMarkdown(CASE_MD.realism)).toContain('50%')
    expect(renderMarkdown(SALES_MD)).toContain('1,5 года')
    expect(renderMarkdown(DECK_MD)).toContain('$10 млрд')
    expect(wrapSpoilers(renderMarkdown(CASE_MD.network))).toContain('tg-spoiler')
  })

  it('не кладёт PDF, наставников слайда и личные имена', () => {
    for (const path of files(root)) {
      if (!path.endsWith('.md') && !path.endsWith('.ts') && !path.endsWith('.vue')) continue
      const text = readFileSync(path, 'utf8')
      expect(text, path).not.toMatch(/\.pdf/i)
      expect(text, path).not.toMatch(/CarPrice|YouDo|Coffee Like|Додо Пицца/i)
      expect(text, path).not.toMatch(/Балашов|Гущина|Зельвянский|Черкашина|nva965050/i)
    }
  })

  it('со страницы чекапа инвестпроекта ведёт на кейс', () => {
    expect(CASE_ROWS.map((item) => item.to)).toEqual([
      '/checkups/invest/ubud',
      '/checkups/invest/vaffel',
      '/checkups/invest/optima-space',
    ])
    expect(CASE_ROWS[1]?.title).toBe('Vaffel')
  })
})
