<script setup lang="ts">
// @ts-nocheck
// LoopFigure.vue — модель петли роста фигурой виражей (UD-118, gderost D-1269).
// Его слово 09.10, 13:23: «визуализацию пакетов предлагаю изменить и использовать образ петли виражей, которые
// делают истребители, а не количеством показывать». Образцы — `materials/образец-виражи-и-плитки-2026-10-09/`:
// схема виражей истребителей, фигуры пилотажного комплекса и «Фигуры пилотажа» ТАСС — траектория лентой
// и самолёт на её конце. Прежде (UD-117) модель показывалась числом самолётов (`LoopPlanes.vue`, файл оставлен).
//
// Траектория — растянутая трохоида x = R·t − D·sin t, y = −D·cos t: при D > R у каждого периода сверху петля,
// как у самолёта, который прошёл вираж и летит дальше. Петель на фигуре столько, сколько петель роста в модели,
// но счёт глазом не нужен — видна фигура: Фокус ×1 — один вираж, ×4 — четыре подряд; у буткемпа (Ультра ×4)
// петли шире и лента толще — четыре недели с командой; у подписки (Ультра ×90) петли уходят вдаль и тают —
// каждый день; у Трека — один небольшой вираж пунктиром, петлю ведёт сам владелец. Самолёт — значок продукта
// (`radar/planes.ts`, одна форма на все места), стоит на конце ленты носом по ходу.
//
// Лента — как в инфографике ТАСС: широкий полупрозрачный след и тонкая линия поверх, к хвосту оба тают.
// Цвет — `--action`. При первом показе лента прорисовывается от хвоста к самолёту; при «уменьшить движение» — сразу.
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { PLANE, PLANE_ICON_BOX, PRODUCT_PLANE, type ProductKey } from '../radar/planes'
import type { LoopId } from './content'

export type FigureId = LoopId | 'track'
const props = withDefaults(defineProps<{ id: FigureId; size?: 'sm' | 'md' | 'lg' }>(), { size: 'sm' })
const gid = 'lf' + useId().replace(/[^a-zA-Z0-9_-]/g, '')

type Spec = { n: number; R: number; D: number; q?: number; plane: ProductKey; dashed?: boolean; wide: number; ps: number }
// R — шаг по курсу, D — радиус петли (D > R даёт петлю), q — перспектива подписки, wide — ширина следа,
// ps — размер самолёта. Единицы сцены.
const SPEC: Record<FigureId, Spec> = {
  track: { n: 1, R: 9, D: 17, plane: 'track', dashed: true, wide: 5, ps: 20 },
  f1: { n: 1, R: 10, D: 24, plane: 'focus', wide: 8, ps: 26 },
  f4: { n: 4, R: 10, D: 24, plane: 'focus', wide: 8, ps: 26 },
  // Буткемп — те же четыре петли, но выше и шире: «на буткемпе петля ещё больше» (слово 09:57).
  u4: { n: 4, R: 11, D: 36, plane: 'ultra', wide: 13, ps: 38 },
  u90: { n: 9, R: 11, D: 36, q: 0.8, plane: 'ultra', wide: 13, ps: 38 },
}

const spec = computed(() => SPEC[props.id])
const geo = computed(() => {
  const s = spec.value
  const per = 72
  const steps = per * s.n
  const t0 = -Math.PI
  const span = 2 * Math.PI * s.n
  const H = 2 * s.D
  const scale = (u: number) => (s.q ? Math.pow(s.q, (1 - u) * (s.n - 1)) : 1)
  // Дальние петли подписки стоят выше — горизонт.
  const base = (k: number) => -(1 - k) * H * 0.55
  const pts: [number, number][] = []
  const lead = 1.6 * s.D
  let x = 0
  const k0 = scale(0)
  pts.push([-lead * k0, base(k0)])
  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    const t = t0 + u * span
    const k = scale(u)
    if (i > 0) {
      const tp = t0 + ((i - 1) / steps) * span
      x += k * (s.R - s.D * Math.cos((t + tp) / 2)) * (span / steps)
    }
    pts.push([x, base(k) - k * s.D * (1 + Math.cos(t))])
  }
  // Выход из последней петли — по прямой к самолёту.
  const tailGap = s.ps * 0.42
  const xe = x + lead * 0.9
  pts.push([xe, 0])
  const px = xe + tailGap
  const py = 0
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const pad = Math.max(s.wide, 6)
  const minX = Math.min(...xs) - pad
  const maxX = px + s.ps * 0.55 + 2
  const minY = Math.min(...ys) - pad
  const maxY = Math.max(...ys, py + s.ps * 0.5) + pad
  const d = 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L')
  return {
    d,
    vb: `${minX.toFixed(1)} ${minY.toFixed(1)} ${(maxX - minX).toFixed(1)} ${(maxY - minY).toFixed(1)}`,
    box: { x: minX, y: minY, w: maxX - minX, h: maxY - minY },
    x1: Math.min(...xs),
    x2: xe,
    plane: `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(90) scale(${(s.ps / 100).toFixed(3)})`,
  }
})
const key = computed(() => PRODUCT_PLANE[spec.value.plane])
const mid = gid + 'm'
// На /join фигура была в первом экране и прорисовывалась на глазах. На главной карточки ниже,
// и та же анимация успевала кончиться до прокрутки. Стартует, когда фигура входит в кадр.
const root = ref<SVGSVGElement | null>(null)
const play = ref(false)
let see: IntersectionObserver | undefined
onMounted(() => {
  const el = root.value
  if (!el || typeof IntersectionObserver === 'undefined') { play.value = true; return }
  see = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return
    play.value = true
    see?.disconnect()
  }, { threshold: 0.35 })
  see.observe(el)
})
onBeforeUnmount(() => see?.disconnect())
// Подпись для чтения с экрана: что изображено, без числа самолётов.
const LABEL: Record<FigureId, string> = {
  track: 'Одна петля роста, которую ведёт владелец',
  f1: 'Одна петля роста',
  f4: 'Четыре петли роста подряд',
  u4: 'Четыре петли роста с командой',
  u90: 'Петли роста каждый день',
}
</script>

<template>
  <svg ref="root" class="lf" :class="[size, id, { play }]" :viewBox="geo.vb" role="img" :aria-label="LABEL[id]" preserveAspectRatio="xMidYMid meet">
    <defs>
      <linearGradient :id="gid" gradientUnits="userSpaceOnUse" :x1="geo.x1" y1="0" :x2="geo.x2" y2="0">
        <stop offset="0" class="lf-s0" />
        <stop :offset="spec.q ? 0.55 : 0.3" class="lf-s1" />
        <stop offset="1" class="lf-s2" />
      </linearGradient>
      <!-- Пунктир нельзя прорисовать тем же штрихом: штрихи и прорисовка делят один dasharray.
           Маска растёт от хвоста, пунктир под ней проявляется. -->
      <mask v-if="spec.dashed" :id="mid" maskUnits="userSpaceOnUse" :x="geo.box.x" :y="geo.box.y" :width="geo.box.w" :height="geo.box.h">
        <path class="lf-reveal" :d="geo.d" pathLength="1" :stroke-width="spec.wide + 8" />
      </mask>
    </defs>
    <path class="lf-haze" :class="{ still: spec.dashed }" :mask="spec.dashed ? `url(#${mid})` : undefined" :d="geo.d" :stroke="`url(#${gid})`" :stroke-width="spec.wide" pathLength="1" />
    <path class="lf-core" :class="{ dashed: spec.dashed }" :mask="spec.dashed ? `url(#${mid})` : undefined" :d="geo.d" :stroke="`url(#${gid})`" :pathLength="spec.dashed ? undefined : 1" />
    <g class="lf-plane" :transform="geo.plane">
      <svg :viewBox="PLANE_ICON_BOX[key]" x="-50" y="-50" width="100" height="100" overflow="visible">
        <path :d="PLANE[key]" />
      </svg>
    </g>
  </svg>
</template>

<style scoped>
/* Ширина — по месту, высота — потолком: узкая фигура (один вираж) не раздувается, длинная (четыре) тянется на всю ширину. */
.lf { display: block; width: 100%; height: auto; overflow: visible; }
.sm { max-height: 84px; }
.md { max-height: 96px; }
.lg { max-height: clamp(110px, 30vw, 160px); }
.lf-s0 { stop-color: var(--action); stop-opacity: 0; }
.lf-s1 { stop-color: var(--action); stop-opacity: 0.55; }
.lf-s2 { stop-color: var(--action); stop-opacity: 1; }
.lf-haze { fill: none; stroke-opacity: 0.16; stroke-linecap: round; stroke-linejoin: round; }
.lf-core { fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.lf-plane path { fill: var(--action); }
/* Прорисовка от хвоста к самолёту при первом показе. Стоит, пока фигура не в кадре. */
.lf-haze:not(.still), .lf-core:not(.dashed), .lf-reveal { stroke-dasharray: 1; stroke-dashoffset: 1; animation: lf-draw 1.1s cubic-bezier(0.32, 0.72, 0, 1) forwards; animation-play-state: paused; }
.lf.play .lf-haze:not(.still), .lf.play .lf-core:not(.dashed), .lf.play .lf-reveal, .lf.play .lf-plane { animation-play-state: running; }
.lf-reveal { fill: none; stroke: #fff; stroke-linecap: round; stroke-linejoin: round; }
.lf-core.dashed { stroke-dasharray: 4 4; }
.lf-plane { opacity: 0; animation: lf-in 0.35s ease-out 0.75s both; animation-play-state: paused; }
@keyframes lf-draw { to { stroke-dashoffset: 0; } }
@keyframes lf-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .lf-haze:not(.still), .lf-core:not(.dashed), .lf-reveal { animation: none; stroke-dashoffset: 0; }
  .lf-plane { animation: none; opacity: 1; }
}
</style>
