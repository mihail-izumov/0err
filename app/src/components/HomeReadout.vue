<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import MarkDisc from './MarkDisc.vue'
import { formatApplyHash, type IntentId } from '../shared/apply-request'
import { readMarketChoice, writeMarketChoice } from '../shared/market-choice'
import { TRACK_MARKETS, type TrackMarketId } from '../shared/track-markets'
import { bandRubles, caretAfterDigits, compactRubles, entryAmount, groupDigits, rubleDigits } from '../shared/rubles'

const CENTER = 359
const MID_Y = 286.5
const PITCH = 24
const BAR_W = 9
const IDLE = 0.032

const modes = [
  { id: 'sell', name: 'Продать', metric: 'Цена выхода', order: 'Оценить выход' },
  { id: 'buy', name: 'Купить', metric: 'Цена входа', order: 'Оценить вход' },
  { id: 'season', name: 'Усилить', metric: 'Прибыль, сред/мес', order: 'Оценить потенциал' },
] as const

type ModeId = (typeof modes)[number]['id']

const mode = ref<ModeId>('sell')
const metricLabel = computed(() => modes.find((item) => item.id === mode.value)?.metric ?? '')
const orderLabel = computed(() => modes.find((item) => item.id === mode.value)?.order ?? 'Оценить выход')
const marketId = ref<TrackMarketId | ''>(readMarketChoice())
const marketOpen = ref(false)
const marketQuery = ref('')
const marketRoot = ref<HTMLElement | null>(null)
const marketLayer = ref<HTMLElement | null>(null)
const narrow = ref(typeof window !== 'undefined' && window.matchMedia('(max-width: 999px)').matches)
const marketFind = ref<HTMLInputElement | null>(null)
const marketLabel = computed(() => {
  const found = TRACK_MARKETS.find((item) => item.id === marketId.value)
  return found ? `Рынок: ${found.name}` : 'Все рынки'
})
const marketShown = computed(() => {
  const query = marketQuery.value.trim().toLowerCase()
  const picked = TRACK_MARKETS.find((item) => item.id === marketId.value)
  const rest = TRACK_MARKETS.filter((item) => item.id !== marketId.value)
  const pool = picked ? [picked, ...rest] : TRACK_MARKETS
  if (!query) return pool
  return pool.filter((item) => item.name.toLowerCase().includes(query))
})

function toggleMarket() {
  marketOpen.value = !marketOpen.value
  if (!marketOpen.value) return
  marketQuery.value = ''
  void nextTick(() => marketFind.value?.focus())
}

function pickMarket(id: TrackMarketId | '') {
  marketId.value = id
  marketOpen.value = false
}

watch(marketId, (id) => writeMarketChoice(id))
const armed = ref(false)
const editing = ref(false)
const askOpen = ref(false)
const committed = ref('')
const draft = ref('')
const sumInput = ref<HTMLInputElement | null>(null)
const fieldEl = ref<HTMLElement | null>(null)
const saveBtn = ref<HTMLButtonElement | null>(null)
const askEl = ref<HTMLElement | null>(null)
const pending = computed(() => draft.value !== committed.value)
const showDraft = computed(() => editing.value || pending.value)
const saved = computed(() => entryAmount(committed.value))
const fieldText = computed(() => groupDigits(showDraft.value ? draft.value : committed.value))
const fieldOpen = computed(() => editing.value || armed.value || pending.value)
const sumChars = computed(() => {
  const text = fieldText.value
  const shown = text.length > 0 ? text : metricLabel.value
  return Math.max(shown.length, 1)
})

function intentOf(id: ModeId): IntentId {
  if (id === 'buy') return 'buy'
  if (id === 'season') return 'boost'
  return 'sell'
}
const offset = ref(CENTER)
const blur = ref(0)
const reduced = ref(false)
const scene = ref<SVGSVGElement | null>(null)

const placeIndex = computed(() => Math.round((CENTER - offset.value) / PITCH))
const reading = computed(() => readMode(mode.value, placeIndex.value))
const liveRub = computed(() => bandRubles(saved.value.rubles, reading.value.span))
const liveFace = computed(() => compactRubles(liveRub.value))
const applyTo = computed(() => ({
  path: '/apply',
  hash: formatApplyHash(
    intentOf(mode.value),
    marketId.value === 'logistics' ? 'logistics' : 'any',
    armed.value ? saved.value.rubles : null,
    marketId.value,
  ),
}))
const keyUnit = computed(() => {
  const scale = liveFace.value.scale
  return scale ? `${scale.toUpperCase()} ₽` : '₽'
})
const moneyCaption = computed(() => {
  const face = liveFace.value
  const body = face.scale ? `${face.num} ${face.scale}` : face.num
  return `${body} ₽, ${metricLabel.value.toLowerCase()}`
})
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

function seasonLevel(index: number): number {
  return 0.5 + 0.5 * Math.cos((index * Math.PI) / 6)
}

function barLevel(_id: ModeId, index: number, _dist: number): number {
  return seasonLevel(index)
}

function formatComma(value: number): string {
  return value.toFixed(1).replace('.', ',')
}

function readMode(id: ModeId, index: number): { text: string; unit: string; now: number; span: number; caption: string } {
  const level = seasonLevel(index)
  if (id === 'sell' || id === 'buy') {
    const now = id === 'sell' ? 58 + level * 40 : 9 + level * 20
    const text = formatComma(now)
    const caption = id === 'sell' ? `${text} млн ₽, цена выхода` : `${text} млн ₽, цена входа`
    return { text, unit: 'МЛН ₽', now, span: level, caption }
  }
  const now = Math.round(-32 + level * 74)
  const text = `${now > 0 ? '+' : ''}${now}%`
  return { text, unit: 'К СРЕДНЕМУ', now, span: level, caption: `${text} к среднему, прибыль` }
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
let narrowQuery: MediaQueryList | null = null

function onNarrow() {
  narrow.value = narrowQuery?.matches ?? false
}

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

function beginEntry() {
  if (editing.value) return
  editing.value = true
  void nextTick(() => sumInput.value?.focus())
}

function onSumInput(event: Event) {
  const input = event.target as HTMLInputElement
  const caret = input.selectionStart ?? input.value.length
  const digitsBefore = input.value.slice(0, caret).replace(/\D/g, '').length
  const next = rubleDigits(input.value)
  draft.value = next
  const formatted = groupDigits(next)
  void nextTick(() => {
    input.value = formatted
    const pos = caretAfterDigits(formatted, digitsBefore)
    input.setSelectionRange(pos, pos)
  })
}

function onSumBlur() {
  editing.value = false
}

let swallowClick = false

function commitSum() {
  committed.value = draft.value
  armed.value = draft.value !== ''
  editing.value = false
  askOpen.value = false
  sumInput.value?.blur()
}

function placeAsk() {
  const node = askEl.value
  const view = window.visualViewport
  if (!node || !view) return
  node.style.top = `${view.offsetTop}px`
  node.style.left = `${view.offsetLeft}px`
  node.style.width = `${view.width}px`
  node.style.height = `${view.height}px`
  node.style.right = 'auto'
  node.style.bottom = 'auto'
}

function onAskViewport() {
  if (askOpen.value) placeAsk()
}

function discardSum() {
  draft.value = committed.value
  editing.value = false
  askOpen.value = false
  sumInput.value?.blur()
}

function onDocPointerDown(event: PointerEvent) {
  if (marketOpen.value) {
    const node = event.target
    const inside = node instanceof Node && (marketRoot.value?.contains(node) || marketLayer.value?.contains(node))
    if (!inside) marketOpen.value = false
  }
  if (!pending.value || askOpen.value) return
  const target = event.target
  if (!(target instanceof Node) || fieldEl.value?.contains(target)) return
  askOpen.value = true
  swallowClick = true
  event.preventDefault()
  event.stopPropagation()
}

function onDocClick(event: MouseEvent) {
  if (!swallowClick) return
  swallowClick = false
  event.preventDefault()
  event.stopPropagation()
}

function onAskKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && marketOpen.value && !askOpen.value) {
    marketOpen.value = false
    return
  }
  if (!askOpen.value || event.key !== 'Escape') return
  event.preventDefault()
  discardSum()
}

watch(mode, () => {
  armed.value = false
  editing.value = false
  askOpen.value = false
  committed.value = ''
  draft.value = ''
})

watch(askOpen, (open) => {
  if (!open) return
  void nextTick(() => {
    placeAsk()
    saveBtn.value?.focus()
  })
})

watch(editing, (on) => {
  document.documentElement.classList.toggle('sum-edit', on)
})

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
  narrowQuery = window.matchMedia('(max-width: 999px)')
  onNarrow()
  narrowQuery.addEventListener('change', onNarrow)
  document.addEventListener('pointerdown', onDocPointerDown, true)
  document.addEventListener('click', onDocClick, true)
  document.addEventListener('keydown', onAskKey)
  window.visualViewport?.addEventListener('resize', onAskViewport)
  window.visualViewport?.addEventListener('scroll', onAskViewport)
  raf = window.requestAnimationFrame(tick)
})

onUnmounted(() => {
  window.cancelAnimationFrame(raf)
  media?.removeEventListener('change', onMotion)
  narrowQuery?.removeEventListener('change', onNarrow)
  document.removeEventListener('pointerdown', onDocPointerDown, true)
  document.removeEventListener('click', onDocClick, true)
  document.removeEventListener('keydown', onAskKey)
  window.visualViewport?.removeEventListener('resize', onAskViewport)
  window.visualViewport?.removeEventListener('scroll', onAskViewport)
  document.documentElement.classList.remove('sum-edit')
})
</script>

<template>
  <div class="readout">
  <div class="card">
  <div class="cta">
    <MarkDisc class="cta-mark" />
    <button
      v-if="!fieldOpen"
      type="button"
      class="cta-name"
      @click="beginEntry"
    >
      {{ metricLabel }}
    </button>
    <form v-else ref="fieldEl" class="cta-name money" @submit.prevent="commitSum">
      <span class="cta-sum">
        <input
          ref="sumInput"
          :value="fieldText"
          :placeholder="metricLabel"
          :size="sumChars"
          :style="{ width: `${sumChars}ch` }"
          inputmode="numeric"
          enterkeyhint="done"
          autocomplete="off"
          :aria-label="metricLabel"
          @pointerdown="beginEntry"
          @focus="beginEntry"
          @blur="onSumBlur"
          @input="onSumInput"
          @keydown.enter.prevent.stop="commitSum"
        />
        <span class="cta-rub">₽</span>
        <button
          v-if="pending"
          type="submit"
          class="cta-ok"
          aria-label="Сохранить сумму"
          @pointerdown.prevent="commitSum"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3.2 8.4 6.4 11.5 12.8 4.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </span>
    </form>
    <RouterLink class="cta-order" :to="applyTo" :aria-label="orderLabel">
      <span class="cta-order-label">{{ orderLabel }}</span>
      <svg class="cta-order-arrow" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3 8h10M9.2 4.2 13 8l-3.8 3.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </RouterLink>
  </div>
  <div class="foot">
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
  <div ref="marketRoot" class="market">
    <button
      type="button"
      class="market-btn"
      :class="{ open: marketOpen }"
      :aria-expanded="marketOpen"
      aria-haspopup="listbox"
      @click="toggleMarket"
    >
      <span class="market-label">{{ marketLabel }}</span>
      <svg class="market-chevron" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M2.2 4.4 6 8.1 9.8 4.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>
    <Teleport to="body" :disabled="!narrow">
      <div v-if="marketOpen" ref="marketLayer" class="market-layer" :class="{ sheet: narrow }">
        <div v-if="narrow" class="market-veil" @click="marketOpen = false" />
        <div class="market-pop">
          <span v-if="narrow" class="market-handle" aria-hidden="true" />
      <label class="market-find">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="7" cy="7" r="4.25" fill="none" stroke="currentColor" stroke-width="1.4" />
          <path d="M10.2 10.2 13.2 13.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
        </svg>
        <input
          ref="marketFind"
          v-model="marketQuery"
          type="search"
          placeholder="Поиск рынка..."
          aria-label="Поиск рынка"
        />
      </label>
      <div class="market-list" role="listbox" :aria-label="marketLabel">
        <button type="button" role="option" :aria-selected="marketId === ''" @click="pickMarket('')">
          <span>Все рынки</span>
          <svg v-if="marketId === ''" class="market-check" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3.2 8.4 6.4 11.5 12.8 4.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <button
          v-for="item in marketShown"
          :key="item.id"
          type="button"
          role="option"
          :aria-selected="marketId === item.id"
          @click="pickMarket(item.id)"
        >
          <span>{{ item.name }}</span>
          <svg v-if="marketId === item.id" class="market-check" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3.2 8.4 6.4 11.5 12.8 4.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <p v-if="!marketShown.length" class="market-empty">Ничего не найдено</p>
      </div>
        </div>
      </div>
    </Teleport>
  </div>
  </div>
  </div>
  <svg
    ref="scene"
    class="scene"
    viewBox="0 148 720 397"
    role="slider"
    aria-orientation="horizontal"
    :aria-valuenow="armed ? Math.round(liveRub) : Math.round(reading.now)"
    :aria-valuetext="armed ? moneyCaption : reading.caption"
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
      v-if="armed"
      x="359"
      y="452"
      text-anchor="middle"
      dominant-baseline="central"
      fill="var(--light-on-ink)"
      font-family="CHC-IBM-Plex-Mono, ui-monospace, monospace"
      font-size="24"
      font-weight="600"
      clip-path="url(#pill-clip)"
      :filter="blur > 0.35 ? 'url(#digit-blur)' : undefined"
    >{{ liveFace.num }}</text>
    <text
      v-if="armed"
      class="unit"
      x="359"
      y="473"
      text-anchor="middle"
      dominant-baseline="central"
      clip-path="url(#pill-clip)"
    >{{ keyUnit }}</text>
    <text
      v-if="!armed"
      x="359"
      y="452"
      text-anchor="middle"
      dominant-baseline="central"
      fill="var(--light-on-ink)"
      font-family="CHC-IBM-Plex-Mono, ui-monospace, monospace"
      font-size="24"
      font-weight="600"
      clip-path="url(#pill-clip)"
      :filter="blur > 0.35 ? 'url(#digit-blur)' : undefined"
    >{{ reading.text }}</text>
    <text
      v-if="!armed && reading.unit"
      class="unit"
      x="359"
      y="473"
      text-anchor="middle"
      dominant-baseline="central"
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
  <div v-if="askOpen" ref="askEl" class="ask" role="presentation" @pointerdown.stop>
    <div
      class="ask-card"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ask-title"
    >
      <p id="ask-title">Сохранить сумму?</p>
      <div class="ask-actions">
        <button type="button" class="ask-no" @click="discardSum">Не сохранять</button>
        <button ref="saveBtn" type="button" class="ask-yes" @click="commitSum">Сохранить</button>
      </div>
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
.card {
  position: relative;
  z-index: 2;
  box-sizing: border-box;
  width: 100%;
  margin: 0 0 8px;
  padding: 10px 10px 12px;
  border: 0;
  border-radius: 32px;
  background: var(--light-plate);
}
.cta {
  display: flex;
  align-items: center;
  gap: 10px;
  box-sizing: border-box;
  width: 100%;
  height: 60px;
  margin: 0;
  padding: 6px 6px 6px 12px;
  border: 0;
  border-radius: 999px;
  background: var(--light-paper);
}
.cta-mark {
  width: 36px;
  height: 36px;
  flex: 0 0 auto;
  color: var(--light-ink);
}
.cta-name,
.cta-order {
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  margin: 0;
  border: 0;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1;
  white-space: nowrap;
  text-decoration: none;
}
.cta-name {
  flex: 1 1 auto;
  justify-content: flex-start;
  min-width: 0;
  height: 100%;
  padding: 0;
  border-radius: 0;
  background: transparent;
  color: var(--light-quiet);
  cursor: pointer;
}
.cta-name.money {
  position: relative;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  padding: 0;
  color: var(--light-ink);
}
.cta-caption {
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.01em;
  line-height: 1;
  color: var(--light-muted);
  text-align: left;
}
.cta-sum {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  width: auto;
  max-width: 100%;
  min-width: 0;
}
.cta-sum input {
  flex: 0 1 auto;
  width: 1ch;
  min-width: 1ch;
  max-width: 100%;
  field-sizing: fixed;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-variant-numeric: tabular-nums;
  text-align: left;
}
.cta-sum input:focus {
  outline: none;
}
.cta-rub {
  flex: 0 0 auto;
  font-weight: 600;
  pointer-events: none;
  white-space: nowrap;
}
.cta-ok {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  margin: 0;
  padding: 0;
  border: 1.5px solid var(--light-tick);
  border-radius: 50%;
  background: var(--light-paper);
  color: var(--light-ink);
  cursor: pointer;
  touch-action: manipulation;
}
.cta-ok:hover {
  border-color: var(--light-muted);
  color: var(--light-ink);
  background: transparent;
}
.cta-ok svg {
  width: 16px;
  height: 16px;
}
.ask {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: color-mix(in srgb, var(--light-ink) 42%, transparent);
}
.ask-card {
  width: min(360px, 100%);
  padding: 22px 22px 18px;
  border: 1.5px solid var(--light-ink);
  border-radius: 8px;
  background: var(--light-field);
  color: var(--light-ink);
}
.ask-card p {
  margin: 0 0 16px;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.ask-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.ask-no,
.ask-yes {
  min-height: 40px;
  padding: 0 14px;
  border-radius: 6px;
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
}
.ask-no {
  border: 1.5px solid var(--light-ink);
  background: transparent;
  color: var(--light-ink);
}
.ask-yes {
  border: 0;
  background: var(--light-ink);
  color: var(--light-on-ink);
}
.cta-order {
  flex: 0 0 auto;
  justify-content: center;
  height: 48px;
  margin-left: auto;
  padding: 0 20px;
  border-radius: 999px;
  color: var(--light-on-ink);
  background: var(--light-ink);
  cursor: pointer;
}
.cta-order:hover {
  background: var(--light-ink-hover);
}
.unit {
  fill: var(--light-on-ink);
  font-family: 'CHC-IBM-Plex-Mono', ui-monospace, monospace;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.02em;
}
.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 10px;
  padding: 0 6px 0 8px;
}
.modes {
  display: flex;
  align-items: stretch;
  box-sizing: border-box;
  width: fit-content;
  max-width: 100%;
  height: auto;
  margin: 0;
  padding: 4px;
  gap: 2px;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--light-ink) 6%, transparent);
}
.modes button {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: auto;
  height: auto;
  margin: 0;
  border: 0;
  border-radius: 999px;
  padding: 6px 14px;
  background: transparent;
  color: var(--light-muted);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  text-align: center;
  white-space: nowrap;
  cursor: pointer;
}
.modes button.on {
  background: var(--light-ink);
  color: var(--light-on-ink);
}
.market {
  position: relative;
  flex: 0 1 auto;
  min-width: 0;
  max-width: 46%;
}
.market-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  box-sizing: border-box;
  max-width: 100%;
  height: 34px;
  margin: 0;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: color-mix(in srgb, var(--light-ink) 5%, transparent);
  color: var(--light-muted);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
}
.market-btn:hover {
  background: color-mix(in srgb, var(--light-ink) 8%, transparent);
}
.market-btn.open {
  border-color: var(--light-ink);
  background: var(--light-paper);
}
.market-chevron {
  width: 12px;
  height: 12px;
  flex: 0 0 auto;
}
.market-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.market-pop {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  z-index: 30;
  display: flex;
  flex-direction: column;
  width: min(280px, 70vw);
  max-height: 320px;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--light-ink) 8%, transparent);
  border-radius: 14px;
  background: var(--light-paper);
  box-shadow: 0 12px 32px color-mix(in srgb, var(--light-ink) 12%, transparent);
}
.market-find {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
  padding: 8px 12px;
  border-bottom: 1px solid color-mix(in srgb, var(--light-ink) 10%, transparent);
  color: var(--light-quiet);
}
.market-find svg {
  width: 14px;
  height: 14px;
  flex: 0 0 auto;
}
.market-find input {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--light-ink);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 13px;
  font-weight: 500;
  outline: none;
}
.market-find input::-webkit-search-cancel-button {
  appearance: none;
}
.market-list {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 6px;
}
.market-list button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  border: 0;
  border-radius: 8px;
  padding: 8px 10px;
  background: transparent;
  color: var(--light-ink);
  font-family: 'CHC-Inter-Tight', 'Helvetica Neue', sans-serif;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  text-align: left;
  cursor: pointer;
}
.market-list button:hover {
  background: color-mix(in srgb, var(--light-ink) 6%, transparent);
}
.market-check {
  width: 14px;
  height: 14px;
  flex: 0 0 auto;
  color: var(--light-ink);
}
.market-empty {
  margin: 0;
  padding: 8px 10px 10px;
  color: var(--light-quiet);
  font-size: 13px;
}
.cta-order-arrow,
.market-handle,
.market-veil {
  display: none;
}
@media (max-width: 999px) {
  .card {
    border-radius: 24px;
    padding: 8px;
  }
  .cta {
    height: 52px;
    padding: 6px 6px 6px 10px;
  }
  .cta-mark {
    width: 32px;
    height: 32px;
  }
  .cta-order {
    width: 40px;
    height: 40px;
    padding: 0;
  }
  .cta-order-label {
    display: none;
  }
  .cta-order-arrow {
    display: block;
    width: 18px;
    height: 18px;
  }
  .foot {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
    margin-top: 8px;
    padding: 0;
  }
  .modes {
    width: 100%;
  }
  .modes button {
    flex: 1 1 0;
    width: auto;
    min-width: 0;
    padding: 8px 6px;
  }
  .market {
    max-width: none;
    width: 100%;
  }
  .market-btn {
    width: 100%;
    justify-content: space-between;
  }
  .market-find input {
    font-size: 16px;
  }
  .market-list button {
    min-height: 44px;
    font-size: 16px;
  }
}
@media (min-width: 700px) and (max-width: 999px) {
  .cta-order {
    width: auto;
    height: 40px;
    padding: 0 18px;
  }
  .cta-order-label {
    display: inline;
  }
  .cta-order-arrow {
    display: none;
  }
}
.market-layer.sheet {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}
.market-layer.sheet .market-veil {
  display: block;
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
}
.market-layer.sheet .market-pop {
  position: relative;
  z-index: 1;
  top: auto;
  right: auto;
  left: auto;
  width: 100%;
  height: 75dvh;
  max-height: 75dvh;
  border-radius: 20px 20px 0 0;
  border-bottom: 0;
  padding-bottom: env(safe-area-inset-bottom, 0px);
}
.market-layer.sheet .market-handle {
  display: block;
  flex: none;
  width: 36px;
  height: 4px;
  margin: 10px auto 6px;
  border-radius: 2px;
  background: rgba(0, 0, 0, 0.28);
}
</style>
