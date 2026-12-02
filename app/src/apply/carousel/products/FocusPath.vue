<!-- Показ слайда Ф5 «Неделя. Месяц. Буткемп.» — путь от Фокуса к Ультре (UL-12, UD-51).
     Его 13:55: «должно читаться, что Фокус — путь подготовиться к буткемпу»; буткемп —
     вход в Ультру (его 13:40: «трек, фокус / ультра буткемп?»). Три ступени одна под
     другой, линия между ними наливается шаг за шагом, дошла до низа — Ультра. Слова
     ступеней — его: неделя и один разбор, месяц и четыре (D-1207), «30 дней буткемпа
     с командой» (карточка «Быстрый старт», UD-15). Цен нет — они на странице «Старт». -->
<script setup lang="ts">
// @ts-nocheck
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{ step: number }>()

// UD-132 (п. 6): ступени названы моделями `/join` — тест-драйв, месяц, Буткемп, с метками моделей знаком.
const STEPS = [
  { name: 'Тест-драйв', sub: 'одна петля роста', tag: 'Фокус ×1' },
  { name: 'Месяц', sub: 'четыре петли роста', tag: 'Фокус ×4' },
  { name: 'Буткемп', sub: '30 дней, Мастерплан с командой', tag: 'Ультра ×4' },
] as const

// Сколько ступеней пройдено, 0…3; после трёх — пауза и заново.
const reached = ref(0)
const HOLD_FRAMES = 2
let timer: ReturnType<typeof setInterval> | null = null
let hold = 0
onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { reached.value = STEPS.length; return }
  timer = setInterval(() => {
    if (reached.value >= STEPS.length) {
      hold += 1
      if (hold > HOLD_FRAMES) { hold = 0; reached.value = 0 }
      return
    }
    reached.value += 1
  }, props.step)
})
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <ol class="fp" data-anchor="focus-path">
    <li
      v-for="(s, i) in STEPS"
      :key="s.name"
      class="fp-step"
      :class="{ 'is-on': reached > i, 'is-now': reached === i + 1 }"
    >
      <span class="fp-dot" aria-hidden="true" />
      <span class="fp-line" aria-hidden="true"><i /></span>
      <span class="fp-body">
        <span class="fp-name">{{ s.name }}</span>
        <span class="fp-sub">{{ s.sub }}</span>
      </span>
      <span class="fp-tag font-label uppercase"><span class="gr-caps">{{ s.tag }}</span></span>
    </li>
  </ol>
</template>

<style scoped>
.fp { list-style: none; margin: 26px 0 0; padding: 0 4px; display: flex; flex-direction: column; }
.fp-step {
  position: relative;
  display: grid; grid-template-columns: 22px 1fr auto; align-items: start; column-gap: 12px;
  padding-bottom: 30px;
}
.fp-step:last-child { padding-bottom: 0; }
.fp-dot {
  width: 22px; height: 22px; border-radius: 50%;
  background: var(--surface); box-shadow: inset 0 0 0 2px var(--line);
  transition: background 0.6s ease, box-shadow 0.6s ease;
}
.fp-step.is-on .fp-dot { background: var(--action-text); box-shadow: inset 0 0 0 2px var(--action-text); }
.fp-step.is-now .fp-dot { box-shadow: 0 0 0 6px var(--action-halo); }
.fp-line {
  position: absolute; left: 10px; top: 22px; bottom: 0; width: 2px;
  background: var(--line); overflow: hidden;
}
.fp-step:last-child .fp-line { display: none; }
.fp-line i {
  display: block; width: 100%; height: 100%;
  background: var(--action-text);
  transform: scaleY(0); transform-origin: top;
  transition: transform 1.4s ease;
}
.fp-step.is-on .fp-line i { transform: scaleY(1); }
.fp-body { display: flex; flex-direction: column; gap: 2px; padding-top: 1px; }
.fp-name { font-size: 1.0625rem; font-weight: 700; line-height: 1.2; color: var(--text-muted); transition: color 0.6s ease; }
.fp-sub { font-size: 0.875rem; color: var(--text-muted); transition: color 0.6s ease; }
.fp-step.is-on .fp-name { color: var(--text); }
.fp-step.is-on .fp-sub { color: var(--text-secondary); }
.fp-tag { padding-top: 5px; font-size: 0.625rem; color: var(--text-muted); transition: color 0.6s ease; }
.fp-step.is-on .fp-tag { color: var(--action-text); }
</style>
