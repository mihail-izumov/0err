export type SystemArt = 'honest' | 'track' | 'focus' | 'ultra' | 'fun' | 'aktiv' | 'bugfix'

export interface SystemProduct {
  id: SystemArt
  title: string
  lead: string
  note: string
  tags: string[]
  href: string
  external: boolean
  art: SystemArt
}

/** Карточки главной gderost.ru, без «Честной цифры» и «Актива». */
export const systemProducts: SystemProduct[] = [
  {
    id: 'track',
    title: 'Ранскеил Трек',
    lead: 'Расти каждый день.',
    note: 'Куда придёт месяц и сколько нужно сегодня.\nЧто брать на рынке. Что дал каждый драйвер.',
    tags: ['Бесплатно', '44 рынка', '1307 драйверов'],
    href: 'https://track.runscale.ru/',
    external: true,
    art: 'track',
  },
  {
    id: 'focus',
    title: 'Ранскеил Фокус',
    lead: 'Срочная помощь владельцу.',
    note: 'HADI-циклы: чекапы, авто-задачи, потоки данных, лайн ревью и ретроспектива. Разбор полётов каждую неделю.',
    tags: ['Тест-драйв', 'Быстрый старт'],
    href: 'https://ultra.runscale.ru/?product=focus',
    external: true,
    art: 'focus',
  },
  {
    id: 'ultra',
    title: 'Ранскеил Ультра',
    lead: 'Бизнес-машина.',
    note: 'Инженеры Ранскеил внутри бизнеса. Непрерывные чекапы, сигналы вовремя, авто-задачи и планы, которые сбываются.',
    tags: ['Контуры роста', 'Контроль рисков'],
    href: 'https://ultra.runscale.ru/?product=ultra',
    external: true,
    art: 'ultra',
  },
  {
    id: 'fun',
    title: 'Ранскеил Фан',
    lead: 'Игровая бизнес-машина.',
    note: 'Прогноз выручки, состояние аппаратов, кассовая дисциплина и задачи команды работают как единая система.',
    tags: ['Быстрый старт', 'без ручного управления'],
    href: 'https://fun.runscale.ru/',
    external: true,
    art: 'fun',
  },
  {
    id: 'bugfix',
    title: 'Багфикс',
    lead: 'Выбрать проблему. Забрать решение.',
    note: 'Найти и починить всё, что тормозит рост.',
    tags: ['Бесплатно', 'Чит-коды'],
    href: 'https://x.gderost.ru/bugfix/',
    external: true,
    art: 'bugfix',
  },
]
