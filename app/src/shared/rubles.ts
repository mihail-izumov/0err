export type RubleScale = '' | 'тыс' | 'млн' | 'млрд'

export interface CompactRubles {
  num: string
  scale: RubleScale
}

const SCALES: { scale: RubleScale; div: number }[] = [
  { scale: 'млрд', div: 1_000_000_000 },
  { scale: 'млн', div: 1_000_000 },
  { scale: 'тыс', div: 1_000 },
]

function trimNumber(value: number): string {
  const rounded = Math.round(value * 10) / 10
  if (Number.isInteger(rounded)) return String(rounded)
  return rounded.toFixed(1).replace('.', ',')
}

export function bandRubles(center: number, span: number): number {
  const t = Math.min(1, Math.max(0, span))
  return center * (0.5 + t)
}

export function compactRubles(value: number): CompactRubles {
  const abs = Math.abs(value)
  for (const step of SCALES) {
    if (abs >= step.div) return { num: trimNumber(value / step.div), scale: step.scale }
  }
  return { num: trimNumber(value), scale: '' }
}

export const MAX_RUBLES = 1_000_000_000_000

export interface EntryAmount {
  digits: string
  rubles: number
  num: string
  scale: RubleScale
}

/** Цифры поля — рубли, не тысячи. Выше триллиона набор не поднимается. */
export function rubleDigits(raw: string): string {
  let digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 13)
  if (digits && Number(digits) > MAX_RUBLES) digits = String(MAX_RUBLES)
  return digits
}

export function groupDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')
}

export function caretAfterDigits(grouped: string, digitCount: number): number {
  if (digitCount <= 0) return 0
  let seen = 0
  for (let index = 0; index < grouped.length; index += 1) {
    if (/\d/.test(grouped[index] ?? '')) {
      seen += 1
      if (seen === digitCount) return index + 1
    }
  }
  return grouped.length
}

export function entryAmount(raw: string): EntryAmount {
  const digits = rubleDigits(raw)
  const rubles = digits ? Number(digits) : 0
  const face = compactRubles(rubles)
  return { digits, rubles, num: face.num, scale: face.scale }
}

/** «45,7 млрд ₽» или «не указана». */
export function formatSum(rubles: number | null): string {
  if (rubles == null || rubles <= 0) return 'не указана'
  const face = compactRubles(rubles)
  const body = face.scale ? `${face.num} ${face.scale}` : face.num
  return `${body} ₽`
}

export function parseRubles(raw: string): number | null {
  const text = raw.trim().toLowerCase().replace(/[\s\u00a0₽]/g, '')
  if (!text) return null
  let body = text
  let mult = 1
  if (body.endsWith('млрд')) {
    mult = 1_000_000_000
    body = body.slice(0, -4)
  } else if (body.endsWith('млн')) {
    mult = 1_000_000
    body = body.slice(0, -3)
  } else if (body.endsWith('тыс')) {
    mult = 1_000
    body = body.slice(0, -3)
  }
  body = body.replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(body)) return null
  const value = Number(body) * mult
  if (!Number.isFinite(value) || value < 0) return null
  return value
}
