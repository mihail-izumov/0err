import { describe, expect, it } from 'vitest'
import { checkupNav, isBareDoc, loadPage } from '../../src/content/pages'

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
  })

  it('считает отдельные страницы страницами без бокового меню', () => {
    expect(isBareDoc('/how-it-works')).toBe(true)
    expect(isBareDoc('/checkups/deep')).toBe(true)
    expect(isBareDoc('/checkups/invest')).toBe(true)
    expect(isBareDoc('/checkup/deep')).toBe(false)
    expect(isBareDoc('/checkup/invest')).toBe(false)
    expect(isBareDoc('/checkup/roadmap')).toBe(false)
    expect(isBareDoc('/checkup/prep/overview')).toBe(false)
  })

  it('открывает бывший обзор чекапа по адресу how-it-works', () => {
    expect(loadPage('how-it-works')?.title).toBe('Чекапы Честной цифры')
    expect(loadPage('checkup/overview')).toBeNull()
  })

  it('держит глубокий чекап и чекап инвестпроекта', () => {
    expect(loadPage('checkup/deep')?.title).toBe('Процедура глубокого чекапа')
    expect(loadPage('checkup/invest')?.title).toContain('бизнес и инвесторов')
  })
})
