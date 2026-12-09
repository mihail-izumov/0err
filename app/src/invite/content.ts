export type InvitePartner = {
  key: string
  isFounder?: boolean
  name: string
  hello: string
  title?: string
  letter: readonly string[]
  more?: string
  sign: string
  photo: string
  ctaLabel: string
  ctaHref: string
  laterLabel: string
  /** Куда вести вторую кнопку; без значения — только закрыть шторку. */
  laterHref?: string
}

export function telegramUserpic(username: string): string {
  const cleanTg = username.trim().replace(/^@+/, '')
  if (!cleanTg) return '/brand/default-partner.jpg'
  return `https://t.me/i/userpic/320/${encodeURIComponent(cleanTg)}.jpg`
}

export const IZUMOV: InvitePartner = {
  key: 'izumov',
  isFounder: true,
  name: 'Михаил Изюмов',
  hello: 'Аналитика может больше.',
  title: 'Михаил из Честной цифры',
  letter: [
    'Точная и быстрая аналитика Честной цифры каждый день становится стандартом современной бизнес-аналитики благодаря [[https://runscale.ru/|технологиям Ранскеил]].',
    'Мы берём на себя сбор данных, процессы, юридические детали и сборку мультиссылки для покупателей — чтобы вы работали под сильным брендом и зарабатывали на сделках M&A.',
  ],
  more: 'Ваш статус и персональная ссылка для клиентов готовы за 10 секунд — [[без собеседований и бюрократии]].',
  sign: 'Михаил Изюмов, основатель',
  photo: '/brand/mikhail.jpg',
  ctaLabel: 'Получить ссылку',
  ctaHref: '/pro#generator',
  laterLabel: 'Оценить предложение',
  laterHref: '/pro',
}

export function buildDynamicPartner(fullName: string, tgUsername: string): InvitePartner {
  const cleanName = fullName.trim() || 'Аналитик стандарта'
  const firstName = cleanName.split(/\s+/)[0]
  const cleanTg = tgUsername.trim().replace(/^@+/, '')
  const ref = cleanTg || cleanName

  return {
    key: 'partner',
    isFounder: false,
    name: cleanName,
    hello: 'Цифры, которым верят.',
    title: `${firstName} из Честной цифры`,
    letter: [
      'О чём говорят цифры и как принять точное решение? Точная и быстрая аналитика Честной цифры каждый день становится стандартом рынка благодаря [[https://runscale.ru/|технологиям Ранскеил]].',
      'Подключим данные, проверим риски и соберём мультиссылку для покупателей, чтобы продать бизнес дорого или купить безопасно.',
    ],
    more: 'Проверено Честной цифрой — [[тотальный контроль рисков и быстрый ответ вовремя]].',
    sign: `${cleanName} · Аналитик стандарта`,
    photo: telegramUserpic(cleanTg),
    ctaLabel: 'Проверить бизнес',
    ctaHref: `/apply?ref=${encodeURIComponent(ref)}`,
    laterLabel: 'Как это работает',
    laterHref: '/',
  }
}

const PARTNERS: Record<string, InvitePartner> = {
  izumov: IZUMOV,
}

export function partnerByKey(key: string): InvitePartner | null {
  return PARTNERS[key] ?? null
}