import { parseApplyHash, type IntentId } from '../../shared/apply-request'
import type { TrackMarketId } from '../../shared/market-choice'
import { formatSum, MAX_RUBLES } from '../../shared/rubles'

export const MAIL = 'mikhail@gderost.ru'

export const PACK_TITLE = '10 000 ₽'
export const PACK_VAT = 'Без НДС'
export const PACK_SUBTITLE = 'Сбор за телемост 30 мин. · 100% в зачёт чекапа'
export const PACK_SUMMARY =
  '10 000 ₽ (телемост 30 мин. + чек-лист первичных данных; 10 000 + 15 000 ₽ засчитываются в чекап от 350 000 ₽)'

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

export const PAYMENT_METHODS = [
  { id: 'card', label: 'Картой онлайн' },
  { id: 'invoice', label: 'Счёт для юрлица или ИП' },
] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]['id']

export interface ScenarioDoc {
  title: string
  text: string
}

export interface ScenarioCopy {
  offer: string
  docs: readonly ScenarioDoc[]
  taskPlaceholder: string
  linkPlaceholder: string
}

export const SCENARIO_CONTENT: Record<IntentId, ScenarioCopy> = {
  sell: {
    offer:
      '30 рабочих дней разбора по 5 направлениям глазами требовательного покупателя. На выходе — архив расчетов и 3 документа для сделки:',
    docs: [
      {
        title: 'Правда о цифрах и готовности к сделке',
        text: 'подтвержденная чистая прибыль, реестр «узких мест» и индекс автономности бизнеса.',
      },
      {
        title: 'Что мешает сделке (Светофор)',
        text: 'сравнительная финмодель на год и четкие критерии: держать, усилить или продавать сейчас.',
      },
      {
        title: 'Деньги и аргументы для торга',
        text: 'вилка справедливой цены (запрос / защищаемая / минимальная) и защита от дисконта.',
      },
    ],
    taskPlaceholder: 'Например: планируем продажу в 1–2 квартале, важно защитить мультипликатор',
    linkPlaceholder: 'Сайт, Яндекс.Карты или папка на Диске (без 1С на первом шаге)',
  },
  buy: {
    offer:
      '30 рабочих дней независимой проверки актива до подписания договора. На выходе — архив расчетов и 3 документа для решения по сделке:',
    docs: [
      {
        title: 'Правда о реальной прибыли и долгах',
        text: 'очистка выручки от разовых поступлений, скрытые обязательства и реальный денежный поток.',
      },
      {
        title: 'Что мешает после покупки',
        text: 'зависимость от текущего собственника, риски аренды, ключевых людей и контрактов.',
      },
      {
        title: 'Деньги и обоснование дисконта',
        text: 'расчет срока окупаемости на твердых цифрах и список вычетов для снижения цены входа.',
      },
    ],
    taskPlaceholder: 'Например: смотрим покупку доли или 100% актива, нужно проверить реальную маржу',
    linkPlaceholder: 'Презентация, объявление, сайт или папка на Диске (если есть)',
  },
  boost: {
    offer:
      '30 рабочих дней глубокого разбора операционки, финансов и команды. На выходе — архив расчетов и 3 документа для роста прибыли:',
    docs: [
      {
        title: 'Правда о текущей экономике',
        text: 'где реально зарабатываются и где теряются деньги по направлениям, продуктам и каналам.',
      },
      {
        title: 'Что мешает масштабированию',
        text: 'узкие места в пропускной способности, ручном управлении и мотивации ключевых ролей.',
      },
      {
        title: 'Деньги и план на 12 месяцев',
        text: 'приоритетные рычаги роста чистой прибыли с оцифрованным эффектом и графиком внедрения.',
      },
    ],
    taskPlaceholder: 'Например: оборот растет, но чистая прибыль стоит на месте или все замкнуто на мне',
    linkPlaceholder: 'Сайт или ссылка на материалы (без выгрузки 1С на первом шаге)',
  },
  retro: {
    offer:
      '30 рабочих дней сверки итогов 2026 года и сборки плана на 2027 год без иллюзий. На выходе — 4 модуля для собственника и команды:',
    docs: [
      {
        title: 'Модуль А — Сверка факта 2026 года',
        text: 'очистка итогов года от «бумажной» прибыли по 5 контурам: финансы, продажи, команда, процессы, юрблок.',
      },
      {
        title: 'Модуль Б — Мастер-план 2027 года',
        text: 'матрица реалистичности целей: разделение твердых факторов, реальных драйверов и опасных допущений.',
      },
      {
        title: 'Модули В и Г — «Разбор полётов» и Лист задач',
        text: 'сценарий 2-часовой сессии с командой, фиксация договоренностей и таблица контроля исполнения.',
      },
    ],
    taskPlaceholder: 'Например: подвести честные итоги 2026 и защитить план 2027 перед стратсессией',
    linkPlaceholder: 'Сайт или ссылка на материалы (без выгрузки 1С и счетов на старте)',
  },
}

export function scenarioContent(intent: IntentId | ''): ScenarioCopy {
  if (intent && intent in SCENARIO_CONTENT) {
    return SCENARIO_CONTENT[intent]
  }
  return SCENARIO_CONTENT.retro
}

export const DOCS = SCENARIO_CONTENT.sell.docs
export const OFFER = SCENARIO_CONTENT.sell.offer

export interface BreakdownRow {
  step: string
  sum: string
  term: string
  text: string
  tag?: string
}

export const BREAKDOWN: readonly BreakdownRow[] = [
  {
    step: '1. Телемост',
    sum: '10 000 ₽',
    term: '30 мин.',
    text: 'Разбираем задачу и состав данных. Сразу после звонка — Первичные данные: чек-лист.',
    tag: 'оплачивается сейчас',
  },
  {
    step: '2. Карта чекапа',
    sum: '15 000 ₽',
    term: '1–2 раб. дня',
    text: 'Проверяем присланные файлы, фиксируем периметр и выпускаем Карту чекапа (точная смета и срок).',
    tag: 'после чек-листа',
  },
  {
    step: '3. Основной чекап',
    sum: 'от 350 000 ₽',
    term: '30 раб. дней',
    text: 'Проверка по периметру и передача итоговых документов. Оплаченные 25 000 ₽ идут в зачёт.',
    tag: '25 000 ₽ уже в зачёте',
  },
]

export const BENEFIT =
  'Опционально на основном чекапе: +70 000 ₽ за модерацию 2-часового «Разбора полётов» с командой ведущим экспертом.'

export const CARD_ARTIFACT_SECTIONS = [
  {
    code: '01',
    title: 'Запрос и периметр проверки',
    text: 'Фиксация задачи, границ контуров и вопросов собственника',
  },
  {
    code: '02',
    title: 'Проверенные первичные данные',
    text: 'Сверка полноты вводных по чек-листу и список файлов 1-го дня',
  },
  {
    code: '03',
    title: 'Твёрдая смета и график 30 раб. дней',
    text: 'Точная стоимость (минус 25 000 ₽ зачёта) и состав итоговых документов',
  },
] as const

export const REASSURANCE_ITEMS = [
  'Без доступа к 1С и расчётным счетам на старте',
  'После телемоста — Первичные данные: чек-лист (вы решаете, идти ли дальше)',
  'Все 25 000 ₽ (10 000 + 15 000 ₽) полностью засчитываются в основной чекап',
] as const

export function generateTicketMeta(now: Date = new Date()): { id: string; timestamp: string } {
  const num = 810 + ((now.getHours() * 17 + now.getMinutes() * 3 + now.getSeconds()) % 180)
  const dd = String(now.getDate()).padStart(2, '0')
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const hh = String(now.getHours()).padStart(2, '0')
  const min = String(now.getMinutes()).padStart(2, '0')
  return {
    id: `PS-${num}`,
    timestamp: `${dd}.${mm}, ${hh}:${min}`,
  }
}

/** Нужен ли отдельный шаг «Параметры актива» (оставляем только для продажи бизнеса). */
export function hasParamsStep(intent: IntentId | ''): boolean {
  return intent === 'sell'
}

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
  search = '',
): { intent: IntentId | ''; rubles: number | null; niche: TrackMarketId | '' } {
  const parsed = parseApplyHash(hash, search)
  const validModes: readonly IntentId[] = ['sell', 'buy', 'boost', 'retro']
  const intent =
    mode && (validModes as readonly string[]).includes(mode) ? (mode as IntentId) : parsed.intent
  const fromAmount = parseQueryAmount(amount)
  const rubles = amount ? (fromAmount ?? parsed.rubles) : parsed.rubles
  return { intent, rubles, niche: parsed.niche }
}

export const DEALS = [
  { id: 'sell', name: 'Продать бизнес' },
  { id: 'buy', name: 'Купить бизнес' },
  { id: 'boost', name: 'Усилить бизнес' },
  { id: 'retro', name: 'Ретро-чекап 2026/2027' },
] as const

export function dealName(intent: IntentId | ''): string {
  return DEALS.find((item) => item.id === intent)?.name ?? ''
}

export function priceFace(rubles: number | null): string {
  return rubles ? formatSum(rubles) : 'уточнить цифру'
}

export function priceLabel(intent: IntentId | '' = ''): string {
  if (intent === 'retro') return 'Масштаб (оборот)'
  return 'Цель'
}

export function stepTitle(intent: IntentId | ''): string {
  if (intent === 'buy') return 'Параметры актива для проверки перед покупкой'
  if (intent === 'boost') return 'Точки роста и текущие показатели бизнеса'
  if (intent === 'retro') return 'Контур Ретро-чекапа 2026/2027'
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
  taskNote?: string
  paymentMethod?: PaymentMethod
}

export function paymentMethodLabel(method?: PaymentMethod): string {
  return method === 'invoice' ? 'Счёт для юрлица или ИП' : 'Картой онлайн'
}

export function summaryItems(input: SummaryInput): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = []
  const name = dealName(input.intent)
  if (name) rows.push({ label: 'Запрос', value: name })
  if (name || input.rubles) {
    rows.push({ label: priceLabel(input.intent), value: priceFace(input.rubles) })
  }
  if (input.format) rows.push({ label: 'Рынок', value: input.format })
  if (input.intent === 'sell') {
    if (input.premises) rows.push({ label: 'Помещение', value: input.premises })
    if (input.checks.length) rows.push({ label: 'Приоритеты', value: input.checks.join(', ') })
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
  consent: boolean
  paymentMethod?: PaymentMethod
  inn?: string
}): string {
  if (!input.name.trim()) return 'Напишите, как к вам обращаться.'
  if (!input.role) return 'Выберите роль в сделке.'
  if (phoneDigits(input.phone).length !== 10) return 'Укажите телефон полностью: 10 цифр после +7.'
  const email = input.email.trim()
  if (!email) return 'Укажите e-mail.'
  if (!isEmail(email)) return 'Введите корректный e-mail.'
  if (input.paymentMethod === 'invoice') {
    const inn = innDigits(input.inn ?? '')
    if (!inn) return 'Укажите ИНН для выставления счёта юрлицу или ИП.'
    if (!isInnValid(inn)) return 'Проверьте ИНН: должно быть 10 или 12 цифр с верной контрольной суммой.'
  }
  if (!input.consent) return 'Нужно согласие с условиями и обработкой данных.'
  return ''
}

export function letterHref(
  rows: { label: string; value: string }[],
  extra: { label: string; value: string }[],
  subject = 'Запрос на чекап бизнеса',
): string {
  const body = [...rows, ...extra].map((row) => `${row.label}: ${row.value}`).join('\n')
  return `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
