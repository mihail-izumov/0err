<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { captureRefFromSearch } from '../invite/partner-ref'

interface GuideLink {
  tag: string
  title: string
  comment: string
  href: string
  cta: string
  accent?: boolean
}

interface MiniLink {
  tag: string
  title: string
  href: string
}

interface GuideStep {
  id: number
  short: string
  kicker: string
  title: string
  subtitle: string
  tipLabel: string
  tip: string
  links: GuideLink[]
  minis?: MiniLink[]
}

const STEPS: GuideStep[] = [
  {
    id: 1,
    short: 'Чекапы',
    kicker: 'Шаг 01 · Ядро «Честной цифры»',
    title: 'Бизнес-аналитика быстро, глубоко и по доступной цене',
    subtitle:
      'За скоростью и точностью стоит экспертиза и технологии Ранскеил. За 6 месяцев провели 185 чекапов и нашли 426 критичных сигналов. На выходе — не формальные отчёты, а интерактивные артефакты.',
    tipLabel: 'Tips & Tricks · Когда нырять',
    tip: 'Когда нужно увидеть реальную картину бизнеса или инвестпроекта без классического аудита за миллионы и месяцы ожидания.',
    links: [
      {
        tag: 'Живая телеметрия · 185 чекапов и 426 сигналов',
        title: 'Чекапы нон-стоп и динамика разборов',
        comment:
          'Счётчик проведённых проверок, найденных сигналов и оценок ясности/пользы после встреч на главной странице.',
        href: '/#checkups-nonstop',
        cta: 'Смотреть цифры и графики',
        accent: true,
      },
      {
        tag: 'Схема диагностики',
        title: 'Дорожная карта чекапа',
        comment:
          'Как за понятные этапы переводим разрозненные выгрузки и гипотезы команды в конкретный план решений.',
        href: '/checkup/roadmap',
        cta: 'Открыть карту проверки',
      },
    ],
    minis: [
      { tag: 'Вид чекапа', title: 'Предпродажный чекап', href: '/checkups/presale' },
      { tag: 'Вид чекапа', title: 'Глубокий чекап', href: '/checkups/deep' },
      { tag: 'Вид чекапа', title: 'Чекап инвестпроекта', href: '/checkups/invest' },
      { tag: 'Процесс', title: 'Как мы работаем', href: '/how-it-works' },
    ],
  },
  {
    id: 2,
    short: 'Сценарии',
    kicker: 'Шаг 02 · Три задачи рынка',
    title: 'Выгодно продать, купить или усилить бизнес',
    subtitle:
      'Вся экосистема работает на три ключевых решения и открыта для всех участников: собственников, покупателей, инвесторов, брокеров и консультантов.',
    tipLabel: 'Tips & Tricks · Выбор ветки',
    tip: 'Подбирайте сценарий под задачу клиента: подготовить актив к выходу, проверить объект перед покупкой или найти точки кратного роста внутри.',
    links: [
      {
        tag: 'Навигатор по задачам',
        title: 'Выбрать сценарий и запустить проверку',
        comment:
          'Сразу переключитесь между режимами «Продать», «Купить» или «Усилить», чтобы увидеть подходящий формат работы.',
        href: '/apply',
        cta: 'Подобрать сценарий',
        accent: true,
      },
      {
        tag: 'Подготовка к сделке',
        title: 'Сверка перед продажей или входом в капитал',
        comment:
          'Фиксируем подтверждённую цифру, снимаем вопросы покупателя до переговоров и защищаем оценку бизнеса.',
        href: '/checkups/presale',
        cta: 'Как готовим к сделке',
      },
    ],
    minis: [
      { tag: 'Кейс · РФ', title: 'Optima Space (недвижимость)', href: '/checkups/invest/optima-space' },
      { tag: 'Кейс · Мир', title: 'Ubud (зарубежный девелопмент)', href: '/checkups/invest/ubud' },
      { tag: 'Кейс · Сеть', title: 'Vaffel (масштабирование)', href: '/checkups/invest/vaffel' },
      { tag: 'Регламент', title: 'Условия и прозрачность', href: '/legal' },
    ],
  },
  {
    id: 3,
    short: 'Технологии',
    kicker: 'Шаг 03 · Движок под капотом',
    title: 'Технологии Ранскеил — сила всех процессов',
    subtitle:
      'Вся аналитика, прогнозы и контроль рисков держатся на бизнес-машине Ранскеил Ультра и системе недельных циклов Ранскеил Фокус. ИИ и автоматизация работают под капотом без погружения в код.',
    tipLabel: 'Tips & Tricks · Для стратсессий и роста',
    tip: 'Закрывайте весь контур стратсессии: чекап до встречи → единый мастерплан во время → недельные HADI-циклы в Ранскеил Фокус после, чтобы план не умер в текучке.',
    links: [
      {
        tag: 'Интерактивное демо',
        title: 'Живая экскурсия в Ранскеил Ультра',
        comment:
          'Посмотрите изнутри, как устроены потоки данных, точные прогнозы, сигналы вовремя и авто-задачи для команды.',
        href: 'https://runscale.ru',
        cta: 'Пройти экскурсию',
        accent: true,
      },
      {
        tag: 'Операционная система бизнеса',
        title: 'Ранскеил Ультра — 1 307 драйверов и контроль рисков',
        comment:
          'Коннекторы к учёту, автоматический расчёт отклонений и единая картина бизнеса в реальном времени.',
        href: 'https://runscale.ru',
        cta: 'Открыть Ранскеил Ультра',
      },
      {
        tag: 'Трекинг разборов и стратсессий',
        title: 'Ранскеил Фокус — недельные HADI-циклы роста',
        comment:
          'Используем на каждом из 38 разборов (оценка 10/10): мастерплан, лайн-ревью, контроль гипотез и ретроспектива каждую неделю.',
        href: 'https://runscale.ru',
        cta: 'Открыть Ранскеил Фокус',
      },
    ],
  },
  {
    id: 4,
    short: 'Продукты',
    kicker: 'Шаг 04 · Модуль Роста',
    title: 'Интерактивная мультиссылка вместо питчдеков',
    subtitle:
      'На базе проверенных цифр чекапа Модуль Роста собирает цифровые продукты под ключ: калькуляторы инвестора и интерактивные страницы сделок, подключённые к базе знаний проекта.',
    tipLabel: 'Tips & Tricks · Вместо ручных презентаций',
    tip: 'Если клиент привлекает капитал или продаёт объект недвижимости — отдаёте фактуру нам и получаете живой калькулятор для покупателей и отдела продаж.',
    links: [
      {
        tag: 'Живой пример · Недвижимость',
        title: 'Калькулятор инвестора Optima Space',
        comment:
          'Инвестор сам меняет сумму входа, сценарий и загрузку и сразу видит расчёт доходности и распределение раунда.',
        href: '/optima-space/invest',
        cta: 'Покрутить калькулятор',
        accent: true,
      },
      {
        tag: 'Сборка под ключ',
        title: 'Модуль Роста — запуск цифровых продуктов',
        comment:
          'От 90-минутной сессии быстрого старта (GO / NO-GO) до полной сборки интерактивных систем и калькуляторов за 60 дней.',
        href: 'https://gderost.ru',
        cta: 'Посмотреть Модуль Роста',
      },
    ],
    minis: [
      { tag: 'Разбор пакета', title: 'Кейс Optima Space', href: '/checkups/invest/optima-space' },
      { tag: 'Разбор пакета', title: 'Кейс Ubud', href: '/checkups/invest/ubud' },
    ],
  },
  {
    id: 5,
    short: 'Партнёрство',
    kicker: 'Шаг 05 · Работа в связке',
    title: 'Как включиться прямо сейчас',
    subtitle:
      'Экосистема открыта для совместной работы: можно подключать нас на субподряд под ваших клиентов или передавать сделки на сопровождение под ключ.',
    tipLabel: 'Tips & Tricks · С чего начать сегодня',
    tip: 'Два быстрых входа: взять нас на субподряд по чекапу/упаковке для текущего клиента (до 50% с чекапа) или передать сделку под ключ (до 15% с комиссии M&A).',
    links: [
      {
        tag: 'Для аналитиков, брокеров и консультантов',
        title: 'Условия партнёрской программы',
        comment:
          'Прозрачная экономика совместной работы с полной поддержкой нашего бэк-офиса, аналитиков и команды сборки.',
        href: '/pro',
        cta: 'Открыть условия для партнёров',
        accent: true,
      },
      {
        tag: 'Пилот по текущей задаче',
        title: 'Передать проект или сделку в работу',
        comment:
          'Если уже есть объект или клиент в работе — оставьте вводные, и мы предложим оптимальный первый шаг.',
        href: '/apply',
        cta: 'Запустить пилот',
      },
    ],
    minis: [
      { tag: 'Демо системы', title: 'Экскурсия в Ранскеил Ультра', href: 'https://runscale.ru' },
      { tag: 'Документы', title: 'Условия и прозрачность', href: '/legal' },
    ],
  },
]

const route = useRoute()
const router = useRouter()

// -1 = приветственный экран, 0..4 = шаги 1..5
const stepIndex = ref(-1)
const started = computed(() => stepIndex.value >= 0)
const current = computed(() => STEPS[stepIndex.value] ?? STEPS[0])
const isLast = computed(() => stepIndex.value === STEPS.length - 1)

onMounted(() => {
  captureRefFromSearch(route.fullPath.includes('?') ? `?${route.fullPath.split('?')[1]}` : '')
  syncFromHash()
})

watch(() => route.hash, syncFromHash)

function syncFromHash() {
  if (!route.hash) {
    stepIndex.value = -1
    return
  }
  const match = route.hash.match(/^#step-(\d+)$/)
  if (!match) return
  const parsed = Number(match[1])
  if (parsed >= 1 && parsed <= STEPS.length) {
    stepIndex.value = parsed - 1
  }
}

function setStep(idx: number) {
  if (idx < -1 || idx >= STEPS.length) return
  stepIndex.value = idx
  window.scrollTo({ top: 0, behavior: 'smooth' })
  if (idx === -1) {
    void router.replace({ path: '/start', hash: '' })
    return
  }
  void router.replace({ path: '/start', hash: `#step-${idx + 1}` })
}

function next() {
  if (!isLast.value) {
    setStep(stepIndex.value + 1)
    return
  }
  setStep(0)
}
</script>

<template>
  <div class="page" :class="{ welcome: !started }">
    <main v-if="!started" class="hero">
      <div class="hero-in">
        <h1 class="hero-title">Гид по системе Честной цифры</h1>
        <p class="hero-lead">
          Бизнес-аналитика по доступной цене: быстро и глубоко проверяем цифры на базе технологий Ранскеил, чтобы выгодно продать, купить или усилить бизнес. Собрали всю карту в одном месте — откройте только то, что актуально сейчас.
        </p>
        <button type="button" class="hero-btn" @click="setStep(0)">
          <span>Начать</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="btn-ico"
            aria-hidden="true"
          >
            <path d="m15 17 5-5-5-5" />
            <path d="M4 18v-2a4 4 0 0 1 4-4h12" />
          </svg>
        </button>
      </div>
    </main>

    <template v-else>
      <nav class="bar" aria-label="Навигация по шагам гида">
        <ol class="steps">
          <li v-for="(item, idx) in STEPS" :key="item.id">
            <button
              type="button"
              class="step"
              :class="{ on: stepIndex === idx, past: stepIndex > idx }"
              :aria-current="stepIndex === idx ? 'step' : undefined"
              @click="setStep(idx)"
            >
              <span class="n" aria-hidden="true">
                <svg v-if="stepIndex > idx" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                <template v-else>{{ item.id }}</template>
              </span>
              <span class="step-name">{{ item.short }}</span>
            </button>
          </li>
        </ol>
      </nav>

      <main class="stage">
        <section :key="current.id" class="solo" :aria-label="current.title">
          <div class="col">
            <p class="kicker">{{ current.kicker }}</p>
            <h1 class="lead">{{ current.title }}</h1>
            <p class="sub">{{ current.subtitle }}</p>

            <aside class="tip" :aria-label="current.tipLabel">
              <span class="tip-label">{{ current.tipLabel }}</span>
              <p class="tip-text">{{ current.tip }}</p>
            </aside>

            <div class="plates">
              <a
                v-for="item in current.links"
                :key="item.title"
                :href="item.href"
                target="_blank"
                rel="noopener noreferrer"
                class="plate"
                :class="{ accent: item.accent }"
              >
                <div class="plate-top">
                  <span class="tag">{{ item.tag }}</span>
                  <span class="ext" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M7 17 17 7M9 7h8v8" />
                    </svg>
                  </span>
                </div>
                <h2 class="plate-title">{{ item.title }}</h2>
                <p class="plate-comment">{{ item.comment }}</p>
                <span class="plate-cta">
                  {{ item.cta }}
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
                </span>
              </a>
            </div>

            <div v-if="current.minis?.length" class="minis">
              <a
                v-for="mini in current.minis"
                :key="mini.title"
                :href="mini.href"
                target="_blank"
                rel="noopener noreferrer"
                class="mini"
              >
                <div class="mini-copy">
                  <span class="mini-tag">{{ mini.tag }}</span>
                  <span class="mini-title">{{ mini.title }}</span>
                </div>
                <span class="mini-ext" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <div class="sb" role="region" aria-label="Переход к следующему шагу">
        <div class="sb-in">
          <div class="sb-row">
            <div class="sb-left">
              <span class="sb-count">Шаг {{ current.id }} из {{ STEPS.length }}</span>
              <span class="sb-line">Все ссылки открываются в новой вкладке</span>
            </div>
            <div class="sb-actions">
              <button type="button" class="sb-btn-ghost" @click="setStep(-1)">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="btn-ico"
                  aria-hidden="true"
                >
                  <path d="M9 14 4 9l5-5" />
                  <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />
                </svg>
                <span>В начало</span>
              </button>
              <button type="button" class="sb-btn" @click="next">
                <span>{{ isLast ? 'В начало гида' : 'Дальше' }}</span>
                <svg
                  v-if="!isLast"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="btn-ico"
                  aria-hidden="true"
                >
                  <path d="m15 17 5-5-5-5" />
                  <path d="M4 18v-2a4 4 0 0 1 4-4h12" />
                </svg>
                <svg
                  v-else
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="btn-ico"
                  aria-hidden="true"
                >
                  <path d="M9 14 4 9l5-5" />
                  <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.page {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background: var(--light-field);
  color: var(--light-ink);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  padding-bottom: calc(96px + env(safe-area-inset-bottom, 0px));
}
.page.welcome {
  padding-bottom: 0;
}

.hero {
  flex: 1;
  display: grid;
  place-items: center;
  width: min(640px, calc(100% - 40px));
  margin: 0 auto;
  padding: 24px 0 64px;
}
.hero-in {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 18px;
}
.hero-title {
  margin: 0;
  font-size: clamp(32px, 5.6vw, 48px);
  font-weight: 700;
  line-height: 1.06;
  letter-spacing: -0.03em;
  text-wrap: balance;
}
.hero-lead {
  margin: 0;
  max-width: 560px;
  font-size: clamp(16px, 2.2vw, 18px);
  line-height: 1.5;
  color: var(--light-muted);
}
.hero-btn {
  margin-top: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 0;
  border-radius: 14px;
  padding: 16px 30px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font: inherit;
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.14s ease;
}
.hero-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px color-mix(in srgb, var(--light-ink) 16%, transparent);
}
.btn-ico {
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
}

.bar, .stage {
  width: min(680px, calc(100% - 40px));
  margin: 0 auto;
}
.bar {
  position: relative;
  padding: 16px 0 6px;
  display: flex;
  align-items: center;
}
.steps {
  list-style: none;
  display: flex;
  flex-wrap: nowrap;
  gap: 6px;
  width: 100%;
  margin: 0;
  padding: 0;
  overflow-x: auto;
  scrollbar-width: none;
}
.steps::-webkit-scrollbar {
  display: none;
}
.steps li {
  display: flex;
}
.step {
  display: flex;
  flex: 0 0 auto;
  flex-flow: row nowrap;
  align-items: center;
  gap: 7px;
  height: 34px;
  min-width: max-content;
  border: 1.5px solid var(--light-tick);
  background: transparent;
  color: var(--light-quiet);
  border-radius: 999px;
  padding: 0 12px 0 5px;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}
.step:hover {
  border-color: var(--light-ink);
  color: var(--light-ink);
}
.step .n {
  flex: 0 0 22px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  border: 1.5px solid currentColor;
  font-size: 12px;
}
.step .n svg {
  width: 13px;
  height: 13px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.step.on {
  background: var(--light-ink);
  color: var(--light-on-ink);
  border-color: var(--light-ink);
}
.step.past {
  color: var(--light-ink);
  border-color: var(--light-ink);
  background: var(--light-paper);
}

.stage {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 14px 0 24px;
}
.col {
  display: grid;
  gap: 10px;
}
.kicker {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--light-muted);
}
.lead {
  margin: 0;
  font-size: clamp(24px, 5vw, 34px);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.03em;
}
.sub {
  margin: 0;
  font-size: 16px;
  line-height: 1.45;
  color: var(--light-muted);
}

/* Плашка Tips & Tricks */
.tip {
  margin: 4px 0 6px;
  padding: 12px 16px;
  border-radius: 14px;
  background: var(--light-plate);
  border-left: 3.5px solid var(--light-ink);
  display: grid;
  gap: 4px;
}
.tip-label {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--light-ink);
}
.tip-text {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.42;
  color: var(--light-ink);
}

.plates {
  display: grid;
  gap: 12px;
}
.plate {
  display: grid;
  gap: 8px;
  padding: 18px 20px;
  border-radius: 18px;
  background: var(--light-paper);
  border: 1.5px solid var(--light-line);
  color: var(--light-ink);
  text-decoration: none;
  transition: transform 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
}
.plate:hover {
  transform: translateY(-2px);
  border-color: var(--light-ink);
  box-shadow: 0 10px 28px color-mix(in srgb, var(--light-ink) 8%, transparent);
}
.plate.accent {
  background: var(--light-ink);
  color: var(--light-on-ink);
  border-color: var(--light-ink);
}
.plate.accent:hover {
  box-shadow: 0 12px 30px color-mix(in srgb, var(--light-ink) 18%, transparent);
}

.plate-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--light-plate);
  color: var(--light-ink);
  font-size: 12px;
  font-weight: 700;
}
.plate.accent .tag {
  background: color-mix(in srgb, var(--light-on-ink) 14%, transparent);
  color: var(--light-on-ink);
}
.ext {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--light-plate);
  color: var(--light-ink);
  flex: 0 0 auto;
}
.plate.accent .ext {
  background: color-mix(in srgb, var(--light-on-ink) 14%, transparent);
  color: var(--light-on-ink);
}
.ext svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.plate-title {
  margin: 2px 0 0;
  font-size: 20px;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.plate-comment {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.45;
  color: var(--light-muted);
}
.plate.accent .plate-comment {
  color: color-mix(in srgb, var(--light-on-ink) 78%, transparent);
}
.plate-cta {
  margin-top: 4px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.plate-cta svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* Мини-плитки кейсов и разделов */
.minis {
  margin-top: 2px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.mini {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--light-paper);
  border: 1.5px solid var(--light-line);
  color: var(--light-ink);
  text-decoration: none;
  transition: transform 0.14s ease, border-color 0.14s ease;
}
.mini:hover {
  transform: translateY(-1px);
  border-color: var(--light-ink);
}
.mini-copy {
  display: grid;
  gap: 2px;
  min-width: 0;
}
.mini-tag {
  font-size: 11px;
  font-weight: 600;
  color: var(--light-quiet);
}
.mini-title {
  font-size: 14px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
}
.mini-ext {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--light-plate);
  color: var(--light-ink);
  flex: 0 0 auto;
}
.mini-ext svg {
  width: 13px;
  height: 13px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.sb {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  background: var(--light-paper);
  border-top: 1px solid var(--light-line);
  box-shadow: 0 -8px 24px var(--light-shadow);
  padding: 0 0 env(safe-area-inset-bottom, 0px);
}
.sb-in {
  width: min(680px, calc(100% - 40px));
  margin: 0 auto;
  padding: 12px 0;
}
.sb-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.sb-left {
  display: grid;
  gap: 2px;
}
.sb-count {
  font-size: 15px;
  font-weight: 700;
}
.sb-line {
  font-size: 13px;
  color: var(--light-muted);
}
.sb-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sb-btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 1.5px solid var(--light-line);
  border-radius: 12px;
  padding: 12.5px 14px;
  background: transparent;
  color: var(--light-muted);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.14s ease, color 0.14s ease, background-color 0.14s ease;
}
.sb-btn-ghost:hover {
  border-color: var(--light-ink);
  color: var(--light-ink);
  background: var(--light-plate);
}
.sb-btn-ghost .btn-ico {
  width: 16px;
  height: 16px;
}
.sb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 0;
  border-radius: 12px;
  padding: 14px 20px;
  background: var(--light-ink);
  color: var(--light-on-ink);
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

@media (max-width: 680px) {
  .hero, .bar, .stage, .sb-in {
    width: calc(100% - 28px);
  }
  .bar {
    padding: 12px 0 4px;
  }
  .plate {
    padding: 16px;
  }
  .plate-title {
    font-size: 18px;
  }
  .minis {
    grid-template-columns: 1fr;
  }
  .sb-line {
    display: none;
  }
  .sb-btn-ghost {
    padding: 11.5px 12px;
    font-size: 13.5px;
  }
  .sb-btn {
    padding: 13px 16px;
    font-size: 15px;
  }
}
</style>
