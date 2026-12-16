<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'

interface StepDef {
  id: number
  navTitle: string
  title: string
  subtitle: string
}

const steps: StepDef[] = [
  {
    id: 0,
    navTitle: 'Чекапы',
    title: 'Чекапы',
    subtitle: 'Бизнес как на ладони за 30 рабочих дней.',
  },
  {
    id: 1,
    navTitle: 'Инвест-хаб',
    title: 'Мультиссылки вместо PDF',
    subtitle: 'Интерактивная упаковка проекта под инвестора или покупателя.',
  },
  {
    id: 2,
    navTitle: 'Технологии',
    title: 'Технологии без первой линии',
    subtitle: 'Инженеры Ранскеил внутри бизнеса.',
  },
  {
    id: 3,
    navTitle: 'Где я',
    title: 'Усилить мои проекты',
    subtitle: 'Доступны новые возможности',
  },
]

const started = ref(false)
const activeStep = ref(0)
const visitedSteps = ref<Set<number>>(new Set())

type ScenarioKey = 'pack' | 'check' | 'strat'

interface ScenarioOption {
  key: ScenarioKey
  badge: string
  title: string
  desc: string
  messageLine: string
}

const scenarioOptions: ScenarioOption[] = [
  {
    key: 'pack',
    badge: 'УПАКОВКА СДЕЛКИ',
    title: 'Хочу как Optima Space — собрать мультиссылку под готовый проект',
    desc: 'Заберём вашу аналитику и расчёты, упакуем в персональную интерактивную мультиссылку через Модуль Роста.',
    messageLine: 'Упаковка сделки: собрать интерактивную мультиссылку под проект (как Optima Space).',
  },
  {
    key: 'check',
    badge: 'ПРОВЕРКА ИЛИ ПРОДАЖА',
    title: 'Нужен чекап бизнеса перед сделкой или покупкой',
    desc: 'Проведём независимый чекап по стандарту Честной цифры, соберём светофор рисков и паспорт цены.',
    messageLine: 'Проверка или продажа: провести чекап бизнеса перед сделкой или входом.',
  },
  {
    key: 'strat',
    badge: 'СТРАТСЕССИИ И СПРИНТЫ',
    title: 'Усилить мои проекты технологиями',
    desc: 'Соединим чекапы Честной цифры, мультиссылки Модуля Роста и ИИ-инструменты Ранскеил под ваши сделки и стратсессии.',
    messageLine: 'Усилить мои проекты технологиями: чекапы Честной цифры, мультиссылки и ИИ-инструменты Ранскеил.',
  },
]

const selectedScenarios = ref<Set<ScenarioKey>>(new Set(['pack']))
const copiedReport = ref(false)

function toggleScenario(key: ScenarioKey) {
  const next = new Set(selectedScenarios.value)
  if (next.has(key)) {
    if (next.size > 1) next.delete(key)
  } else {
    next.add(key)
  }
  selectedScenarios.value = next
  copiedReport.value = false
}

const checklistItems = [
  {
    stepIndex: 0,
    label: 'Чекапы на Честной цифре: продать, купить или усилить бизнес',
  },
  {
    stepIndex: 1,
    label: 'Инвест-хаб и мультиссылки Модуля Роста вместо PDF',
  },
  {
    stepIndex: 2,
    label: 'Технологии без первой линии: Ранскеил Фокус и Ультра',
  },
]

const messageForMikhail = computed(() => {
  const chosen = scenarioOptions
    .filter((item) => selectedScenarios.value.has(item.key))
    .map((item) => `• ${item.messageLine}`)
    .join('\n')

  return `Михаил, привет! Прошла гид по системе Честной цифры.\n\nИнтересует формат работы:\n${chosen}\n\nГотова обсудить детали и ближайший проект.`
})

async function copyMessageForMikhail() {
  try {
    await navigator.clipboard.writeText(messageForMikhail.value)
    copiedReport.value = true
    setTimeout(() => {
      copiedReport.value = false
    }, 3000)
  } catch {
    copiedReport.value = false
  }
}

function startGuide() {
  started.value = true
  activeStep.value = 0
  visitedSteps.value = new Set([0])
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function resetToWelcome() {
  started.value = false
  activeStep.value = 0
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function goToStep(index: number) {
  if (index < 0 || index >= steps.length) return
  started.value = true
  activeStep.value = index
  const next = new Set(visitedSteps.value)
  next.add(index)
  visitedSteps.value = next
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function nextStep() {
  if (activeStep.value < steps.length - 1) {
    goToStep(activeStep.value + 1)
  } else {
    resetToWelcome()
  }
}

const savedMeta: Array<{ el: HTMLMetaElement; prev: string | null }> = []
let prevTitle = ''

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null
  if (el) {
    savedMeta.push({ el, prev: el.getAttribute('content') })
    el.setAttribute('content', content)
  } else {
    el = document.createElement('meta')
    el.setAttribute(attrName, attrValue)
    el.setAttribute('content', content)
    document.head.appendChild(el)
    savedMeta.push({ el, prev: null })
  }
}

onMounted(() => {
  prevTitle = document.title
  const ogTitle = 'Гид по системе Честной цифры — для сделок и стратсессий'
  const ogDesc =
    'Чекапы за 30 рабочих дней, интерактивные мультиссылки вместо PDF и ИИ-инструменты Ранскеил для усиления проектов.'
  const ogUrl = 'https://0err.ru/start'
  const ogImage = 'https://0err.ru/og-start.png'

  document.title = ogTitle
  upsertMeta('name', 'description', ogDesc)
  upsertMeta('property', 'og:type', 'website')
  upsertMeta('property', 'og:site_name', 'Честная цифра')
  upsertMeta('property', 'og:title', ogTitle)
  upsertMeta('property', 'og:description', ogDesc)
  upsertMeta('property', 'og:url', ogUrl)
  upsertMeta('property', 'og:image', ogImage)
  upsertMeta('name', 'twitter:card', 'summary_large_image')
  upsertMeta('name', 'twitter:title', ogTitle)
  upsertMeta('name', 'twitter:description', ogDesc)
  upsertMeta('name', 'twitter:image', ogImage)
})

onBeforeUnmount(() => {
  if (prevTitle) document.title = prevTitle
  for (const item of savedMeta.reverse()) {
    if (item.prev === null) {
      item.el.remove()
    } else {
      item.el.setAttribute('content', item.prev)
    }
  }
})
</script>

<template>
  <div class="start-page">
    <div class="start-container">
      <nav class="start-breadcrumbs" aria-label="Хлебные крошки">
        <RouterLink to="/" class="crumb-link">Честная цифра</RouterLink>
        <span class="crumb-sep">/</span>
        <span class="crumb-current">Гид по системе</span>
      </nav>

      <!-- ЭКРАН ПРИВЕТСТВИЯ -->
      <section v-if="!started" class="welcome-screen">
        <div class="welcome-card">
          <div class="welcome-badge">НАВИГАТОР ПО СИСТЕМЕ</div>
          <h1 class="welcome-title">
            Гид по системе <span class="welcome-title-accent">Честной цифры</span>
          </h1>
          <p class="welcome-lead">
            Разобраться за 2 минуты и выбрать точку входа.
          </p>

          <div class="welcome-pillars">
            <div class="pillar-item">
              <span class="pillar-num">01</span>
              <span class="pillar-text">Чекапы перед продажей, покупкой и стратсессией</span>
            </div>
            <div class="pillar-item">
              <span class="pillar-num">02</span>
              <span class="pillar-text">Интерактивные мультиссылки вместо тяжёлых PDF</span>
            </div>
            <div class="pillar-item">
              <span class="pillar-num">03</span>
              <span class="pillar-text">Инженеры и ИИ-инструменты Ранскеил без первой линии</span>
            </div>
          </div>

          <div class="welcome-actions">
            <button type="button" class="btn-start-primary" @click="startGuide">
              <span>Пройти за 2 минуты</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      <!-- ОСНОВНОЙ ГИД (4 ШАГА) -->
      <template v-else>
        <div class="steps-nav-wrap">
          <div class="steps-nav" role="tablist" aria-label="Разделы гида">
            <button
              v-for="step in steps"
              :key="step.id"
              type="button"
              role="tab"
              :aria-selected="activeStep === step.id"
              class="step-tab"
              :class="{
                'is-active': activeStep === step.id,
                'is-visited': visitedSteps.has(step.id) && activeStep !== step.id,
              }"
              @click="goToStep(step.id)"
            >
              <span class="step-tab-num">{{ step.id + 1 }}</span>
              <span class="step-tab-label">{{ step.navTitle }}</span>
            </button>
          </div>
        </div>

        <header class="step-header">
          <h1 class="step-title">{{ steps[activeStep].title }}</h1>
          <p class="step-subtitle">{{ steps[activeStep].subtitle }}</p>
        </header>

        <!-- ШАГ 1: ЧЕКАПЫ -->
        <section v-if="activeStep === 0" class="step-body">
          <div class="cards-grid-3">
            <article class="guide-card card-light">
              <div class="card-tag">ПРОДАТЬ БИЗНЕС</div>
              <h2 class="card-title">Чекап перед продажей</h2>
              <p class="card-text">
                Подтвердить чистую прибыль и снять дисконт покупателя за непрозрачность. На выходе: карта рисков, светофор, паспорт цены и архив расчётов.
              </p>
              <div class="card-footer">
                <RouterLink to="/checkups/presale" target="_blank" rel="noopener noreferrer" class="card-link">
                  Состав чекапа ↗
                </RouterLink>
              </div>
            </article>

            <article class="guide-card card-light">
              <div class="card-tag">КУПИТЬ АКТИВ</div>
              <h2 class="card-title">Чекап перед сделкой</h2>
              <p class="card-text">
                Проверить экономику актива, скрытые обязательства и реалистичность модели до входа деньгами. На выходе: светофор рисков и инвест-паспорт.
              </p>
              <div class="card-footer">
                <RouterLink to="/checkups/invest" target="_blank" rel="noopener noreferrer" class="card-link">
                  Состав чекапа ↗
                </RouterLink>
              </div>
            </article>

            <article class="guide-card card-light">
              <div class="card-tag">УСИЛИТЬ КОМПАНИЮ</div>
              <h2 class="card-title">Глубокий чекап роста</h2>
              <p class="card-text">
                Найти ограничения в деньгах, воронке, команде и операциях по 10 блокам, чтобы убрать то, что мешает расти, и увеличить маржу перед стратсессией.
              </p>
              <div class="card-footer">
                <RouterLink to="/checkups/deep" target="_blank" rel="noopener noreferrer" class="card-link">
                  Состав чекапа ↗
                </RouterLink>
              </div>
            </article>
          </div>

          <div class="cases-block">
            <div class="cases-head">
              <span class="cases-label">ЖИВЫЕ КЕЙСЫ ЧЕКАПОВ</span>
            </div>
            <div class="cards-grid-2">
              <RouterLink to="/checkups/invest/vaffel" target="_blank" rel="noopener noreferrer" class="case-tile">
                <div class="case-tile-top">
                  <span class="case-badge">ИНВЕСТ-ЧЕКАП</span>
                  <span class="case-arrow">↗</span>
                </div>
                <h3 class="case-title">Кейс: Vaffel</h3>
                <p class="case-desc">Проверка экономики сети перед масштабированием и привлечением инвестиций.</p>
              </RouterLink>

              <RouterLink to="/checkups/invest/ubud" target="_blank" rel="noopener noreferrer" class="case-tile">
                <div class="case-tile-top">
                  <span class="case-badge">ИНВЕСТ-ЧЕКАП</span>
                  <span class="case-arrow">↗</span>
                </div>
                <h3 class="case-title">Кейс: Ubud</h3>
                <p class="case-desc">Разбор модели девелоперского проекта и проверка расчётов для входа инвестора.</p>
              </RouterLink>
            </div>
          </div>

          <div class="cheat-box">
            <span class="cheat-badge">ЧИТ-КОД</span>
            <p class="cheat-text">
              В основе — 185+ проведённых чекапов и 426 типовых сигналов риска. Весь поток в реальном времени открыт в блоке
              <RouterLink to="/#checkups-nonstop" target="_blank" rel="noopener noreferrer" class="inline-accent-link">«Чекапы нон-стоп» ↗</RouterLink>.
            </p>
          </div>
        </section>

        <!-- ШАГ 2: ИНВЕСТ-ХАБ И МУЛЬТИССЫЛКИ -->
        <section v-if="activeStep === 1" class="step-body">
          <div class="cards-grid-2-featured">
            <article class="guide-card card-dark">
              <h2 class="card-title">Кейс: Optima Space</h2>
              <p class="card-text">
                Вместо статичной презентации в PDF покупатель получает живую мультиссылку: финмодель, калькулятор доходности, сценарии выхода и подтверждённые цифры чекапа в одном окне.
              </p>
              <div class="card-actions-row">
                <RouterLink to="/checkups/invest/optima-space" target="_blank" rel="noopener noreferrer" class="btn-card-light">
                  Открыть кейс ↗
                </RouterLink>
                <RouterLink to="/optima-space/invest" target="_blank" rel="noopener noreferrer" class="btn-card-ghost">
                  Калькулятор сделки ↗
                </RouterLink>
              </div>
            </article>

            <article class="guide-card card-light">
              <div class="card-tag">ДВИЖОК УПАКОВКИ</div>
              <h2 class="card-title">Модуль Роста</h2>
              <p class="card-text">
                Собираем персональные мультиссылки под каждый проект, стратсессию или сделку: обновляемые показатели, интерактивные калькуляторы и защищённый доступ для инвесторов.
              </p>
              <div class="card-footer">
                <a href="https://gderost.ru/systems/modular.html" target="_blank" rel="noopener noreferrer" class="card-link">
                  Смотреть Модуль Роста ↗
                </a>
              </div>
            </article>
          </div>

          <div class="cheat-box">
            <span class="cheat-badge">ЧИТ-КОД</span>
            <p class="cheat-text">
              Если у вас уже есть расчёты и презентация по проекту, мы можем забрать их и упаковать в такую же мультиссылку без переделки вашей аналитики.
            </p>
          </div>
        </section>

        <!-- ШАГ 3: ТЕХНОЛОГИИ -->
        <section v-if="activeStep === 2" class="step-body">
          <div class="cards-grid-2-featured">
            <article class="guide-card card-dark">
              <div class="card-tag tag-dark-accent">РОСТ ПОД КОНТРОЛЕМ</div>
              <h2 class="card-title">Ранскеил Фокус</h2>
              <p class="card-text">
                Оцифровка гипотез в недельные HADI-циклы: авто-задачи, потоки данных и разбор полётов напрямую с инженерами без переписок с менеджерами.
              </p>
              <div class="card-actions-row">
                <a href="https://ultra.runscale.ru/?product=focus" target="_blank" rel="noopener noreferrer" class="btn-card-light">
                  Открыть Фокус ↗
                </a>
              </div>
            </article>

            <article class="guide-card card-light">
              <div class="card-tag">ЯДРО АВТОМАТИЗАЦИИ</div>
              <h2 class="card-title">Ранскеил Ультра</h2>
              <p class="card-text">
                Коннекторы к 1С, CRM, банкам и учётным системам, ИИ-агенты контроля метрик и сборка дашбордов без раздувания штата.
              </p>
              <div class="card-footer">
                <a href="https://ultra.runscale.ru/?product=ultra" target="_blank" rel="noopener noreferrer" class="card-link">
                  Возможности Ультры ↗
                </a>
              </div>
            </article>
          </div>

          <article class="guide-card card-light card-wide">
            <div class="card-wide-inner">
              <div class="card-wide-copy">
                <h2 class="card-title">Экскурсия в бизнес-машину Ультры</h2>
                <p class="card-text">
                  Живой контур работы: как собираются сигналы по компаниям, как запускаются спринты и как выглядит система изнутри в реальном времени.
                </p>
              </div>
              <div class="card-wide-action">
                <a href="https://ultra.runscale.ru/live" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                  Смотреть запуски ↗
                </a>
              </div>
            </div>
          </article>
        </section>

        <!-- ШАГ 4: ГДЕ Я -->
        <section v-if="activeStep === 3" class="step-body">
          <!-- БЛОК 1: СЕЙЧАС -->
          <div class="roadmap-panel">
            <div class="roadmap-panel-head">
              <span class="roadmap-pill pill-neutral">СЕЙЧАС</span>
              <h2 class="roadmap-heading">Есть понимание системы</h2>
            </div>
            <div class="checklist-list">
              <button
                v-for="item in checklistItems"
                :key="item.stepIndex"
                type="button"
                class="checklist-row"
                @click="goToStep(item.stepIndex)"
              >
                <span class="checklist-left">
                  <svg
                    v-if="visitedSteps.has(item.stepIndex)"
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="preview-icon icon-checked"
                    aria-hidden="true"
                  >
                    <path d="M21.801 10A10 10 0 1 1 17 3.335" />
                    <path d="m9 11 3 3L22 4" />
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
                    class="preview-icon icon-unchecked"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                  <span class="checklist-label">{{ item.label }}</span>
                </span>
                <span class="checklist-back" aria-label="Вернуться к разделу">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="preview-icon">
                    <path d="M9 14 4 9l5-5" />
                    <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />
                  </svg>
                </span>
              </button>
            </div>
          </div>

          <!-- БЛОК 2: ДАЛЕЕ -->
          <div class="roadmap-panel">
            <div class="roadmap-panel-head">
              <span class="roadmap-pill pill-accent">ДАЛЕЕ</span>
              <h2 class="roadmap-heading">Точка входа</h2>
            </div>

            <div class="scenarios-list">
              <button
                v-for="opt in scenarioOptions"
                :key="opt.key"
                type="button"
                class="scenario-card"
                :class="{ 'is-selected': selectedScenarios.has(opt.key) }"
                @click="toggleScenario(opt.key)"
              >
                <span class="scenario-icon-wrap">
                  <svg
                    v-if="selectedScenarios.has(opt.key)"
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="preview-icon scenario-bullet-active"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="1" />
                    <circle cx="12" cy="12" r="10" />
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
                    class="preview-icon scenario-bullet-idle"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                </span>
                <span class="scenario-content">
                  <span class="scenario-badge">{{ opt.badge }}</span>
                  <span class="scenario-title">{{ opt.title }}</span>
                  <span class="scenario-desc">{{ opt.desc }}</span>
                </span>
              </button>
            </div>

            <div class="message-composer">
              <div class="composer-label">ГОТОВОЕ СООБЩЕНИЕ ДЛЯ МИХАИЛА</div>
              <pre class="composer-preview">{{ messageForMikhail }}</pre>
              <div class="composer-actions">
                <button
                  type="button"
                  class="btn-copy-mikhail"
                  :class="{ 'is-copied': copiedReport }"
                  @click="copyMessageForMikhail"
                >
                  <svg
                    v-if="copiedReport"
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="preview-icon"
                    aria-hidden="true"
                  >
                    <path d="M10.1 2.182a10 10 0 0 1 3.8 0" />
                    <path d="M13.9 21.818a10 10 0 0 1-3.8 0" />
                    <path d="M17.609 3.72a10 10 0 0 1 2.69 2.7" />
                    <path d="M2.182 13.9a10 10 0 0 1 0-3.8" />
                    <path d="M20.28 17.61a10 10 0 0 1-2.7 2.69" />
                    <path d="M21.818 10.1a10 10 0 0 1 0 3.8" />
                    <path d="M3.721 6.391a10 10 0 0 1 2.7-2.69" />
                    <path d="m6.163 21.117-2.906.85a1 1 0 0 1-1.236-1.169l.965-2.98" />
                    <path d="m16 9-5.5 5.5L8 12" />
                  </svg>
                  <span>{{ copiedReport ? 'Можно отправлять Михаилу' : 'Скопировать для Михаила' }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- БЛОК 3: РЕЗУЛЬТАТ + ПАРТНЁРСКИЙ КОНТУР -->
          <div class="cards-grid-2-featured">
            <article class="guide-card card-light">
              <div class="card-tag">РЕЗУЛЬТАТ</div>
              <h2 class="card-title">Инвест-хабы и мультиссылки вместо PDF</h2>
              <p class="card-text">
                Ваши клиенты получают прозрачную цифру и живую интерактивную витрину сделки, а вы — технологический бэк-офис без рутины.
              </p>
              <div class="card-footer">
                <RouterLink to="/apply?mode=test-drive" target="_blank" rel="noopener noreferrer" class="card-link">
                  Запросить тест-драйв ↗
                </RouterLink>
              </div>
            </article>

            <article class="guide-card card-light">
              <div class="card-tag">ПАРТНЁРСКИЙ КОНТУР</div>
              <h2 class="card-title">Всё прозрачно</h2>
              <p class="card-text">
                До 50% с каждого чекапа и до 15% от комиссии M&amp;A-сделки. Юридический контур, сбор данных и инженеры — на стороне платформы.
              </p>
              <div class="card-footer">
                <RouterLink to="/pro" target="_blank" rel="noopener noreferrer" class="card-link">
                  Оценить предложение ↗
                </RouterLink>
              </div>
            </article>
          </div>
        </section>
      </template>
    </div>

    <!-- НИЖНИЙ СВЕТЛЫЙ СТИКИ-БАР -->
    <footer v-if="started" class="sticky-footer">
      <div class="sticky-footer-inner">
        <span class="sticky-step-counter">Шаг {{ activeStep + 1 }} из {{ steps.length }}</span>
        <button
          type="button"
          class="sticky-cta"
          :class="activeStep < steps.length - 1 ? 'sticky-cta--next' : 'sticky-cta--restart'"
          @click="nextStep"
        >
          <template v-if="activeStep < steps.length - 1">
            <span>Дальше</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </template>
          <template v-else>
            <span>В начало гида</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 14 4 9l5-5" />
              <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />
            </svg>
          </template>
        </button>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.start-page {
  min-height: 100vh;
  background: #141810;
  color: #ebf1e5;
  padding-bottom: 96px;
}

.start-container {
  max-width: 1080px;
  margin: 0 auto;
  padding: 24px 20px 48px;
}

/* Хлебные крошки */
.start-breadcrumbs {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
  color: #8f9888;
  margin-bottom: 24px;
}

.crumb-link {
  color: #b7c0af;
  text-decoration: none;
  transition: color 0.15s ease;
}

.crumb-link:hover {
  color: #ebf1e5;
}

.crumb-sep {
  opacity: 0.45;
}

.crumb-current {
  color: #7c8576;
}

/* Приветственный экран */
.welcome-screen {
  min-height: calc(100vh - 160px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.welcome-card {
  width: 100%;
  max-width: 720px;
  background: #1c2118;
  border: 1px solid rgba(235, 241, 229, 0.1);
  border-radius: 28px;
  padding: 44px 40px;
  text-align: center;
}

.welcome-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #9ba593;
  background: rgba(235, 241, 229, 0.07);
  padding: 6px 14px;
  border-radius: 999px;
  margin-bottom: 20px;
}

.welcome-title {
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: clamp(32px, 5vw, 52px);
  line-height: 1.06;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: #ebf1e5;
  margin: 0 0 16px;
}

.welcome-title-accent {
  color: #e86a33;
}

.welcome-lead {
  font-size: 18px;
  line-height: 1.5;
  color: #aeb7a6;
  max-width: 540px;
  margin: 0 auto 32px;
}

.welcome-pillars {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  text-align: left;
  margin-bottom: 34px;
}

.pillar-item {
  background: rgba(235, 241, 229, 0.04);
  border: 1px solid rgba(235, 241, 229, 0.08);
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pillar-num {
  font-family: 'CHC-IBM-Plex-Mono', monospace;
  font-size: 12px;
  font-weight: 600;
  color: #e86a33;
}

.pillar-text {
  font-size: 13.5px;
  line-height: 1.4;
  color: #dce3d5;
}

.welcome-actions {
  display: flex;
  justify-content: center;
}

.btn-start-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: #e86a33;
  color: #ffffff;
  border: none;
  border-radius: 14px;
  padding: 16px 28px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.15s ease, background-color 0.15s ease;
}

.btn-start-primary:hover {
  background: #f0753f;
  transform: translateY(-1px);
}

/* Таб-навигация */
.steps-nav-wrap {
  margin-bottom: 28px;
}

.steps-nav {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  background: #1b2017;
  padding: 6px;
  border-radius: 18px;
  border: 1px solid rgba(235, 241, 229, 0.08);
}

.step-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 12px;
  border: none;
  border-radius: 13px;
  background: transparent;
  color: #9aa393;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
  min-width: 0;
}

.step-tab:hover {
  color: #ebf1e5;
}

.step-tab.is-active {
  background: #ebf1e5;
  color: #141810;
}

.step-tab-num {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  background: rgba(235, 241, 229, 0.1);
  color: inherit;
  flex-shrink: 0;
}

.step-tab.is-active .step-tab-num {
  background: #141810;
  color: #ebf1e5;
}

.step-tab.is-visited .step-tab-num {
  background: rgba(143, 184, 114, 0.2);
  color: #a9cf8c;
}

.step-tab-label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Заголовок шага */
.step-header {
  margin-bottom: 28px;
}

.step-title {
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: clamp(28px, 4.2vw, 44px);
  line-height: 1.08;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #ebf1e5;
  margin: 0 0 10px;
}

.step-subtitle {
  font-size: 17px;
  line-height: 1.45;
  color: #9ba494;
  margin: 0;
}

/* Контент шагов */
.step-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.cards-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.cards-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.cards-grid-2-featured {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.guide-card {
  border-radius: 22px;
  padding: 26px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 18px;
}

.card-light {
  background: #ebf1e5;
  color: #141810;
}

.card-dark {
  background: #1f251b;
  color: #ebf1e5;
  border: none;
}

.card-tag {
  display: inline-block;
  align-self: flex-start;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 5px 10px;
  border-radius: 7px;
  background: rgba(20, 24, 16, 0.08);
  color: #141810;
}

.tag-dark-accent {
  background: rgba(232, 106, 51, 0.18);
  color: #f38a5b;
}

.card-title {
  font-size: 21px;
  line-height: 1.22;
  font-weight: 700;
  margin: 0;
}

.card-text {
  font-size: 14.5px;
  line-height: 1.52;
  margin: 0;
  opacity: 0.84;
  flex: 1;
}

.card-footer {
  padding-top: 4px;
}

.card-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 700;
  color: #141810;
  text-decoration: none;
  border-bottom: 1.5px solid rgba(20, 24, 16, 0.28);
  padding-bottom: 2px;
  transition: border-color 0.15s ease;
}

.card-link:hover {
  border-color: #141810;
}

.card-actions-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.btn-card-light {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #ebf1e5;
  color: #141810;
  font-size: 14px;
  font-weight: 600;
  padding: 11px 16px;
  border-radius: 11px;
  text-decoration: none;
}

.btn-card-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(235, 241, 229, 0.1);
  color: #ebf1e5;
  font-size: 14px;
  font-weight: 600;
  padding: 11px 16px;
  border-radius: 11px;
  text-decoration: none;
}

.btn-card-dark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #141810;
  color: #ebf1e5;
  font-size: 14px;
  font-weight: 600;
  padding: 12px 18px;
  border-radius: 12px;
  text-decoration: none;
  white-space: nowrap;
}

.card-wide-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.card-wide-copy {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 680px;
}

/* Кейсы на Шаге 1 */
.cases-block {
  background: #1b2017;
  border: 1px solid rgba(235, 241, 229, 0.08);
  border-radius: 22px;
  padding: 20px;
}

.cases-head {
  margin-bottom: 14px;
}

.cases-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.07em;
  color: #8f9888;
}

.case-tile {
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: #23291e;
  border-radius: 16px;
  padding: 18px 20px;
  text-decoration: none;
  color: #ebf1e5;
  transition: background-color 0.15s ease;
}

.case-tile:hover {
  background: #2a3124;
}

.case-tile-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.case-badge {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: #a9cf8c;
}

.case-arrow {
  font-size: 16px;
  color: #9ba494;
}

.case-title {
  font-size: 17px;
  font-weight: 700;
  margin: 0;
}

.case-desc {
  font-size: 13.5px;
  line-height: 1.45;
  color: #aeb7a6;
  margin: 0;
}

/* Чит-код */
.cheat-box {
  display: flex;
  align-items: center;
  gap: 14px;
  background: rgba(235, 241, 229, 0.05);
  border: 1px solid rgba(235, 241, 229, 0.09);
  border-radius: 16px;
  padding: 16px 20px;
}

.cheat-badge {
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 5px 10px;
  border-radius: 7px;
  background: rgba(169, 207, 140, 0.15);
  color: #b8dc9c;
}

.cheat-text {
  font-size: 14px;
  line-height: 1.45;
  color: #cfd7c8;
  margin: 0;
}

.inline-accent-link {
  color: #ebf1e5;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* Шаг 4: Дорожная карта */
.roadmap-panel {
  background: #1b2017;
  border: 1px solid rgba(235, 241, 229, 0.09);
  border-radius: 22px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.roadmap-panel-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.roadmap-pill {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 5px 11px;
  border-radius: 999px;
  flex-shrink: 0;
}

.pill-neutral {
  background: rgba(235, 241, 229, 0.12);
  color: #dce3d5;
}

.pill-accent {
  background: #e86a33;
  color: #ffffff;
}

.roadmap-heading {
  font-size: 19px;
  font-weight: 700;
  margin: 0;
  color: #ebf1e5;
}

.checklist-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.checklist-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  background: #242a1f;
  border: 1px solid rgba(235, 241, 229, 0.07);
  border-radius: 14px;
  padding: 14px 16px;
  color: #ebf1e5;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.checklist-row:hover {
  background: #2b3225;
}

.checklist-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.preview-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}

.icon-checked {
  color: #9fd17b;
}

.icon-unchecked {
  color: #7c8576;
}

.checklist-label {
  font-size: 14.5px;
  font-weight: 500;
  line-height: 1.4;
}

.checklist-back {
  color: #9ba494;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

/* Выбор сценариев */
.scenarios-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.scenario-card {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 14px;
  background: #22281d;
  border: 1.5px solid rgba(235, 241, 229, 0.1);
  border-radius: 16px;
  padding: 16px 18px;
  text-align: left;
  color: #ebf1e5;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.scenario-card:hover {
  border-color: rgba(235, 241, 229, 0.24);
}

.scenario-card.is-selected {
  background: rgba(232, 106, 51, 0.08);
  border-color: #e86a33;
}

.scenario-icon-wrap {
  padding-top: 2px;
  flex-shrink: 0;
}

.scenario-bullet-active {
  color: #e86a33;
}

.scenario-bullet-idle {
  color: #7c8576;
}

.scenario-content {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.scenario-badge {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #9fd17b;
}

.scenario-card.is-selected .scenario-badge {
  color: #f38a5b;
}

.scenario-title {
  font-size: 16px;
  font-weight: 700;
  line-height: 1.35;
  color: #ebf1e5;
}

.scenario-desc {
  font-size: 14px;
  line-height: 1.45;
  color: #9fd17b;
}

.scenario-card.is-selected .scenario-desc {
  color: #f2a27d;
}

/* Блок сообщения для Михаила */
.message-composer {
  background: #141810;
  border: 1px solid rgba(235, 241, 229, 0.1);
  border-radius: 16px;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.composer-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #8f9888;
}

.composer-preview {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: #dce3d5;
}

.composer-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.btn-copy-mikhail {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: #ebf1e5;
  color: #141810;
  border: none;
  border-radius: 12px;
  padding: 12px 18px;
  font-size: 14.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.btn-copy-mikhail.is-copied {
  background: #9fd17b;
  color: #141810;
}

/* Нижний светлый стики-футер */
.sticky-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  background: #ebf1e5;
  color: #141810;
  border-top: 1px solid rgba(20, 24, 16, 0.12);
  box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.28);
  padding: 12px 20px calc(12px + env(safe-area-inset-bottom, 0px));
}

.sticky-footer-inner {
  max-width: 1080px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.sticky-step-counter {
  font-size: 14px;
  font-weight: 600;
  color: #3a4233;
}

.sticky-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  border-radius: 12px;
  padding: 12px 22px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.15s ease;
}

.sticky-cta--next {
  background: #e86a33;
  color: #ffffff;
}

.sticky-cta--next:hover {
  background: #f0753f;
}

.sticky-cta--restart {
  background: #141810;
  color: #ebf1e5;
}

.sticky-cta--restart:hover {
  background: #23291e;
}

/* Адаптив под мобильные экраны */
@media (max-width: 860px) {
  .cards-grid-3 {
    grid-template-columns: 1fr;
  }

  .cards-grid-2-featured,
  .cards-grid-2 {
    grid-template-columns: 1fr;
  }

  .card-wide-inner {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 720px) {
  .start-container {
    padding: 18px 16px 36px;
  }

  .welcome-card {
    padding: 30px 20px;
    border-radius: 22px;
  }

  .welcome-title-accent {
    display: block;
  }

  .welcome-lead {
    font-size: 16px;
    margin-bottom: 24px;
  }

  .welcome-pillars {
    grid-template-columns: 1fr;
    gap: 10px;
    margin-bottom: 26px;
  }

  .btn-start-primary {
    width: 100%;
  }

  .steps-nav {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .step-tab {
    justify-content: flex-start;
    padding: 10px 12px;
    font-size: 13.5px;
  }

  .cheat-box {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .roadmap-panel {
    padding: 18px 16px;
  }

  .card-actions-row,
  .composer-actions {
    flex-direction: column;
    width: 100%;
  }

  .btn-card-light,
  .btn-card-ghost,
  .btn-card-dark,
  .btn-copy-mikhail {
    width: 100%;
    box-sizing: border-box;
  }
}
</style>
