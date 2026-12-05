import { describe, expect, it } from 'vitest'
import { checkupNav, checkupPanel, isBareDoc, isPanelHere, loadPage } from '../../src/content/pages'

describe('меню чекапа', () => {
  const links = checkupNav.flatMap((group) => group.items.map((item) => item.to))

  it('не держит обзор, глубокий чекап и чекап инвестпроекта', () => {
    expect(links).not.toContain('/checkup/overview')
    expect(links).not.toContain('/how-it-works')
    expect(links).not.toContain('/checkup/deep')
    expect(links).not.toContain('/checkup/invest')
    expect(links).not.toContain('/checkups/deep')
    expect(links).not.toContain('/checkups/invest')
    expect(links).toEqual([
      '/checkup/roadmap',
      '/checkup/pay-as-you-go',
      '/checkup/checklist',
    ])
    expect(checkupNav[0]?.items.map((item) => item.text)).toEqual([
      'Карта чекапа',
      'Гарантии',
      'Быстрый старт',
    ])
  })

  it('в панели ставит подготовку на место оплаты, а гарантии — вниз', () => {
    expect(checkupPanel.map((item) => item.text)).toEqual([
      'Карта чекапа',
      'Подготовка к чекапу',
      'Быстрый старт',
      'Гарантии',
    ])
    expect(checkupPanel.map((item) => item.to)).toEqual([
      '/checkup/roadmap',
      '/checkup/prep/overview',
      '/checkup/checklist',
      '/checkup/pay-as-you-go',
    ])
    expect(checkupPanel.at(-1)?.apart).toBe(true)
    expect(isPanelHere('/checkup/prep/04-checkup-for-data-driven-decisions', checkupPanel[1]!)).toBe(true)
    expect(isPanelHere('/checkup/pay-as-you-go', checkupPanel[3]!)).toBe(true)
    expect(isPanelHere('/checkup/roadmap', checkupPanel[3]!)).toBe(false)
  })

  it('считает отдельные страницы страницами без бокового меню', () => {
    expect(isBareDoc('/how-it-works')).toBe(true)
    expect(isBareDoc('/checkups/deep')).toBe(true)
    expect(isBareDoc('/checkups/invest')).toBe(true)
    expect(isBareDoc('/checkup/deep')).toBe(false)
    expect(isBareDoc('/checkup/invest')).toBe(false)
    expect(isBareDoc('/checkup/roadmap')).toBe(true)
    expect(isBareDoc('/checkup/pay-as-you-go')).toBe(true)
    expect(isBareDoc('/checkup/checklist')).toBe(true)
    expect(isBareDoc('/checkup/prep/overview')).toBe(false)
  })

  it('открывает бывший обзор чекапа по адресу how-it-works', () => {
    expect(loadPage('how-it-works')?.title).toBe('Чекапы Честной цифры')
    expect(loadPage('checkup/overview')).toBeNull()
  })

  it('держит глубокий чекап и чекап инвестпроекта', () => {
    const deep = loadPage('checkup/deep')
    const html = deep?.blocks.map((block) => (block.kind === 'html' ? block.html : block.name)).join('\n') ?? ''
    const how = loadPage('how-it-works')
    const howHtml = how?.blocks.map((block) => (block.kind === 'html' ? block.html : block.name)).join('\n') ?? ''
    expect(deep?.title).toBe('Процедура глубокого чекапа')
    expect(html).toContain('От ₽650,000')
    expect(html).toContain('Глубокий чекап эффективности')
    expect(html).toContain('Системный подход шаг за шагом')
    expect(html.indexOf('Пройти Чекап')).toBeGreaterThan(html.indexOf('Системный подход шаг за шагом'))
    expect(html).not.toContain('план DMAIC')
    expect(html).not.toContain('Не ещё один отчёт')
    expect(html).toContain('CheckupHowWorks')
    expect(html).toContain('DeepProcedure')
    expect(howHtml).not.toContain('От ₽650,000')
    expect(howHtml).not.toContain('CheckupHowWorks')
    expect(howHtml).not.toContain('signal-badge')
    expect(howHtml).not.toContain('на технологии')
    expect(howHtml).toContain('Разбираем бизнес по 10 направлениям')
    expect(loadPage('checkup/invest')?.title).toContain('бизнес и инвесторов')
  })

  it('быстрый старт показывает план первого дня', () => {
    const page = loadPage('checkup/checklist')
    const html = page?.blocks.map((block) => (block.kind === 'html' ? block.html : '')).join('') ?? ''
    expect(page?.title).toBe('Как мы запускаем чекап')
    expect(html).toContain('установочную сессию 90 минут')
    expect(html).not.toContain('5-дневный')
  })
})
