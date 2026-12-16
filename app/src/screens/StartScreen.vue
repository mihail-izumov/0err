<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

interface StepItem {
  id: string;
  num: number;
  tab: string;
  title: string;
  subtitle: string;
  cheatCode: string;
}

const steps: StepItem[] = [
  {
    id: 'step-1',
    num: 1,
    tab: 'Чекапы',
    title: 'Чекапы и сигналы',
    subtitle: 'Быстрая и глубокая проверка цифр на базе 185 чекапов и 426 сигналов.',
    cheatCode:
      'Не тратьте недели на ручной аудит таблиц. Мы прогоняем управленку и выписки через библиотеку готовых проверок и сразу подсвечиваем места, где бизнес теряет деньги или завышает ожидания.',
  },
  {
    id: 'step-2',
    num: 2,
    tab: 'Сценарии',
    title: 'Сценарии и кейсы',
    subtitle: 'Помогаем выгодно продать, купить или усилить зрелый бизнес.',
    cheatCode:
      'Вместо тяжёлых PDF-отчётов, которые никто не дочитывает, собираем прозрачную доказательную базу: модель окупаемости, сверку планов и ответы на неудобные вопросы покупателя или инвестора.',
  },
  {
    id: 'step-3',
    num: 3,
    tab: 'Технологии',
    title: 'Технологии Ранскеил',
    subtitle: 'Сила всех процессов внутри бизнеса — от разбора полётов до авто-задач.',
    cheatCode:
      'Начинайте с точечного разбора узкого горлышка в Фокусе, а когда процессы выровнены — подключайте Ультру, чтобы система сама следила за отклонениями и ставила задачи команде.',
  },
  {
    id: 'step-4',
    num: 4,
    tab: 'Продукты',
    title: 'Продукты и запуск',
    subtitle: 'Интерактивные мультиссылки и калькуляторы вместо статичных питчдеков.',
    cheatCode:
      'Инвестор или клиент сам крутит параметры сделки в живом интерфейсе и сразу видит экономику. Это сокращает цикл согласования в разы и снимает типовые возражения ещё до созвона.',
  },
  {
    id: 'step-5',
    num: 5,
    tab: 'Партнёрство',
    title: 'Старт и партнёрство',
    subtitle: 'Проверьте систему на реальной задаче и масштабируйте вместе с нами.',
    cheatCode:
      'Не нужно перестраивать всю работу сразу. Возьмите один текущий проект клиента на тест-драйв — пройдём его вместе, покажем результат в цифрах и зафиксируем формат партнёрства.',
  },
];

const stepIndex = ref<number>(-1);
const activeModal = ref<'telemetry' | 'focus' | 'ultra' | null>(null);

const currentStep = computed<StepItem | null>(() => {
  if (stepIndex.value < 0 || stepIndex.value >= steps.length) return null;
  return steps[stepIndex.value];
});

function syncFromHash() {
  const hash = window.location.hash.replace('#', '');
  if (!hash) {
    stepIndex.value = -1;
    return;
  }
  const idx = steps.findIndex((s) => s.id === hash);
  if (idx !== -1) {
    stepIndex.value = idx;
  }
}

function goToStep(idx: number) {
  stepIndex.value = idx;
  if (idx >= 0 && idx < steps.length) {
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
    <!-- Хлебные крошки для быстрой навигации без визуального шума -->
    <nav class="guide-breadcrumbs" aria-label="Навигация по сайту">
      <a href="/" class="crumb-link">Честная цифра</a>
      <span class="crumb-sep">/</span>
      <button
        type="button"
        class="crumb-current"
        :class="{ 'is-clickable': stepIndex !== -1 }"
        @click="goToStep(-1)"
      >
        Гид по системе
      </button>
    </nav>

    <!-- Приветственный экран -->
    <section v-if="stepIndex === -1" class="welcome-screen">
      <div class="welcome-badge">Навигатор по возможностям</div>
      <h1 class="welcome-title">Гид по системе Честной цифры</h1>
      <p class="welcome-lead">
        Экономьте недели на аналитике: проверяем цифры бизнеса быстро, глубоко и по доступной цене на базе технологий Ранскеил — чтобы выгодно продать, купить или усилить компанию.
      </p>

      <div class="welcome-metrics">
        <div class="metric-pill"><strong>185</strong> чекапов</div>
        <div class="metric-pill"><strong>426</strong> сигналов</div>
        <div class="metric-pill"><strong>5</strong> шагов обзора</div>
      </div>

      <button type="button" class="btn-primary btn-start" @click="goToStep(0)">
        <span>Начать</span>
        <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 17 20 12 15 7" />
          <path d="M4 18v-2a4 4 0 0 1 4-4h12" />
        </svg>
      </button>
    </section>

    <!-- Экран шагов 1–5 -->
    <section v-else-if="currentStep" class="step-screen">
      <!-- Верхний степпер 1–5 -->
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

      <!-- Короткий заголовок в 1 строку + крупный акцентный подзаголовок -->
      <header class="step-header">
        <h1 class="step-title">{{ currentStep.title }}</h1>
        <p class="step-subtitle">{{ currentStep.subtitle }}</p>
      </header>

      <!-- Плашка Чит-код -->
      <aside class="cheat-box">
        <div class="cheat-header">
          <span class="cheat-badge">Чит-код</span>
          <span class="cheat-hint">Как срезать углы на нашем опыте</span>
        </div>
        <p class="cheat-text">{{ currentStep.cheatCode }}</p>
      </aside>

      <!-- ШАГ 1: ЧЕКАПЫ -->
      <div v-if="stepIndex === 0" class="cards-layout">
        <article class="card card-dark">
          <div class="card-top">
            <span class="tag tag-light">Живой поток</span>
            <button type="button" class="info-tip" @click="activeModal = 'telemetry'">
              Как устроены сигналы?
            </button>
          </div>
          <h2 class="card-title">Телеметрия чекапов нон-стоп</h2>
          <p class="card-desc">
            Посмотрите в реальном времени, какие показатели проверяет система и какие риски подсвечивает в выручке, марже, оборотке и юнит-экономике.
          </p>
          <div class="card-actions">
            <a href="/#checkups-nonstop" target="_blank" rel="noopener noreferrer" class="btn-card-light">
              Открыть поток чекапов ↗
            </a>
          </div>
        </article>

        <div class="cards-row-2">
          <article class="card card-light">
            <span class="tag">Маршрут</span>
            <h2 class="card-title">Карта проверки бизнеса</h2>
            <p class="card-desc">
              Пошаговая логика диагностики: от первичного сбора выгрузок до итогового реестра точек роста и стоп-факторов.
            </p>
            <details class="card-accordion">
              <summary>Что внутри карты →</summary>
              <ul class="accordion-list">
                <li>Сверка управленческого учёта с банковскими выписками.</li>
                <li>Проверка реальной рентабельности по направлениям и точкам.</li>
                <li>Выявление кассовых разрывов и скрытых обязательств.</li>
              </ul>
            </details>
            <div class="card-actions">
              <a href="/checkup/roadmap" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                Смотреть карту ↗
              </a>
            </div>
          </article>

          <article class="card card-light">
            <span class="tag">Профильные форматы</span>
            <h2 class="card-title">Чекап под сделку или проект</h2>
            <p class="card-desc">
              Готовые пакеты проверки перед продажей компании или привлечением инвестиций в масштабирование.
            </p>
            <details class="card-accordion">
              <summary>Сравнить два формата →</summary>
              <div class="accordion-links">
                <a href="/checkups/presale" target="_blank" rel="noopener noreferrer" class="inline-link">
                  Предпродажный чекап (подготовка к M&amp;A) ↗
                </a>
                <a href="/checkups/invest" target="_blank" rel="noopener noreferrer" class="inline-link">
                  Чекап инвестпроекта (проверка финмодели) ↗
                </a>
              </div>
            </details>
          </article>
        </div>
      </div>

      <!-- ШАГ 2: СЦЕНАРИИ -->
      <div v-else-if="stepIndex === 1" class="cards-layout">
        <article class="card card-dark">
          <div class="card-top">
            <span class="tag tag-light">Три задачи рынка</span>
          </div>
          <h2 class="card-title">Продать, купить или усилить бизнес</h2>
          <p class="card-desc">
            Система открыта для собственников, инвесторов, брокеров и организаторов стратсессий. Оставьте вводные по задаче — подберём контур проверки.
          </p>
          <details class="card-accordion accordion-dark">
            <summary>Кому и когда подходит →</summary>
            <ul class="accordion-list">
              <li><strong>Продать дороже:</strong> оцифровать историю и снять дисконт за непрозрачность.</li>
              <li><strong>Купить без сюрпризов:</strong> проверить реальную прибыль до внесения задатка.</li>
              <li><strong>Усилить текущее:</strong> найти рычаги роста маржи перед стратсессией.</li>
            </ul>
          </details>
          <div class="card-actions">
            <a href="/apply" target="_blank" rel="noopener noreferrer" class="btn-card-light">
              Отправить проект на разбор ↗
            </a>
          </div>
        </article>

        <article class="card card-light">
          <div class="card-top">
            <span class="tag">Кейс · Чекап инвестпроекта</span>
          </div>
          <h2 class="card-title">Vaffel: презентация для инвесторов и пакет для продаж</h2>
          <p class="card-desc">
            Цифры сети, франшизы и сверка реалистичности плана 2025: экономика точки, займы, доля в ресторане, свои точки и конкуренты Петербурга.
          </p>
          <details class="card-accordion">
            <summary>Какие документы собрали в кейсе →</summary>
            <ul class="accordion-list">
              <li><strong>Презентация для инвесторов:</strong> рост сети, план лет и вход деньгами.</li>
              <li><strong>Пакет отдела продаж:</strong> скрипт первого звонка и ответы на возражения.</li>
              <li><strong>Лист сверки:</strong> модель окупаемости рядом с фактом по точкам.</li>
            </ul>
          </details>
          <div class="card-actions">
            <a href="/checkups/invest/vaffel" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
              Открыть кейс Vaffel ↗
            </a>
          </div>
        </article>
      </div>

      <!-- ШАГ 3: ТЕХНОЛОГИИ -->
      <div v-else-if="stepIndex === 2" class="cards-layout">
        <div class="cards-row-2">
          <!-- 1. Сначала Ранскеил Фокус -->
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

          <!-- 2. Затем Ранскеил Ультра -->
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

        <!-- Внизу: Экскурсия для пытливых умов -->
        <article class="card card-subtle">
          <div class="subtle-content">
            <div>
              <span class="tag">Для пытливых умов</span>
              <h3 class="subtle-title">Экскурсия по архитектуре Ранскеил</h3>
              <p class="subtle-desc">
                Если хочется заглянуть глубоко под капот: как устроены потоки данных, ИИ-агенты и игровая бизнес-машина без лишнего кода.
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

      <!-- ШАГ 4: ПРОДУКТЫ -->
      <div v-else-if="stepIndex === 3" class="cards-layout">
        <div class="cards-row-2">
          <!-- Optima Space: одна карточка с двумя ссылками -->
          <article class="card card-dark">
            <div class="card-top">
              <span class="tag tag-light">Недвижимость · Сервисные офисы</span>
            </div>
            <h2 class="card-title">Optima Space</h2>
            <p class="card-desc">
              Интерактивная мультиссылка вместо PDF-презентации: инвестор сам меняет параметры входа и сразу видит расчёт доходности и логику объекта.
            </p>
            <div class="card-actions card-actions-dual">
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

          <!-- Ubud: равнозначная карточка по недвижимости -->
          <article class="card card-light">
            <div class="card-top">
              <span class="tag">Недвижимость · Девелопмент</span>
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
            <span class="tag">Модуль Роста · Сборка систем</span>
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

      <!-- ШАГ 5: ПАРТНЁРСТВО -->
      <div v-else-if="stepIndex === 4" class="cards-layout">
        <!-- Сначала Тест-драйв -->
        <article class="card card-dark">
          <div class="card-top">
            <span class="tag tag-light">Шаг 1 · Проверка в бою</span>
          </div>
          <h2 class="card-title">Тест-драйв на вашей текущей задаче</h2>
          <p class="card-desc">
            Возьмём один реальный проект — подготовку к стратсессии, оценку бизнеса или упаковку объекта недвижимости — и пройдём его вместе на базе Честной цифры.
          </p>
          <details class="card-accordion accordion-dark">
            <summary>Как проходит тест-драйв →</summary>
            <ul class="accordion-list">
              <li>Фиксируем цель: сделка, диагностика или стратсессия.</li>
              <li>Прогоняем цифры через чекапы и собираем ключевые сигналы.</li>
              <li>Вы оцениваете скорость, глубину и удобство работы с командой.</li>
            </ul>
          </details>
          <div class="card-actions">
            <a
              href="/apply?source=test-drive"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-card-light"
            >
              Запустить тест-драйв ↗
            </a>
          </div>
        </article>

        <!-- Ниже Условия партнёрской программы + документы -->
        <div class="cards-row-2">
          <article class="card card-light">
            <div class="card-top">
              <span class="tag">Шаг 2 · Масштабирование</span>
            </div>
            <h2 class="card-title">Условия партнёрской программы</h2>
            <p class="card-desc">
              Когда тест-драйв подтвердил ценность — подключайтесь как партнёр: зарабатывайте на диагностике, упаковке сделок и сопровождении клиентов.
            </p>
            <div class="card-actions">
              <a href="/pro" target="_blank" rel="noopener noreferrer" class="btn-card-dark">
                Изучить условия для партнёров ↗
              </a>
            </div>
          </article>

          <article class="card card-light">
            <div class="card-top">
              <span class="tag">Прозрачность</span>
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
          <button type="button" class="btn-secondary" @click="goToStep(-1)">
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

    <!-- Модальное окно для глубоких деталей без перегруза основного экрана -->
    <div v-if="activeModal" class="modal-backdrop" @click.self="activeModal = null">
      <div class="modal-card" role="dialog" aria-modal="true">
        <button type="button" class="modal-close" aria-label="Закрыть" @click="activeModal = null">
          ✕
        </button>

        <template v-if="activeModal === 'telemetry'">
          <span class="tag">Как это работает</span>
          <h3 class="modal-title">185 чекапов и 426 сигналов</h3>
          <p class="modal-text">
            Каждый чекап — это конкретный алгоритм проверки: от сходимости баланса и наценки до эффективности рекламных каналов и загрузки персонала.
          </p>
          <p class="modal-text">
            Когда показатель выходит за норму, загорается сигнал. Вместо чтения 50 страниц таблиц вы сразу видите 5–7 критических точек, с которыми нужно работать в первую очередь.
          </p>
        </template>

        <template v-else-if="activeModal === 'focus'">
          <span class="tag">Ранскеил Фокус</span>
          <h3 class="modal-title">Еженедельный трекинг и разбор полётов</h3>
          <p class="modal-text">
            Идеально подходит для сопровождения после стратегической сессии: гипотезы не умирают в заметках, а превращаются в недельные HADI-циклы с проверкой на реальных цифрах.
          </p>
        </template>

        <template v-else-if="activeModal === 'ultra'">
          <span class="tag">Ранскеил Ультра</span>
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
/* Палитра «Честная цифра» на тёмном холсте (#242820) */
.start-guide {
  max-width: 960px;
  margin: 0 auto;
  padding: 20px 20px 104px;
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
  margin-bottom: 18px;
}

.crumb-link {
  color: #8F9988;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.15s ease;
}

.crumb-link:hover {
  color: #EBF1E5;
  text-decoration: underline;
}

.crumb-sep {
  color: #5E6758;
}

.crumb-current {
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  color: #8F9988;
  cursor: default;
}

.crumb-current.is-clickable {
  cursor: pointer;
  color: #8F9988;
}

.crumb-current.is-clickable:hover {
  color: #EBF1E5;
  text-decoration: underline;
}

/* Приветственный экран */
.welcome-screen {
  min-height: 68vh;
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
  background: #2C3127;
  border: 1px solid #5E6758;
  color: #EBF1E5;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 18px;
}

.welcome-title {
  font-size: clamp(28px, 4.5vw, 46px);
  line-height: 1.12;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #EBF1E5;
  margin: 0 0 16px;
  max-width: 720px;
}

.welcome-lead {
  font-size: clamp(16px, 2vw, 19px);
  line-height: 1.55;
  color: #C1C8BB;
  max-width: 640px;
  margin: 0 0 28px;
}

.welcome-metrics {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-bottom: 32px;
}

.metric-pill {
  padding: 8px 16px;
  border-radius: 999px;
  background: #2C3127;
  border: 1px solid #5E6758;
  font-size: 14px;
  color: #EBF1E5;
}

.metric-pill strong {
  color: #E86A33;
}

/* Степпер */
.stepper-bar {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
  margin-bottom: 24px;
}

.stepper-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 8px;
  border-radius: 12px;
  border: 1px solid #5E6758;
  background: #2C3127;
  color: #8F9988;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.stepper-item:hover {
  border-color: #8F9988;
  color: #EBF1E5;
  background: #33392E;
}

.stepper-item.is-active {
  background: #EBF1E5;
  border-color: #EBF1E5;
  color: #141810;
  font-weight: 600;
}

.stepper-item.is-done {
  background: #2C3127;
  border-color: #8F9988;
  color: #EBF1E5;
}

.stepper-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  background: rgba(235, 241, 229, 0.12);
  color: inherit;
}

.stepper-item.is-active .stepper-num {
  background: rgba(20, 24, 16, 0.12);
  color: #141810;
}

/* Заголовок шага — светлый, читаемый на тёмном фоне */
.step-header {
  margin-bottom: 20px;
}

.step-title {
  font-size: clamp(26px, 3.6vw, 38px);
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #EBF1E5;
  margin: 0 0 8px;
}

.step-subtitle {
  font-size: clamp(17px, 2.2vw, 21px);
  line-height: 1.4;
  font-weight: 500;
  color: #8F9988;
  margin: 0;
}

/* Чит-код — без чужого синего, в фирменном оранжевом акценте и светлой плашке */
.cheat-box {
  background: #EBF1E5;
  border: 1px solid #C1C8BB;
  border-left: 4px solid #E86A33;
  border-radius: 14px;
  padding: 14px 18px;
  margin-bottom: 22px;
}

.cheat-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.cheat-badge {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #E86A33;
}

.cheat-hint {
  font-size: 12px;
  color: #5E6758;
}

.cheat-text {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.5;
  color: #141810;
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

.card {
  border-radius: 20px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

/* Тёмная карточка в палитре холста с чёткой рамкой #5E6758 */
.card-dark {
  background: #1C2019;
  border: 1px solid #5E6758;
  color: #EBF1E5;
}

/* Светлая карточка на базе canvas_light (#EBF1E5) и primary_ink (#141810) */
.card-light {
  background: #EBF1E5;
  border: 1px solid #C1C8BB;
  color: #141810;
}

.card-subtle {
  background: #2C3127;
  border: 1px dashed #5E6758;
  color: #EBF1E5;
  padding: 18px 22px;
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
  color: #EBF1E5;
  margin: 6px 0 4px;
}

.subtle-desc {
  font-size: 14px;
  line-height: 1.45;
  color: #C1C8BB;
  margin: 0;
  max-width: 620px;
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.tag {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  background: #DCE3D5;
  color: #242820;
}

.tag-light {
  background: #2E3429;
  border: 1px solid #5E6758;
  color: #EBF1E5;
}

.info-tip {
  background: #2E3429;
  border: 1px solid #5E6758;
  color: #EBF1E5;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.info-tip:hover {
  background: #3E4439;
}

.info-tip-dark {
  background: #DCE3D5;
  border-color: #C1C8BB;
  color: #141810;
}

.info-tip-dark:hover {
  background: #CDD6C5;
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
  color: inherit;
  opacity: 0.92;
}

.card-desc {
  font-size: 14.5px;
  line-height: 1.5;
  margin: 0 0 16px;
}

.card-dark .card-desc {
  color: #C1C8BB;
}

.card-light .card-desc {
  color: #3E4439;
}

/* Аккордеоны */
.card-accordion {
  margin-bottom: 16px;
  border-radius: 12px;
  background: rgba(20, 24, 16, 0.06);
  padding: 10px 14px;
  font-size: 13.5px;
}

.accordion-dark {
  background: rgba(235, 241, 229, 0.07);
}

.card-accordion summary {
  cursor: pointer;
  font-weight: 600;
  user-select: none;
}

.accordion-list {
  margin: 10px 0 2px;
  padding-left: 18px;
  line-height: 1.5;
}

.accordion-list li + li {
  margin-top: 4px;
}

.accordion-links {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
}

.inline-link {
  color: #141810;
  font-weight: 600;
  text-decoration: underline;
  text-decoration-color: #E86A33;
  text-underline-offset: 3px;
}

.inline-link:hover {
  color: #E86A33;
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
.btn-card-outline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 16px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: transform 0.12s ease, opacity 0.15s ease;
}

.btn-card-light {
  background: #EBF1E5;
  color: #141810;
}

.btn-card-ghost-light {
  background: #2E3429;
  border: 1px solid #5E6758;
  color: #EBF1E5;
}

.btn-card-dark {
  background: #242820;
  color: #EBF1E5;
}

.btn-card-outline {
  background: transparent;
  border: 1px solid #5E6758;
  color: #EBF1E5;
  white-space: nowrap;
}

.card-light .btn-card-outline {
  border-color: #7C8576;
  color: #141810;
}

.btn-card-light:hover,
.btn-card-dark:hover,
.btn-card-ghost-light:hover,
.btn-card-outline:hover {
  opacity: 0.9;
}

/* Нижняя панель навигации в цвет тёмного холста */
.bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  background: rgba(36, 40, 32, 0.94);
  backdrop-filter: blur(10px);
  border-top: 1px solid #5E6758;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 960px;
  margin: 0 auto;
  border-radius: 16px 16px 0 0;
}

.step-counter {
  font-size: 14px;
  font-weight: 600;
  color: #8F9988;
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
  background: #2C3127;
  border: 1px solid #5E6758;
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
  background: rgba(20, 24, 16, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-card {
  position: relative;
  background: #EBF1E5;
  color: #141810;
  border: 1px solid #5E6758;
  border-radius: 20px;
  max-width: 480px;
  width: 100%;
  padding: 26px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.38);
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  background: #DCE3D5;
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
  color: #141810;
  margin: 10px 0 10px;
}

.modal-text {
  font-size: 15px;
  line-height: 1.55;
  color: #3E4439;
  margin: 0 0 12px;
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
