<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'

const CENTER = 359
const MID_Y = 286.5
const PITCH = 24
const BAR_W = 9
const IDLE = 0.032

const modes = [
  { id: 'sell', name: 'Продать', metric: 'Цена выхода' },
  { id: 'buy', name: 'Купить', metric: 'Цена входа' },
  { id: 'season', name: 'Усилить', metric: 'Сезонность' },
] as const

type ModeId = (typeof modes)[number]['id']

const mode = ref<ModeId>('sell')
const metricLabel = computed(() => modes.find((item) => item.id === mode.value)?.metric ?? '')
const offset = ref(CENTER)
const blur = ref(0)
const reduced = ref(false)
const scene = ref<SVGSVGElement | null>(null)

const placeIndex = computed(() => Math.round((CENTER - offset.value) / PITCH))
const reading = computed(() => readMode(mode.value, placeIndex.value))
const digitBlur = computed(() => `0 ${blur.value.toFixed(2)}`)
const bars = computed(() => {
  const shift = offset.value
  const start = Math.floor((-40 - shift) / PITCH) - 1
  const end = Math.ceil((760 - shift) / PITCH) + 1
  const list = []
  for (let index = start; index <= end; index += 1) {
    const x = index * PITCH + shift
    const dist = Math.abs(x - CENTER)
    const level = barLevel(mode.value, index, dist)
    const height = 8 + level * 80
    const edge = 1 - Math.min(1, dist / 340)
    list.push({
      index,
      x: x - BAR_W / 2,
      y: MID_Y - height / 2,
      height,
      fade: 0.4 + 0.6 * edge,
    })
  }
  return list
})

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function noise(index: number): number {
  const raw = Math.sin(index * 12.9898 + 78.233) * 43758.5453
  return raw - Math.floor(raw)
}

function sellLevel(dist: number): number {
  const t = Math.min(1, dist / 340)
  return Math.cos(t * Math.PI / 2) ** 1.7
}

function buyLevel(index: number): number {
  const wave = 0.5 + 0.5 * Math.cos(index * 0.62 + Math.PI)
  const jag = (noise(index) - 0.5) * 0.28
  return clamp(wave * 0.82 + 0.08 + jag, 0.08, 0.95)
}

function seasonLevel(index: number): number {
  return 0.5 + 0.5 * Math.cos((index * Math.PI) / 6)
}

function barLevel(id: ModeId, index: number, dist: number): number {
  if (id === 'sell') return sellLevel(dist)
  if (id === 'buy') return buyLevel(index)
  return seasonLevel(index)
}

function formatComma(value: number): string {
  return value.toFixed(1).replace('.', ',')
}

function readMode(id: ModeId, index: number): { text: string; unit: string; now: number; caption: string } {
  if (id === 'sell') {
    const level = 0.55 + 0.45 * Math.cos(index * 0.35)
    const now = 58 + level * 40
    const text = formatComma(now)
    return { text, unit: 'млн ₽', now, caption: `${text} млн ₽, цена выхода` }
  }
  if (id === 'buy') {
    const now = 9 + buyLevel(index) * 20
    const text = formatComma(now)
    return { text, unit: 'млн ₽', now, caption: `${text} млн ₽, цена входа` }
  }
  const now = Math.round(-32 + seasonLevel(index) * 74)
  const text = `${now > 0 ? '+' : ''}${now}%`
    return { text, unit: 'к СРЕДНЕМУ', now, caption: `${text} к СРЕДНЕМУ, сезонность` }
}

let raf = 0
let last = 0
let prevOffset = CENTER
let velocity = IDLE
let holding = false
let touchId: number | null = null
let lastX = 0
let lastMove = 0
let media: MediaQueryList | null = null

function viewScale(): number {
  const width = scene.value?.getBoundingClientRect().width ?? 0
  return width > 0 ? 720 / width : 1
}

function tick(now: number) {
  const dt = Math.min(34, last === 0 ? 16 : now - last)
  last = now
  if (!holding && !reduced.value && document.visibilityState === 'visible') {
    velocity *= Math.exp(-dt / 260)
    if (Math.abs(velocity) < IDLE) velocity = Math.sign(velocity || 1) * IDLE
    offset.value += velocity * dt
  }
  const speed = Math.abs(offset.value - prevOffset) / dt
  prevOffset = offset.value
  blur.value = reduced.value ? 0 : Math.min(6.5, speed * 16)
  raf = window.requestAnimationFrame(tick)
}

function arm(event: PointerEvent) {
  holding = true
  velocity = 0
  lastX = event.clientX
  lastMove = performance.now()
}

function onEnter(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  arm(event)
}

function onDown(event: PointerEvent) {
  if (event.pointerType === 'mouse') return
  touchId = event.pointerId
  arm(event)
  try {
    scene.value?.setPointerCapture(event.pointerId)
  } catch {
    // Указатель уже отпущен — сдвиг всё равно читаем, пока палец над шкалой.
  }
}

function onMove(event: PointerEvent) {
  const active = event.pointerType === 'mouse' ? holding && touchId === null : touchId === event.pointerId
  if (!active) return
  const now = performance.now()
  const dt = Math.max(8, now - lastMove)
  const delta = (event.clientX - lastX) * viewScale()
  offset.value += delta
  velocity = delta / dt
  lastX = event.clientX
  lastMove = now
}

function onUp(event: PointerEvent) {
  if (touchId !== event.pointerId) return
  touchId = null
  holding = false
}

function onLeave(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || touchId !== null) return
  holding = false
}

function onKey(event: KeyboardEvent) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  offset.value += event.key === 'ArrowRight' ? PITCH : -PITCH
  velocity = 0
}

function onMotion() {
  reduced.value = media?.matches ?? false
  if (reduced.value) {
    holding = false
    touchId = null
    velocity = 0
    blur.value = 0
  }
}

onMounted(() => {
  media = window.matchMedia('(prefers-reduced-motion: reduce)')
  onMotion()
  media.addEventListener('change', onMotion)
  raf = window.requestAnimationFrame(tick)
})

onUnmounted(() => {
  window.cancelAnimationFrame(raf)
  media?.removeEventListener('change', onMotion)
})
</script>

<template>
  <div class="readout">
  <div class="cta">
    <p class="cta-name">{{ metricLabel }}</p>
    <RouterLink class="cta-order" to="/checkup/overview">Design Yours</RouterLink>
  </div>
  <svg
    ref="scene"
    class="scene"
    viewBox="0 148 720 397"
    role="slider"
    aria-orientation="horizontal"
    :aria-valuenow="Math.round(reading.now)"
    :aria-valuetext="reading.caption"
    :aria-label="metricLabel"
    tabindex="0"
    @pointerenter="onEnter"
    @pointerdown="onDown"
    @pointermove="onMove"
    @pointerup="onUp"
    @pointercancel="onUp"
    @pointerleave="onLeave"
    @keydown="onKey"
  >
    <g clip-path="url(#scale-window)">
      <rect
        v-for="bar in bars"
        :key="bar.index"
        :x="bar.x"
        :y="bar.y"
        :width="BAR_W"
        :height="bar.height"
        rx="4.5"
        fill="var(--light-tick)"
        :opacity="bar.fade"
      />
    </g>
    <g filter="url(#pin-shadow)">
      <path
        fill="var(--light-ink)"
        d="M331 507 H387 A43 43 0 1 0 387 421 A22 22 0 0 1 365 399 V393 H369 A2 2 0 0 0 371 391 V381 A2 2 0 0 0 369 379 H365 V367 H369 A2 2 0 0 0 371 365 V355 A2 2 0 0 0 369 353 H365 L365 220 A3 3 0 0 1 368 217 L377 217 A3 3 0 0 0 380 214 A3 3 0 0 1 383 211 L391 211 A3 3 0 0 1 394 214 L394 218 A3 3 0 0 0 397 221 L404 221 A3 3 0 0 0 407 218 L407 209 A3 3 0 0 0 404 206 L401 206 A3 3 0 0 1 398 203 L398 199 A3 3 0 0 1 401 196 L404 196 A3 3 0 0 0 407 193 L407 184 A3 3 0 0 0 404 181 L397 181 A3 3 0 0 0 394 184 L394 190 A3 3 0 0 1 391 193 L383 193 A3 3 0 0 1 380 190 A3 3 0 0 0 377 187 L368 187 A3 3 0 0 1 365 184 L365 176 H369 A2 2 0 0 0 371 174 V168 A2 2 0 0 0 369 166 H349 A2 2 0 0 0 347 168 V174 A2 2 0 0 0 349 176 H353 V353 H349 A2 2 0 0 0 347 355 V365 A2 2 0 0 0 349 367 H353 V379 H349 A2 2 0 0 0 347 381 V391 A2 2 0 0 0 349 393 H353 V399 A22 22 0 0 1 331 421 A43 43 0 1 0 331 507 Z"
      />
    </g>
    <text
      x="359"
      y="458"
      text-anchor="middle"
      dominant-baseline="central"
      fill="var(--light-on-ink)"
      font-family="CHC-IBM-Plex-Mono, ui-monospace, monospace"
      font-size="28"
      font-weight="600"
      clip-path="url(#pill-clip)"
      :filter="blur > 0.35 ? 'url(#digit-blur)' : undefined"
    >{{ reading.text }}</text>
    <text
      v-if="reading.unit"
      class="unit"
      x="359"
      y="470"
      text-anchor="middle"
      dominant-baseline="hanging"
      clip-path="url(#pill-clip)"
    >{{ reading.unit }}</text>
    <defs>
      <clipPath id="scale-window">
        <rect x="0" y="230" width="720" height="116" />
      </clipPath>
      <clipPath id="pill-clip">
        <rect x="296" y="429" width="126" height="70" rx="35" />
      </clipPath>
      <filter id="pin-shadow" x="-40%" y="-40%" width="180%" height="180%">
        <feDropShadow dx="8" dy="14" stdDeviation="8" flood-color="var(--light-key-shadow)" />
      </filter>
      <filter id="digit-blur" x="-20%" y="-40%" width="140%" height="180%">
        <feGaussianBlur :stdDeviation="digitBlur" />
      </filter>
    </defs>
  </svg>
  <div class="mode-block">
    <p class="modes-label">Быстрая аналитика бизнеса:</p>
    <div class="modes" role="radiogroup" aria-label="Линейка измерения">
    <button
      v-for="item in modes"
      :key="item.id"
      type="button"
      role="radio"
      :aria-checked="mode === item.id"
      :class="{ on: mode === item.id }"
      @click="mode = item.id"
    >
      {{ item.name }}
    </button>
    </div>
  </div>
  </div>
</template>

<style scoped>
.readout {
  position: relative;
  width: min(640px, calc(100vw - 32px));
}
.scene {
  width: 100%;
  height: auto;
  display: block;
  touch-action: none;
  cursor: grab;
  overflow: visible;
  outline: none;
}
.scene:active {
  cursor: grabbing;
}
.cta {
  display: flex;
  width: min(520px, 100%);
  margin: 20px auto 10px;
  border: 1.5px solid var(--light-ink);
  border-radius: 8px;
  overflow: hidden;
}
.cta-name,
.cta-order {
  display: inline-flex;
  flex: 1 1 0;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-height: 52px;
  margin: 0;
  padding: 0 22px;
  border: 0;
  border-radius: 0;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1;
  white-space: nowrap;
  text-decoration: none;
}
.cta-name {
  color: var(--light-ink);
  background: transparent;
}
.cta-order {
  color: var(--light-on-ink);
  background: var(--light-ink);
}
.cta-order:hover {
  background: var(--light-ink-hover);
}
.unit {
  fill: var(--light-on-ink-soft);
  font-family: 'CHC-IBM-Plex-Mono', ui-monospace, monospace;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
}
.mode-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}
.modes-label {
  margin: 0;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-weight: 600;
  font-size: 18px;
  letter-spacing: -0.02em;
  line-height: 1.2;
  color: var(--light-ink);
}
.modes {
  display: flex;
  width: fit-content;
  margin: 0;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  background: var(--light-track);
}
.modes button {
  border: 0;
  border-radius: 999px;
  padding: 8px 16px;
  background: transparent;
  color: var(--light-muted);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
}
.modes button.on {
  background: var(--light-ink);
  color: var(--light-on-ink);
}
</style>
