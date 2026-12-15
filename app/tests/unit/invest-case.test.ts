import { readdirSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CASE_IDS, CASE_SCOPE, isCaseId } from '../../src/invest-case/catalog'
import { CASE_MD, DECK_MD, SALES_MD } from '../../src/invest-case/sources'
import { CASE_ROW, CASE_ROWS } from '../../src/invest/catalog'
import { renderMarkdown } from '../../src/presale/parse'

const root = resolve(import.meta.dirname, '../../src/invest-case')

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = resolve(dir, name)
    return statSync(path).isDirectory() ? files(path) : [path]
  })
}

describe('кейс инвестпроекта Убуд', () => {
  it('держит юниты и четыре имени рынка', () => {
    expect(CASE_IDS).toEqual(['units', 'happiness', 'yolo', 'parq', 'serenity'])
    expect(CASE_SCOPE.map((item) => item.title)).toEqual([
      'Цифры юнитов',
      'Happiness',
      'Hey, YOLO',
      'PARQ Family',
      'SERENITY',
    ])
    expect(isCaseId('units')).toBe(true)
    expect(isCaseId('sales')).toBe(false)
  })

  it('в модалках есть таблица юнитов, пакет продаж и нет файла презентации', () => {
    const units = renderMarkdown(CASE_MD.units)
    expect(units).toContain('$145 000')
    expect(units).toContain('12,46%')
    expect(units).toContain('15,31%')
    expect(units).toContain('$2 566,30')
    expect(units).toContain('Farsight')
    expect(renderMarkdown(CASE_MD.happiness)).toContain('$97 200')
    expect(renderMarkdown(CASE_MD.serenity)).toContain('20,3%')
    expect(renderMarkdown(CASE_MD.parq)).toContain('$168 000')
    expect(renderMarkdown(SALES_MD)).toContain('депозит $2 000')
    expect(renderMarkdown(DECK_MD)).toContain('от 12%')
    expect(renderMarkdown(CASE_MD.yolo)).toContain('Hey, YOLO')
  })

  it('не кладёт PDF и не обещает 30%', () => {
    for (const path of files(root)) {
      if (!path.endsWith('.md') && !path.endsWith('.ts') && !path.endsWith('.vue')) continue
      const text = readFileSync(path, 'utf8')
      expect(text, path).not.toMatch(/\.pdf/i)
      expect(text, path).not.toMatch(/доходность\s*30%|30%\s*годов/i)
      expect(text, path).not.toMatch(/nva965050/)
    }
  })

  it('со страницы чекапа инвестпроекта ведёт на кейс', () => {
    expect(CASE_ROW.to).toBe('/checkups/invest/ubud')
    expect(CASE_ROW.title).toBe('Виллы в Убуде')
    expect(CASE_ROWS[1]?.to).toBe('/checkups/invest/vaffel')
  })
})
