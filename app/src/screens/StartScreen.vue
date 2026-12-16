<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

interface StepItem {
  id: string;
  num: number;
  tab: string;
  title: string;
  subtitle: string;
}

const steps: StepItem[] = [
  {
    id: 'step-1',
    num: 1,
    tab: 'Чекапы',
    title: 'Выбрать контур проверки под задачу',
    subtitle:
      'Прогнать управленку и выписки через готовые контуры проверки вместо недель ручного аудита. Сразу увидеть, где бизнес теряет деньги или завышает ожидания.',
  },
  {
    id: 'step-2',
    num: 2,
    tab: 'Инструменты',
    title: 'Интерактивные модели вместо статичных PDF',
    subtitle:
      'Дать инвестору или партнёру живой калькулятор параметров сделки вместо десятков слайдов. Вопросы по экономике закрываются ещё до созвона.',
  },
  {
    id: 'step-3',
    num: 3,
    tab: 'Технологии',
    title: 'Сила всех процессов внутри бизнеса',
    subtitle:
      'Начать с точечного разбора узкого горлышка в Фокусе, а затем подключить Ультру, чтобы система сама следила за отклонениями и ставила задачи команде.',
  },
  {
    id: 'step-4',
    num: 4,
    tab: 'Задачи',
    title: 'Продать, купить или усилить бизнес',
    subtitle:
      'Вместо тяжёлых отчётов собрать прозрачную доказательную базу: модель окупаемости, сверку планов и ответы на неудобные вопросы покупателя или инвестора.',
  },
  {
    id: 'step-5',
    num: 5,
    tab: 'Маршрут',
    title: 'Проверить в бою на реальном проекте',
    subtitle:
      'Вы уже прошли обзор системы. Осталось взять один текущий проект на тест-драйв, зафиксировать результат в цифрах и выбрать формат дальнейшей работы.',
  },
];

const stepIndex = ref<number>(-1);
const visitedSteps = ref<Set<number>>(new Set());
const activeModal = ref<'focus' | 'ultra' | null>(null);

const currentStep = computed<StepItem | null>(() => {
  if (stepIndex.value < 0 || stepIndex.value >= steps.length) return null;
  return steps[stepIndex.value];
});

const checklistItems = computed(() => [
  {
    label: 'Знаю виды чекапов и сроки запуска',
    done: visitedSteps.value.has(0),
    targetStep: 0,
  },
  {
    label: 'Посмотрел интерактивные модели и мультиссылки',
    done: visitedSteps.value.has(1),
    targetStep: 1,
  },
  {
    label: 'Разобрался в технологиях Ранскеил Фокус и Ультра',
    done: visitedSteps.value.has(2),
    targetStep: 2,
  },
  {
    label: 'Изучил режимы продажи, покупки и усиления бизнеса',
    done: visitedSteps.value.has(3),
    targetStep: 3,
  },
]);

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
    <!-- Хлебные крошки показываем только внутри шагов 1–5 -->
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
        Экономить недели на аналитике. Войти в работающий поток проверок на базе технологий Ранскеил. Сразу увидеть, с чего начать и куда кликнуть под вашу задачу.
      </p>

      <button type="button" class="btn-primary btn-start" @click="goToStep(0)">
        <span>Пройти обзор за 2 минуты</span>
        <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 17 20 12 15 7" />
          <path d="M4 18v-2a4 4 0 0 1 4-4h12" />
        </svg>
      </button>
    </section>

    <!-- Экран шагов 1–5 -->
    <section v-else-if="currentStep" class="step-screen">
      <!-- Верхний степпер в стиле переключателей /apply -->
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

      <!-- Короткий заголовок + сильный подзаголовок без лишних плашек -->
      <header class="step-header">
        <h1 class="step-title">{{ currentStep.title }}</h1>
        <p class="step-subtitle">{{ currentStep.subtitle }}</p>
      </header>

      <!-- ШАГ 1: ЧЕКАПЫ -->
      <div v-if="stepIndex === 0" class="cards-layout">
        <!-- Три чекапа сразу открытыми карточками: Предпродажный -> Инвестпроекта -> Глубокий -->
        <div class="cards-row-3">
          <article class="card card-dark">
            <div class="card-top">
              <span class="tag tag-accent">30 раб. дней</span>
              <span class="tag tag-light">Выход из бизнеса</span>
            </div>
            <h2 class="card-title">Предпродажный чекап</h2>
            <p class="card-desc">
              Подтвердить чистую прибыль и снять дисконт покупателя. На выходе 3 документа (карта рисков, светофор, паспорт цены) и архив расчётов. Старт в день оплаты по «Списку 1-го дня».
            </p>
            <div class="card-actions">
              <a href="/checkups/presale" target="_blank" rel="noopener noreferrer" class="btn-card-light">
                Открыть страницу чекапа ↗
              </a>
            </div>
          </article>

          <article class="card card-light">
            <div class="card-top">
              <span class="tag tag-accent">30 раб. дней</span>
              <span class="tag">Привлечение раунда</span>
            </div>
            <h2 class="card-title">Чекап инвестпроекта</h2>
            <p class="card-desc">
              Стресс-тест финмодели по 10 блокам и рост реалистичности до 85%+. На выходе карта рисков, светофор и инвест-паспорт с графиком траншей. Старт в день оплаты.
            </p>
            <div class="card-actions">
              <a href="/checkups/invest" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                Открыть страницу чекапа ↗
              </a>
            </div>
          </article>

          <article class="card card-light">
            <div class="card-top">
              <span class="tag tag-accent">15 раб. дней</span>
              <span class="tag">Рост эффективности</span>
            </div>
            <h2 class="card-title">Глубокий чекап</h2>
            <p class="card-desc">
              Диагностика действующего бизнеса по 10 разделам (деньги, воронка, маркетинг, команда, операции) с выходом на согласованный план внедрения изменений.
            </p>
            <div class="card-actions">
              <a href="/checkup/roadmap" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                Смотреть карту чекапа ↗
              </a>
            </div>
          </article>
        </div>

        <!-- Телеметрия чекапов без лишних баблов -->
        <article class="card card-subtle">
          <div class="subtle-content">
            <div>
              <h3 class="subtle-title">185 чекапов в живом потоке</h3>
              <p class="subtle-desc">
                Посмотреть в реальном времени, какие показатели проверяет система по выручке, марже, оборотке и юнит-экономике прямо сейчас.
              </p>
            </div>
            <a href="/#checkups-nonstop" target="_blank" rel="noopener noreferrer" class="btn-card-outline">
              Телеметрия ↗
            </a>
          </div>
        </article>
      </div>

      <!-- ШАГ 2 (бывший 4): ИНТЕРАКТИВНЫЕ МОДЕЛИ И КЕЙСЫ -->
      <div v-else-if="stepIndex === 1" class="cards-layout">
        <div class="cards-row-2">
          <!-- Optima Space -->
          <article class="card card-dark">
            <div class="card-top">
              <span class="tag tag-light">Недвижимость</span>
              <span class="tag tag-accent">Сервисные офисы</span>
            </div>
            <h2 class="card-title">Optima Space</h2>
            <p class="card-desc">
              Интерактивная мультиссылка вместо PDF-презентации: инвестор сам меняет параметры входа и сразу видит расчёт доходности и логику объекта.
            </p>
            <div class="card-actions">
              <a
                href="/optima-space/invest"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-card-light"
              >
                Покрутить калькулятор ↗
              </a>
              <a
                href="/cases/optima-space"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-card-ghost-light"
              >
                Смотреть кейс ↗
              </a>
            </div>
          </article>

          <!-- Ubud -->
          <article class="card card-light">
            <div class="card-top">
              <span class="tag">Недвижимость</span>
              <span class="tag tag-accent">Девелопмент</span>
            </div>
            <h2 class="card-title">Ubud: инвест-упаковка проекта</h2>
            <p class="card-desc">
              Полная оцифровка девелоперского проекта: проверка финмодели, сценарии загрузки, риски и интерактивная подача цифр для инвесторов.
            </p>
            <div class="card-actions">
              <a
                href="/cases/invest"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-card-dark"
              >
                Смотреть кейс Ubud ↗
              </a>
            </div>
          </article>
        </div>

        <!-- Модуль Роста -->
        <article class="card card-light">
          <div class="card-top">
            <span class="tag">Модуль Роста</span>
            <span class="tag tag-accent">Сборка систем</span>
          </div>
          <h2 class="card-title">Быстрая сборка интерактивных систем на базе Честной цифры</h2>
          <p class="card-desc">
            Собираем живые калькуляторы, мультиссылки сделок и управленческие интерфейсы поверх проверенных цифр — без долгих разработок и статичных презентаций.
          </p>
          <div class="card-actions">
            <a
              href="https://gderost.ru/systems/modular.html"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-card-dark"
            >
              Посмотреть запуски ↗
            </a>
          </div>
        </article>
      </div>

      <!-- ШАГ 3: ТЕХНОЛОГИИ -->
      <div v-else-if="stepIndex === 2" class="cards-layout">
        <div class="cards-row-2">
          <!-- 1. Ранскеил Фокус -->
          <article class="card card-dark">
            <div class="card-top">
              <span class="tag tag-light">Багфикс 24/7</span>
              <button type="button" class="info-tip" @click="activeModal = 'focus'">
                Подробнее
              </button>
            </div>
            <h2 class="card-title">Ранскеил Фокус</h2>
            <p class="card-subtitle-inline">Срочная помощь владельцу.</p>
            <p class="card-desc">
              HADI-циклы: чекапы, авто-задачи, потоки данных, лайн ревью и ретроспектива. Разбор полётов каждую неделю.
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

          <!-- 2. Ранскеил Ультра -->
          <article class="card card-light">
            <div class="card-top">
              <span class="tag">Бизнес-машина</span>
              <button type="button" class="info-tip info-tip-dark" @click="activeModal = 'ultra'">
                Подробнее
              </button>
            </div>
            <h2 class="card-title">Ранскеил Ультра</h2>
            <p class="card-subtitle-inline">Инженеры Ранскеил внутри бизнеса.</p>
            <p class="card-desc">
              Непрерывные чекапы, сигналы вовремя, авто-задачи и планы, которые сбываются. Точные прогнозы и контроль рисков.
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

        <!-- Внизу: Экскурсия -->
        <article class="card card-subtle">
          <div class="subtle-content">
            <div>
              <span class="tag">Для пытливых умов</span>
              <h3 class="subtle-title">Экскурсия по архитектуре Ранскеил</h3>
              <p class="subtle-desc">
                Заглянуть глубоко под капот: как устроены потоки данных, ИИ-агенты и игровая бизнес-машина без лишнего кода.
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

      <!-- ШАГ 4 (бывший 2): ПРОДАТЬ, КУПИТЬ ИЛИ УСИЛИТЬ БИЗНЕС -->
      <div v-else-if="stepIndex === 3" class="cards-layout">
        <!-- Три режима сразу на виду -->
        <div class="cards-row-3">
          <article class="card card-dark">
            <div class="card-top">
              <span class="tag tag-accent">Режим 1</span>
            </div>
            <h2 class="card-title">Продать бизнес</h2>
            <p class="card-desc">
              Оцифровать историю, подтвердить чистую прибыль и снять дисконт покупателя за непрозрачность.
            </p>
            <div class="card-actions">
              <a href="/apply#sell" target="_blank" rel="noopener noreferrer" class="btn-card-light">
                Перейти в режим продажи ↗
              </a>
            </div>
          </article>

          <article class="card card-light">
            <div class="card-top">
              <span class="tag tag-accent">Режим 2</span>
            </div>
            <h2 class="card-title">Купить бизнес</h2>
            <p class="card-desc">
              Проверить реальную экономику актива, скрытые обязательства и риски до внесения задатка.
            </p>
            <div class="card-actions">
              <a href="/apply#buy" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                Перейти в режим покупки ↗
              </a>
            </div>
          </article>

          <article class="card card-light">
            <div class="card-top">
              <span class="tag tag-accent">Режим 3</span>
            </div>
            <h2 class="card-title">Усилить бизнес</h2>
            <p class="card-desc">
              Найти точки утечки денег и рычаги роста маржи перед стратсессией или новым раундом.
            </p>
            <div class="card-actions">
              <a href="/apply#boost" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                Перейти в режим усиления ↗
              </a>
            </div>
          </article>
        </div>

        <!-- Кейс Vaffel -->
        <article class="card card-light">
          <div class="card-top">
            <span class="tag">Кейс</span>
            <span class="tag tag-accent">Чекап инвестпроекта</span>
          </div>
          <h2 class="card-title">Vaffel: презентация для инвесторов и пакет для продаж</h2>
          <p class="card-desc">
            Цифры сети, франшизы и сверка реалистичности плана 2025: экономика точки, займы, доля в ресторане, свои точки и конкуренты Петербурга.
          </p>
          <ul class="plain-list">
            <li><strong>Презентация для инвесторов</strong> — рост сети, план лет и вход деньгами</li>
            <li><strong>Пакет отдела продаж</strong> — скрипт первого звонка и ответы на возражения</li>
            <li><strong>Лист сверки</strong> — модель окупаемости рядом с фактом по точкам</li>
          </ul>
          <div class="card-actions">
            <a href="/checkups/invest/vaffel" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
              Открыть кейс Vaffel ↗
            </a>
          </div>
        </article>
      </div>

      <!-- ШАГ 5: ДОРОЖНАЯ КАРТА И ПРОГРЕСС КЛИЕНТА -->
      <div v-else-if="stepIndex === 4" class="cards-layout">
        <!-- Чек-лист прогресса клиента по системе -->
        <article class="card card-light">
          <div class="card-top">
            <span class="tag tag-accent">Ваш прогресс в системе</span>
          </div>
          <h2 class="card-title">Что уже изучено</h2>
          <ul class="progress-checklist">
            <li
              v-for="item in checklistItems"
              :key="item.targetStep"
              class="checklist-row"
              :class="{ 'is-checked': item.done }"
              @click="goToStep(item.targetStep)"
            >
              <span class="check-box">{{ item.done ? '✓' : '○' }}</span>
              <span class="check-label">{{ item.label }}</span>
              <span class="check-jump">Открыть шаг →</span>
            </li>
          </ul>
        </article>

        <!-- Дорожная карта тест-драйва с отметкой "Вы сейчас здесь" -->
        <article class="card card-dark">
          <div class="card-top">
            <span class="tag tag-accent">Вы сейчас здесь</span>
          </div>
          <h2 class="card-title">Проверить в бою: дорожная карта тест-драйва</h2>
          <div class="roadmap-steps">
            <div class="roadmap-node is-current">
              <div class="node-marker">Сейчас</div>
              <div class="node-body">
                <div class="node-title">1. Выбор контура и задачи</div>
                <div class="node-desc">Фиксируем цель: сделка, диагностика, упаковка объекта или подготовка к стратсессии</div>
              </div>
            </div>
            <div class="roadmap-node">
              <div class="node-marker">Далее</div>
              <div class="node-body">
                <div class="node-title">2. Прогон цифр по «Списку 1-го дня»</div>
                <div class="node-desc">Пропускаем управленку и выписки через систему чекапов и собираем ключевые сигналы</div>
              </div>
            </div>
            <div class="roadmap-node">
              <div class="node-marker">Итог</div>
              <div class="node-body">
                <div class="node-title">3. Результат в цифрах и выбор формата</div>
                <div class="node-desc">Оцениваем скорость и глубину работы команды на живом проекте и переходим в постоянный контур</div>
              </div>
            </div>
          </div>
          <div class="card-actions">
            <a
              href="/apply?source=test-drive"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-card-accent"
            >
              Запустить тест-драйв ↗
            </a>
          </div>
        </article>

        <!-- Нижний ряд: Условия партнёрской программы + Все прозрачно -->
        <div class="cards-row-2">
          <article class="card card-light">
            <div class="card-top">
              <span class="tag tag-accent">Условия партнёрской программы</span>
            </div>
            <h2 class="card-title">Аналитика может больше</h2>
            <p class="card-desc">
              Когда тест-драйв подтвердил ценность — подключаться как партнёр: зарабатывать на диагностике, упаковке сделок и сопровождении клиентов.
            </p>
            <div class="card-actions">
              <a href="/pro" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                Открыть условия программы ↗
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

    <!-- Модальное окно для глубоких деталей -->
    <div v-if="activeModal" class="modal-backdrop" @click.self="activeModal = null">
      <div class="modal-card" role="dialog" aria-modal="true">
        <button type="button" class="modal-close" aria-label="Закрыть" @click="activeModal = null">
          ✕
        </button>

        <template v-if="activeModal === 'focus'">
          <span class="tag tag-accent">Ранскеил Фокус</span>
          <h3 class="modal-title">Еженедельный трекинг и разбор полётов</h3>
          <p class="modal-text">
            Подходит для сопровождения после стратегической сессии: гипотезы не теряются в заметках, а превращаются в недельные HADI-циклы с проверкой на реальных цифрах.
          </p>
        </template>

        <template v-else-if="activeModal === 'ultra'">
          <span class="tag tag-accent">Ранскеил Ультра</span>
          <h3 class="modal-title">Постоянный контур контроля бизнеса</h3>
          <p class="modal-text">
            Для зрелых компаний (от 300 млн ₽/год), где цена управленческой ошибки высока. Инженеры Ранскеил подключают потоки данных, настраивают непрерывные чекапы и авто-задачи для руководителей.
          </p>
        </template>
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
  max-width: 740px;
}

.welcome-lead {
  font-size: clamp(16px, 2vw, 19px);
  line-height: 1.55;
  color: #B4BEB0;
  max-width: 620px;
  margin: 0 0 32px;
}

/* Сегментированный переключатель в стиле /apply */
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
  max-width: 820px;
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

/* Открытые списки без аккордеонов и без точек в конце */
.plain-list {
  margin: 0 0 18px;
  padding-left: 18px;
  font-size: 14px;
  line-height: 1.55;
}

.plain-list li + li {
  margin-top: 6px;
}

/* Чек-лист прогресса на шаге 5 */
.progress-checklist {
  list-style: none;
  margin: 4px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.checklist-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 12px;
  background: #DCE4D5;
  color: #141810;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease;
}

.checklist-row:hover {
  background: #CFD9C6;
}

.checklist-row.is-checked .check-box {
  background: #141810;
  color: #EBF1E5;
  border-color: #141810;
}

.check-box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  border: 1.5px solid #5E6758;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.check-label {
  flex: 1;
}

.check-jump {
  font-size: 12.5px;
  font-weight: 600;
  color: #4A5245;
}

/* Дорожная карта тест-драйва на шаге 5 */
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
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(235, 241, 229, 0.06);
  border: 1px solid #3E4539;
}

.roadmap-node.is-current {
  background: rgba(232, 106, 51, 0.14);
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

.node-title {
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 3px;
  color: #EBF1E5;
}

.node-desc {
  font-size: 13.5px;
  line-height: 1.45;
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
  background: rgba(15, 18, 14, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-card {
  position: relative;
  background: #EBF1E5;
  color: #141810;
  border-radius: 20px;
  max-width: 480px;
  width: 100%;
  padding: 26px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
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
  margin: 12px 0 10px;
}

.modal-text {
  font-size: 15px;
  line-height: 1.55;
  color: #2E342A;
  margin: 0 0 12px;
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
