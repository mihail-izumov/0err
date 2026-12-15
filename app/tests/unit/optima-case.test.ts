import { readdirSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CASE_ROWS } from '../../src/invest/catalog'
import { CASE_IDS, CASE_SCOPE, isCaseId } from '../../src/optima-case/catalog'
import { CASE_MD, DECK_MD, SALES_MD } from '../../src/optima-case/sources'
import { renderMarkdown } from '../../src/presale/parse'

const root = resolve(import.meta.dirname, '../../src/optima-case')

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = resolve(dir, name)
    return statSync(path).isDirectory() ? files(path) : [path]
  })
}

describe('кейс инвестпроекта Optima Space', () => {
  it('держит дыры FAQ, юридический контур, цифры, терминал, рынок и ориентиры', () => {
    expect(CASE_IDS).toEqual([
      'gaps',
      'legal',
      'project',
      'rounds',
      'occupancy',
      'terminal',
      'market',
      'rooms',
      'aktivo',
      'bloks',
    ])
    expect(CASE_SCOPE.map((item) => item.title)).toEqual([
      'Что не закрыто',
      'Юридический контур',
      'Цифры проекта',
      'Раунды и вход',
      'Загрузка и выкуп',
      'Терминал инвестора',
      'Рынок Самары',
      'Profit Rooms',
      'AKTIVO',
      'BLOKS',
    ])
    expect(isCaseId('gaps')).toBe(true)
    expect(isCaseId('legal')).toBe(true)
    expect(isCaseId('terminal')).toBe(true)
    expect(isCaseId('sales')).toBe(false)
  })

  it('в модалках есть оба слоя цифр, таблица раундов и нет файла презентации', () => {
    const project = renderMarkdown(CASE_MD.project)
    expect(project).toContain('1880')
    expect(project).toContain('38,5%')
    expect(project).toContain('10 748 430')
    expect(project).toContain('5 997 000')
    expect(project).toContain('130 266 800')
    expect(renderMarkdown(CASE_MD.rounds)).toContain('32,8%')
    expect(renderMarkdown(CASE_MD.rounds)).toContain('288 000')
    expect(renderMarkdown(CASE_MD.occupancy)).toContain('22%')
    expect(renderMarkdown(CASE_MD.occupancy)).toContain('28%')
    expect(renderMarkdown(CASE_MD.rooms)).toContain('97%')
    expect(renderMarkdown(CASE_MD.rooms)).toContain('4,7')
    expect(renderMarkdown(CASE_MD.aktivo)).toContain('10–14%')
    expect(renderMarkdown(CASE_MD.bloks)).toContain('44–92%')
    expect(renderMarkdown(CASE_MD.gaps)).toContain('60–75%')
    expect(renderMarkdown(CASE_MD.gaps)).toContain('0%')
    expect(renderMarkdown(CASE_MD.legal)).toContain('75%')
    expect(renderMarkdown(CASE_MD.legal)).toContain('31.01.2026')
    expect(renderMarkdown(CASE_MD.legal)).toContain('2 млрд')
    expect(renderMarkdown(CASE_MD.terminal)).toContain('10–15%')
    expect(renderMarkdown(CASE_MD.terminal)).toContain('14–16%')
    expect(renderMarkdown(CASE_MD.terminal)).toContain('1,4 млн')
    expect(renderMarkdown(CASE_MD.terminal)).toContain('Откуда 38')
    expect(readFileSync(resolve(import.meta.dirname, '../../src/screens/OptimaCaseScreen.vue'), 'utf8')).toContain('/optima-space/invest')
    expect(readFileSync(resolve(import.meta.dirname, '../../src/screens/OptimaCaseScreen.vue'), 'utf8')).toContain('term-banner')
    expect(renderMarkdown(CASE_MD.market)).toContain('30 000')
    expect(renderMarkdown(CASE_MD.market)).toContain('SOK')
    expect(renderMarkdown(CASE_MD.occupancy)).toContain('31.01.2026')
    expect(renderMarkdown(SALES_MD)).toContain('1044')
    expect(renderMarkdown(SALES_MD)).toContain('10–15%')
    expect(renderMarkdown(DECK_MD)).toContain('38,5%')
  })

  it('не кладёт PDF, юрлицо клиента и личные контакты', () => {
    for (const path of files(root)) {
      if (!path.endsWith('.md') && !path.endsWith('.ts') && !path.endsWith('.vue')) continue
      const text = readFileSync(path, 'utf8')
      expect(text, path).not.toMatch(/\.pdf/i)
      expect(text, path).not.toMatch(/Паймуков|Мелихов|Залогин|Никулина|Утарбаева/i)
      expect(text, path).not.toMatch(/АО\s*«?Оптима»?|Офисы 21 века|VitaliiPaimukov|nva965050/i)
    }
  })

  it('со страницы чекапа инвестпроекта ведёт на кейс', () => {
    expect(CASE_ROWS.map((item) => item.to)).toEqual([
      '/checkups/invest/ubud',
      '/checkups/invest/vaffel',
      '/checkups/invest/optima-space',
    ])
    expect(CASE_ROWS[2]?.title).toBe('Optima Space')
  })

  it('с главной «Смотреть кейс» открывает страницу кейса', () => {
    const home = readFileSync(resolve(import.meta.dirname, '../../src/components/CheckAndBuy.vue'), 'utf8')
    expect(home).toContain('Смотреть кейс')
    expect(home).toContain('/checkups/invest/optima-space')
    expect(home).not.toContain('Смотреть сайт')
    expect(home).not.toContain('optimaspace.ru')
  })
})
