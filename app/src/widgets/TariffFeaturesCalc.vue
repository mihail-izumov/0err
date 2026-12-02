<template>
  <div class="brands-container">
    <!-- ФУНКЦИИ ТАРИФА: Новый Лидер -->
    
    <div class="brand-card leader-card">
      <div class="tariff-badge leader">Новый Лидер</div>
      <h3>Персональные сессии с аналитиком BREW</h3>
      <p class="description-main">Отслеживайте прогресс на 90 мин./мес. стратегических сессиях</p>
      <p class="description-goals">Оценка метрик, точки роста, сигналы коррекции</p>
    </div>
    
    <div class="brand-card leader-card">
      <div class="tariff-badge leader">Новый Лидер</div>
      <h3>Темный Режим</h3>
      <p class="description-main">Находите то, что упускают 90% игроков</p>
      <p class="description-goals">Скрытые срезы: паттерны и тренды, невидимые для рынка</p>
    </div>

    <!-- ФУНКЦИИ ТАРИФА: Инсайдер -->
    <div class="brand-card insider-card">
      <div class="tariff-badge insider">Инсайдер</div>
      <h3>Ваша кофейня VS Рынок в реальном времени</h3>
      <p class="description-main">Отследить, где конкуренты зарабатывают ваши деньги</p>
      <p class="description-goals">1 раз/мес. анализ отзывов и сравнение с конкурентами</p>
    </div>
    
    <div class="brand-card insider-card">
      <div class="tariff-badge insider">Инсайдер</div>
      <h3><a href="/radar/overview" target="_blank">Индекс Роста</a>: сигналы изменений</h3>
      <p class="description-main">Получайте уведомления о движениях рынка</p>
      <p class="description-goals">Тренды, сдвиги в поведении гостей, новые возможности</p>
    </div>

    <!-- ФУНКЦИИ ТАРИФА: Симулятор -->
    <div class="brand-card simulator-card">
      <div class="tariff-badge simulator">Симулятор</div>
      <h3>Аналитика и разборы</h3>
      <p class="description-main">Используйте опыт тысяч кофеен для роста без потерь</p>
      <p class="description-goals">Цифровая копия кофейного рынка</p>
    </div>
    
    <div class="brand-card simulator-card">
      <div class="tariff-badge simulator">Симулятор</div>
      <h3>Готовые диалоги для быстрого старта</h3>
      <p class="description-main">Начинайте работу с проверенными сценариями</p>
      <p class="description-goals">Базовые диалоги для анализа конкретных задач</p>
    </div>
    
    <div class="brand-card simulator-card">
      <div class="tariff-badge simulator">Симулятор</div>
      <h3>Клонировать успех лидеров рынка</h3>
      <p class="description-main">Применяйте лучший опыт для своего роста</p>
      <p class="description-goals">Формулы успеха: культ бренда, ценовое доминирование</p>
    </div>
    
    <div class="brand-card simulator-card">
      <div class="tariff-badge simulator">Симулятор</div>
      <h3>ИИ-ассистент <a href="/radar/who-is-anna" target="_blank">Анна</a></h3>
      <p class="description-main">Персональный навигатор по платформе</p>
      <p class="description-goals">Базовые рекомендации для работы с BREW</p>
    </div>
  </div>
</template>

<style scoped>
.brands-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  padding: 4px 0 12px 0;
  margin: 24px 0;
}

/* Мобильная адаптивность - на узких экранах делаем 1 колонку */
@media (max-width: 768px) {
  .brands-container {
    grid-template-columns: 1fr;
  }
}

.brand-card {
  border-radius: 12px;
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  border-style: solid;
  border-width: 1px;
  border-top-width: 4px;
  position: relative;
}

/* СВЕТЛАЯ ТЕМА - карточки светлые */
.insider-card {
  background-color: var(--dark-quiet) !important;
  border-color: var(--dark-quiet) !important;
  border-top-color: var(--dark-lime-hot) !important;
}

.simulator-card {
  background-color: var(--dark-quiet) !important;
  border-color: var(--dark-quiet) !important;
  border-top-color: var(--dark-quiet) !important;
}

.leader-card {
  background-color: var(--dark-quiet) !important;
  border-color: var(--dark-quiet) !important;
  border-top-color: var(--dark-quiet) !important;
}

/* ТЕМНАЯ ТЕМА - карточки темные */
.dark .insider-card {
  background-color: var(--dark-card) !important;
  border-color: var(--dark-quiet) !important;
  border-top-color: var(--dark-lime-hot) !important;
}

.dark .simulator-card {
  background-color: var(--dark-card) !important;
  border-color: var(--dark-quiet) !important;
  border-top-color: var(--dark-quiet) !important;
}

.dark .leader-card {
  background-color: var(--dark-card) !important;
  border-color: var(--dark-quiet) !important;
  border-top-color: var(--dark-quiet) !important;
}

/* Стили для бейджей тарифов */
.tariff-badge {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 9px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  margin-bottom: 6px;
  width: fit-content;
  border: none;
}

.tariff-badge.insider {
  background-color: color-mix(in srgb, var(--dark-lime) 18%, transparent);
  color: var(--dark-lime);
}

.tariff-badge.simulator {
  background-color: color-mix(in srgb, var(--dark-quiet) 25%, transparent);
  color: var(--dark-lime-hot);
}

.tariff-badge.leader {
  background-color: color-mix(in srgb, var(--light-quiet) 25%, transparent);
  color: var(--light-tick);
}

/* Заголовки */
.brand-card h3 {
  font-size: 15px;
  line-height: 1.4;
  margin-top: 0;
  margin-bottom: 8px;
  font-weight: 700;
  border: none;
  padding: 0;
}

/* СВЕТЛАЯ ТЕМА - текст темный */
.brand-card h3 {
  color: var(--dark-quiet) !important;
}

.description-main {
  color: var(--dark-quiet) !important;
  font-size: 15px !important;
  line-height: 1.6;
  margin: 0 0 4px 0;
  flex-grow: 1;
}

.insider-card .description-goals {
  color: var(--dark-quiet) !important;
  font-size: 12px;
  line-height: 1.6;
  margin: 0;
}

.simulator-card .description-goals {
  color: var(--dark-quiet) !important;
  font-size: 12px;
  line-height: 1.6;
  margin: 0;
}

.leader-card .description-goals {
  color: var(--dark-quiet) !important;
  font-size: 12px;
  line-height: 1.6;
  margin: 0;
}

/* ТЕМНАЯ ТЕМА - текст светлый */
.dark .brand-card h3 {
  color: var(--dark-ink) !important;
}

.dark .description-main {
  color: var(--dark-quiet) !important;
}

.dark .insider-card .description-goals {
  color: var(--dark-lime) !important;
}

.dark .simulator-card .description-goals {
  color: var(--dark-quiet) !important;
}

.dark .leader-card .description-goals {
  color: var(--dark-quiet) !important;
}
</style>
