<script setup>
import { ref } from 'vue'
// Устанавливаем первую вкладку активной по умолчанию
const activeTab = ref('competitors')
</script>

<template>
  <div class="tabs-mr">
    <button :class="{ active: activeTab === 'competitors'  }" @click="activeTab = 'competitors'">
      Карта конкурентов
    </button>
    <button :class="{ active: activeTab === 'positioning'  }" @click="activeTab = 'positioning'">
      Таблица позиций
    </button>
    <button :class="{ active: activeTab === 'five-whys'  }" @click="activeTab = 'five-whys'">
      Анализ «5 почему»
    </button>
    <button :class="{ active: activeTab === 'quotes'  }" @click="activeTab = 'quotes'">
      Цитаты клиентов
    </button>
    <button :class="{ active: activeTab === 'next-steps'  }" @click="activeTab = 'next-steps'">
      Следующий шаг
    </button>
  </div>
  <div class="panel-mr">
    <!-- Вкладка: Карта конкурентов -->
    <div v-show="activeTab === 'competitors'" class="content-mr">
      <h3>Карта конкурентов</h3>
      <p>Изучите, кто ваши реальные конкуренты и за что их хвалят клиенты:</p>
      <ul>
        <li><strong>Лидер рынка 👑 (80-100 баллов)</strong> — учитесь у них, адаптируйте их лучшие практики.</li>
        <li><strong>Сильный 💪 (60-79 баллов)</strong> — ваши прямые конкуренты, отслеживайте их действия.</li>
        <li><strong>Растущий 📈 (40-59 баллов)</strong> — поймите их ошибки, чтобы не повторять.</li>
      </ul>
    </div>

    <!-- Вкладка: Таблица позиционирования -->
    <div v-show="activeTab === 'positioning'" class="content-mr">
      <h3>Таблица реального позиционирования</h3>
      <p>Индекс Роста Самары – это ваша стратегическая карта. Смотрите на строку с вашей кофейней:</p>
      <ul>
        <li><strong>Высокая оценка</strong> — ваши сильные стороны. Говорите о них громче, используйте в рекламе.</li>
        <li><strong>Средняя оценка</strong> — норма рынка. Здесь вы не выделяетесь, но и не проигрываете.</li>
        <li><strong>Низкая оценка</strong> — критические проблемы. Начинайте исправлять с них.</li>
      </ul>
      <h4>Конкретный пример</h4>
      <p>Если у вас «скорость обслуживания — «Средняя», а у лидера рынка «Высокая», значит, именно здесь вы теряете клиентов. Первым делом оптимизируйте процессы.</p>
    </div>

    <!-- Вкладка: Анализ «5 почему» -->
    <div v-show="activeTab === 'five-whys'" class="content-mr">
      <h3>Анализ методом «5 почему»</h3>
      <p>Каждая низкая оценка — это не приговор, а задача для решения. Для каждой проблемы задавайте вопрос «почему?» пять раз подряд, чтобы добраться до корня:</p>
      <ul>
        <li><strong>Почему</strong> у нас низкая оценка по скорости? → Клиенты жалуются на очереди.</li>
        <li><strong>Почему</strong> образуются очереди? → В час пик не хватает персонала.</li>
        <li><strong>Почему</strong> не хватает персонала? → Нет четкого графика работы.</li>
        <li><strong>Почему</strong> нет четкого графика? → Не анализировались пиковые часы.</li>
        <li><strong>Почему</strong> не анализировались? → Не было данных о загрузке.</li>
      </ul>
      <h4>Результат</h4>
      <p>Вместо поверхностного «нужно работать быстрее» вы получаете конкретное решение — «внедрить систему учета загрузки и оптимизировать графики».</p>
    </div>
    
    <!-- Вкладка: Цитаты реальных клиентов -->
    <div v-show="activeTab === 'quotes'" class="content-mr">
      <h3>Цитаты реальных клиентов</h3>
      <p>Это готовый материал для:</p>
      <ul>
        <li><strong>Рекламы</strong> — используйте положительные цитаты в соцсетях и на сайте.</li>
        <li><strong>Обучения персонала</strong> — покажите сотрудникам, что конкретно ценят клиенты.</li>
        <li><strong>Исправления проблем</strong> — негативные цитаты точно указывают, что исправить.</li>
      </ul>
    </div>

    <!-- Вкладка: Следующий шаг -->
    <div v-show="activeTab === 'next-steps'" class="content-mr">
        <h3>Три безупречных действия для роста выручки за 30 дней</h3>
        <h4>Действие 1: Найдите свою «суперсилу» (15 минут)</h4>
        <p>Посмотрите на Индекс и найдите критерий, где у вас максимальная оценка, а у конкурентов меньше. Это ваше уникальное преимущество. Завтра же начните рассказывать о нем всем клиентам.</p>
        <h4>Действие 2: Устраните ключевой баг в системе (1 неделя)</h4>
        <p>Найдите критерий с самой низкой оценкой — это то, из-за чего вы теряете клиентов прямо сейчас. Примените метод «5 почему» и устраните корневую причину.</p>
        <h4>Действие 3: Скопируйте лучшую практику (1 месяц)</h4>
        <p>Посмотрите, какой конкурент лидирует по критерию, важному для ваших гостей. <a href="/radar/signal/coffee-points-smr-2025/dashboard" target="_blank" rel="noopener noreferrer">Откройте Симулятор Самары</a>, изучите что говорят гости о нем и о вас, попросите Анну создать план быстрых изменений. Возвращайтесь за новыми ответами в любое время.</p>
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
.content-mr a {
  color: var(--dark-lime);
  text-decoration: none;
  border-bottom: 1px dashed color-mix(in srgb, var(--dark-lime) 50%, transparent);
  font-weight: 600;
}
.content-mr a:hover {
  opacity: .9;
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
  margin-bottom: 8px;
}
.content-mr li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: color-mix(in srgb, var(--dark-lime) 70%, transparent);
}
</style>
