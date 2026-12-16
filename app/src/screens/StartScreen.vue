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

interface GuideStep {
  id: number
  short: string
  kicker: string
  title: string
  subtitle: string
  links: GuideLink[]
}

const STEPS: GuideStep[] = [
  {
    id: 1,
    short: 'Мультиссылка',
    kicker: 'Шаг 01 · Упаковка сделки вместо PDF',
    title: 'Интерактивная мультиссылка вместо питчдеков',
    subtitle:
      'Под каждый кейс создаём отдельный цифровой продукт, подключённый к полной базе знаний проекта с результатами чекапа. Покупатель или инвестор сам крутит сценарии на одной странице.',
    links: [
      {
        tag: 'Живой пример · Недвижимость',
        title: 'Калькулятор инвестора Optima Space',
        comment:
          'Посмотрите, как устроена интерактивная финмодель: инвестор меняет сумму, сценарий и загрузку и сразу видит расчёт доходности и распределение раунда.',
        href: '/optima-space/invest',
        cta: 'Открыть калькулятор',
        accent: true,
      },
      {
        tag: 'Кейс закрытого раунда · РФ',
        title: 'Сверка модели и пакет для Optima Space',
        comment:
          'Как выглядит полная упаковка объекта коммерческой недвижимости после проверки цифр и сборки материалов для отдела продаж.',
        href: '/checkups/invest/optima-space',
        cta: 'Смотреть разбор кейса',
      },
      {
        tag: 'Кейс девелопмента · Зарубежный рынок',
        title: 'Разбор и инвест-пакет проекта Ubud',
        comment:
          'Пример упаковки зарубежного объекта недвижимости: как структурируем экономику, риски и материалы для инвесторов без тяжёлых PDF.',
        href: '/checkups/invest/ubud',
        cta: 'Открыть кейс Ubud',
      },
    ],
  },
  {
    id: 2,
    short: 'Чекапы',
    kicker: 'Шаг 02 · Точная и быстрая аналитика',
    title: '185 чекапов за 6 месяцев — основа всего',
    subtitle:
      'Делаем 3 вида чекапа для зрелого бизнеса и инвестпроектов. На выходе — не тяжёлые дашборды и формальные презентации, а понятные интерактивные артефакты, с которыми можно работать сразу.',
    links: [
      {
        tag: 'Телеметрия · 185 чекапов и 426 сигналов',
        title: 'Чекапы нон-стоп и динамика разборов',
        comment:
          'Живой счётчик проведённых проверок, найденных критичных сигналов и оценок ясности/пользы после встреч на главной странице.',
        href: '/#checkups-nonstop',
        cta: 'Смотреть цифры и графики',
        accent: true,
      },
      {
        tag: 'Под привлечение капитала',
        title: 'Чекап инвестпроекта',
        comment:
          'Проверка финмодели, юнит-экономики и готовности к раунду за 30 рабочих дней — с тремя готовыми документами для инвесторов.',
        href: '/checkups/invest',
        cta: 'Что проверяем в инвестпроекте',
      },
      {
        tag: 'Под продажу, покупку или стратсессию',
        title: 'Предпродажный и глубокий чекап',
        comment:
          'Помогаем точно решить: продавать актив сейчас, растить или оставлять себе — и фиксируем реальную картину бизнеса до начала переговоров.',
        href: '/checkups/presale',
        cta: 'Открыть предпродажный чекап',
      },
    ],
  },
  {
    id: 3,
    short: 'Разборы',
    kicker: 'Шаг 03 · Стратсессии с трекингом до результата',
    title: '38 разборов с командами — оценка 10/10',
    subtitle:
      'Закрываем весь контур вокруг стратсессии: проводим чекап до встречи, фиксируем единый мастерплан во время и ведём задачи каждую неделю после — чтобы решения не тонули в текучке.',
    links: [
      {
        tag: 'HADI-циклы и трекинг после сессии',
        title: 'Ранскеил Фокус — недельные циклы роста',
        comment:
          'Используем на каждом разборе и после стратсессий: прогнозы мастерплана, контроль рисков, авто-задачи, лайн-ревью и ретроспективу каждую неделю.',
        href: 'https://runscale.ru',
        cta: 'Открыть Ранскеил Фокус',
        accent: true,
      },
      {
        tag: 'Карта диагностики',
        title: 'Как устроен маршрут проверки',
        comment:
          'Пошаговая карта того, как мы переводим разрозненные выгрузки и гипотезы команды в конкретный план действий.',
        href: '/checkup/roadmap',
        cta: 'Посмотреть карту чекапа',
      },
    ],
  },
  {
    id: 4,
    short: 'Технологии',
    kicker: 'Шаг 04 · ИИ и автоматизация без погружения в код',
    title: 'Технологии Ранскеил Ультра',
    subtitle:
      'Связываем аналитику «Честной цифры», ИИ-алгоритмы и автоматизацию Ранскеил: коннекторы, 1 307 драйверов и контроль рисков работают под капотом — вам и клиенту не нужно настраивать их вручную.',
    links: [
      {
        tag: 'Интерактивный обзор',
        title: 'Экскурсия в Ранскеил Ультра',
        comment:
          'Живая демонстрация того, как устроена бизнес-машина изнутри: потоки данных, точные прогнозы, сигналы вовремя и авто-задачи для команды и продаж.',
        href: 'https://runscale.ru',
        cta: 'Пройти экскурсию',
        accent: true,
      },
      {
        tag: 'Вся экосистема',
        title: 'Модули Ранскеил: от Трека до Модуля Роста',
        comment:
          'Обзор всех инструментов системы — от бесплатного трекинга драйверов до полного цикла запуска управляемой системы за 59 дней.',
        href: 'https://runscale.ru',
        cta: 'Посмотреть всю систему',
      },
    ],
  },
  {
    id: 5,
    short: 'Партнёрство',
    kicker: 'Шаг 05 · Сопровождение сделок и работа в связке',
    title: 'Берём сборку, аналитику и работу с покупателем на себя',
    subtitle:
      'Можно подключать нас на субподряд для упаковки питчдеков и трекинга стратсессий ваших клиентов — или передавать сделки под ключ, где мы сами общаемся с покупателями и докручиваем мультиссылку.',
    links: [
      {
        tag: 'Для консультантов, аналитиков и брокеров',
        title: 'Условия работы и партнёрская программа',
        comment:
          'Прозрачная экономика: до 50% с каждого чекапа и до 15% от комиссии M&A-сделки с полной поддержкой нашего бэк-офиса и сборки.',
        href: '/pro',
        cta: 'Открыть условия для партнёров',
        accent: true,
      },
      {
        tag: 'Быстрый старт по проекту',
        title: 'Запустить разбор или упаковку объекта',
        comment:
          'Если уже есть конкретный проект или сделка в работе — можно сразу выбрать формат и передать вводные в работу.',
        href: '/apply',
        cta: 'Перейти к запуску',
      },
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
        <h1 class="hero-title">Гид по системе</h1>
        <p class="hero-lead">
          Собрали ключевое в одном месте, чтобы сэкономить ваше время. За пару минут вы посмотрите главные инструменты и откроете только то, что сейчас актуально. Эта страница останется открытой как навигатор.
        </p>
        <button type="button" class="hero-btn" @click="setStep(0)">
          Начать →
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
              <button type="button" class="sb-btn" @click="next">
                {{ isLast ? 'В начало гида ↺' : 'Дальше →' }}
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
  font-size: clamp(34px, 6vw, 52px);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.03em;
}
.hero-lead {
  margin: 0;
  max-width: 540px;
  font-size: clamp(16px, 2.2vw, 18px);
  line-height: 1.5;
  color: var(--light-muted);
}
.hero-btn {
  margin-top: 6px;
  border: 0;
  border-radius: 14px;
  padding: 16px 32px;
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
  margin: 0 0 10px;
  font-size: 16px;
  line-height: 1.45;
  color: var(--light-muted);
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
.sb-btn {
  border: 0;
  border-radius: 12px;
  padding: 14px 22px;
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
  .sb-line {
    display: none;
  }
  .sb-btn {
    padding: 13px 18px;
    font-size: 15px;
  }
}
</style>
