import { parseApplyHash, type IntentId } from '../../shared/apply-request'
import type { TrackMarketId } from '../../shared/market-choice'
import { formatSum, MAX_RUBLES } from '../../shared/rubles'

export const MAIL = 'mikhail@gderost.ru'

export const PACK_TITLE = 'Стартовый пакет: 25 000 ₽'
export const PACK_VAT = 'без НДС'
export const PACK_SUMMARY = 'Стартовый пакет: 25 000 ₽ (10 000 + 15 000 ₽, засчитывается в чекап)'

export const PREMISES = [
  'Аренда (ТРЦ / стрит-ритейл)',
  'В собственности',
  'Онлайн / без помещения',
  'Смешанный формат',
] as const

export const CHECKS = [
  'Подтвердить реальную прибыль',
  'Условия аренды и договоры',
  'Зависимость от собственника',
  'Юридические и налоговые риски',
  'Обосновать цену и вычеты для торга',
] as const

export const GOALS = [
  'Вырасти в 1,5 раза',
  'Удвоить (×2)',
  'Вырасти в 3+ раза',
  'Нужен расчет потенциала',
] as const

export const LIMITS = [
  'Всё держится на собственнике',
  'Не хватает трафика и продаж',
  'Не хватает команды / найма',
  'Низкая маржа / высокие расходы',
  'Нужна реновация / инвестиции',
] as const

export const ROLES = [
  'Собственник / Партнер',
  'Покупатель / Инвестор',
  'Представитель / Брокер',
] as const

export const CHANNELS = ['MAX', 'Telegram', 'Звонок'] as const
export type Channel = (typeof CHANNELS)[number]

export const DOCS = [
  {
    title: 'Карта рисков и готовности к сделке',
    text: 'подтвержденная чистая прибыль, реестр «узких мест» и индекс автономности бизнеса.',
  },
  {
    title: 'Светофор для бизнеса',
    text: 'сравнительная финмодель на год и четкие критерии: держать, усилить или продать.',
  },
  {
    title: 'Паспорт цены и аргументов для торга',
    text: 'вилка справедливой цены (запрос / защищаемая / минимальная) и защита от дисконта.',
  },
] as const

export const OFFER = '30 рабочих дней диагностики по 5 направлениям глазами требовательного покупателя. На выходе — архив расчетов и 3 документа для решений:'

export const BENEFIT = 'Далее – оплата чекапа ≈350 000 ₽. Сбор за обработку запроса полностью засчитывается в его стоимость.'

export const BREAKDOWN = [
  { sum: '10 000 ₽', text: 'Обработка запроса: экспресс-разбор вводных данных и подготовка персональной Заявки-плана работ.' },
  { sum: '15 000 ₽', text: 'Организационная сессия (60 мин.): встреча с ведущим аналитиком, фиксация гипотез и финальное согласование Заявки.' },
] as const

/** Число с точкой или запятой — миллионы (`70.1` → 70,1 млн ₽). Целое — рубли. */
export function parseQueryAmount(raw: string | null | undefined): number | null {
  if (!raw) return null
  const text = raw.trim().replace(/[\s\u00a0]/g, '').replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(text)) return null
  const value = Number(text)
  if (!Number.isFinite(value) || value <= 0) return null
  const rubles = text.includes('.') ? Math.round(value * 1_000_000) : Math.round(value)
  if (rubles <= 0 || rubles > MAX_RUBLES) return null
  return rubles
}

export function readRequest(
  hash: string,
  mode?: string | null,
  amount?: string | null,
): { intent: IntentId | ''; rubles: number | null; niche: TrackMarketId | '' } {
  const parsed = parseApplyHash(hash)
  const intent = mode === 'sell' || mode === 'buy' || mode === 'boost' ? mode : parsed.intent
  const fromAmount = parseQueryAmount(amount)
  const rubles = amount ? (fromAmount ?? parsed.rubles) : parsed.rubles
  return { intent, rubles, niche: parsed.niche }
}

export const DEALS = [
  { id: 'sell', name: 'Продать бизнес' },
  { id: 'buy', name: 'Купить бизнес' },
  { id: 'boost', name: 'Усилить бизнес' },
] as const

export function dealName(intent: IntentId | ''): string {
  return DEALS.find((item) => item.id === intent)?.name ?? ''
}

export function priceFace(rubles: number | null): string {
  return rubles ? formatSum(rubles) : 'уточнить цифру'
}

export function priceLabel(): string {
  return 'Цель'
}

export function stepTitle(intent: IntentId | ''): string {
  if (intent === 'buy') return 'Параметры актива для проверки перед покупкой'
  if (intent === 'boost') return 'Точки роста и текущие показатели бизнеса'
  return 'Параметры актива для подготовки к продаже'
}

export interface SummaryInput {
  intent: IntentId | ''
  rubles: number | null
  format: string
  premises: string
  checks: readonly string[]
  link: string
  goal: string
  limits: readonly string[]
  growthLink: string
}

export function summaryItems(input: SummaryInput): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = []
  const name = dealName(input.intent)
  if (name) rows.push({ label: 'Запрос', value: name })
  if (name || input.rubles) rows.push({ label: priceLabel(), value: priceFace(input.rubles) })
  if (input.format) rows.push({ label: 'Рынок', value: input.format })
  if (input.intent === 'boost') {
    if (input.goal) rows.push({ label: 'Цель на 12 месяцев', value: input.goal })
    if (input.limits.length) rows.push({ label: 'Ограничители', value: input.limits.join(' · ') })
    if (input.growthLink.trim()) rows.push({ label: 'Ссылка', value: input.growthLink.trim() })
  } else {
    if (input.premises) rows.push({ label: 'Помещение', value: input.premises })
    if (input.checks.length) rows.push({ label: 'Приоритеты', value: input.checks.join(' · ') })
    if (input.link.trim()) rows.push({ label: 'Ссылка', value: input.link.trim() })
  }
  rows.push({ label: 'Пакет', value: PACK_SUMMARY })
  return rows
}

export function phoneDigits(raw: string): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('8')) digits = `7${digits.slice(1)}`
  if (digits.startsWith('7')) digits = digits.slice(1)
  return digits.slice(0, 10)
}

export function formatPhone(raw: string): string {
  const digits = phoneDigits(raw)
  if (!digits) return ''
  const area = digits.slice(0, 3)
  const mid = digits.slice(3, 6)
  const pair = digits.slice(6, 8)
  const last = digits.slice(8, 10)
  let out = '+7'
  if (area) out += ` (${area}`
  if (area.length === 3) out += ')'
  if (mid) out += ` ${mid}`
  if (pair) out += `-${pair}`
  if (last) out += `-${last}`
  return out
}

/** Только цифры, не больше 12 — длина ИНН юрлица или физлица / ИП. */
export function innDigits(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 12)
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim())
}

function innCheckDigit(digits: number[], coeffs: number[]): number {
  let sum = 0
  for (let i = 0; i < coeffs.length; i++) sum += coeffs[i]! * digits[i]!
  let n = sum % 11
  if (n > 9) n %= 10
  return n
}

/** ИНН юрлица (10) или физлица / ИП (12) с контрольными цифрами. */
export function isInnValid(raw: string): boolean {
  const digits = innDigits(raw).split('').map((ch) => Number(ch))
  if (digits.length === 10) {
    const n = innCheckDigit(digits, [2, 4, 10, 3, 5, 9, 4, 6, 8])
    return n === digits[9]
  }
  if (digits.length === 12) {
    const n10 = innCheckDigit(digits, [7, 2, 4, 10, 3, 5, 9, 4, 6, 8])
    if (n10 !== digits[10]) return false
    const n11 = innCheckDigit(digits, [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8])
    return n11 === digits[11]
  }
  return false
}

export function contactError(input: {
  name: string
  role: string
  phone: string
  email: string
  inn: string
  consent: boolean
  intent: IntentId | ''
}): string {
  if (!input.name.trim()) return 'Напишите, как к вам обращаться.'
  if (!input.role) return 'Выберите роль в сделке.'
  if (phoneDigits(input.phone).length !== 10) return 'Укажите телефон полностью: 10 цифр после +7.'
  const email = input.email.trim()
  if (!email) return 'Укажите e-mail.'
  if (!isEmail(email)) return 'Введите корректный e-mail.'
  const inn = innDigits(input.inn)
  if (input.intent === 'sell') {
    if (!inn) return 'При продаже укажите ИНН.'
    if (!isInnValid(inn)) return 'ИНН: 10 цифр для юрлица или 12 для физлица и ИП.'
  } else if (inn && !isInnValid(inn)) {
    return 'ИНН: 10 цифр для юрлица или 12 для физлица и ИП.'
  }
  if (!input.consent) return 'Нужно согласие с условиями и обработкой данных.'
  return ''
}

export function letterHref(rows: { label: string; value: string }[], extra: { label: string; value: string }[]): string {
  const body = [...rows, ...extra].map((row) => `${row.label}: ${row.value}`).join('\n')
  return `mailto:${MAIL}?subject=${encodeURIComponent('Запрос на предпродажный чекап')}&body=${encodeURIComponent(body)}`
}
