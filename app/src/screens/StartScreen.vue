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
}

const steps: StepItem[] = [
  {
    id: 'step-1',
    num: 1,
    tab: 'Чекапы',
    title: 'Чекапы на Честной цифре',
    subtitle:
      'Один бизнес. Три задачи: ускорить рост, проверить вход или защитить цену на выходе. Полная картина за 30 рабочих дней.',
  },
  {
    id: 'step-2',
    num: 2,
    tab: 'Инвест-хаб',
    title: 'Инвест-хаб',
    subtitle:
      'Мультиссылки вместо PDF — живой инструмент переговоров. Инвестор или покупатель уточняет персональные параметры входа и получает прозрачный расчёт сделки и гарантии возврата финансирования. Дальше продаёт Честная цифра.',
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
    title: 'Усилить мои проекты',
    subtitle: 'Доступны новые возможности',
  },
];

const entryOptions: EntryOption[] = [
  {
    id: 'multilink',
    badge: 'Упаковка сделки',
    want: 'Хочу как Optima Space — собрать мультиссылку под готовый проект',
    action:
      'Заберём вашу аналитику и расчёты, упакуем в персональную интерактивную мультиссылку через Модуль Роста.',
  },
  {
    id: 'checkup',
    badge: 'Проверка и стратсессия',
    want: 'Хочу проверить сделку или оцифровать итоги стратсессии',
    action:
      'Прогоним цифры перед куплей/продажей за 30 дней или заведём план действий после стратсессии в Ранскеил Фокус.',
  },
  {
    id: 'partner',
    badge: 'Партнёрский контур',
    want: 'Хочу подключать единый инвест-хаб под своих клиентов',
    action:
      'Соединим чекапы Честной цифры, мультиссылки Модуля Роста и ИИ-инструменты Ранскеил под ваши сделки и стратсессии.',
  },
];

const stepIndex = ref<number>(-1);
const visitedSteps = ref<Set<number>>(new Set());
const activeModal = ref<'focus' | 'ultra' | null>(null);
const selectedEntryIds = ref<Array<'multilink' | 'checkup' | 'partner'>>(['multilink']);
const copied = ref<boolean>(false);

const currentStep = computed<StepItem | null>(() => {
  if (stepIndex.value < 0 || stepIndex.value >= steps.length) return null;
  return steps[stepIndex.value];
});

const checklistItems = computed(() => [
  {
    label: 'Чекапы на Честной цифре: продать, купить или усилить бизнес',
    done: visitedSteps.value.has(0),
    targetStep: 0,
  },
  {
    label: 'Инвест-хаб и мультиссылки вместо PDF',
    done: visitedSteps.value.has(1),
    targetStep: 1,
  },
  {
    label: 'Технологии без первой линии: Ранскеил Фокус и Ультра',
    done: visitedSteps.value.has(2),
    targetStep: 2,
  },
]);

const selectedOptions = computed<EntryOption[]>(() => {
  return entryOptions.filter((o) => selectedEntryIds.value.includes(o.id));
});

const generatedReport = computed<string>(() => {
  const visitedNames = steps
    .slice(0, 3)
    .filter((_, idx) => visitedSteps.value.has(idx))
    .map((s) => s.tab);
  const studiedLine = visitedNames.length > 0 ? visitedNames.join(', ') : 'Обзор не отмечен';

  const pointsLines =
    selectedOptions.value.length > 0
      ? selectedOptions.value.map((opt) => `• ${opt.want}`).join('\n')
      : '• Обсудить формат старта на встрече';

  return [
    '0ERR.RU → ГИД ПО СИСТЕМЕ',
    '',
    `Изучено: ${studiedLine}`,
    'Точки входа:',
    pointsLines,
    '',
    'Следующий шаг: согласовать время 30-мин. встречи по итогам гида.',
  ].join('\n');
});

function toggleEntryOption(id: 'multilink' | 'checkup' | 'partner') {
  const exists = selectedEntryIds.value.includes(id);
  if (exists) {
    selectedEntryIds.value = selectedEntryIds.value.filter((item) => item !== id);
  } else {
    selectedEntryIds.value = [...selectedEntryIds.value, id];
  }
  copied.value = false;
}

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

async function copyReport() {
  try {
    await navigator.clipboard.writeText(generatedReport.value);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2500);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = generatedReport.value;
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

function applySeoMeta() {
  const title = 'Гид по системе Честной цифры';
  const description =
    'Чекапы сделок, интерактивные мультиссылки вместо PDF и технологии Ранскеил. Разобраться за 2 минуты и выбрать точку входа.';
  const url = 'https://0err.ru/start';
  const image = 'https://0err.ru/og-cover.png';

  document.title = title;

  const tags: Array<{ attr: 'name' | 'property'; key: string; content: string }> = [
    { attr: 'name', key: 'description', content: description },
    { attr: 'property', key: 'og:type', content: 'website' },
    { attr: 'property', key: 'og:site_name', content: 'Честная цифра' },
    { attr: 'property', key: 'og:title', content: title },
    { attr: 'property', key: 'og:description', content: description },
    { attr: 'property', key: 'og:url', content: url },
    { attr: 'property', key: 'og:image', content: image },
    { attr: 'name', key: 'twitter:card', content: 'summary_large_image' },
    { attr: 'name', key: 'twitter:title', content: title },
    { attr: 'name', key: 'twitter:description', content: description },
    { attr: 'name', key: 'twitter:image', content: image },
  ];

  tags.forEach(({ attr, key, content }) => {
    let el = document.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  });
}

onMounted(() => {
  applySeoMeta();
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
      <h1 class="welcome-title">Гид по системе <span class="mobile-break">Честной цифры</span></h1>
      <p class="welcome-lead">
        Чекапы сделок на Честной цифре, интерактивные мультиссылки Модуля Роста и технологии Ранскеил внутри бизнеса. Разобраться за 2 минуты и выбрать точку входа.
      </p>

      <button type="button" class="btn-primary btn-start" @click="goToStep(0)">
        <span>Пройти за 2 минуты</span>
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

      <!-- ШАГ 1: ЧЕКАПЫ -->
      <div v-if="stepIndex === 0" class="cards-layout">
        <!-- Три равнозначные светлые карточки сценариев -->
        <div class="cards-row-3">
          <article class="card card-light">
            <h2 class="card-title">Продать бизнес</h2>
            <p class="card-desc">
              Подтвердить чистую прибыль, найти слабые места до покупателя и защитить цену. Внутри: карта рисков, светофор, паспорт цены и архив расчётов.
            </p>
            <div class="card-actions">
                            <a href="/checkups/presale" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                <span>Предпродажный чекап</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move-up-right preview-icon"><path d="M13 5h6v6"/><path d="M19 5 5 19"/></svg>
              </a>

            </div>
          </article>

          <article class="card card-light">
            <h2 class="card-title">Купить или привлечь</h2>
            <p class="card-desc">
              Стресс-тест финмодели по 10 блокам, проверка юридической чистоты и реалистичность плана до входа капиталом. Внутри: светофор и инвест-паспорт.
            </p>
            <div class="card-actions">
              <a href="/checkups/invest" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                <span>Инвестиционный чекап</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move-up-right preview-icon"><path d="M13 5h6v6"/><path d="M19 5 5 19"/></svg>
              </a>

            </div>
          </article>

          <article class="card card-light">
            <h2 class="card-title">Усилить бизнес</h2>
            <p class="card-desc">
              Найти ограничения роста по 10 блокам и убрать то, что тормозит масштаб. На выходе: приоритетный план изменений с цифрами и ответственными.
            </p>
            <div class="card-actions">
                            <a href="/checkups/deep" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                <span>Глубокий чекап</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move-up-right preview-icon"><path d="M13 5h6v6"/><path d="M19 5 5 19"/></svg>
              </a>
            </div>
          </article>
        </div>

        <!-- Компактные сдержанные кейсы сделок -->
        <div class="cases-strip">
          <article class="case-compact">
            <div class="case-compact-body">
              <span class="case-compact-meta">Сеть и франшиза</span>
              <h3 class="case-compact-title">Vaffel: упаковка сети и сверка плана</h3>
              <p class="case-compact-desc">
                Экономика точки, займы, доля в ресторане и пакет ответов на возражения для отдела продаж.
              </p>
            </div>
                        <a href="/checkups/invest/vaffel" target="_blank" rel="noopener noreferrer" class="btn-card-outline">
              <span>Кейс Vaffel</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move-up-right preview-icon"><path d="M13 5h6v6"/><path d="M19 5 5 19"/></svg>
            </a>

          </article>

          <article class="case-compact">
            <div class="case-compact-body">
              <span class="case-compact-meta">Девелопмент</span>
              <h3 class="case-compact-title">Ubud: инвест-упаковка вилл</h3>
              <p class="case-compact-desc">
                Стресс-тест финмодели, сценарии загрузки и прозрачная подача экономики объекта инвесторам.
              </p>
            </div>
                        <a href="/checkups/invest/ubud" target="_blank" rel="noopener noreferrer" class="btn-card-outline">
              <span>Кейс Ubud</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move-up-right preview-icon"><path d="M13 5h6v6"/><path d="M19 5 5 19"/></svg>
            </a>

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
              <span>Телеметрия</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move-up-right preview-icon"><path d="M13 5h6v6"/><path d="M19 5 5 19"/></svg>
            </a>

          </div>
        </article>
      </div>

      <!-- ШАГ 2: ИНВЕСТ-ХАБ -->
      <div v-else-if="stepIndex === 1" class="cards-layout">
        <div class="cards-row-2">
          <!-- Optima Space — живой пример -->
          <article class="card card-dark no-border">
            <div class="card-top">
              <span class="tag tag-light">Коммерческая недвижимость</span>
            </div>
            <h2 class="card-title">Кейс: Optima Space</h2>
            <p class="card-desc">
              Инвестор открывает ссылку, сам двигает параметры входа, рассчитывает индивидуальное предложение и сразу получает ответы на вопросы по объекту, доходности и окупаемости — без десятков слайдов PDF.
            </p>
            <div class="card-actions">
              <a
                href="/optima-space/invest"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-card-light"
              >
                                <span>Покрутить мультиссылку</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move-up-right preview-icon"><path d="M13 5h6v6"/><path d="M19 5 5 19"/></svg>
              </a>

              <a
                href="/checkups/invest/optima-space"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-card-ghost-light"
              >
                                <span>Смотреть кейс</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move-up-right preview-icon"><path d="M13 5h6v6"/><path d="M19 5 5 19"/></svg>
              </a>

            </div>
          </article>

          <!-- Модуль Роста -->
          <article class="card card-light">
            <h2 class="card-title">Модуль Роста</h2>
            <p class="card-desc">
              Внутри единого инвест-хаба Честная цифра отвечает за чекапы, технологии даёт Ранскеил, а сборку персональных мультиссылок под ваши проекты и сделки закрывает Модуль Роста. Заберём готовую аналитику и превратим её в интерактивный инструмент продаж.
            </p>
            <div class="card-actions">
              <a
                href="https://gderost.ru/systems/modular.html"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-card-dark"
              >
                                <span>Смотреть запуски</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move-up-right preview-icon"><path d="M13 5h6v6"/><path d="M19 5 5 19"/></svg>
              </a>

            </div>
          </article>
        </div>
      </div>

      <!-- ШАГ 3: ТЕХНОЛОГИИ БЕЗ ПЕРВОЙ ЛИНИИ -->
      <div v-else-if="stepIndex === 2" class="cards-layout">
        <div class="cards-row-2">
          <!-- Ранскеил Фокус -->
          <article class="card card-dark no-border">
            <div class="card-top">
              <span class="tag tag-light">Стратсессии и спринты</span>
              <button type="button" class="info-tip" @click="activeModal = 'focus'">
                Больше
              </button>
            </div>
            <h2 class="card-title">Ранскеил Фокус</h2>
            <p class="card-subtitle-inline">Чтобы решения стратсессии не умирали в заметках.</p>
            <p class="card-desc">
              Оцифровка гипотез в недельные HADI-циклы: авто-задачи, потоки данных и разбор полётов напрямую с инженерами без переписок с менеджерами.
            </p>
            <div class="card-actions">
              <a
                href="https://ultra.runscale.ru/?product=focus"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-card-light"
              >
                                <span>Открыть Ранскеил Фокус</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move-up-right preview-icon"><path d="M13 5h6v6"/><path d="M19 5 5 19"/></svg>
              </a>

            </div>
          </article>

          <!-- Ранскеил Ультра -->
          <article class="card card-light">
            <div class="card-top">
              <span class="tag">Рост под контролем</span>
              <button type="button" class="info-tip info-tip-dark" @click="activeModal = 'ultra'">
                Больше
              </button>
            </div>
            <h2 class="card-title">Ранскеил Ультра</h2>
            <p class="card-subtitle-inline">Инженеры Ранскеил внутри бизнеса.</p>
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
                                <span>Открыть Ранскеил Ультра</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move-up-right preview-icon"><path d="M13 5h6v6"/><path d="M19 5 5 19"/></svg>
              </a>

            </div>
          </article>
        </div>

        <!-- Экскурсия -->
        <article class="card card-subtle">
          <div class="subtle-content">
            <div>
              <h3 class="subtle-title no-top-margin">Экскурсия в бизнес-машину Ультры</h3>
              <p class="subtle-desc">
                Как устроены потоки данных, ИИ-агенты и автоматизация управленческих циклов внутри системы.
              </p>
            </div>
            <a
              href="https://ultra.runscale.ru/live"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-card-outline"
            >
                            <span>5 мин. авто-пилот</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move-up-right preview-icon"><path d="M13 5h6v6"/><path d="M19 5 5 19"/></svg>
            </a>

          </div>
        </article>
      </div>

      <!-- ШАГ 4: ГДЕ Я (2 блока: Сейчас и Далее) -->
      <div v-else-if="stepIndex === 3" class="cards-layout">
        <!-- Блок 1: Сейчас -->
        <article class="card card-subtle">
          <div class="roadmap-node-inline">
            <div class="node-marker">Сейчас</div>
            <div class="node-body">
              <div class="node-title">Есть понимание системы</div>
              <ul class="inline-checklist">
                <li
                  v-for="item in checklistItems"
                  :key="item.targetStep"
                  class="inline-check-item"
                  :class="{ 'is-checked': item.done }"
                  @click="goToStep(item.targetStep)"
                >
                  <svg
                    v-if="item.done"
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="lucide lucide-circle-check-big preview-icon check-svg"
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
                    class="lucide lucide-circle preview-icon check-svg"
                  >
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                  <span class="check-text">{{ item.label }}</span>
                  <span class="check-action-icon" aria-label="Открыть раздел" title="Открыть раздел">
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
                      class="lucide lucide-undo-2 preview-icon"
                    >
                      <path d="M9 14 4 9l5-5" />
                      <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />
                    </svg>
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </article>

        <!-- Блок 2: Далее (Точка входа + системный отчёт) -->
        <article class="card card-dark">
          <div class="roadmap-header-row">
            <span class="node-marker is-accent">Далее</span>
            <h2 class="card-title no-margin">Точка входа</h2>
          </div>

          <div class="entry-options">
            <button
              v-for="opt in entryOptions"
              :key="opt.id"
              type="button"
              class="entry-option-btn"
              :class="{ 'is-selected': selectedEntryIds.includes(opt.id) }"
              @click="toggleEntryOption(opt.id)"
            >
              <svg
                v-if="selectedEntryIds.includes(opt.id)"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="lucide lucide-circle-dot preview-icon entry-bullet-svg"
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
                class="lucide lucide-circle preview-icon entry-bullet-svg"
              >
                <circle cx="12" cy="12" r="10" />
              </svg>
              <div class="entry-opt-content">
                <div class="entry-opt-badge">{{ opt.badge }}</div>
                <div class="entry-opt-want">{{ opt.want }}</div>
                <div class="entry-opt-action">{{ opt.action }}</div>
              </div>
            </button>
          </div>

          <div class="code-box">
            <pre class="code-preview">{{ generatedReport }}</pre>
          </div>

          <div class="card-actions">
            <button type="button" class="btn-card-accent btn-cta-main" @click="copyReport">
              <template v-if="copied">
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
                  class="lucide lucide-message-circle-dashed-check preview-icon btn-icon"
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
              <span v-else>Скопировать для Михаила</span>
            </button>
          </div>
        </article>

        <!-- Нижний компактный ряд: Партнёрство и Правовая база в едином стиле -->
        <div class="cards-row-2">
          <article class="card card-light">
            <div class="card-top">
              <span class="tag">Партнёрский контур</span>
            </div>
            <h2 class="card-title">Аналитика может больше</h2>
            <p class="card-desc">
              Условия для аналитиков, брокеров и организаторов стратсессий: как зарабатывать на чекапах, мультиссылках и сопровождении сделок.
            </p>
            <div class="card-actions">
                            <a href="/pro" target="_blank" rel="noopener noreferrer" class="btn-card-outline">
                <span>Оценить предложение</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move-up-right preview-icon"><path d="M13 5h6v6"/><path d="M19 5 5 19"/></svg>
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
                <span>Открыть документы</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-move-up-right preview-icon"><path d="M13 5h6v6"/><path d="M19 5 5 19"/></svg>
              </a>

            </div>
          </article>
        </div>
      </div>

      <!-- Светлая нижняя стики-панель навигации -->
      <footer class="bottom-nav">
        <span class="step-counter">Шаг {{ stepIndex + 1 }} из {{ steps.length }}</span>

        <div class="bottom-buttons">
          <button
            v-if="stepIndex < steps.length - 1"
            type="button"
            class="btn-bottom-ghost"
            @click="goToStep(-1)"
          >
            <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 14 4 9l5-5" />
              <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11" />
            </svg>
            <span>В начало</span>
          </button>

          <button
            type="button"
            :class="stepIndex < steps.length - 1 ? 'btn-bottom-accent' : 'btn-bottom-dark'"
            @click="nextStep"
          >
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

    <!-- Модальные окна для Шага 3 -->
    <div v-if="activeModal" class="modal-backdrop" @click.self="activeModal = null">
      <!-- Модалка Фокус -->
      <div v-if="activeModal === 'focus'" class="modal-card" role="dialog" aria-modal="true">
        <button type="button" class="modal-close-text" @click="activeModal = null">
          Меньше
        </button>
        <span class="tag tag-accent">Ранскеил Фокус</span>
        <h3 class="modal-title">Сопровождение стратсессий и еженедельный трекинг</h3>
        <p class="modal-text">
          Подходит, когда после стратсессии нужно превратить договорённости в регулярный трек: гипотезы упаковываются в недельные HADI-циклы с проверкой на цифрах и разбором полётов без первой линии менеджеров.
        </p>
      </div>

      <!-- Модалка Ультра -->
      <div v-else-if="activeModal === 'ultra'" class="modal-card" role="dialog" aria-modal="true">
        <button type="button" class="modal-close-text" @click="activeModal = null">
          Меньше
        </button>
        <span class="tag tag-accent">Ранскеил Ультра</span>
        <h3 class="modal-title">Постоянный контур контроля бизнеса</h3>
        <p class="modal-text">
          Для зрелых компаний (от 300 млн ₽/год), где цена управленческой ошибки высока. Инженеры Ранскеил подключают потоки данных, настраивают непрерывные чекапы и авто-задачи для руководителей.
        </p>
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
  max-width: 660px;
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
  max-width: 860px;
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

.card-dark.no-border {
  border: none;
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

/* Компактные кейсы на Шаге 1 */
.cases-strip {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.case-compact {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 18px;
  border-radius: 16px;
  background: rgba(235, 241, 229, 0.04);
  border: 1px solid #3E4539;
  color: #EBF1E5;
}

.case-compact-body {
  flex: 1;
  min-width: 0;
}

.case-compact-meta {
  display: block;
  font-size: 11.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #8F9988;
  margin-bottom: 3px;
}

.case-compact-title {
  font-size: 15px;
  font-weight: 700;
  margin: 0 0 3px;
  color: #EBF1E5;
}

.case-compact-desc {
  font-size: 13px;
  line-height: 1.4;
  color: #9FA899;
  margin: 0;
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
  margin: 6px 0 4px;
  color: #EBF1E5;
}

.subtle-title.no-top-margin {
  margin-top: 0;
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
  font-weight: 600;
  padding: 4px 12px;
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

.card-title.no-margin {
  margin: 0;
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

/* Шаг 4: Блоки Сейчас и Далее */
.roadmap-node-inline {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.roadmap-header-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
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
}

.node-marker.is-accent {
  background: #E86A33;
  color: #FFFFFF;
}

.node-body {
  flex: 1;
}

.node-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 8px;
  color: #EBF1E5;
}

.inline-checklist {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.inline-check-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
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

.check-svg {
  width: 22px;
  height: 22px;
  color: #8F9988;
  flex-shrink: 0;
  transition: color 0.15s ease;
}

.inline-check-item.is-checked .check-svg {
  color: #E86A33;
}

.check-text {
  flex: 1;
}

.check-action-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #8F9988;
  transition: color 0.15s ease;
}

.inline-check-item:hover .check-action-icon {
  color: #EBF1E5;
}

/* Мультивыбор точек входа на странице */
.entry-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.entry-option-btn {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  text-align: left;
  width: 100%;
  padding: 14px 16px;
  border-radius: 14px;
  background: rgba(235, 241, 229, 0.06);
  border: 1.5px solid #3E4539;
  color: #EBF1E5;
  cursor: pointer;
  transition: all 0.15s ease;
}

.entry-option-btn:hover {
  background: rgba(235, 241, 229, 0.1);
  border-color: #5E6758;
}

.entry-option-btn.is-selected {
  background: rgba(232, 106, 51, 0.12);
  border-color: #E86A33;
}

.entry-bullet-svg {
  width: 24px;
  height: 24px;
  color: #8F9988;
  margin-top: 1px;
  flex-shrink: 0;
  transition: color 0.15s ease;
}

.entry-option-btn.is-selected .entry-bullet-svg {
  color: #E86A33;
}

.entry-opt-content {
  flex: 1;
}

.entry-opt-badge {
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: #8F9988;
  margin-bottom: 4px;
}

.entry-option-btn.is-selected .entry-opt-badge {
  color: #E86A33;
}

.entry-opt-want {
  font-size: 15.5px;
  font-weight: 700;
  line-height: 1.3;
  margin-bottom: 4px;
  color: #EBF1E5;
}

.entry-opt-action {
  font-size: 13.5px;
  line-height: 1.45;
  color: #9EB591;
  transition: color 0.15s ease;
}

.entry-option-btn.is-selected .entry-opt-action {
  color: #E5A587;
}

.code-box {
  background: #141810;
  border: 1px solid #3E4539;
  color: #EBF1E5;
  border-radius: 14px;
  padding: 16px 18px;
  margin-bottom: 16px;
}

.code-preview {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13.5px;
  line-height: 1.55;
  color: #EBF1E5;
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
  gap: 8px;
  padding: 10px 16px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.btn-card-light svg,
.btn-card-dark svg,
.btn-card-ghost-light svg,
.btn-card-outline svg,
.btn-card-accent svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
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

.btn-icon {
  flex-shrink: 0;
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

/* Кнопка на стартовом экране */
.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 20px;
  border-radius: 999px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  background: #EBF1E5;
  color: #141810;
  transition: opacity 0.15s ease;
}

.btn-primary:hover {
  opacity: 0.9;
}

/* Светлая нижняя стики-панель навигации */
.bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  background: rgba(235, 241, 229, 0.96);
  backdrop-filter: blur(10px);
  border-top: 1px solid #CED6C6;
  box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.25);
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
  color: #2E342A;
}

.bottom-buttons {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-bottom-accent,
.btn-bottom-dark,
.btn-bottom-ghost {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 20px;
  border-radius: 999px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s ease, background 0.15s ease;
}

.btn-bottom-accent {
  background: #E86A33;
  color: #FFFFFF;
  border: none;
}

.btn-bottom-dark {
  background: #141810;
  color: #EBF1E5;
  border: none;
}

.btn-bottom-ghost {
  background: transparent;
  color: #141810;
  border: 1px solid #9FA899;
}

.btn-bottom-ghost:hover {
  background: rgba(20, 24, 16, 0.06);
}

.btn-bottom-accent:hover,
.btn-bottom-dark:hover {
  opacity: 0.92;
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

.modal-close-text {
  position: absolute;
  top: 18px;
  right: 18px;
  background: #DCE4D5;
  color: #141810;
  border: none;
  padding: 5px 12px;
  border-radius: 999px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
}

.modal-close-text:hover {
  background: #CDD7C4;
}

.modal-title {
  font-size: 21px;
  font-weight: 700;
  margin: 12px 0 8px;
}

.modal-text {
  font-size: 15px;
  line-height: 1.55;
  color: #2E342A;
  margin: 0 0 12px;
}

@media (max-width: 820px) {
  .cards-row-3,
  .cases-strip {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .mobile-break {
    display: block;
  }

  .stepper-label {
    display: none;
  }

  .cards-row-2 {
    grid-template-columns: 1fr;
  }

  .subtle-content,
  .case-compact,
  .roadmap-node-inline {
    flex-direction: column;
    align-items: flex-start;
  }

  .bottom-nav {
    border-radius: 0;
  }
}
</style>
