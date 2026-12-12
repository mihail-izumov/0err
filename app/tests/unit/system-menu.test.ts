import { describe, expect, it } from 'vitest'
import { systemProducts } from '../../src/content/system'
import { loopArt } from '../../src/components/system/loop'

describe('меню «Вся система»', () => {
  it('держит пять продуктов без Честной цифры и Актива', () => {
    expect(systemProducts.map((item) => item.title)).toEqual([
      'Ранскеил Трек',
      'Ранскеил Фокус',
      'Ранскеил Ультра',
      'Ранскеил Фан',
      'Багфикс',
    ])
    expect(systemProducts.find((item) => item.id === 'track')?.href).toBe('https://track.runscale.ru/')
    expect(systemProducts.find((item) => item.id === 'focus')?.href).toBe('https://ultra.runscale.ru/?product=focus')
    expect(systemProducts.find((item) => item.id === 'ultra')?.href).toBe('https://ultra.runscale.ru/?product=ultra')
    expect(systemProducts.find((item) => item.id === 'fun')?.href).toBe('https://fun.runscale.ru/')
    expect(systemProducts.find((item) => item.id === 'bugfix')?.href).toBe('https://x.gderost.ru/bugfix/')
    expect(systemProducts.every((item) => item.external)).toBe(true)
  })

  it('рисует петли Трека, Фокуса и Ультры', () => {
    for (const kind of ['track', 'focus', 'ultra'] as const) {
      const art = loopArt(kind)
      expect(art.d.startsWith('M')).toBe(true)
      expect(art.planeD.startsWith('M')).toBe(true)
      expect(art.viewBox.split(' ')).toHaveLength(4)
      expect(art.dashed).toBe(kind === 'track')
    }
  })
})
