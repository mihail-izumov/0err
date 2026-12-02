<script setup>
import { ref } from 'vue'
const activeTab = ref('task')
</script>

<template>
  <div class="tabs-mr">
    <button :class="{ active: activeTab === 'task'  }" @click="activeTab = 'task'">
      🎯 Определите задачу
    </button>
    <button :class="{ active: activeTab === 'dialog'  }" @click="activeTab = 'dialog'">
      💬 Начните диалог
    </button>
    <button :class="{ active: activeTab === 'simulate'  }" @click="activeTab = 'simulate'">
      ⚡ Ускорьте симуляцию
    </button>
  </div>

  <div class="panel-mr">
    <div v-show="activeTab === 'task'" class="content-mr">
      <h3>Определите задачу</h3>
      <p>Что вы хотите сделать прямо сейчас: исправить проблему, усилить преимущество, изучить конкурентов или найти точку роста?</p>

      <h4>Критические слабости</h4>
      <p>Проблемы, из-за которых бизнес теряет клиентов. Например, <strong>скорость обслуживания</strong> (31% жалоб) или <strong>нестабильность качества кофе</strong> (18% критики).</p>

      <h4>Суперсилы лидеров</h4>
      <p>Декомпозиция того, что делает конкурентов успешными. Узнайте, как «Корж» <strong>масштабирует уют</strong> или как Skuratov <strong>строит систему</strong> на основе стабильности.</p>

      <h4>Конкурентная карта</h4>
      <p>Объективное сравнение игроков по 10 критериям (качество кофе, сервис, атмосфера, скорость, выпечка). Здесь вы увидите, почему Skuratov лидирует по <strong>качеству кофе</strong> (9/10), а «Корж» — по <strong>сервису</strong> (9/10) и <strong>выпечке</strong> (9/10).</p>

      <h4>Готовые запросы для исследования</h4>
      <p>10 сценариев для решения конкретных бизнес-задач, от операционной эффективности до региональной экспансии.</p>
    </div>

    <div v-show="activeTab === 'dialog'" class="content-mr">
      <h3>Начните диалог</h3>
      <p>
        В каждом разделе есть ссылки — это готовые запросы для чата. Например, в разделе «Суперсилы» самарского симулятора вы можете нажать
        <a href="https://www.perplexity.ai/search/vystupi-v-roli-konsultanta-po-DWXYrOxdTxChS3Akfde6_g#13" target="_blank" rel="noopener">Как масштабировать уют →</a>,
        чтобы детально разобрать, как «Корж» создаёт эмоциональную связь с клиентами и как это можно применить у себя.
      </p>
    </div>

    <div v-show="activeTab === 'simulate'" class="content-mr">
      <h3>Ускорьте симуляцию</h3>
      <ol>
        <li><strong>Задавайте вопросы.</strong> Используйте готовые диалоги или формулируйте собственные запросы в чате для анализа вашей конкретной ситуации.</li>
        <li><strong>Делитесь ссылками.</strong> Обменивайтесь выводами с командой или партнёрами для совместной работы и получения обратной связи.</li>
        <li><strong>Проведите самодиагностику.</strong> Оценивайте достижение ключевых результатов. Мы даём вам инструмент, чтобы вы сами увидели свой прогресс.</li>
      </ol>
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
.content-mr h3 {
  margin: 0 0 8px;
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
.content-mr p,
.content-mr li,
.content-mr ol {
  font-size: 13px;
  color: color-mix(in srgb, var(--dark-ink) 88%, transparent);
  line-height: 1.46;
  margin: 0 0 10px 0;
}
.content-mr strong {
  font-weight: 600;
  color: var(--dark-ink);
}
.content-mr ol {
  padding-left: 20px;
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
</style>
