// ⚠ КОПИЯ из gderost (`app/src/composables/useStack.js`) от 24.09.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-03).
// Стопка карточек с наложением (U-77, вынесена U-102): одно поле, видны три,
// новая приходит сверху раз в STEP. Механика одна на все стопки — поток
// задач и лента багфикса, — чтобы две стопки не разошлись ни тактом,
// ни положениями (Н-44). Положения рисуют классы `.gr-stack-*` в `main.css`.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

export function useStack(items, { step = 3200 } = {}) {
  const list = computed(() => (typeof items === 'function' ? items() : items.value || items))
  // Начало — третья карточка наверху, две первые под ней: стопка с первого
  // кадра читается как стопка, а не как одинокая карточка.
  const head = ref(Math.min(2, Math.max(0, list.value.length - 1)))
  let timer = null

  function place(i) {
    const n = list.value.length
    const back = (head.value - i + n) % n
    if (back === 0) return 'gr-stack-card--top'
    if (back === 1) return 'gr-stack-card--second'
    if (back === 2) return 'gr-stack-card--third'
    return 'gr-stack-card--hidden'
  }
  const isTop = (i) => place(i) === 'gr-stack-card--top'

  onMounted(() => {
    const still = typeof window !== 'undefined'
      && window.matchMedia
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still || list.value.length < 2) return
    timer = window.setInterval(() => {
      head.value = (head.value + 1) % list.value.length
    }, step)
  })
  onBeforeUnmount(() => { if (timer) window.clearInterval(timer) })

  return { head, place, isTop }
}
