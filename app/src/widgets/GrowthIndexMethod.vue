<script setup>
import { ref } from 'vue'
// Устанавливаем первую вкладку активной по умолчанию
const activeTab = ref('index-calc')
</script>

<template>
  <div class="tabs-mr">
    <button :class="{ active: activeTab === 'index-calc'  }" @click="activeTab = 'index-calc'">
      Расчёт индекса
    </button>
    <button :class="{ active: activeTab === 'potential'  }" @click="activeTab = 'potential'">
      Потенциал роста
    </button>
    <button :class="{ active: activeTab === 'stage'  }" @click="activeTab = 'stage'">
      Стадия
    </button>
    <button :class="{ active: activeTab === 'innovations'  }" @click="activeTab = 'innovations'">
      Инновации
    </button>
    <button :class="{ active: activeTab === 'influence'  }" @click="activeTab = 'influence'">
      Влияние на рынок
    </button>
    <button :class="{ active: activeTab === 'out-of-game'  }" @click="activeTab = 'out-of-game'">
      🚫 Вне игры
    </button>
  </div>
  <div class="panel-mr">
    <!-- Вкладка: Расчёт индекса -->
    <div v-show="activeTab === 'index-calc'" class="content-mr">
      <h3>Расчёт Индекса Роста</h3>
      <p class="index-item">
        <strong>Лидер 👑 (80-100 баллов)</strong><br>
        <span>Уже диктуют правила рынка, задача — удерживать позицию.</span>
      </p>
      <p class="index-item">
        <strong>Сильный 💪 (60-79 баллов)</strong><br>
        <span>Устоявшийся бизнес; следующий шаг — выйти в Лидеры.</span>
      </p>
      <p class="index-item">
        <strong>Растущий 📈 (40-59 баллов)</strong><br>
        <span>Есть динамика; правильные решения ведут к переходу в Сильные.</span>
      </p>
      <p class="index-item">
        <strong>Начинающий 🚀 (20-39 баллов)</strong><br>
        <span>База создана; нужен фокус и система, чтобы ускориться.</span>
      </p>
      <p class="index-item">
        <strong>Новый 🌱 (&lt; 20 баллов)</strong><br>
        <span>Точка старта; формируют фундамент, поиск первой траектории роста.</span>
      </p>
    </div>

    <!-- Вкладка: Потенциал роста -->
    <div v-show="activeTab === 'potential'" class="content-mr">
      <h3>Критерии: Потенциал роста</h3>
      <h4>Низкий</h4>
      <ul>
        <li>Одна точка >2 лет без расширения</li>
        <li>Локация в спальном районе</li>
        <li>Отсутствие в соцсетях/устаревший контент</li>
      </ul>
      <h4>Средний</h4>
      <ul>
        <li>2-3 точки или активная подготовка к открытию</li>
        <li>Растущая активность в соцсетях</li>
        <li>Появление в новостях/медиа</li>
      </ul>
      <h4>Высокий</h4>
      <ul>
        <li>Активное расширение (новая точка за последние 12 месяцев)</li>
        <li>Инвестиции в оборудование/ремонт</li>
        <li>Запуск доставки или новых форматов</li>
      </ul>
    </div>

    <!-- Вкладка: Стадия -->
    <div v-show="activeTab === 'stage'" class="content-mr">
      <h3>Критерии: Стадия развития</h3>
      <p><strong>Стартап:</strong> &lt;1 года работы</p>
      <p><strong>Рост:</strong> 1-3 года, активное развитие</p>
      <p><strong>Зрелость:</strong> &gt;3 лет, стабильная работа</p>
      <p><strong>Экспансия:</strong> Выход за пределы города/региона</p>
    </div>

    <!-- Вкладка: Инновации -->
    <div v-show="activeTab === 'innovations'" class="content-mr">
      <h3>Критерии: Инновации</h3>
      <h4>Низкая</h4>
      <ul>
        <li>Только классическое меню</li>
        <li>Без мобильного приложения</li>
      </ul>
      <h4>Средняя</h4>
      <ul>
        <li>Альтернативное молоко, сезонные позиции</li>
        <li>Программа лояльности</li>
        <li>Активные соцсети</li>
      </ul>
      <h4>Высокая</h4>
      <ul>
        <li>Собственная обжарка/уникальные напитки</li>
        <li>Мобильное приложение/онлайн-заказ</li>
        <li>Интеграция с доставкой</li>
        <li>Умные технологии (кофемашины, POS)</li>
      </ul>
    </div>
    
    <!-- Вкладка: Влияние на рынок -->
    <div v-show="activeTab === 'influence'" class="content-mr">
        <h3>Критерии: Влияние на рынок</h3>
        <h4>Низкое</h4>
        <ul>
            <li>&lt;1000 подписчиков в соцсетях</li>
            <li>Отсутствие в топ-20 на картах</li>
            <li>Нет упоминаний в медиа</li>
        </ul>
        <h4>Среднее</h4>
        <ul>
            <li>1000-5000 подписчиков</li>
            <li>В топ-20 кофеен города</li>
            <li>Периодические упоминания в блогах</li>
        </ul>
        <h4>Высокое</h4>
        <ul>
            <li>&gt; 5000 подписчиков</li>
            <li>Топ-10 рейтингов города</li>
            <li>Регулярные публикации в медиа</li>
            <li>Влияние на тренды (другие копируют)</li>
        </ul>
    </div>

    <!-- Вкладка: Вне игры -->
    <div v-show="activeTab === 'out-of-game'" class="content-mr">
      <h3>Почему 🚫 Вне игры</h3>
      <p>Индекс BREW показывает не только «кто сейчас на рынке», он честно отражает динамику смены лидеров. Любая кофейня в любой момент может изменить стратегию и вернуться в топ. Сознательный отказ — это тоже рыночное решение, оно фиксируется в индексе как отсутствие движения вперед.</p>
      <p>Мы уважаем любой осознанный выбор, но поддерживаем только тех, кто нацелен на рост.</p>
    </div>
  </div>
</template>

<style scoped>
.tabs-mr {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.tabs-mr button {
  appearance: none;
  border: 1px solid color-mix(in srgb, var(--dark-ink) 12%, transparent);
  background: color-mix(in srgb, var(--dark-lime) 4%, transparent);
  color: color-mix(in srgb, var(--dark-ink) 92%, transparent);
  padding: 8px 14px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
  transition: all .2s ease;
}
.tabs-mr button:hover {
  background: color-mix(in srgb, var(--dark-lime) 8%, transparent);
  border-color: color-mix(in srgb, var(--dark-ink) 18%, transparent);
}
.tabs-mr button.active {
  color: var(--dark-lime-ink);
  background: var(--dark-lime);
  border-color: var(--dark-lime);
  box-shadow: none;
}
.panel-mr {
  border: 1px solid color-mix(in srgb, var(--dark-ink) 8%, transparent);
  background: color-mix(in srgb, var(--dark-lime) 3%, transparent);
  border-radius: 12px;
  padding: 15px 16px;
}
.content-mr {
  color: color-mix(in srgb, var(--dark-ink) 92%, transparent);
  font-size: 13px;
  line-height: 1.46;
}
.content-mr p:not(:last-child) {
  margin-bottom: 12px;
}
.content-mr p {
  margin: 0;
  font-size: 13px;
  color: color-mix(in srgb, var(--dark-ink) 88%, transparent);
  line-height: 1.46;
}
.content-mr .index-item {
  line-height: 1.5;
}
.content-mr .index-item span {
  color: color-mix(in srgb, var(--dark-ink) 60%, transparent);
}
.content-mr h3 {
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.01em;
  color: color-mix(in srgb, var(--dark-ink) 90%, transparent);
}
.content-mr h4 {
  margin: 13px 0 5px;
  font-size: 13px;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--dark-ink) 60%, transparent);
  letter-spacing: 0.04em;
}
.content-mr strong {
  font-weight: 600;
  color: var(--dark-ink);
}
.content-mr ul {
  list-style: none;
  padding: 0;
  margin: 0 0 10px 0;
}
.content-mr ul:not(:last-child) {
    margin-bottom: 15px;
}
.content-mr li {
  position: relative;
  padding-left: 16px;
  margin-bottom: 6px;
}
.content-mr li::before {
  content: '–';
  position: absolute;
  left: 0;
  color: color-mix(in srgb, var(--dark-ink) 50%, transparent);
}
</style>
