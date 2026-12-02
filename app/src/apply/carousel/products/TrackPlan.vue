<!-- Карточка плана из сюжета «Драйверы роста» Трека: из чего держится план месяца — база и драйверы (UL-15, UD-135).
     Его слово 10.10, 17:12, п. 7: «мы много пишем про драйверы, но сходу непонятно тому, кто не видел Трек, какую роль
     они играют в системе Ранскеил — предлагаю, где это надо, такой вот график показывать — можешь взять графики со
     страницы драйверов в приложении и также добавь слайдер про драйвер с анимацией». Образец — его «Снимок экрана
     2026-10-10 в 16.15.34.png» (`materials/образцы-join-17-12-2026-10-10/09-…`): одна полоса, две доли подписаны под ней,
     источник строкой.

     Источник — приборная карточка плана слайда `base` сюжета «Драйверы роста» gderost (`components/StoryOnboarding.vue`,
     блок `slide.contrib`; слова и вилка — `i18n/stories.js` → `driversStory()`, `composables/driversShare.js` →
     `driversSplit`). Полоса — копия `ContribBar.vue` gderost с её штриховкой базы. Слова, суммы и проценты приходят
     готовыми из генерата `trackIntro.json` (`node tools/онбординг-трека.mjs`): своей арифметики и своих подписей здесь нет.

     ⚠ ЧЕМ ОТЛИЧАЕТСЯ ОТ ИСТОЧНИКА, НАЗВАНО ВСЛУХ:
       · в сторис карточка стоит сразу целиком; здесь полоса растёт по сегментам слева направо — база, вилка, драйверы,
         и подписи встают вслед за своей долей (его «с анимацией»); при «уменьшить движение» всё стоит сразу;
       · `sums` выключает суммы месяца-примера: на `/join` (страница Трека и комплектация) карточка говорит долями,
         без чужого плана в 10 млн; в карусели суммы стоят, как на остальных слайдах входа. -->
<script setup lang="ts">
// @ts-nocheck
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import INTRO from '../trackIntro.json'
import ContribBar from '../../ultra/components/energy/ContribBar.vue'
import { BASE_FILL } from '../../ultra/composables/contribFill.js'

const props = withDefaults(defineProps<{ cycle?: number; sums?: boolean }>(), { cycle: 0, sums: true })
const C = INTRO.plan
const N = C.segments.length

// Сколько сегментов уже выросло. Невыросший сегмент стоит с исчезающей долей, а не нулём: полоса убирает нулевые,
// и тогда рост шёл бы скачком вместо перехода ширины.
const grown = ref(0)
const segs = computed(() => C.segments.map((s, i) => ({ ...s, pct: i < grown.value ? s.pct : 0.001 })))

const root = ref<HTMLElement | null>(null)
let timers: ReturnType<typeof setTimeout>[] = []
let loop: ReturnType<typeof setInterval> | null = null
let io: IntersectionObserver | null = null
const reduced = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
function play() {
  timers.forEach(clearTimeout)
  timers = []
  grown.value = 0
  if (reduced) { grown.value = N; return }
  for (let k = 1; k <= N; k++) timers.push(setTimeout(() => { grown.value = k }, 250 + (k - 1) * 750))
}
// Играет, когда карточка встала на экран: на `/join` она стоит ниже первого экрана, и рост прошёл бы без зрителя.
onMounted(() => {
  if (typeof IntersectionObserver === 'undefined' || !root.value) { play(); return }
  io = new IntersectionObserver(([e]) => {
    if (!e || !e.isIntersecting) return
    io?.disconnect()
    play()
    if (props.cycle && !reduced) loop = setInterval(play, props.cycle)
  }, { threshold: 0.4 })
  io.observe(root.value)
})
onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  if (loop) clearInterval(loop)
  io?.disconnect()
})
</script>

<template>
  <article ref="root" class="tp gr-solid gr-rim" data-anchor="track-plan">
    <p class="tp-muted">{{ C.planLabel }}</p>
    <p v-if="sums" class="tp-plan gr-digit">{{ C.plan }}</p>
    <ContribBar class="tp-bar" :segments="segs" :label="`${C.baseLabel}, ${C.driversLabel}`" />
    <div class="tp-leg">
      <p class="tp-l" :class="{ on: grown >= 1 }">
        <span class="tp-name"><span class="tp-sw" :style="BASE_FILL" aria-hidden="true" />{{ C.baseLabel }}</span>
        <b v-if="sums" class="gr-digit">{{ C.base }}</b>
      </p>
      <p class="tp-l tp-l--r" :class="{ on: grown >= N }">
        <span class="tp-name"><span class="tp-sw tp-sw--drv" aria-hidden="true" />{{ C.driversLabel }}</span>
        <b v-if="sums" class="gr-digit">{{ C.drivers }}</b>
      </p>
    </div>
    <p class="tp-src">{{ C.source }}</p>
  </article>
</template>

<style scoped>
.tp { container-type: inline-size; border-radius: 20px; padding: 18px 16px; background: var(--surface); text-align: left; }
.tp-muted { margin: 0; font-size: 0.8125rem; color: var(--text-muted); }
.tp-plan { margin: 2px 0 0; font-size: 1.75rem; font-weight: 700; line-height: 1.15; font-variant-numeric: tabular-nums; color: var(--text); }
.tp-bar { margin-top: 12px; }
/* Рост долей — переходом ширины сегментов полосы (копия полосы без своей анимации). */
.tp-bar :deep(i) { transition: width 0.7s cubic-bezier(0.22, 1, 0.36, 1); }
.tp-leg { margin-top: 10px; display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.tp-l { margin: 0; display: grid; gap: 2px; font-size: 0.8125rem; line-height: 1.3; color: var(--text-muted); opacity: 0; transform: translateY(6px); transition: opacity 0.4s ease, transform 0.4s ease; }
.tp-l.on { opacity: 1; transform: none; }
.tp-l--r { justify-items: end; text-align: right; }
.tp-name { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.tp-sw { width: 10px; height: 10px; flex: none; border-radius: 3px; }
.tp-sw--drv { background: var(--action); }
.tp-l b { font-size: 1rem; font-weight: 700; color: var(--text); font-variant-numeric: tabular-nums; white-space: nowrap; }
.tp-src { margin: 10px 0 0; font-size: 0.75rem; color: var(--text-muted); }
/* Узкая карточка (слайд на телефоне): подписи долей — друг под другом, иначе «5–30 %» рвалось на две строки. */
@container (max-width: 330px) {
  .tp-leg { flex-direction: column; gap: 8px; }
  .tp-l--r { justify-items: start; text-align: left; }
}
@media (prefers-reduced-motion: reduce) {
  .tp-bar :deep(i), .tp-l { transition: none; }
}
</style>
