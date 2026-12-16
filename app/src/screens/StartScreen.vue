<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'

type StepId = 'checkups' | 'multilinks' | 'tech' | 'next'

interface ScenarioOption {
  id: string
  label: string
  summary: string
}

const router = useRouter()

useHead({
  title: 'Гид по системе — Честная цифра',
  meta: [
    {
      name: 'description',
      content:
        'Короткий навигатор по системе Честной цифры: чекапы бизнеса за 15–30 рабочих дней, интерактивные мультиссылки вместо PDF и технологии Ранскеил.'
    }
  ]
})

const started = ref(false)
const activeStep = ref<StepId>('checkups')
const isSummaryModalOpen = ref(false)
const copied = ref(false)

const visitedSteps = ref<Record<StepId, boolean>>({
  checkups: false,
  multilinks: false,
  tech: false,
  next: false
})

const scenarioOptions: ScenarioOption[] = [
  {
    id: 'deal-packaging',
    label: 'Упаковка сделки и инвест-хабы',
    summary:
      'Соберём вашу аналитику и расчёты в персональную интерактивную мультиссылку через Модуль Роста.'
  },
  {
    id: 'pre-deal-checkup',
    label: 'Проверка бизнеса перед покупкой или продажей',
    summary:
      'Проведём предпродажный или инвест-чекап: зафиксируем реальную прибыль, риски и диапазон цены за 30 рабочих дней.'
  },
  {
    id: 'strat-session-growth',
    label: 'Стратсессии и рост эффективности',
    summary:
      'Соединим чекапы Честной цифры, мультиссылки Модуля Роста и ИИ-инструменты Ранскеил под ваши сделки и стратсессии.'
  }
]

const selectedScenarioIds = ref<string[]>([])

const steps: Array<{ id: StepId; label: string }> = [
  { id: 'checkups', label: 'Чекапы' },
  { id: 'multilinks', label: 'Мультиссылки' },
  { id: 'tech', label: 'Технологии' },
  { id: 'next', label: 'Где я' }
]

const stepOrder: StepId[] = ['checkups', 'multilinks', 'tech', 'next']

const currentStepIndex = computed(() => stepOrder.indexOf(activeStep.value))

const visitedCount = computed(
  () => Object.values(visitedSteps.value).filter(Boolean).length
)

const selectedScenarios = computed(() =>
  scenarioOptions.filter((option) => selectedScenarioIds.value.includes(option.id))
)

const generatedCodeForMikhail = computed(() => {
  const chosenLabels =
    selectedScenarios.value.length > 0
      ? selectedScenarios.value.map((item) => item.label).join(' + ')
      : 'Сценарий не выбран'

  const visitedLabels = steps
    .filter((s) => visitedSteps.value[s.id])
    .map((s) => s.label)
    .join(', ')

  return `0ERR-START | ${chosenLabels} | Разделы: ${visitedLabels || 'нет'} (${visitedCount.value}/4)`
})

function startGuide() {
  started.value = true
  selectStep('checkups')
}

function resetToWelcome() {
  started.value = false
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function selectStep(id: StepId) {
  activeStep.value = id
  visitedSteps.value[id] = true
  copied.value = false
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function toggleVisited(id: StepId) {
  visitedSteps.value[id] = !visitedSteps.value[id]
  copied.value = false
}

function goNext() {
  const nextIdx = currentStepIndex.value + 1
  if (nextIdx < stepOrder.length) {
    selectStep(stepOrder[nextIdx])
  } else {
    openSummaryModal()
  }
}

function goHome() {
  router.push('/')
}

function openSummaryModal() {
  copied.value = false
  isSummaryModalOpen.value = true
}

function closeSummaryModal() {
  isSummaryModalOpen.value = false
}

function toggleScenario(id: string) {
  copied.value = false
  if (selectedScenarioIds.value.includes(id)) {
    selectedScenarioIds.value = selectedScenarioIds.value.filter((item) => item !== id)
  } else {
    selectedScenarioIds.value = [...selectedScenarioIds.value, id]
  }
}

async function copyForMikhail() {
  const scenariosText =
    selectedScenarios.value.length > 0
      ? selectedScenarios.value
          .map((item, idx) => `${idx + 1}. ${item.label}
   ${item.summary}`)
          .join('\n')
      : '— Сценарий пока не выбран'

  const payload = [
    'Привет, Михаил! Прошла гид по системе Честной цифры (/start).',
    '',
    'Выбранные сценарии:',
    scenariosText,
    '',
    `Код для сверки: ${generatedCodeForMikhail.value}`
  ].join('\n')

  try {
    await navigator.clipboard.writeText(payload)
    copied.value = true
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <main class="start-page">
    <!-- WELCOME SCREEN -->
    <section v-if="!started" class="welcome-screen">
      <div class="welcome-card">
        <span class="welcome-eyebrow">Навигатор по системе</span>
        <h1 class="welcome-title">
          Гид по системе <span class="title-line-break">Честной цифры</span>
        </h1>
        <p class="welcome-lead">
          В основе системы — экспертиза и технологии <strong>Ранскеил</strong>:
          быстрая и доступная аналитика, которая экономит недели ручной работы
          и помогает уверенно продать, купить или усилить бизнес.
        </p>

        <div class="welcome-actions">
          <button type="button" class="btn-primary" @click="startGuide">
            <span>Пройти за 2 минуты</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
          <button type="button" class="btn-ghost" @click="goHome">
            На главную
          </button>
        </div>
      </div>
    </section>

    <!-- STEPPER SHELL -->
    <section v-else class="guide-shell">
      <header class="guide-topbar">
        <div class="breadcrumbs">
          <button type="button" class="crumb-link" @click="goHome">
            Честная цифра
          </button>
          <span class="crumb-sep">/</span>
          <button type="button" class="crumb-link" @click="resetToWelcome">
            Гид по системе
          </button>
        </div>

        <nav class="step-tabs" aria-label="Разделы гида">
          <button
            v-for="(step, idx) in steps"
            :key="step.id"
            type="button"
            class="step-tab"
            :class="{
              'is-active': activeStep === step.id,
              'is-visited': visitedSteps[step.id] && activeStep !== step.id
            }"
            @click="selectStep(step.id)"
          >
            <span class="step-num">{{ idx + 1 }}</span>
            <span class="step-label">{{ step.label }}</span>
          </button>
        </nav>
      </header>

      <!-- STEP 1: ЧЕКАПЫ -->
      <article v-if="activeStep === 'checkups'" class="step-content">
        <div class="step-header">
          <h1 class="step-title">
            Чекапы бизнеса: <span class="accent-inline">точность за 15–30 дней</span>
          </h1>
          <p class="step-subtitle">
            Один бизнес, три задачи: усилить перед стратсессией, проверить перед покупкой или подтвердить цену к продаже. Полная картина без воды.
          </p>
        </div>

        <!-- Main dark card: 3 checkups -->
        <div class="card-dark">
          <div class="card-dark-head">
            <span class="pill pill-accent">Три сценария — три чекапа</span>
            <span class="meta-tag">185 чекапов · 426 сигналов</span>
          </div>
          <h2 class="card-dark-title">Выбирайте формат под задачу сделки или роста</h2>

          <div class="checkup-grid">
            <a
              href="/checkups/presale"
              target="_blank"
              rel="noopener noreferrer"
              class="checkup-item"
            >
              <div class="checkup-item-top">
                <span class="checkup-badge">Продажа · 30 дней</span>
                <span class="ext-arrow">↗</span>
              </div>
              <h3>Предпродажный чекап</h3>
              <p>
                Подтверждаем чистую прибыль и убираем дисконт за непрозрачность. На выходе: карта рисков, светофор, паспорт цены и архив расчётов.
              </p>
            </a>

            <a
              href="/checkups/invest"
              target="_blank"
              rel="noopener noreferrer"
              class="checkup-item"
            >
              <div class="checkup-item-top">
                <span class="checkup-badge">Покупка / раунд · 30 дней</span>
                <span class="ext-arrow">↗</span>
              </div>
              <h3>Чекап инвестпроекта</h3>
              <p>
                Проверяем экономику актива, скрытые обязательства и реалистичность модели до входа деньгами. На выходе: светофор рисков и инвест-паспорт для переговоров.
              </p>
            </a>

            <a
              href="/checkups/deep"
              target="_blank"
              rel="noopener noreferrer"
              class="checkup-item"
            >
              <div class="checkup-item-top">
                <span class="checkup-badge">Рост / стратсессия · 15 дней</span>
                <span class="ext-arrow">↗</span>
              </div>
              <h3>Глубокий чекап эффективности</h3>
              <p>
                Находим точки роста и устраняем всё, что тормозит масштаб по 10 блокам бизнеса — от финансов и воронки до команды и операций.
              </p>
            </a>
          </div>
        </div>

        <!-- Light cards: Cases -->
        <div class="cards-row-2">
          <a
            href="/checkups/invest/vaffel"
            target="_blank"
            rel="noopener noreferrer"
            class="card-light card-link"
          >
            <div class="card-top-row">
              <span class="pill pill-neutral">Кейс · Сеть общепита</span>
              <span class="ext-arrow">↗</span>
            </div>
            <h3>Vaffel: проверка модели и масштабирования</h3>
            <p>
              Как за 30 дней оцифровали экономику точек, выявили узкие места в юнит-экономике
              и собрали аргументы для инвесторов.
            </p>
          </a>

          <a
            href="https://0err.ru/checkups/invest/ubud"
            target="_blank"
            rel="noopener noreferrer"
            class="card-light card-link"
          >
            <div class="card-top-row">
              <span class="pill pill-neutral">Кейс · Недвижимость и девелопмент</span>
              <span class="ext-arrow">↗</span>
            </div>
            <h3>Ubud: аудит инвестпроекта до входа капитала</h3>
            <p>
              Стресс-тест финмодели, сроков окупаемости и рисков девелоперского проекта
              на базе методологии SCORE и DMAIC.
            </p>
          </a>
        </div>

        <!-- Cheat-code -->
        <div class="cheat-box">
          <div class="cheat-badge">Чит-код</div>
          <p>
            Не нужно объяснять методологию на пальцах: откройте
            <a href="/#checkups-nonstop" target="_blank" rel="noopener noreferrer"
              >живую ленту телеметрии ↗</a
            >
            или передайте клиенту
            <a href="/checkup/roadmap" target="_blank" rel="noopener noreferrer"
              >дорожную карту чекапа ↗</a
            >
            — там виден каждый шаг от «Списка 1-го дня» до финального паспорта.
          </p>
        </div>
      </article>

      <!-- STEP 2: МУЛЬТИССЫЛКИ -->
      <article v-else-if="activeStep === 'multilinks'" class="step-content">
        <div class="step-header">
          <h1 class="step-title">
            Мультиссылки вместо PDF: <span class="accent-inline">живая упаковка</span>
          </h1>
          <p class="step-subtitle">
            Статичные презентации устаревают в день отправки. Интерактивный хаб собирает цифры, калькулятор и документы в одной ссылке с аналитикой просмотров.
          </p>
        </div>

        <!-- Main dark card: Optima Space -->
        <div class="card-dark card-dark--borderless">
          <div class="card-dark-head">
            <span class="pill pill-accent">Интерактивный инвест-хаб</span>
            <span class="meta-tag">Коммерческая недвижимость</span>
          </div>
          <h2 class="card-dark-title">Кейс: Optima Space</h2>
          <p class="card-dark-desc">
            Вместо тяжёлого PDF на 40 слайдов инвестор получает единую страницу с живым
            расчётом доходности, структурой сделки и проверенными показателями чекапа.
          </p>

          <div class="dual-links">
            <a
              href="/optima-space/invest"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-card-primary"
            >
              <span>Открыть инвест-калькулятор</span>
              <span>↗</span>
            </a>
            <a
              href="https://0err.ru/checkups/invest/optima-space"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-card-secondary"
            >
              <span>Смотреть разбор чекапа</span>
              <span>↗</span>
            </a>
          </div>
        </div>

        <!-- Light cards: Growth Module -->
        <div class="cards-row-2">
          <a
            href="https://gderost.ru/systems/modular.html"
            target="_blank"
            rel="noopener noreferrer"
            class="card-light card-link"
          >
            <div class="card-top-row">
              <span class="pill pill-orange-soft">Движок упаковки · Модуль Роста</span>
              <span class="ext-arrow">↗</span>
            </div>
            <h3>Как собираются мультиссылки под ваши сделки</h3>
            <p>
              Модуль Роста превращает таблицы и выводы чекапа в структурированный веб-хаб
              за 2–3 дня: с мобильной адаптацией, калькуляторами и быстрым обновлением цифр.
            </p>
          </a>

          <div class="card-light">
            <div class="card-top-row">
              <span class="pill pill-neutral">Для брокеров и консультантов</span>
            </div>
            <h3>Почему мультиссылка закрывает быстрее</h3>
            <ul class="clean-list">
              <li>Покупатель или инвестор сразу считает свой сценарий в калькуляторе</li>
              <li>Не нужно пересылать правки — цифры обновляются по той же ссылке</li>
              <li>Цифры опираются на верифицированный чекап, а не на обещания</li>
            </ul>
          </div>
        </div>

        <!-- Cheat-code -->
        <div class="cheat-box">
          <div class="cheat-badge">Чит-код</div>
          <p>
            Если у вас уже есть клиент на продажу актива или привлечение раунда, мы можем
            упаковать его материалы в такую же мультиссылку на базе нашего чекапа — без
            разработки с нуля.
          </p>
        </div>
      </article>

      <!-- STEP 3: ТЕХНОЛОГИИ -->
      <article v-else-if="activeStep === 'tech'" class="step-content">
        <div class="step-header">
          <h1 class="step-title">
            Технологии <span class="accent-inline">без первой линии</span>
          </h1>
          <p class="step-subtitle">
            ИИ-инструменты Ранскеил убирают рутину аналитика и связывают стратсессию с ежедневным трекингом гипотез без менеджеров-посредников.
          </p>
        </div>

        <!-- Main dark card: Runscale Focus -->
        <div class="card-dark card-dark--borderless">
          <div class="card-dark-head">
            <span class="pill pill-accent">Рост под контролем</span>
            <span class="meta-tag">Трекер после стратсессии</span>
          </div>
          <h2 class="card-dark-title">Ранскеил Фокус</h2>
          <p class="card-dark-desc">
            Оцифровка гипотез в недельные HADI-циклы: авто-задачи, потоки данных и разбор полётов напрямую с инженерами без переписок с менеджерами.
          </p>
          <div class="dual-links">
            <a
              href="https://ultra.runscale.ru/?product=focus"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-card-primary"
            >
              <span>Смотреть Ранскеил Фокус</span>
              <span>↗</span>
            </a>
          </div>
        </div>

        <!-- Light cards: Runscale Ultra & Live -->
        <div class="cards-row-2">
          <a
            href="https://ultra.runscale.ru/?product=ultra"
            target="_blank"
            rel="noopener noreferrer"
            class="card-light card-link"
          >
            <div class="card-top-row">
              <span class="pill pill-neutral">ИИ-ядро и аналитика</span>
              <span class="ext-arrow">↗</span>
            </div>
            <h3>Ранскеил Ультра</h3>
            <p>
              Автоматизация сбора сигналов, поиск узких мест в воронках и экономике без
              раздувания штата аналитиков.
            </p>
          </a>

          <a
            href="https://ultra.runscale.ru/live"
            target="_blank"
            rel="noopener noreferrer"
            class="card-light card-link"
          >
            <div class="card-top-row">
              <span class="ext-arrow">↗</span>
            </div>
            <h3>Экскурсия в бизнес-машину Ультры</h3>
            <p>
              Посмотрите, как в реальном времени работают дашборды, сигналы отклонений
              и трекинг задач на живых проектах.
            </p>
          </a>
        </div>

        <!-- Cheat-code -->
        <div class="cheat-box">
          <div class="cheat-badge">Чит-код</div>
          <p>
            После стратсессии 80% решений тонут в операционке. Связка «Глубокий чекап →
            Ранскеил Фокус» удерживает команду в ритме 4-недельных спринтов с понятными KPI.
          </p>
        </div>
      </article>

      <!-- STEP 4: ГДЕ Я -->
      <article v-else class="step-content">
        <div class="step-header">
          <h1 class="step-title">
            Где я: <span class="accent-inline">точка входа и сценарий</span>
          </h1>
          <p class="step-subtitle">
            Отметьте пройденные разделы и соберите короткий код для Михаила — чтобы сразу перейти к конкретному формату работы.
          </p>
        </div>

        <!-- Roadmap + Interactive Progress Checklist -->
        <div class="card-dark">
          <div class="card-dark-head">
            <span class="pill pill-accent">Маршрут знакомства</span>
            <span class="meta-tag">Пройдено: {{ visitedCount }} из 4</span>
          </div>
          <h2 class="card-dark-title">Сейчас → Далее → Результат</h2>

          <div class="roadmap-grid">
            <div class="roadmap-stage">
              <span class="stage-label">Сейчас</span>
              <p>Есть понимание системы</p>
              <div class="progress-checklist">
                <div
                  v-for="(step, idx) in steps"
                  :key="step.id"
                  class="progress-row"
                  :class="{ 'is-done': visitedSteps[step.id] }"
                >
                  <button
                    type="button"
                    class="progress-toggle"
                    @click="toggleVisited(step.id)"
                  >
                    <svg
                      v-if="visitedSteps[step.id]"
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      class="lucide lucide-circle-check-big preview-icon"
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
                      class="lucide lucide-circle preview-icon"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="10" />
                    </svg>
                    <span>{{ idx + 1 }}. {{ step.label }}</span>
                  </button>
                  <button
                    v-if="step.id !== 'next'"
                    type="button"
                    class="progress-jump"
                    aria-label="Перейти к разделу"
                    @click="selectStep(step.id)"
                  >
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
                      class="lucide lucide-undo-2 preview-icon"
                      aria-hidden="true"
                    >
                      <path d="M9 14 4 9l5-5" />
                      <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div class="roadmap-stage">
              <span class="stage-label">Далее</span>
              <p>Тест-драйв на пилотном проекте</p>
              <span class="stage-note">
                Созвон 30 минут с Михаилом: сверяем ваш кейс, выбираем чекап или формат
                мультиссылки и фиксируем условия старта.
              </span>
              <a
                href="/apply?mode=test-drive"
                target="_blank"
                rel="noopener noreferrer"
                class="stage-link"
              >
                Записаться на тест-драйв ↗
              </a>
            </div>

            <div class="roadmap-stage">
              <span class="stage-label">Результат</span>
              <p>Совместные сделки и проекты</p>
              <span class="stage-note">
                Инвест-хабы и мультиссылки вместо PDF, верифицированные чекапы для клиентов
                и ИИ-трекинг после стратсессий.
              </span>
              <button
                type="button"
                class="stage-action-btn"
                @click="openSummaryModal"
              >
                Выбрать сценарий и код ↗
              </button>
            </div>
          </div>
        </div>

        <!-- Secondary tiles: /pro & /legal -->
        <div class="cards-row-2">
          <a
            href="/pro"
            target="_blank"
            rel="noopener noreferrer"
            class="card-light card-link"
          >
            <div class="card-top-row">
              <span class="pill pill-neutral">Партнёрский контур</span>
              <span class="ext-arrow">↗</span>
            </div>
            <h3>Программа для партнёров и экспертов</h3>
            <p>
              Условия совместной работы для стратегов, брокеров и аналитиков: как встраивать
              чекапы и мультиссылки в ваши проекты.
            </p>
            <span class="tile-cta">Оценить предложение ↗</span>
          </a>

          <a
            href="/legal"
            target="_blank"
            rel="noopener noreferrer"
            class="card-light card-link"
          >
            <div class="card-top-row">
              <span class="pill pill-neutral">Всё прозрачно</span>
              <span class="ext-arrow">↗</span>
            </div>
            <h3>Документы, NDA и реквизиты</h3>
            <p>
              Регламент работы с конфиденциальными данными, оферта и юридическая структура
              Честной цифры.
            </p>
            <span class="tile-cta">Смотреть документы ↗</span>
          </a>
        </div>
      </article>

      <!-- BOTTOM NAVIGATION BAR -->
      <footer class="guide-footer">
        <button type="button" class="btn-secondary" @click="resetToWelcome">
          В начало
        </button>

        <button type="button" class="btn-primary" @click="goNext">
          <span>{{ currentStepIndex < stepOrder.length - 1 ? 'Дальше' : 'Собрать код для Михаила' }}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </button>
      </footer>
    </section>

    <!-- SUMMARY MODAL -->
    <div
      v-if="isSummaryModalOpen"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-modal-title"
      @click.self="closeSummaryModal"
    >
      <div class="modal-card">
        <div class="modal-head">
          <div>
            <span class="pill pill-accent">Финальный шаг</span>
            <h2 id="summary-modal-title" class="modal-title">
              Выберите подходящий сценарий
            </h2>
          </div>
          <button
            type="button"
            class="modal-close"
            aria-label="Закрыть окно"
            @click="closeSummaryModal"
          >
            ✕
          </button>
        </div>

        <p class="modal-desc">
          Отметьте один или несколько вариантов — ниже сформируется готовый текст и код,
          который можно в один клик скопировать и отправить Михаилу.
        </p>

        <div class="scenario-list">
          <button
            v-for="option in scenarioOptions"
            :key="option.id"
            type="button"
            class="scenario-option"
            :class="{ 'is-selected': selectedScenarioIds.includes(option.id) }"
            @click="toggleScenario(option.id)"
          >
            <span class="scenario-bullet" aria-hidden="true">
              <svg
                v-if="selectedScenarioIds.includes(option.id)"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="lucide lucide-circle-dot preview-icon"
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
                class="lucide lucide-circle preview-icon"
              >
                <circle cx="12" cy="12" r="10" />
              </svg>
            </span>

            <span class="scenario-body">
              <span class="scenario-label">{{ option.label }}</span>
              <span class="scenario-summary">{{ option.summary }}</span>
            </span>
          </button>
        </div>

        <div class="code-preview">
          <span class="code-label">Код для сверки:</span>
          <code class="code-value">{{ generatedCodeForMikhail }}</code>
        </div>

        <div class="modal-actions">
          <button
            type="button"
            class="btn-primary btn-copy"
            :class="{ 'is-copied': copied }"
            @click="copyForMikhail"
          >
            <template v-if="copied">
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
                class="lucide lucide-message-circle-dashed-check preview-icon"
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
              <span>Можно отправлять Михаилу</span>
            </template>
            <template v-else>
              <span>Скопировать для Михаила</span>
            </template>
          </button>

          <a
            href="/apply?mode=test-drive"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-secondary"
          >
            Перейти к заявке ↗
          </a>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.start-page {
  min-height: 100vh;
  background: #f5f5f3;
  color: #141413;
  font-family: inherit;
}

/* WELCOME */
.welcome-screen {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
}

.welcome-card {
  max-width: 680px;
  width: 100%;
  background: #ffffff;
  border: 1px solid #e4e4e0;
  border-radius: 24px;
  padding: 48px 40px;
  text-align: center;
  box-shadow: 0 12px 32px rgba(20, 20, 19, 0.05);
}

.welcome-eyebrow {
  display: inline-block;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #2563eb;
  background: rgba(37, 99, 235, 0.08);
  padding: 6px 14px;
  border-radius: 999px;
  margin-bottom: 20px;
}

.welcome-title {
  font-size: clamp(28px, 4.5vw, 44px);
  line-height: 1.12;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin: 0 0 18px;
  color: #141413;
}

.title-line-break {
  display: inline;
}

.welcome-lead {
  font-size: 17px;
  line-height: 1.55;
  color: #4b4b47;
  max-width: 560px;
  margin: 0 auto 32px;
}

.welcome-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

/* BUTTONS */
.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: #141413;
  color: #ffffff;
  border: none;
  border-radius: 14px;
  padding: 14px 24px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  transition: background 0.18s ease, transform 0.18s ease;
}

.btn-primary:hover {
  background: #2b2b28;
}

.btn-primary.is-copied {
  background: #15803d;
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #ffffff;
  color: #141413;
  border: 1px solid #d6d6d0;
  border-radius: 14px;
  padding: 13px 20px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  transition: background 0.18s ease, border-color 0.18s ease;
}

.btn-secondary:hover {
  background: #f0f0ec;
  border-color: #bcbcb4;
}

.btn-ghost {
  background: transparent;
  color: #5c5c57;
  border: 1px solid transparent;
  border-radius: 14px;
  padding: 13px 18px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
}

.btn-ghost:hover {
  color: #141413;
  background: rgba(20, 20, 19, 0.04);
}

/* SHELL */
.guide-shell {
  max-width: 1040px;
  margin: 0 auto;
  padding: 24px 20px 64px;
}

.guide-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 28px;
}

.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #6b6b66;
}

.crumb-link {
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  color: #4b4b47;
  cursor: pointer;
}

.crumb-link:hover {
  color: #141413;
  text-decoration: underline;
}

.crumb-sep {
  color: #a3a39e;
}

.step-tabs {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.step-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #ffffff;
  border: 1px solid #e2e2dd;
  border-radius: 999px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  color: #4b4b47;
  cursor: pointer;
  transition: all 0.16s ease;
}

.step-tab:hover {
  border-color: #bdbdb5;
  color: #141413;
}

.step-tab.is-active {
  background: #141413;
  border-color: #141413;
  color: #ffffff;
}

.step-tab.is-visited .step-num {
  background: #dcfce7;
  color: #15803d;
}

.step-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 700;
  background: #f0f0ec;
  color: #141413;
}

.step-tab.is-active .step-num {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
}

/* STEP CONTENT */
.step-header {
  margin-bottom: 24px;
}

.step-title {
  font-size: clamp(24px, 3.4vw, 34px);
  line-height: 1.18;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin: 0 0 10px;
}

.accent-inline {
  color: #2563eb;
}

.step-subtitle {
  font-size: 16px;
  line-height: 1.55;
  color: #4b4b47;
  max-width: 760px;
  margin: 0;
}

/* CARDS */
.card-dark {
  background: #171716;
  color: #f7f7f5;
  border-radius: 22px;
  padding: 28px;
  margin-bottom: 18px;
  border: 1px solid #2b2b29;
}

.card-dark--borderless {
  border: none;
}

.card-dark-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.meta-tag {
  font-size: 13px;
  color: #a3a39e;
}

.card-dark-title {
  font-size: 22px;
  font-weight: 700;
  margin: 0 0 12px;
  color: #ffffff;
}

.card-dark-desc {
  font-size: 15px;
  line-height: 1.55;
  color: #d1d1cc;
  max-width: 720px;
  margin: 0 0 20px;
}

.checkup-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 18px;
}

.checkup-item {
  display: flex;
  flex-direction: column;
  background: #222220;
  border: 1px solid #32322f;
  border-radius: 16px;
  padding: 18px;
  color: inherit;
  text-decoration: none;
  transition: border-color 0.18s ease, transform 0.18s ease;
}

.checkup-item:hover {
  border-color: #60a5fa;
  transform: translateY(-2px);
}

.checkup-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.checkup-badge {
  font-size: 12px;
  font-weight: 600;
  color: #93c5fd;
}

.checkup-item h3 {
  font-size: 17px;
  font-weight: 700;
  margin: 0 0 8px;
  color: #ffffff;
}

.checkup-item p {
  font-size: 14px;
  line-height: 1.5;
  color: #c7c7c2;
  margin: 0;
}

.dual-links {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.btn-card-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #2563eb;
  color: #ffffff;
  border-radius: 12px;
  padding: 12px 18px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}

.btn-card-primary:hover {
  background: #1d4ed8;
}

.btn-card-secondary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #262624;
  color: #f7f7f5;
  border-radius: 12px;
  padding: 12px 18px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}

.btn-card-secondary:hover {
  background: #333330;
}

.cards-row-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 18px;
}

.card-light {
  background: #ffffff;
  border: 1px solid #e4e4e0;
  border-radius: 20px;
  padding: 24px;
  color: #141413;
  text-decoration: none;
  display: flex;
  flex-direction: column;
}

.card-link {
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}

.card-link:hover {
  border-color: #93c5fd;
  box-shadow: 0 8px 24px rgba(20, 20, 19, 0.05);
  transform: translateY(-2px);
}

.card-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  min-height: 26px;
}

.card-light h3 {
  font-size: 18px;
  font-weight: 700;
  margin: 0 0 8px;
}

.card-light p {
  font-size: 14px;
  line-height: 1.55;
  color: #4b4b47;
  margin: 0;
}

.tile-cta {
  display: inline-block;
  margin-top: 14px;
  font-size: 14px;
  font-weight: 600;
  color: #2563eb;
}

.clean-list {
  margin: 4px 0 0;
  padding-left: 18px;
  font-size: 14px;
  line-height: 1.55;
  color: #4b4b47;
}

.clean-list li + li {
  margin-top: 6px;
}

/* PILLS */
.pill {
  display: inline-flex;
  align-items: center;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 11px;
  border-radius: 999px;
}

.pill-accent {
  background: rgba(37, 99, 235, 0.22);
  color: #93c5fd;
}

.pill-neutral {
  background: #f0f0ec;
  color: #4b4b47;
}

.pill-orange-soft {
  background: rgba(234, 88, 12, 0.12);
  color: #c2410c;
}

.ext-arrow {
  font-size: 15px;
  color: #8a8a84;
}

/* CHEAT BOX */
.cheat-box {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  background: #eef4ff;
  border: 1px solid #cfe0ff;
  border-radius: 16px;
  padding: 16px 20px;
}

.cheat-badge {
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  background: #2563eb;
  color: #ffffff;
  padding: 4px 10px;
  border-radius: 8px;
  margin-top: 2px;
}

.cheat-box p {
  margin: 0;
  font-size: 14px;
  line-height: 1.55;
  color: #1e3a8a;
}

.cheat-box a {
  color: #1d4ed8;
  font-weight: 600;
}

/* ROADMAP (STEP 4) */
.roadmap-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 18px;
}

.roadmap-stage {
  background: #222220;
  border: 1px solid #32322f;
  border-radius: 16px;
  padding: 18px;
  display: flex;
  flex-direction: column;
}

.stage-label {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #93c5fd;
  margin-bottom: 6px;
}

.roadmap-stage > p {
  font-size: 17px;
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 12px;
}

.stage-note {
  font-size: 13px;
  line-height: 1.5;
  color: #c7c7c2;
  margin-bottom: 16px;
}

.stage-link {
  margin-top: auto;
  font-size: 14px;
  font-weight: 600;
  color: #93c5fd;
  text-decoration: none;
}

.stage-link:hover {
  text-decoration: underline;
}

.stage-action-btn {
  margin-top: auto;
  align-self: flex-start;
  background: #2563eb;
  color: #ffffff;
  border: none;
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.stage-action-btn:hover {
  background: #1d4ed8;
}

.progress-checklist {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.progress-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: #191918;
  border-radius: 10px;
  padding: 6px 10px;
}

.progress-toggle {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: none;
  border: none;
  padding: 0;
  color: #d1d1cc;
  font-size: 14px;
  cursor: pointer;
  text-align: left;
}

.progress-row.is-done .progress-toggle {
  color: #ffffff;
}

.progress-row.is-done .preview-icon {
  color: #4ade80;
}

.progress-jump {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  padding: 4px;
  color: #93c5fd;
  cursor: pointer;
  border-radius: 6px;
}

.progress-jump:hover {
  background: rgba(147, 197, 253, 0.12);
}

.preview-icon {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
}

/* FOOTER */
.guide-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid #e4e4e0;
}

/* MODAL */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(20, 20, 19, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 1000;
}

.modal-card {
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  background: #ffffff;
  border-radius: 22px;
  padding: 28px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.22);
}

.modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.modal-title {
  font-size: 22px;
  font-weight: 700;
  margin: 8px 0 0;
}

.modal-close {
  background: #f0f0ec;
  border: none;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  font-size: 16px;
  cursor: pointer;
}

.modal-desc {
  font-size: 14px;
  line-height: 1.5;
  color: #4b4b47;
  margin: 0 0 18px;
}

.scenario-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 18px;
}

.scenario-option {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  width: 100%;
  text-align: left;
  background: #f8f8f6;
  border: 1px solid #e2e2dd;
  border-radius: 16px;
  padding: 14px 16px;
  cursor: pointer;
  transition: all 0.16s ease;
}

.scenario-option:hover {
  border-color: #bdbdb5;
}

.scenario-option.is-selected {
  background: #fff7ed;
  border-color: #fb923c;
}

.scenario-bullet {
  color: #8a8a84;
  margin-top: 1px;
}

.scenario-option.is-selected .scenario-bullet {
  color: #ea580c;
}

.scenario-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.scenario-label {
  font-size: 15px;
  font-weight: 700;
  color: #141413;
}

.scenario-summary {
  font-size: 13px;
  line-height: 1.45;
  color: #9a3412;
}

.code-preview {
  background: #f4f4f0;
  border-radius: 12px;
  padding: 12px 14px;
  margin-bottom: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.code-label {
  font-size: 12px;
  color: #6b6b66;
}

.code-value {
  font-size: 13px;
  font-weight: 600;
  color: #141413;
  word-break: break-word;
}

.modal-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.btn-copy {
  flex: 1;
  min-width: 220px;
}

@media (max-width: 860px) {
  .checkup-grid,
  .roadmap-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .title-line-break {
    display: block;
  }

  .welcome-card {
    padding: 36px 22px;
  }

  .cards-row-2 {
    grid-template-columns: 1fr;
  }

  .card-dark {
    padding: 20px;
  }
}
</style>
