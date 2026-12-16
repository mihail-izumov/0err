<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

interface StepItem {
  id: string;
  num: number;
  tab: string;
  title: string;
  subtitle: string;
}

interface EntryOption {
  id: 'multilink' | 'checkup' | 'partner';
  badge: string;
  want: string;
  action: string;
  codeTag: string;
}

const steps: StepItem[] = [
  {
    id: 'step-1',
    num: 1,
    tab: 'Чекапы',
    title: 'Продать, купить или усилить бизнес на твёрдых фактах',
    subtitle:
      'Каждая задача закрывается своим форматом проверки за 15–30 рабочих дней. На выходе — карта рисков, светофор показателей и подтверждённая модель вместо догадок.',
  },
  {
    id: 'step-2',
    num: 2,
    tab: 'Мультиссылки',
    title: 'Мультиссылки вместо PDF',
    subtitle:
      'Собираем сколько угодно живых моделей под ваши проекты и сделки. Инвестор или покупатель сам меняет параметры входа и сразу видит экономику без десятков слайдов.',
  },
  {
    id: 'step-3',
    num: 3,
    tab: 'Технологии',
    title: 'Технологии без первой линии',
    subtitle:
      'Вы работаете напрямую с инженерами и системами Ранскеил — без аккаунт-менеджеров, переписок и потерь времени. Потоки данных, трекер стратсессий и контроль отклонений в одном контуре.',
  },
  {
    id: 'step-4',
    num: 4,
    tab: 'Где я',
    title: 'Выберите точку входа под свой проект',
    subtitle:
      'Вы посмотрели, как устроены чекапы, мультиссылки и технологии без первой линии. Выберите сценарий ниже — система соберёт готовый код сообщения для Михаила.',
  },
];

const entryOptions: EntryOption[] = [
  {
    id: 'multilink',
    badge: 'Упаковка сделки',
    want: 'Хочу как Optima Space — собрать мультиссылку под готовый проект',
    action: 'Забираем вашу готовую аналитику и расчёты, упаковываем в живую интерактивную мультиссылку с калькулятором.',
    codeTag: 'MULTILINK-PACK',
  },
  {
    id: 'checkup',
    badge: 'Проверка и стратсессия',
    want: 'Хочу проверить сделку или оцифровать итоги стратсессии',
    action: 'Прогоняем цифры перед куплей/продажей за 15–30 дней или заводим план действий после стратсессии в Ранскеил Фокус.',
    codeTag: 'CHECKUP-FOCUS',
  },
  {
    id: 'partner',
    badge: 'Партнёрский контур',
    want: 'Хочу подключать ваши чекапы, мультиссылки и ИИ под своих клиентов',
    action: 'Выстраиваем совместный контур под ваши сделки и стратсессии без раздувания штата и лишней рутины.',
    codeTag: 'PARTNER-FLOW',
  },
];

const stepIndex = ref<number>(-1);
const visitedSteps = ref<Set<number>>(new Set());
const activeModal = ref<'focus' | 'ultra' | 'entry' | null>(null);
const selectedEntryId = ref<'multilink' | 'checkup' | 'partner'>('multilink');
const projectNote = ref<string>('');
const copied = ref<boolean>(false);

const currentStep = computed<StepItem | null>(() => {
  if (stepIndex.value < 0 || stepIndex.value >= steps.length) return null;
  return steps[stepIndex.value];
});

const checklistItems = computed(() => [
  {
    label: 'Сценарии сделок и форматы чекапов (15–30 дней)',
    done: visitedSteps.value.has(0),
    targetStep: 0,
  },
  {
    label: 'Мультиссылки вместо PDF на примере Optima Space',
    done: visitedSteps.value.has(1),
    targetStep: 1,
  },
  {
    label: 'Технологии без первой линии: Ранскеил Фокус и Ультра',
    done: visitedSteps.value.has(2),
    targetStep: 2,
  },
]);

const selectedEntry = computed<EntryOption>(() => {
  return entryOptions.find((o) => o.id === selectedEntryId.value) || entryOptions[0];
});

const generatedMessage = computed<string>(() => {
  const visitedNames = steps
    .slice(0, 3)
    .filter((_, idx) => visitedSteps.value.has(idx))
    .map((s) => s.tab);
  const pathInfo = visitedNames.length > 0 ? visitedNames.join(' → ') : 'Прямой вход с гида';
  const noteLine = projectNote.value.trim() ? `\nПроект / ссылка: ${projectNote.value.trim()}` : '';

  return [
    `Михаил, привет! Прошёл гид по Честной цифре [${selectedEntry.value.codeTag}].`,
    `Запрос: ${selectedEntry.value.want}.`,
    `Маршрут: ${pathInfo}.${noteLine}`,
  ].join('\n');
});

function markVisited(idx: number) {
  if (idx >= 0 && idx < steps.length) {
    const next = new Set(visitedSteps.value);
    next.add(idx);
    visitedSteps.value = next;
  }
}

function syncFromHash() {
  const hash = window.location.hash.replace('#', '');
  if (!hash) {
    stepIndex.value = -1;
    return;
  }
  const idx = steps.findIndex((s) => s.id === hash);
  if (idx !== -1) {
    stepIndex.value = idx;
    markVisited(idx);
  }
}

function goToStep(idx: number) {
  stepIndex.value = idx;
  if (idx >= 0 && idx < steps.length) {
    markVisited(idx);
    window.history.replaceState(null, '', `#${steps[idx].id}`);
  } else {
    window.history.replaceState(null, '', window.location.pathname);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function nextStep() {
  if (stepIndex.value < steps.length - 1) {
    goToStep(stepIndex.value + 1);
  } else {
    goToStep(-1);
  }
}

function openEntryModal(preset?: 'multilink' | 'checkup' | 'partner') {
  if (preset) {
    selectedEntryId.value = preset;
  }
  copied.value = false;
  activeModal.value = 'entry';
}

async function copyMessage() {
  try {
    await navigator.clipboard.writeText(generatedMessage.value);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2500);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = generatedMessage.value;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2500);
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && activeModal.value) {
    activeModal.value = null;
  }
}

onMounted(() => {
  syncFromHash();
  window.addEventListener('hashchange', syncFromHash);
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  window.removeEventListener('hashchange', syncFromHash);
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <div class="start-guide">
    <!-- Хлебные крошки показываем только внутри шагов 1–4 -->
    <nav v-if="stepIndex !== -1" class="guide-breadcrumbs" aria-label="Навигация по сайту">
      <a href="/" class="crumb-link">Честная цифра</a>
      <span class="crumb-sep">/</span>
      <button type="button" class="crumb-current is-clickable" @click="goToStep(-1)">
        Гид по системе
      </button>
    </nav>

    <!-- Приветственный экран -->
    <section v-if="stepIndex === -1" class="welcome-screen">
      <div class="welcome-badge">С чего начать</div>
      <h1 class="welcome-title">Гид по системе Честной цифры</h1>
      <p class="welcome-lead">
        Чекапы сделок, интерактивные мультиссылки вместо PDF и технологии Ранскеил без первой линии менеджеров. Разберитесь за 2 минуты и выберите формат под свой проект.
      </p>

      <button type="button" class="btn-primary btn-start" @click="goToStep(0)">
        <span>Пройти обзор за 2 минуты</span>
        <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 17 20 12 15 7" />
          <path d="M4 18v-2a4 4 0 0 1 4-4h12" />
        </svg>
      </button>
    </section>

    <!-- Экран шагов 1–4 -->
    <section v-else-if="currentStep" class="step-screen">
      <!-- Верхний степпер -->
      <div class="stepper-wrap">
        <div class="stepper-bar" role="tablist" aria-label="Шаги гида">
          <button
            v-for="(s, idx) in steps"
            :key="s.id"
            type="button"
            role="tab"
            :aria-selected="idx === stepIndex"
            class="stepper-item"
            :class="{ 'is-active': idx === stepIndex, 'is-done': idx < stepIndex }"
            @click="goToStep(idx)"
          >
            <span class="stepper-num">{{ s.num }}</span>
            <span class="stepper-label">{{ s.tab }}</span>
          </button>
        </div>
      </div>

      <!-- Заголовок шага -->
      <header class="step-header">
        <h1 class="step-title">{{ currentStep.title }}</h1>
        <p class="step-subtitle">{{ currentStep.subtitle }}</p>
      </header>

      <!-- ШАГ 1: ЧЕКАПЫ (ЗАДАЧА = КОНКРЕТНЫЙ ЧЕКАП + ЖИВЫЕ КЕЙСЫ VAFFEL И UBUD) -->
      <div v-if="stepIndex === 0" class="cards-layout">
        <div class="cards-row-3">
          <article class="card card-dark">
            <div class="card-top">
              <span class="tag tag-accent">Продать бизнес</span>
              <span class="tag tag-light">30 раб. дней</span>
            </div>
            <h2 class="card-title">Предпродажный чекап</h2>
            <p class="card-desc">
              Подтвердить чистую прибыль и снять дисконт покупателя за непрозрачность. На выходе: карта рисков, светофор, паспорт цены и архив расчётов.
            </p>
            <div class="card-actions">
              <a href="/checkups/presale" target="_blank" rel="noopener noreferrer" class="btn-card-light">
                Страница чекапа ↗
              </a>
            </div>
          </article>

          <article class="card card-light">
            <div class="card-top">
              <span class="tag tag-accent">Купить / привлечь</span>
              <span class="tag">30 раб. дней</span>
            </div>
            <h2 class="card-title">Инвестиционный чекап</h2>
            <p class="card-desc">
              Проверить экономику актива, скрытые обязательства и реалистичность модели до входа деньгами. На выходе: светофор рисков и инвест-паспорт с графиком траншей.
            </p>
            <div class="card-actions">
              <a href="/checkups/invest" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                Страница чекапа ↗
              </a>
            </div>
          </article>

          <article class="card card-light">
            <div class="card-top">
              <span class="tag tag-accent">Усилить бизнес</span>
              <span class="tag">15 раб. дней</span>
            </div>
            <h2 class="card-title">Глубокий чекап</h2>
            <p class="card-desc">
              Найти точки утечки денег и рычаги роста маржи по 10 блокам (финансы, воронка, команда, операции) перед стратсессией или масштабированием.
            </p>
            <div class="card-actions">
              <a href="https://0err.ru/checkups/deep" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                Страница чекапа ↗
              </a>
            </div>
          </article>
        </div>

        <!-- Кейсы реальных сделок: Vaffel и Ubud -->
        <div class="cards-row-2">
          <article class="card card-light">
            <div class="card-top">
              <span class="tag">Кейс сделки</span>
              <span class="tag tag-accent">Сеть и франшиза</span>
            </div>
            <h2 class="card-title">Vaffel: упаковка сети и сверка плана</h2>
            <p class="card-desc">
              Экономика точки, займы, доля в ресторане и сверка плана с фактом. На выходе — презентация для инвесторов и пакет ответов на возражения для отдела продаж.
            </p>
            <div class="card-actions">
              <a href="/checkups/invest/vaffel" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                Открыть кейс Vaffel ↗
              </a>
            </div>
          </article>

          <article class="card card-light">
            <div class="card-top">
              <span class="tag">Кейс сделки</span>
              <span class="tag tag-accent">Девелопмент</span>
            </div>
            <h2 class="card-title">Ubud: инвест-упаковка вилл</h2>
            <p class="card-desc">
              Полная оцифровка девелоперского проекта: стресс-тест финмодели, сценарии загрузки и прозрачная подача экономики объекта для входа инвесторов.
            </p>
            <div class="card-actions">
              <a href="/cases/invest" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                Открыть кейс Ubud ↗
              </a>
            </div>
          </article>
        </div>

        <!-- Телеметрия -->
        <article class="card card-subtle">
          <div class="subtle-content">
            <div>
              <h3 class="subtle-title">185 чекапов и 426 сигналов в живом потоке</h3>
              <p class="subtle-desc">
                Посмотреть в реальном времени, какие показатели проверяет система по выручке, марже и оборотке прямо сейчас.
              </p>
            </div>
            <a href="/#checkups-nonstop" target="_blank" rel="noopener noreferrer" class="btn-card-outline">
              Телеметрия ↗
            </a>
          </div>
        </article>
      </div>

      <!-- ШАГ 2: МУЛЬТИССЫЛКИ -->
      <div v-else-if="stepIndex === 1" class="cards-layout">
        <div class="cards-row-2">
          <!-- Optima Space — единственный живой рабочий калькулятор -->
          <article class="card card-dark">
            <div class="card-top">
              <span class="tag tag-accent">Живой пример</span>
              <span class="tag tag-light">Коммерческая недвижимость</span>
            </div>
            <h2 class="card-title">Optima Space: рабочая мультиссылка</h2>
            <p class="card-desc">
              Вместо статичной PDF-презентации инвестор открывает ссылку, сам двигает параметры входа и сразу видит расчёт доходности, окупаемость и логику сервисных офисов.
            </p>
            <div class="card-actions">
              <a
                href="/optima-space/invest"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-card-light"
              >
                Покрутить мультиссылку ↗
              </a>
              <a
                href="/cases/optima-space"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-card-ghost-light"
              >
                Описание кейса ↗
              </a>
            </div>
          </article>

          <!-- Модуль Роста — потоковая сборка мультиссылок -->
          <article class="card card-light">
            <div class="card-top">
              <span class="tag tag-accent">Сборка под ваш поток</span>
              <span class="tag">Модуль Роста</span>
            </div>
            <h2 class="card-title">Сколько угодно мультиссылок под ваши проекты</h2>
            <p class="card-desc">
              Если своя финансовая модель и аналитика уже готовы, мы забираем ваши цифры и быстро собираем серию интерактивных мультиссылок для инвесторов, покупателей или объектов недвижимости.
            </p>
            <div class="card-actions">
              <a
                href="https://gderost.ru/systems/modular.html"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-card-dark"
              >
                Посмотреть конструктор ↗
              </a>
            </div>
          </article>
        </div>
      </div>

      <!-- ШАГ 3: ТЕХНОЛОГИИ БЕЗ ПЕРВОЙ ЛИНИИ -->
      <div v-else-if="stepIndex === 2" class="cards-layout">
        <div class="cards-row-2">
          <!-- Ранскеил Фокус -->
          <article class="card card-dark">
            <div class="card-top">
              <span class="tag tag-accent">Стратсессии и спринты</span>
              <button type="button" class="info-tip" @click="activeModal = 'focus'">
                Подробнее
              </button>
            </div>
            <h2 class="card-title">Ранскеил Фокус</h2>
            <p class="card-subtitle-inline">Чтобы решения стратсессии не умирали в заметках.</p>
            <p class="card-desc">
              Оцифровка гипотез в недельные HADI-циклы: авто-задачи, потоки данных и еженедельный разбор полётов напрямую с инженерами без переписок с менеджерами.
            </p>
            <div class="card-actions">
              <a
                href="https://ultra.runscale.ru/?product=focus"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-card-light"
              >
                Открыть Ранскеил Фокус ↗
              </a>
            </div>
          </article>

          <!-- Ранскеил Ультра -->
          <article class="card card-light">
            <div class="card-top">
              <span class="tag">Бизнес-машина</span>
              <button type="button" class="info-tip info-tip-dark" @click="activeModal = 'ultra'">
                Подробнее
              </button>
            </div>
            <h2 class="card-title">Ранскеил Ультра</h2>
            <p class="card-subtitle-inline">Инженеры и ИИ внутри контура компании.</p>
            <p class="card-desc">
              Непрерывные чекапы показателей, ранние сигналы об отклонениях, авто-задачи руководителям и контроль исполнения планов без ручной текучки.
            </p>
            <div class="card-actions">
              <a
                href="https://ultra.runscale.ru/?product=ultra"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-card-dark"
              >
                Открыть Ранскеил Ультра ↗
              </a>
            </div>
          </article>
        </div>

        <!-- Экскурсия -->
        <article class="card card-subtle">
          <div class="subtle-content">
            <div>
              <span class="tag">Под капотом</span>
              <h3 class="subtle-title">Архитектура Ранскеил без лишнего кода</h3>
              <p class="subtle-desc">
                Как устроены потоки данных, ИИ-агенты и автоматизация управленческих циклов внутри системы.
              </p>
            </div>
            <a
              href="https://runscale.ru"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-card-outline"
            >
              Пройти экскурсию ↗
            </a>
          </div>
        </article>
      </div>

      <!-- ШАГ 4: ГДЕ Я (ЕДИНАЯ ШКАЛА СЕЙЧАС -> ДАЛЕЕ -> РЕЗУЛЬТАТ + МОДАЛКА ВЫБОРА) -->
      <div v-else-if="stepIndex === 3" class="cards-layout">
        <article class="card card-dark">
          <div class="card-top">
            <span class="tag tag-accent">Вы сейчас здесь</span>
          </div>
          <h2 class="card-title">Ваш маршрут: Сейчас → Далее → Результат</h2>

          <div class="roadmap-steps">
            <!-- Узел 1: Сейчас (со встроенным чек-листом) -->
            <div class="roadmap-node is-current">
              <div class="node-marker">Сейчас</div>
              <div class="node-body">
                <div class="node-title">1. Система разобрана — выберите свой сценарий</div>
                <div class="node-desc">Нажмите на любой пункт, чтобы вернуться и уточнить детали:</div>
                <ul class="inline-checklist">
                  <li
                    v-for="item in checklistItems"
                    :key="item.targetStep"
                    class="inline-check-item"
                    :class="{ 'is-checked': item.done }"
                    @click="goToStep(item.targetStep)"
                  >
                    <span class="check-dot">{{ item.done ? '✓' : '○' }}</span>
                    <span class="check-text">{{ item.label }}</span>
                    <span class="check-link">Открыть →</span>
                  </li>
                </ul>
              </div>
            </div>

            <!-- Узел 2: Далее -->
            <div class="roadmap-node">
              <div class="node-marker">Далее</div>
              <div class="node-body">
                <div class="node-title">2. Передача вводных напрямую без первой линии</div>
                <div class="node-desc">
                  Отправляете сформированный код Михаилу: передаёте готовую модель под мультиссылку или цифры по «Списку 1-го дня» для чекапа.
                </div>
              </div>
            </div>

            <!-- Узел 3: Результат -->
            <div class="roadmap-node">
              <div class="node-marker">Результат</div>
              <div class="node-body">
                <div class="node-title">3. Готовый артефакт на руки</div>
                <div class="node-desc">
                  Рабочая мультиссылка для инвесторов, отчёт чекапа со светофором рисков или подключённый трекер Ранскеил Фокус после стратсессии.
                </div>
              </div>
            </div>
          </div>

          <div class="card-actions">
            <button type="button" class="btn-card-accent btn-cta-main" @click="openEntryModal()">
              Выбрать формат и собрать сообщение Михаилу
            </button>
          </div>
        </article>

        <!-- Нижний компактный ряд: Партнёрство и Правовая база -->
        <div class="cards-row-2">
          <article class="card card-light">
            <div class="card-top">
              <span class="tag tag-accent">Партнёрский контур</span>
            </div>
            <h2 class="card-title">Аналитика может больше</h2>
            <p class="card-desc">
              Условия для аналитиков, брокеров и организаторов стратсессий: как зарабатывать на чекапах, мультиссылках и сопровождении сделок.
            </p>
            <div class="card-actions">
              <a href="/pro" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                Открыть условия /pro ↗
              </a>
            </div>
          </article>

          <article class="card card-light">
            <div class="card-top">
              <span class="tag">Все прозрачно</span>
            </div>
            <h2 class="card-title">Регламент и правовая база</h2>
            <p class="card-desc">
              Правила работы с конфиденциальными данными, порядок оказания услуг и стандартные соглашения о неразглашении (NDA).
            </p>
            <div class="card-actions">
              <a href="/legal" target="_blank" rel="noopener noreferrer" class="btn-card-outline">
                Открыть документы ↗
              </a>
            </div>
          </article>
        </div>
      </div>

      <!-- Нижняя панель навигации -->
      <footer class="bottom-nav">
        <span class="step-counter">Шаг {{ stepIndex + 1 }} из {{ steps.length }}</span>

        <div class="bottom-buttons">
          <button v-if="stepIndex < steps.length - 1" type="button" class="btn-secondary" @click="goToStep(-1)">
            <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 14 4 9l5-5" />
              <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11" />
            </svg>
            <span>В начало</span>
          </button>

          <button type="button" class="btn-primary" @click="nextStep">
            <span>{{ stepIndex < steps.length - 1 ? 'Дальше' : 'В начало гида' }}</span>
            <svg v-if="stepIndex < steps.length - 1" class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 17 20 12 15 7" />
              <path d="M4 18v-2a4 4 0 0 1 4-4h12" />
            </svg>
            <svg v-else class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 14 4 9l5-5" />
              <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11" />
            </svg>
          </button>
        </div>
      </footer>
    </section>

    <!-- Модальные окна -->
    <div v-if="activeModal" class="modal-backdrop" @click.self="activeModal = null">
      <!-- Модалка Фокус -->
      <div v-if="activeModal === 'focus'" class="modal-card" role="dialog" aria-modal="true">
        <button type="button" class="modal-close" aria-label="Закрыть" @click="activeModal = null">
          ✕
        </button>
        <span class="tag tag-accent">Ранскеил Фокус</span>
        <h3 class="modal-title">Сопровождение стратсессий и еженедельный трекинг</h3>
        <p class="modal-text">
          Подходит, когда после стратсессии нужно превратить договорённости в регулярный трек: гипотезы упаковываются в недельные HADI-циклы с проверкой на цифрах и разбором полётов без первой линии менеджеров.
        </p>
      </div>

      <!-- Модалка Ультра -->
      <div v-else-if="activeModal === 'ultra'" class="modal-card" role="dialog" aria-modal="true">
        <button type="button" class="modal-close" aria-label="Закрыть" @click="activeModal = null">
          ✕
        </button>
        <span class="tag tag-accent">Ранскеил Ультра</span>
        <h3 class="modal-title">Постоянный контур контроля бизнеса</h3>
        <p class="modal-text">
          Для зрелых компаний (от 300 млн ₽/год), где цена управленческой ошибки высока. Инженеры Ранскеил подключают потоки данных, настраивают непрерывные чекапы и авто-задачи для руководителей.
        </p>
      </div>

      <!-- Модалка выбора сценария и генерации кода для Михаила -->
      <div v-else-if="activeModal === 'entry'" class="modal-card modal-card-wide" role="dialog" aria-modal="true">
        <button type="button" class="modal-close" aria-label="Закрыть" @click="activeModal = null">
          ✕
        </button>

        <span class="tag tag-accent">Самоквалификация</span>
        <h3 class="modal-title">Выберите, что именно нужно сделать</h3>
        <p class="modal-sub">
          Кликните подходящий вариант — ниже сразу соберётся готовый текст с кодом для отправки Михаилу.
        </p>

        <div class="entry-options">
          <button
            v-for="opt in entryOptions"
            :key="opt.id"
            type="button"
            class="entry-option-btn"
            :class="{ 'is-selected': selectedEntryId === opt.id }"
            @click="selectedEntryId = opt.id; copied = false"
          >
            <div class="entry-opt-top">
              <span class="entry-opt-badge">{{ opt.badge }}</span>
              <span class="entry-opt-radio">{{ selectedEntryId === opt.id ? '● Выбрано' : '○ Выбрать' }}</span>
            </div>
            <div class="entry-opt-want">{{ opt.want }}</div>
            <div class="entry-opt-action">→ {{ opt.action }}</div>
          </button>
        </div>

        <label class="note-label">
          <span>Коротко о проекте или ссылка (необязательно):</span>
          <input
            v-model="projectNote"
            type="text"
            class="note-input"
            placeholder="Например: объект недвижимости 450 млн ₽ или задача после стратсессии"
            @input="copied = false"
          />
        </label>

        <div class="code-box">
          <div class="code-box-header">
            <span>Готовое сообщение для Михаила</span>
            <span class="code-tag">{{ selectedEntry.codeTag }}</span>
          </div>
          <pre class="code-preview">{{ generatedMessage }}</pre>
        </div>

        <div class="modal-footer-actions">
          <button type="button" class="btn-card-accent btn-copy" @click="copyMessage">
            {{ copied ? '✓ Скопировано — можно отправлять Михаилу' : 'Скопировать сообщение для Михаила' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.start-guide {
  max-width: 1040px;
  margin: 0 auto;
  padding: 20px 20px 108px;
  color: #EBF1E5;
  font-family: inherit;
}

/* Хлебные крошки */
.guide-breadcrumbs {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #8F9988;
  margin-bottom: 16px;
}

.crumb-link {
  color: #B4BEB0;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.15s ease;
}

.crumb-link:hover {
  color: #EBF1E5;
  text-decoration: underline;
}

.crumb-sep {
  opacity: 0.45;
}

.crumb-current {
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  color: #B4BEB0;
  cursor: pointer;
}

.crumb-current:hover {
  color: #EBF1E5;
  text-decoration: underline;
}

/* Приветственный экран */
.welcome-screen {
  min-height: 72vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 32px 16px;
}

.welcome-badge {
  display: inline-block;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(235, 241, 229, 0.1);
  border: 1px solid #5E6758;
  color: #EBF1E5;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 18px;
}

.welcome-title {
  font-size: clamp(30px, 4.8vw, 48px);
  line-height: 1.12;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #EBF1E5;
  margin: 0 0 18px;
  max-width: 760px;
}

.welcome-lead {
  font-size: clamp(16px, 2vw, 19px);
  line-height: 1.55;
  color: #B4BEB0;
  max-width: 640px;
  margin: 0 0 32px;
}

/* Сегментированный переключатель */
.stepper-wrap {
  margin-bottom: 26px;
}

.stepper-bar {
  display: inline-flex;
  width: 100%;
  padding: 4px;
  border-radius: 14px;
  background: #1B1E18;
  border: 1px solid #3E4539;
  gap: 4px;
}

.stepper-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  border: none;
  background: transparent;
  color: #8F9988;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.stepper-item:hover {
  color: #EBF1E5;
  background: rgba(235, 241, 229, 0.06);
}

.stepper-item.is-active {
  background: #EBF1E5;
  color: #141810;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
}

.stepper-item.is-done:not(.is-active) {
  color: #C7D1C2;
}

.stepper-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  background: rgba(235, 241, 229, 0.12);
}

.stepper-item.is-active .stepper-num {
  background: #141810;
  color: #EBF1E5;
}

/* Заголовок шага */
.step-header {
  margin-bottom: 24px;
}

.step-title {
  font-size: clamp(26px, 3.6vw, 38px);
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #EBF1E5;
  margin: 0 0 10px;
}

.step-subtitle {
  font-size: clamp(16px, 2.1vw, 20px);
  line-height: 1.45;
  font-weight: 400;
  color: #B4BEB0;
  margin: 0;
  max-width: 840px;
}

/* Сетка карточек */
.cards-layout {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.cards-row-2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.cards-row-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.card {
  border-radius: 20px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card-dark {
  background: #1B1E18;
  border: 1px solid #5E6758;
  color: #EBF1E5;
}

.card-light {
  background: #EBF1E5;
  border: 1px solid #CED6C6;
  color: #141810;
}

.card-subtle {
  background: rgba(235, 241, 229, 0.06);
  border: 1px solid #4A5245;
  padding: 18px 22px;
  color: #EBF1E5;
}

.subtle-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.subtle-title {
  font-size: 17px;
  font-weight: 700;
  margin: 4px 0 4px;
  color: #EBF1E5;
}

.subtle-desc {
  font-size: 14px;
  line-height: 1.45;
  color: #B4BEB0;
  margin: 0;
  max-width: 660px;
}

.card-top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.tag {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  background: #DCE4D5;
  color: #141810;
}

.tag-light {
  background: rgba(235, 241, 229, 0.14);
  color: #EBF1E5;
}

.tag-accent {
  background: #E86A33;
  color: #FFFFFF;
}

.info-tip {
  margin-left: auto;
  background: rgba(235, 241, 229, 0.14);
  border: none;
  color: #EBF1E5;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  cursor: pointer;
}

.info-tip:hover {
  background: rgba(235, 241, 229, 0.24);
}

.info-tip-dark {
  background: #DCE4D5;
  color: #141810;
}

.info-tip-dark:hover {
  background: #CDD7C4;
}

.card-title {
  font-size: 20px;
  line-height: 1.25;
  font-weight: 700;
  margin: 0 0 8px;
}

.card-subtitle-inline {
  font-size: 15px;
  font-weight: 600;
  margin: 0 0 6px;
  opacity: 0.92;
}

.card-desc {
  font-size: 14.5px;
  line-height: 1.5;
  margin: 0 0 16px;
  opacity: 0.88;
}

/* Единая дорожная карта на шаге 4 */
.roadmap-steps {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 6px 0 20px;
}

.roadmap-node {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 14px;
  background: rgba(235, 241, 229, 0.06);
  border: 1px solid #3E4539;
}

.roadmap-node.is-current {
  background: rgba(232, 106, 51, 0.12);
  border-color: #E86A33;
}

.node-marker {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  background: rgba(235, 241, 229, 0.14);
  color: #EBF1E5;
  flex-shrink: 0;
  margin-top: 2px;
}

.roadmap-node.is-current .node-marker {
  background: #E86A33;
  color: #FFFFFF;
}

.node-body {
  flex: 1;
}

.node-title {
  font-size: 15.5px;
  font-weight: 700;
  margin-bottom: 4px;
  color: #EBF1E5;
}

.node-desc {
  font-size: 13.5px;
  line-height: 1.45;
  color: #B4BEB0;
}

/* Встроенный чек-лист внутри узла "Сейчас" */
.inline-checklist {
  list-style: none;
  margin: 10px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.inline-check-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 10px;
  background: rgba(20, 24, 16, 0.55);
  border: 1px solid rgba(235, 241, 229, 0.14);
  font-size: 13.5px;
  color: #EBF1E5;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.inline-check-item:hover {
  background: rgba(235, 241, 229, 0.12);
  border-color: rgba(235, 241, 229, 0.3);
}

.inline-check-item.is-checked .check-dot {
  background: #E86A33;
  border-color: #E86A33;
  color: #FFFFFF;
}

.check-dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 999px;
  border: 1px solid #8F9988;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
}

.check-text {
  flex: 1;
}

.check-link {
  font-size: 12px;
  font-weight: 600;
  color: #B4BEB0;
}

/* Кнопки на карточках */
.card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: auto;
}

.btn-card-light,
.btn-card-dark,
.btn-card-ghost-light,
.btn-card-outline,
.btn-card-accent {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 16px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.btn-card-light {
  background: #EBF1E5;
  color: #141810;
}

.btn-card-ghost-light {
  background: rgba(235, 241, 229, 0.14);
  color: #EBF1E5;
}

.btn-card-dark {
  background: #141810;
  color: #EBF1E5;
}

.btn-card-accent {
  background: #E86A33;
  color: #FFFFFF;
}

.btn-cta-main {
  padding: 12px 22px;
  font-size: 15px;
}

.btn-card-outline {
  background: transparent;
  border: 1px solid #6E7867;
  color: inherit;
  white-space: nowrap;
}

.btn-card-light:hover,
.btn-card-dark:hover,
.btn-card-ghost-light:hover,
.btn-card-outline:hover,
.btn-card-accent:hover {
  opacity: 0.9;
}

/* Нижняя панель навигации */
.bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  background: rgba(36, 40, 32, 0.94);
  backdrop-filter: blur(10px);
  border-top: 1px solid #4A5245;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1040px;
  margin: 0 auto;
  border-radius: 16px 16px 0 0;
}

.step-counter {
  font-size: 14px;
  font-weight: 600;
  color: #B4BEB0;
}

.bottom-buttons {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 20px;
  border-radius: 999px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: opacity 0.15s ease;
}

.btn-primary {
  background: #EBF1E5;
  color: #141810;
}

.btn-secondary {
  background: rgba(235, 241, 229, 0.14);
  color: #EBF1E5;
}

.btn-primary:hover,
.btn-secondary:hover {
  opacity: 0.9;
}

.icon-svg {
  width: 17px;
  height: 17px;
}

/* Модалка */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(15, 18, 14, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  overflow-y: auto;
}

.modal-card {
  position: relative;
  background: #EBF1E5;
  color: #141810;
  border-radius: 20px;
  max-width: 480px;
  width: 100%;
  padding: 26px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
  max-height: 92vh;
  overflow-y: auto;
}

.modal-card-wide {
  max-width: 640px;
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  background: #DCE4D5;
  color: #141810;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 999px;
  cursor: pointer;
  font-size: 14px;
}

.modal-title {
  font-size: 21px;
  font-weight: 700;
  margin: 12px 0 8px;
}

.modal-sub {
  font-size: 14.5px;
  line-height: 1.45;
  color: #3E4539;
  margin: 0 0 14px;
}

.modal-text {
  font-size: 15px;
  line-height: 1.55;
  color: #2E342A;
  margin: 0 0 12px;
}

/* Варианты в модалке самоквалификации */
.entry-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 14px;
}

.entry-option-btn {
  text-align: left;
  width: 100%;
  padding: 14px 16px;
  border-radius: 14px;
  background: #DCE4D5;
  border: 2px solid transparent;
  color: #141810;
  cursor: pointer;
  transition: all 0.15s ease;
}

.entry-option-btn:hover {
  background: #D2DCC9;
}

.entry-option-btn.is-selected {
  background: #FFFFFF;
  border-color: #E86A33;
}

.entry-opt-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.entry-opt-badge {
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: #5E6758;
}

.entry-opt-radio {
  font-size: 12px;
  font-weight: 700;
  color: #E86A33;
}

.entry-opt-want {
  font-size: 15px;
  font-weight: 700;
  line-height: 1.3;
  margin-bottom: 4px;
}

.entry-opt-action {
  font-size: 13.5px;
  line-height: 1.4;
  color: #3E4539;
}

.note-label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #2E342A;
  margin-bottom: 14px;
}

.note-input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #B4BEB0;
  background: #FFFFFF;
  color: #141810;
  font-size: 14px;
  font-family: inherit;
}

.note-input:focus {
  outline: none;
  border-color: #E86A33;
}

.code-box {
  background: #1B1E18;
  color: #EBF1E5;
  border-radius: 14px;
  padding: 14px 16px;
  margin-bottom: 16px;
}

.code-box-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #8F9988;
  margin-bottom: 8px;
}

.code-tag {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(232, 106, 51, 0.2);
  color: #E86A33;
  font-weight: 700;
}

.code-preview {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: inherit;
  font-size: 13.5px;
  line-height: 1.5;
  color: #EBF1E5;
}

.modal-footer-actions {
  display: flex;
  justify-content: flex-end;
}

.btn-copy {
  width: 100%;
  padding: 12px 18px;
  font-size: 15px;
}

@media (max-width: 820px) {
  .cards-row-3 {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .stepper-label {
    display: none;
  }

  .cards-row-2 {
    grid-template-columns: 1fr;
  }

  .subtle-content {
    flex-direction: column;
    align-items: flex-start;
  }

  .bottom-nav {
    border-radius: 0;
  }
}
</style>
