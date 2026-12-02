<script setup lang="ts">
// @ts-nocheck
// MeetPicker.vue — день и время встречи по данным на странице «Чекап» (UL-19, UD-154). Его слово 13.10.2026, 17:26,
// п. 7: «Удобные день и время — дай календарь и скролл по времени, как в айфоне». Календарь месяца с понедельника:
// выбрать можно день с завтрашнего до дня разбора (встреча по данным — до разбора, карта пути клиента, шаг 3);
// стрелки листают месяцы, если разбор в следующем. Время — колесо, как в часах айфона: лента с прилипанием, выбранное
// стоит в полосе по центру, касание строки ставит её в центр. Дни и время считает `checkup.js` (`calendarMonth`, `TIMES`).
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { calendarMonth, TIMES, SEND } from './checkup.js'

const props = defineProps<{ day: string; time: string; last: Date | null; only?: string; bare?: boolean }>()
const emit = defineEmits<{ (e: 'update:day', v: string): void; (e: 'update:time', v: string): void; (e: 'choose'): void }>()

const today = new Date()
const first = { y: today.getFullYear(), m: today.getMonth() }
const lastYM = props.last ? { y: props.last.getFullYear(), m: props.last.getMonth() } : { y: first.y, m: first.m + 1 }
const at = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? { y: Number(d.slice(0, 4)), m: Number(d.slice(5, 7)) - 1 } : null)
const view = ref(at(props.day) || first)
const idx = (v: { y: number; m: number }) => v.y * 12 + v.m
const month = computed(() => {
  const m = calendarMonth(view.value.y, view.value.m, today, props.last)
  if (!props.only) return m
  // На телемосте выбран один день: остальные, включая выходные, не нажимаются.
  return { ...m, cells: m.cells.map((c) => (c ? { ...c, ok: c.iso === props.only } : c)) }
})
const canPrev = computed(() => !props.only && idx(view.value) > idx(first))
const canNext = computed(() => !props.only && idx(view.value) < idx(lastYM))
function shift(n: number) {
  const k = idx(view.value) + n
  view.value = { y: Math.floor(k / 12), m: k % 12 }
}

// ── Колесо времени ─────────────────────────────────────────────────────────
const ROW = 40
const wheel = ref<HTMLElement | null>(null)
let settle: ReturnType<typeof setTimeout> | null = null
const current = ref(Math.max(0, TIMES.indexOf(props.time || '14:00')))
const touched = ref(false)
function note() { touched.value = true }
function commit(i: number) {
  emit('update:time', TIMES[i])
  if (touched.value) emit('choose')
}
function scrollTo(i: number, smooth = true) {
  const el = wheel.value
  if (!el) return
  el.scrollTo({ top: i * ROW, behavior: smooth ? 'smooth' : 'auto' })
}
function onScroll() {
  const el = wheel.value
  if (!el) return
  current.value = Math.min(TIMES.length - 1, Math.max(0, Math.round(el.scrollTop / ROW)))
  if (settle) clearTimeout(settle)
  settle = setTimeout(() => commit(current.value), 140)
}
function pick(i: number) {
  note()
  current.value = i
  scrollTo(i)
  commit(i)
}
onMounted(async () => { await nextTick(); scrollTo(current.value, false) })
onBeforeUnmount(() => { if (settle) clearTimeout(settle) })
</script>

<template>
  <div class="mp" :class="{ 'mp--bare': bare }">
    <div class="mp-cal">
      <div class="mp-head">
        <button type="button" class="mp-arrow" :disabled="!canPrev" aria-label="Прошлый месяц" @click="shift(-1)"><ChevronLeft :size="18" /></button>
        <b>{{ month.name }}</b>
        <button type="button" class="mp-arrow" :disabled="!canNext" aria-label="Следующий месяц" @click="shift(1)"><ChevronRight :size="18" /></button>
      </div>
      <div class="mp-grid" role="grid" :aria-label="month.name">
        <span v-for="w in SEND.weekdays" :key="w" class="mp-wd">{{ w }}</span>
        <template v-for="(c, i) in month.cells" :key="i">
          <span v-if="!c" />
          <button
            v-else
            type="button"
            class="mp-day"
            :class="{ on: c.iso === day, weekend: c.weekend }"
            :disabled="!c.ok"
            :aria-pressed="c.iso === day"
            @click="emit('update:day', c.iso)"
          >{{ c.n }}</button>
        </template>
      </div>
    </div>
    <div class="mp-time">
      <span class="mp-time-l">{{ SEND.time }}</span>
      <div class="mp-wheel-box">
        <div class="mp-band" aria-hidden="true" />
        <div ref="wheel" class="mp-wheel" role="listbox" :aria-label="SEND.time" tabindex="0" @pointerdown="note" @wheel="note" @keydown="note" @scroll.passive="onScroll">
          <div class="mp-pad" aria-hidden="true" />
          <button
            v-for="(t, i) in TIMES"
            :key="t"
            type="button"
            role="option"
            class="mp-t"
            :class="{ on: i === current, near: Math.abs(i - current) === 1 }"
            :aria-selected="i === current && time === t"
            @click="pick(i)"
          >{{ t }}</button>
          <div class="mp-pad" aria-hidden="true" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mp { display: grid; grid-template-columns: minmax(0, 1fr) 112px; gap: 12px; align-items: start; }
.mp-cal { border-radius: 14px; background: var(--surface-2); padding: 10px 10px 12px; }
.mp-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 2px 6px; }
.mp-head b { font-size: 15px; font-weight: 700; }
.mp-arrow { width: 34px; height: 34px; border: 0; border-radius: 10px; background: var(--surface); color: var(--text); display: grid; place-items: center; cursor: pointer; }
.mp-arrow:disabled { opacity: 0.35; cursor: default; }
.mp-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; text-align: center; }
.mp-wd { font-size: 11px; font-weight: 700; color: var(--text-muted); padding: 4px 0; }
/* Круг дня не больше 40 px: на широком экране клетка шире, календарь не раздувается. */
.mp-day { width: 100%; max-width: 40px; justify-self: center; aspect-ratio: 1; border: 0; border-radius: 50%; background: none; color: var(--text); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; font-variant-numeric: tabular-nums; }
.mp-day.weekend { color: var(--text-muted); }
.mp-day:disabled { color: var(--text-muted); opacity: 0.4; cursor: default; font-weight: 500; }
.mp-day.on { background: var(--action); color: var(--action-ink); }
.mp-day:focus-visible, .mp-arrow:focus-visible, .mp-t:focus-visible, .mp-wheel:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
.mp-time { display: grid; gap: 6px; }
.mp-time-l { font-size: 12px; font-weight: 700; color: var(--text-muted); text-align: center; }
.mp-wheel-box { position: relative; height: 200px; border-radius: 14px; background: var(--surface-2); overflow: hidden; }
.mp-band { position: absolute; left: 6px; right: 6px; top: 80px; height: 40px; border-radius: 10px; background: var(--surface); box-shadow: var(--card-shadow-sm); pointer-events: none; }
.mp-wheel { position: relative; height: 100%; overflow-y: auto; scroll-snap-type: y mandatory; scrollbar-width: none; -webkit-mask-image: linear-gradient(to bottom, transparent, currentColor 30%, currentColor 70%, transparent); mask-image: linear-gradient(to bottom, transparent, currentColor 30%, currentColor 70%, transparent); }
.mp-wheel::-webkit-scrollbar { display: none; }
.mp-pad { height: 80px; }
.mp-t { display: block; width: 100%; height: 40px; border: 0; background: none; color: var(--text-muted); font: inherit; font-size: 17px; font-weight: 500; font-variant-numeric: tabular-nums; scroll-snap-align: center; cursor: pointer; transition: color 0.15s ease, font-size 0.15s ease; }
.mp-t.near { color: var(--text-secondary); }
.mp-t.on { color: var(--text); font-size: 20px; font-weight: 700; }
/* Телемост: календарь плотнее, колесо на всю его высоту и шире. Подпись «Время, МСК» здесь не нужна. */
.mp--bare { grid-template-columns: minmax(220px, 280px) minmax(0, 1fr); align-items: stretch; }
.mp--bare .mp-cal { padding: 6px 4px 8px; }
.mp--bare .mp-head { padding-bottom: 2px; }
.mp--bare .mp-head b { font-size: 13px; }
.mp--bare .mp-arrow { width: 28px; height: 28px; }
.mp--bare .mp-wd { font-size: 10px; padding: 2px 0; }
.mp--bare .mp-day { max-width: 30px; font-size: 13px; }
.mp--bare .mp-time { position: relative; height: 100%; min-height: 0; }
.mp--bare .mp-time-l { display: none; }
.mp--bare .mp-wheel-box { position: absolute; inset: 0; height: auto; }
.mp--bare .mp-band { top: calc(50% - 20px); }
.mp--bare .mp-pad { height: calc(50% - 20px); }
.mp--bare .mp-t { font-size: 22px; }
.mp--bare .mp-t.on { font-size: 28px; }
@media (max-width: 420px) {
  .mp { grid-template-columns: minmax(0, 1fr) 92px; gap: 8px; }
  .mp-day { font-size: 14px; }
  .mp--bare { grid-template-columns: minmax(0, 1fr) minmax(108px, 42%); }
  .mp--bare .mp-day { font-size: 12px; max-width: 26px; }
}
</style>
