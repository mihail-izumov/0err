import { describe, expect, it } from 'vitest'
import source from '../../src/content/deep-procedure.md?raw'
import { parseProcedure } from '../../src/content/procedure'

describe('процедура глубокого чекапа', () => {
  const doc = parseProcedure(source)

  it('делит текст на десять разделов и дни', () => {
    expect(doc.title).toBe('Процедура глубокого чекапа')
    expect(doc.groups.map((group) => group.title)).toEqual([
      '10 разделов аналитики, которые полностью описывают действующий бизнес.',
      'Глубокий чекап за 15 рабочих дней',
    ])
    expect(doc.groups[0]?.items).toHaveLength(10)
    expect(doc.groups[0]?.items[0]?.title).toBe('1. Финансовая диагностика')
    expect(doc.groups[0]?.items[9]?.title).toBe('10. Контроль качества')
    expect(doc.groups[1]?.items.map((item) => item.title)).toEqual([
      'День 1–5',
      'День 6-8',
      'День 9–12',
      'День 13-14',
      'День 15',
      'Дальнейшие шаги',
    ])
  })

  it('оставляет диагностику и кнопку внутри пунктов', () => {
    expect(doc.groups[1]?.items[0]?.body).toContain('### Диагностика')
    expect(doc.groups[1]?.items[0]?.body).toContain('Диагностический отчет')
    expect(doc.groups[1]?.items.at(-1)?.body).toContain('Пройти Чекап')
    expect(doc.groups.flatMap((group) => group.items).map((item) => item.id)).toEqual(
      Array.from({ length: 16 }, (_, index) => `p-${index + 1}`),
    )
  })
})
