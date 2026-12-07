<script setup lang="ts">
import DotGridArrow from './DotGridArrow.vue'

const steps = [
  {
    title: 'Предпродажный чекап',
    text: 'Точно решить: продавать сейчас, растить или оставлять актив себе.',
  },
  {
    title: 'Старт продаж',
    text: 'Обсуждаем условия и оформляем соглашение. Дальше продаёт Честная цифра.',
  },
  {
    title: 'Мультиссылка для покупателей',
    text: 'Берём все процессы на себя. Выводим на сделку, когда принято решение о покупке.',
  },
] as const
</script>

<template>
  <div class="flow-wrap">
    <div class="flow" aria-label="Как устроен предпродажный чекап">
      <template v-for="(step, index) in steps" :key="step.title">
        <article class="step">
          <h4>{{ step.title }}</h4>
          <p>{{ step.text }}</p>
        </article>
        <DotGridArrow v-if="index < steps.length - 1" class="arrow arrow--h" dir="right" />
        <DotGridArrow v-if="index < steps.length - 1" class="arrow arrow--v" dir="down" />
      </template>
    </div>
  </div>
</template>

<style scoped>
.flow-wrap {
  box-sizing: border-box;
  width: 100%;
  padding: 4px 40px 28px;
}
.flow {
  box-sizing: border-box;
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: start;
  gap: 12px 22px;
  padding: 14px 22px 16px;
  border-radius: 18px;
  background: var(--light-ink);
  color: var(--light-on-ink);
}
.step {
  min-width: 0;
}
.step h4 {
  margin: 0 0 5px;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.02em;
}
.step p {
  margin: 0;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
  color: var(--light-on-ink-soft);
}
.arrow {
  align-self: center;
  justify-self: center;
  color: var(--light-tick);
  opacity: 0.9;
}
.arrow--v {
  display: none;
}
@media (max-width: 900px) {
  .flow-wrap {
    padding: 8px 20px 24px;
  }
  .flow {
    grid-template-columns: 1fr;
    gap: 14px;
    padding: 16px 18px 18px;
  }
  .arrow--h {
    display: none;
  }
  .arrow--v {
    display: block;
  }
  .step h4 {
    font-size: 15px;
  }
  .step p {
    font-size: 13.5px;
  }
}
</style>