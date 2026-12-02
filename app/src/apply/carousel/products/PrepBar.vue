<!-- Показ первого слайда «Чекапа» версии 5 (UL-19, UD-155): чем больше данных до разбора, тем больше разбора уходит
     на стратегию роста. Его слово 13.10.2026, 18:47, п. 18б: «первый — тест-драйв и неделя и что сейчас началась
     подготовка к разбору, чем больше данных, тем точнее чекап, тем…»; п. 16: «прогресс-бар, который показывает 90 минут
     и сколько времени займёт обсуждение цифр, а сколько на стратегию». Доля собранного растёт ступенями, полоса разбора
     делится той же функцией, что на шаге «Цифры» (`checkup.js` → `timeSplit`), — разойтись не могут (gderost Н-44). -->
<script setup lang="ts">
// @ts-nocheck
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { TIME, timeSplit } from '../../checkup/checkup.js'

const props = defineProps<{ step: number }>()
const LEVELS = [0.15, 0.4, 0.7, 1]
const HOLD_FRAMES = 2

const at = ref(0)
const share = computed(() => LEVELS[at.value])
const split = computed(() => timeSplit(share.value))
let timer: ReturnType<typeof setInterval> | null = null
let hold = 0
onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { at.value = LEVELS.length - 1; return }
  timer = setInterval(() => {
    if (at.value >= LEVELS.length - 1) {
      hold += 1
      if (hold >= HOLD_FRAMES) { hold = 0; at.value = 0 }
      return
    }
    at.value += 1
  }, props.step)
})
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <div class="pb" data-anchor="checkup-prep">
    <div class="pb-card gr-solid gr-rim">
      <p class="pb-h"><span>Данные до разбора</span><b>{{ Math.round(share * 100) }}&nbsp;%</b></p>
      <div class="pb-data" aria-hidden="true"><span :style="{ width: `${share * 100}%` }" /></div>
    </div>
    <div class="pb-card gr-solid gr-rim">
      <p class="pb-h"><span>{{ TIME.title }}</span></p>
      <div class="pb-split" aria-hidden="true">
        <span class="pb-num" :style="{ flexGrow: split.numbers }" />
        <span class="pb-str" :style="{ flexGrow: split.strategy }" />
      </div>
      <div class="pb-legend">
        <span><i class="pb-num" />{{ TIME.numbers }}<b>{{ TIME.min(split.numbers) }}</b></span>
        <span><i class="pb-str" />{{ TIME.strategy }}<b>{{ TIME.min(split.strategy) }}</b></span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pb { display: flex; flex-direction: column; gap: 8px; margin-top: 18px; }
.pb-card { display: grid; gap: 10px; border-radius: 16px; padding: 12px 14px; background: var(--surface); }
.pb-h { margin: 0; display: flex; justify-content: space-between; align-items: baseline; gap: 10px; font-size: 0.8125rem; font-weight: 600; color: var(--text-secondary); }
.pb-h b { font-size: 1.125rem; font-weight: 700; color: var(--text); font-variant-numeric: tabular-nums; }
.pb-data { height: 10px; border-radius: 5px; background: var(--surface-3); overflow: hidden; }
.pb-data span { display: block; height: 100%; border-radius: 5px; background: var(--action); transition: width 1.1s ease; }
.pb-split { display: flex; gap: 4px; height: 14px; }
.pb-split span { flex-basis: 0; border-radius: 6px; transition: flex-grow 1.1s ease; }
.pb-num { background: var(--surface-3); }
.pb-str { background: var(--action); }
.pb-legend { display: flex; justify-content: space-between; gap: 10px; font-size: 0.8125rem; color: var(--text-secondary); white-space: nowrap; }
.pb-legend span { display: inline-flex; align-items: center; gap: 6px; }
.pb-legend i { width: 10px; height: 10px; border-radius: 3px; flex: none; }
.pb-legend b { margin-left: 2px; font-weight: 700; color: var(--text); font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: reduce) {
  .pb-data span, .pb-split span { transition: none; }
}
</style>
