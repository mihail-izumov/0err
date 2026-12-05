import type { CounterItem } from '../data/runscaleCounters'

export interface TileFace {
  title: string
  value: string
  footValue: string
  footWord: string
}

function pluralRu(n: number, one: string, few: string, many: string): string {
  const v = Math.abs(Math.round(n))
  const d10 = v % 10
  const d100 = v % 100
  if (d10 === 1 && d100 !== 11) return one
  if (d10 >= 2 && d10 <= 4 && (d100 < 12 || d100 > 14)) return few
  return many
}

function formatInt(n: number): string {
  return Math.round(n).toLocaleString('ru-RU').replace(/\s/g, '\u00a0')
}

function face(title: CounterItem, foot: CounterItem): TileFace {
  return {
    title: title.title,
    value: formatInt(title.value),
    footValue: formatInt(foot.value),
    footWord: pluralRu(foot.value, ...foot.forms),
  }
}

/** Левая плитка — чекапы крупно, сигналы строкой. На Ультре наоборот. */
export function nonstopFaces(items: readonly CounterItem[]): { checkups: TileFace; reviews: TileFace } | null {
  const byKey = (key: string) => items.find((item) => item.key === key)
  const checkups = byKey('checkups')
  const signals = byKey('signals')
  const reviews = byKey('reviews')
  const tasks = byKey('tasks')
  if (!checkups || !signals || !reviews || !tasks) return null
  return {
    checkups: face(checkups, signals),
    reviews: face(reviews, tasks),
  }
}
