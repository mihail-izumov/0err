import { describe, expect, it } from 'vitest'
import { systemProducts } from '../../src/content/system'
import { loopArt } from '../../src/components/system/loop'

describe('меню «Вся система»', () => {
  it('держит шесть продуктов без Честной цифры и Актива', () => {
    expect(systemProducts.map((item) => item.title)).toEqual([
      'Ранскеил Трек',
      'Ранскеил Фокус',
      'Ранскеил Ультра',
      'Ранскеил Фан',
      'Багфикс',
      'Модуль Роста',
    ])
    expect(systemProducts.find((item) => item.id === 'track')?.href).toBe('https://track.runscale.ru/')
    expect(systemProducts.find((item) => item.id === 'focus')?.href).toBe('https://ultra.runscale.ru/?product=focus')
    expect(systemProducts.find((item) => item.id === 'focus')?.tags).toEqual(['Багфикс 24/7', 'Тест-драйв'])
    expect(systemProducts.find((item) => item.id === 'ultra')?.href).toBe('https://ultra.runscale.ru/?product=ultra')
    expect(systemProducts.find((item) => item.id === 'ultra')?.tags).toEqual([
      'Точные прогнозы',
      'Контроль рисков',
    ])
    expect(systemProducts.find((item) => item.id === 'fun')?.href).toBe('https://fun.runscale.ru/')
    expect(systemProducts.find((item) => item.id === 'fun')?.tags).toEqual([
      'От автомата до парка',
      'Без ручного управления',
    ])
    expect(systemProducts.find((item) => item.id === 'bugfix')?.href).toBe('https://x.gderost.ru/bugfix/')
    const modul = systemProducts.find((item) => item.id === 'modul')
    expect(modul?.href).toBe('https://gderost.ru/systems/modular.html')
    expect(modul?.lead).toBe('От решения до работающей системы.')
    expect(modul?.tags).toEqual(['Одна команда', 'Полный цикл', 'Запуск 59 дн.'])
    expect(modul?.invert).toBe(true)
    expect(modul?.art).toBe('modul')
    expect(systemProducts.filter((item) => item.id !== 'modul').every((item) => !item.invert)).toBe(true)
    expect(systemProducts.every((item) => item.external)).toBe(true)
  })

  it('рисует петли Трека и Фокуса', () => {
    for (const kind of ['track', 'focus'] as const) {
      const art = loopArt(kind)
      expect(art.d.startsWith('M')).toBe(true)
      expect(art.planeD.startsWith('M')).toBe(true)
      expect(art.viewBox.split(' ')).toHaveLength(4)
      expect(art.dashed).toBe(kind === 'track')
    }
  })
})
