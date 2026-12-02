import { renderMarkdown, type RenderedPage } from './render'

export interface DocLink {
  text: string
  to: string
}

export interface DocGroup {
  title: string
  items: DocLink[]
}

const files = import.meta.glob('./pages/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const pages = new Map<string, string>()
for (const [file, source] of Object.entries(files)) {
  const marker = '/pages/'
  const at = file.indexOf(marker)
  const rel = (at >= 0 ? file.slice(at + marker.length) : file).replace(/\.md$/, '')
  pages.set(rel, source)
}

export function pageKey(section: string, slug: string | string[] | undefined): string {
  const rest = Array.isArray(slug) ? slug.filter(Boolean).join('/') : (slug ?? '')
  const path = rest ? `${section}/${rest}` : `${section}/overview`
  return path.replace(/\.md$/, '').replace(/\/$/, '')
}

export function loadPage(key: string): RenderedPage | null {
  const source = pages.get(key)
  if (!source) return null
  return renderMarkdown(source)
}

export const checkupNav: DocGroup[] = [
  {
    title: 'Чекап',
    items: [
      { text: 'Обзор', to: '/checkup/overview' },
      { text: 'Карта чекапа', to: '/checkup/roadmap' },
      { text: 'Глубокий чекап', to: '/checkup/deep' },
      { text: 'Чекап инвестпроекта', to: '/checkup/invest' },
      { text: 'Оплата по мере движения', to: '/checkup/pay-as-you-go' },
      { text: 'Чек-лист', to: '/checkup/checklist' },
    ],
  },
]

export const prepEntry: DocLink = { text: 'Подготовка к чекапу', to: '/checkup/prep/overview' }

export const prepNav: DocGroup[] = [
  {
    title: 'Подготовка к чекапу',
    items: [
      { text: 'Обзор', to: '/checkup/prep/overview' },
      { text: '1. Скрытые проблемы', to: '/checkup/prep/01-hidden-problems-blocking-growth' },
      { text: '2. Готовые отчёты', to: '/checkup/prep/02-why-we-request-ready-reports-not-system-access' },
      { text: '3. Весь бизнес', to: '/checkup/prep/03-system-diagnostics-vs-one-time-solutions' },
      { text: '4. Первый шаг', to: '/checkup/prep/04-checkup-for-data-driven-decisions' },
      { text: '5. ИИ-аналитика', to: '/checkup/prep/05-ai-analytics-rag-management' },
      { text: '6. 10 разделов', to: '/checkup/prep/06-10-diagnostic-sections' },
      { text: '7. Три принципа', to: '/checkup/prep/07-three-reliable-analytics-principles' },
      { text: '8. Итоги серии', to: '/checkup/prep/08-analytics-transparent-management' },
    ],
  },
]

export const radarNav: DocGroup[] = [
  {
    title: 'Радар',
    items: [
      { text: 'Обзор рынка', to: '/radar/overview' },
      { text: 'Скрытый потенциал', to: '/radar/scale_index' },
      { text: 'Кто Анна', to: '/radar/who-is-anna' },
      { text: 'Программа рекомендаций', to: '/radar/invite' },
    ],
  },
  {
    title: 'Индекс роста // Самара',
    items: [
      { text: 'Рейтинг', to: '/radar/index-smr/overview' },
      { text: 'Калькулятор', to: '/radar/index-smr/calc' },
      { text: 'Метод', to: '/radar/index-smr/method' },
    ],
  },
  {
    title: 'Сигнал',
    items: [
      { text: 'Кофейни, Самара', to: '/radar/signal/coffee-points-smr-2025/review' },
      { text: 'Симулятор', to: '/radar/signal/coffee-points-smr-2025/dashboard' },
    ],
  },
]
