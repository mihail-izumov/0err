// @ts-nocheck
// Общий цвет: плитка часов, слово «Фан» и полоса экскурсии. До первого
// нажатия — синий печати. Дальше каждое нажатие на плитку листает жёлтый,
// мадженту и лайм. Синий в этот круг не возвращается.
import { computed, ref } from 'vue'
import { PAGE } from './tokens'
import { FUN_CYCLE } from './radar/funMarks'

// null — синий, пока группу на Фане не выбрали и плитку часов не нажимали.
// Индекс 0/1/2 — жёлтый, маджента, лайм. Часы и блок «Для кого» двигают один индекс.
const index = ref<number | null>(null)

export function setFunHue(i: number) {
  index.value = ((i % FUN_CYCLE.length) + FUN_CYCLE.length) % FUN_CYCLE.length
}

export function advanceFunHue() {
  index.value = index.value === null ? 0 : (index.value + 1) % FUN_CYCLE.length
}

export const funHueIndex = computed(() => index.value)

export const funHueColor = computed(() =>
  index.value === null ? PAGE.roseDeep : FUN_CYCLE[index.value],
)
