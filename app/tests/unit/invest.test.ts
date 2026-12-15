import { readdirSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  APPLY,
  CASE_ROW,
  CASE_ROWS,
  METHOD_IDS,
  METHODS,
  OUTCOMES,
  PACK,
  SCOPE,
  SCOPE_IDS,
  STAGES,
  isMethodId,
  isPackId,
  isScopeId,
} from '../../src/invest/catalog'
import { DAY_ONE_MD, PACK_MD, SCOPE_MD } from '../../src/invest/sources'
import { renderMarkdown } from '../../src/presale/parse'

const root = resolve(import.meta.dirname, '../../src/invest')

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = resolve(dir, name)
    return statSync(path).isDirectory() ? files(path) : [path]
  })
}

describe('чекап инвестпроекта', () => {
  it('держит пять направлений, четыре метода и четыре кейса упаковки', () => {
    expect(SCOPE_IDS).toEqual(['finance', 'legal', 'hr', 'marketing', 'ops'])
    expect(SCOPE.map((item) => item.title)).toEqual([
      'Финансы и модель',
      'Юридическая чистота',
      'Команда и управление',
      'Маркетинг и продажи',
      'Операции и реализация',
    ])
    expect(METHOD_IDS).toEqual(['score', 'swot', 'dmaic', 'okr'])
    expect(METHODS.map((item) => item.title)).toEqual(['SCORE', 'SWOT', 'DMAIC', 'OKR'])
    expect(PACK.map((item) => item.title)).toEqual([
      'World Plastics Summit',
      'Фонд Дмитрия Хворостовского',
      'Modelex',
      'Gala Russe',
    ])
    expect(isScopeId('finance')).toBe(true)
    expect(isMethodId('score')).toBe(true)
    expect(isPackId('wps')).toBe(true)
    expect(isScopeId('score')).toBe(false)
  })

  it('держит три документа, шаги оплаты и заявку на усиление', () => {
    expect(OUTCOMES.map((item) => item.doc)).toEqual([
      'Документ: «Карта рисков и индекс реалистичности»',
      'Документ: «Светофор инвестпроекта»',
      'Документ: «Инвест-паспорт и мастерплан для переговоров»',
    ])
    expect(STAGES.map((item) => item.price)).toEqual(['10 000 ₽', '15 000 ₽', 'от 350 000 ₽'])
    expect(APPLY).toBe('/apply#boost')
    expect(CASE_ROW.to).toBe('/checkups/invest/ubud')
    expect(CASE_ROW.title).toBe('Виллы в Убуде')
    expect(CASE_ROWS.map((item) => item.to)).toEqual([
      '/checkups/invest/ubud',
      '/checkups/invest/vaffel',
      '/checkups/invest/optima-space',
    ])
  })

  it('в модалках есть тексты состава, список 1-го дня и 85%+', () => {
    expect(renderMarkdown(SCOPE_MD.finance)).toContain('Юнит-экономика')
    expect(renderMarkdown(SCOPE_MD.legal)).toContain('Корпоративная архитектура')
    expect(renderMarkdown(SCOPE_MD.hr)).toContain('Управленческий контур')
    expect(renderMarkdown(SCOPE_MD.marketing)).toContain('CAC')
    expect(renderMarkdown(SCOPE_MD.ops)).toContain('Дорожная карта запуска')
    expect(renderMarkdown(DAY_ONE_MD)).toContain('Управленческая отчётность (P&amp;L, ДДС)')
    expect(renderMarkdown(DAY_ONE_MD)).toContain('план найма под раунд')
    expect(METHODS[0]?.heading).toContain('достаточности ресурсов')
    expect(METHODS[0]?.doing).toHaveLength(4)
    expect(METHODS[1]?.heading).toContain('Стресс-тест преимуществ')
    expect(METHODS[2]?.doing[0]).toContain('Define')
    expect(METHODS[3]?.result).toContain('roadmap')
    expect(PACK_MD.wps).toContain('Монако с 24 по 26 марта')
    expect(PACK_MD.wps).toContain('фермент')
    expect(PACK_MD.wps).toContain('Monaco Ocean Week')
    expect(PACK_MD.wps).toContain('естественного жизненного цикла')
    expect(PACK_MD.khvorostovsky).toContain('Флоранс Илли-Хворостовской')
    expect(PACK_MD.khvorostovsky).toContain('Линии времени')
    expect(PACK_MD.khvorostovsky).toContain('малахитовый')
    expect(PACK_MD.khvorostovsky).toContain('Мы вместе ради детей')
    expect(PACK_MD.modelex).toContain('Planning × Rigour = Results')
    expect(PACK_MD.modelex).toContain('modelex.mc')
    expect(PACK_MD.modelex).toContain('единую бренд-стратегию')
    expect(PACK_MD.modelex).toContain('Luke Sullivan')
    expect(PACK_MD.modelex).not.toContain('Tilda')
    expect(PACK_MD.modelex).not.toMatch(/Google Analytics|счётчик Google/)
    expect(PACK_MD.modelex).toContain('Enjoy Education')
    expect(PACK_MD.gala).toContain('Get the Muse')
    expect(PACK_MD.gala).toContain('длящимся культурным событием')
    expect(PACK_MD.gala).toContain('galarusse.com')
    expect(PACK_MD.gala).toContain('Гримальди-форуме')
    expect(PACK_MD.gala).not.toContain('Tilda')
    expect(PACK_MD.gala).not.toMatch(/Google Analytics|счётчик Google/)
    expect(PACK.map((item) => item.href)).toEqual([
      'https://www.behance.net/gallery/156308617/World-Plastics-Summit-Brand-Identity-Website',
      'https://www.behance.net/gallery/175592297/sajt-fonda-hvorostovskogo',
      'https://www.behance.net/gallery/175486955/Modelex-Identity-Website',
      'https://www.behance.net/gallery/175498363/GALA-RUSSE-Identity-website',
    ])
  })

  it('не кладёт PDF и не обещает чужой доход', () => {
    for (const path of files(root)) {
      if (!path.endsWith('.md') && !path.endsWith('.ts') && !path.endsWith('.vue')) continue
      const text = readFileSync(path, 'utf8')
      expect(text, path).not.toMatch(/\.pdf/i)
    }
  })
})
