import { describe, expect, it } from 'vitest'
import { checkupNav, isBareDoc, loadPage } from '../../src/content/pages'

describe('меню чекапа', () => {
  const links = checkupNav.flatMap((group) => group.items.map((item) => item.to))

  it('не держит обзор, глубокий чекап и чекап инвестпроекта', () => {
    expect(links).not.toContain('/checkup/overview')
    expect(links).not.toContain('/how-it-works')
    expect(links).not.toContain('/checkup/deep')
    expect(links).not.toContain('/checkup/invest')
    expect(links).toEqual([
      '/checkup/roadmap',
      '/checkup/pay-as-you-go',
      '/checkup/checklist',
    ])
  })

  it('считает отдельные страницы страницами без бокового меню', () => {
    expect(isBareDoc('/how-it-works')).toBe(true)
    expect(isBareDoc('/checkup/deep')).toBe(true)
    expect(isBareDoc('/checkup/invest')).toBe(true)
    expect(isBareDoc('/checkup/roadmap')).toBe(false)
    expect(isBareDoc('/checkup/prep/overview')).toBe(false)
  })

  it('открывает бывший обзор чекапа по адресу how-it-works', () => {
    expect(loadPage('how-it-works')?.title).toBe('Чекапы Модуля Роста®')
    expect(loadPage('checkup/overview')).toBeNull()
  })
})
