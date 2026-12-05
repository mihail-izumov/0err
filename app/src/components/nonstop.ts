import type { CounterItem, WeekRow } from '../data/runscaleCounters'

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

export function formatInt(n: number): string {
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

export const MONTH_RU: Record<string, string> = {
  jan: 'Январь', feb: 'Февраль', mar: 'Март', apr: 'Апрель', may: 'Май', jun: 'Июнь',
  jul: 'Июль', aug: 'Август', sep: 'Сентябрь', oct: 'Октябрь', nov: 'Ноябрь', dec: 'Декабрь',
}

const MONTH_IDS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

function utcDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, (m ?? 1) - 1, d))
}

function isoOf(d: Date): string {
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return `${d.getUTCFullYear()}-${m}-${day}`
}

function addDays(d: Date, n: number): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + n))
}

function mondayOf(d: Date): Date {
  return addDays(d, 1 - (d.getUTCDay() || 7))
}

function weekOf(monday: Date): WeekRow {
  const thu = addDays(monday, 3)
  const year = thu.getUTCFullYear()
  const week1 = mondayOf(new Date(Date.UTC(year, 0, 4)))
  const w = Math.round((monday.getTime() - week1.getTime()) / 86400000 / 7) + 1
  return {
    week: `${year}-W${String(w).padStart(2, '0')}`,
    month: MONTH_IDS[thu.getUTCMonth()] ?? 'jan',
    from: isoOf(monday),
    n: 0,
  }
}

/** Окно Ультры: последние три месяца, одна ось на чекапы и разборы. */
export function weekSpine(checkups: readonly WeekRow[], reviews: readonly WeekRow[]): WeekRow[] {
  const rows = [...checkups, ...reviews]
  if (!rows.length) return []
  const latest = rows.reduce((a, r) => (r.from > a ? r.from : a), rows[0].from)
  const endMon = mondayOf(utcDate(latest))
  const endThu = addDays(endMon, 3)
  const start = new Date(Date.UTC(endThu.getUTCFullYear(), endThu.getUTCMonth() - 2, 1))
  let mon = mondayOf(start)
  if (addDays(mon, 3).getTime() < start.getTime()) mon = addDays(mon, 7)
  const out: WeekRow[] = []
  while (mon.getTime() <= endMon.getTime()) {
    out.push(weekOf(mon))
    mon = addDays(mon, 7)
  }
  return out
}

export function alignWeeks(spine: readonly WeekRow[], rows: readonly WeekRow[]): WeekRow[] {
  const by = new Map(rows.map((r) => [r.week, r.n]))
  return spine.map((r) => ({ ...r, n: by.get(r.week) || 0 }))
}

export const CHART_H = 84
const PAD_L = 20
const PAD_R = 16
const PAD_Y = 10
const AXIS_FONT = 9
export const SCORE_TOP = 20
export const SCORE_TICKS = [0, 5, 10]
const SCORE_LABELS_MAX = 8

export function yAt(v: number, max = 10, top = PAD_Y): number {
  return CHART_H - PAD_Y - (v / max) * (CHART_H - PAD_Y - top)
}

function xAt(i: number, n: number, w: number): number {
  return n <= 1 ? (PAD_L + w - PAD_R) / 2 : PAD_L + (i * (w - PAD_L - PAD_R)) / (n - 1)
}

function labelStep(n: number, span: number, chars: number): number {
  if (n <= 1 || span <= 0) return 1
  const need = chars * AXIS_FONT * 0.6 + 6
  return Math.max(1, Math.ceil(need / (span / (n - 1))))
}

export interface LineChart {
  n: number
  points: string
  trend: string
  dots: { cx: number; cy: number; key: number }[]
  grid: number[]
}

export function lineChart(values: readonly number[], max: number, w: number): LineChart {
  const n = values.length
  const ma = values.map((_, i) => {
    const from = Math.max(0, i - 2)
    let s = 0
    let k = 0
    for (let j = from; j <= i; j += 1) {
      s += values[j] ?? 0
      k += 1
    }
    return s / k
  })
  return {
    n,
    points: values.map((v, i) => `${xAt(i, n, w)},${yAt(v, max)}`).join(' '),
    trend: ma.map((v, i) => `${xAt(i, n, w)},${yAt(v, max)}`).join(' '),
    dots: values.map((v, i) => ({ cx: xAt(i, n, w), cy: yAt(v, max), key: i })),
    grid: values.map((_, i) => xAt(i, n, w)),
  }
}

export function weekMarks(rows: readonly WeekRow[], w: number): { key: string; x: number; label: string }[] {
  const n = rows.length
  const step = labelStep(n, w - PAD_L - PAD_R, 5)
  return rows
    .map((r, i) => ({ key: r.week, x: xAt(i, n, w), label: `${r.from.slice(8, 10)}.${r.from.slice(5, 7)}`, i }))
    .filter((m) => (n - 1 - m.i) % step === 0)
    .map(({ key, x, label }) => ({ key, x, label }))
}

export interface ScoreChart {
  n: number
  points: string
  trend: string
  dots: { cx: number; cy: number; v: number; key: number; label: boolean }[]
  days: { d: number; x: number }[]
  last: string
}

export function scoreChart(values: readonly number[], dates: readonly string[] | undefined, w: number): ScoreChart {
  const dated = dates && dates.length === values.length ? dates : null
  const n = values.length
  const iso = dated?.[0] ?? ''
  const dim = iso ? new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)), 0).getDate() : n
  const span = w - PAD_L - PAD_R
  const x = (i: number) => (dated
    ? PAD_L + ((Number(dated[i]?.slice(8, 10)) - 1) * span) / Math.max(dim - 1, 1)
    : xAt(i, n, w))
  const tick = (v: number) => yAt(v, 10, SCORE_TOP)
  const ma = values.map((_, i) => {
    const part = values.slice(Math.max(0, i - 2), i + 1)
    return part.reduce((a, v) => a + v, 0) / part.length
  })
  const days = dated ? [1, 8, 15, 22, 29].filter((d) => d <= dim) : []
  const shown = new Set<number>()
  if (n <= SCORE_LABELS_MAX) {
    let edge = Infinity
    for (let i = n - 1; i >= 0; i -= 1) {
      if (edge - x(i) >= AXIS_FONT * 0.6 * 3 + 4) {
        shown.add(i)
        edge = x(i)
      }
    }
  }
  const lastIso = dated?.[n - 1]
  return {
    n,
    points: values.map((v, i) => `${x(i)},${tick(v)}`).join(' '),
    trend: ma.map((v, i) => `${x(i)},${tick(v)}`).join(' '),
    dots: values.map((v, i) => ({ cx: x(i), cy: tick(v), v, key: i, label: shown.has(i) })),
    days: days.map((d) => ({ d, x: PAD_L + ((d - 1) * span) / Math.max(dim - 1, 1) })),
    last: lastIso ? `${lastIso.slice(8, 10)}.${lastIso.slice(5, 7)}` : '',
  }
}

export function scoreNow(values: readonly number[]): number | null {
  if (!values.length) return null
  return Math.round(values[values.length - 1] * 10) / 10
}

export function oneDecimal(v: number | null): string {
  return v === null ? '' : String(v).replace('.', ',')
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
