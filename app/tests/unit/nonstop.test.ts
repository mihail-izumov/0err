import { describe, expect, it } from 'vitest'
import { nonstopFaces } from '../../src/components/nonstop'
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
