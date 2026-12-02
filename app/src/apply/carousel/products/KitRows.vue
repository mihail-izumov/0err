<!-- Показ слайда «Вы купили петлю» страницы «Чекап» (UL-19, UD-153): комплектация тест-драйва Фокуса — те же группы,
     части, значки и числа, что в блоке «Комплектация» конфигуратора `/join` (его слово 13.10.2026, 16:26, п. 1:
     «возьми из /join, какой результат услуг должен быть в Фокус тест-драйв, чтобы было понимание, что это вход
     в петлю и он купил петлю»). Данные — `fokus/content.ts` (`kitGroups`, `KIT`, `KIT_COUNT`, `CHECK_NAME`)
     и `fokus/kitIcons.ts`: второго списка частей нет (gderost Н-44). Строки встают одна за другой, как отметки
     чек-листа, потом пауза и заново. -->
<script setup lang="ts">
// @ts-nocheck
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { CHECK_NAME, KIT, KIT_COUNT, LOOPS, kitGroups, type KitId, type LoopId } from '../../fokus/content'
import { KIT_ICON } from '../../fokus/kitIcons'

const props = withDefaults(defineProps<{ step: number; loop?: LoopId }>(), { loop: 'f1' })

const groups = kitGroups(props.loop)
const name = (k: KitId) => (k === 'checkup' ? CHECK_NAME[LOOPS[props.loop].check] : KIT[k].name)
const count = (k: KitId) => KIT_COUNT[props.loop][k] || ''
// Порядковый номер строки по всем группам — по нему строка встаёт в свой кадр.
const order = new Map<KitId, number>()
groups.forEach((g) => g.parts.forEach((k) => order.set(k, order.size)))
const TOTAL = order.size
const HOLD_FRAMES = 4

const shown = ref(0)
let timer: ReturnType<typeof setInterval> | null = null
let hold = 0
onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { shown.value = TOTAL; return }
  timer = setInterval(() => {
    if (shown.value >= TOTAL) {
      hold += 1
      if (hold >= HOLD_FRAMES) { hold = 0; shown.value = 0 }
      return
    }
    shown.value += 1
  }, props.step)
})
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <div class="kr" data-anchor="checkup-kit">
    <section v-for="g in groups" :key="g.name" class="kr-group">
      <p class="kr-cap font-label uppercase"><span class="gr-caps">{{ g.name }}</span></p>
      <div v-for="k in g.parts" :key="k" class="kr-row gr-solid gr-rim" :class="{ 'is-on': (order.get(k) ?? 0) < shown }">
        <span class="kr-ic" aria-hidden="true"><component :is="KIT_ICON[k]" :size="18" :stroke-width="1.75" /></span>
        <span class="kr-name">{{ name(k) }}</span>
        <span v-if="count(k)" class="kr-n">{{ count(k) }}</span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.kr { display: flex; flex-direction: column; gap: 8px; margin-top: 16px; }
.kr-group { display: flex; flex-direction: column; gap: 4px; }
.kr-cap { margin: 0 0 2px 4px; font-size: 0.6875rem; color: var(--text-muted); }
.kr-row {
  display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; gap: 10px; align-items: center;
  border-radius: 14px; padding: 6px 10px;
  background: var(--surface);
  opacity: 0.45;
  transition: opacity 0.6s ease;
}
.kr-row.is-on { opacity: 1; }
.kr-ic { width: 26px; height: 26px; border-radius: 8px; display: grid; place-items: center; color: var(--action-text); background: var(--surface-2); }
.kr-name { font-size: 0.875rem; font-weight: 600; line-height: 1.25; color: var(--text); }
.kr-n {
  border-radius: 999px; padding: 2px 8px;
  font-size: 0.75rem; font-weight: 700; line-height: 1.3;
  background: var(--surface-2); color: var(--action-text);
}
@media (prefers-reduced-motion: reduce) {
  .kr-row { transition: none; }
}
</style>
