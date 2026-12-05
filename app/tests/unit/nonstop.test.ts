import { describe, expect, it } from 'vitest'
import { alignWeeks, nonstopFaces, scoreChart, scoreNow, weekSpine } from '../../src/components/nonstop'
import type { CounterItem } from '../../src/data/runscaleCounters'

const items: CounterItem[] = [
  { key: 'checkups', title: 'Чекапы', forms: ['чекап', 'чекапа', 'чекапов'], value: 174 },
  { key: 'signals', title: 'Сигналы', forms: ['сигнал', 'сигнала', 'сигналов'], value: 393 },
  { key: 'reviews', title: 'Разборы', forms: ['разбор', 'разбора', 'разборов'], value: 36 },
  { key: 'tasks', title: 'Задачи', forms: ['задача', 'задачи', 'задач'], value: 532 },
]

describe('плитки чекапов нон-стоп', () => {
  it('слева чекапы крупно и сигналы строкой, справа разборы и задачи', () => {
    const faces = nonstopFaces(items)
    expect(faces?.checkups).toEqual({ title: 'Чекапы', value: '174', footValue: '393', footWord: 'сигнала' })
    expect(faces?.reviews).toEqual({ title: 'Разборы', value: '36', footValue: '532', footWord: 'задачи' })
  })

  it('без одного счётчика блок не собирается', () => {
    expect(nonstopFaces(items.filter((item) => item.key !== 'signals'))).toBeNull()
  })
})

describe('ряды разворота', () => {
  it('неделя без чекапа остаётся нулём на общей оси', () => {
    const checkups = [{ week: '2026-W49', month: 'dec', from: '2026-11-30', n: 4 }]
    const reviews = [{ week: '2026-W50', month: 'dec', from: '2026-12-07', n: 2 }]
    const spine = weekSpine(checkups, reviews)
    const aligned = alignWeeks(spine, checkups)
    const last = aligned[aligned.length - 1]
    expect(last?.from).toBe('2026-12-07')
    expect(last?.n).toBe(0)
    expect(aligned.some((row) => row.n === 4)).toBe(true)
  })

  it('оценка стоит в свой день, последняя — правый край', () => {
    const chart = scoreChart([8, 4.5], ['2026-12-01', '2026-12-04'], 280)
    expect(chart.last).toBe('04.12')
    expect(chart.dots[1]?.cx).toBeGreaterThan(chart.dots[0]?.cx ?? 0)
    expect(scoreNow([8, 4.5])).toBe(4.5)
  })
})
