<!-- Показ слайда Ф2 «Каждую неделю.» — ритм месяца Фокуса по дням (UL-12, UD-51).
     Его 13:55: Фокус — развилка один или четыре разбора, «по дням аналог буткемпа».
     Четыре недели по семь дней: день за днём закрашиваются дни с данными, в конце
     недели — разбор (синее кольцо), после него — сводка владельцу. Прошла первая
     неделя — подпись «неделя · 1 разбор», прошёл месяц — «месяц · 4 разбора».
     Экранов Фокуса ещё нет, показ собран по обсуждению и стоит до его слова.
     Чисел денег нет намеренно — цены на странице «Старт». -->
<script setup lang="ts">
// @ts-nocheck
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

// `fokus` — ритм недели по карте пути клиента Фокуса (§7): цифры раз в неделю, потом сводка,
// потом разбор. Ставит его карточка «Контроль задач» на /join (совет /join Ж-07); слайд Ф2
// главной идёт без него, как был.
const props = defineProps<{ step: number; fokus?: boolean }>()

const WEEKS = 4
const DAYS = 7
const TOTAL = WEEKS * DAYS
// Сколько дней прошло, 0…28; после полного месяца — пауза и заново.
const passed = ref(0)
const HOLD_FRAMES = 8

const weeks = computed(() => Array.from({ length: WEEKS }, (_, w) => w))
const days = Array.from({ length: DAYS }, (_, d) => d)

function kind(w: number, d: number): 'data' | 'review' | 'digest' | 'idle' {
  if (props.fokus) {
    if (d === DAYS - 3) return 'data'
    if (d === DAYS - 2) return 'digest'
    if (d === DAYS - 1) return 'review'
    return 'idle'
  }
  if (d === DAYS - 2) return 'review'
  if (d === DAYS - 1) return 'digest'
  return 'data'
}
function on(w: number, d: number) { return w * DAYS + d < passed.value }
const weeksDone = computed(() => Math.floor(passed.value / DAYS))
const caption = computed(() => {
  const sep = props.fokus ? ', ' : ' · '
  // UD-120: встреча — «разбор полётов» (gderost D-1272).
  if (weeksDone.value >= WEEKS) return `месяц${sep}4 разбора полётов`
  if (weeksDone.value >= 1) return `неделя${sep}1 разбор полётов`
  return props.fokus ? 'неделя за неделей' : 'день за днём'
})

let timer: ReturnType<typeof setInterval> | null = null
let hold = 0
onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { passed.value = TOTAL; return }
  timer = setInterval(() => {
    if (passed.value >= TOTAL) {
      hold += 1
      if (hold > HOLD_FRAMES) { hold = 0; passed.value = 0 }
      return
    }
    passed.value += 1
  }, props.step)
})
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <div class="wr" data-anchor="focus-week">
    <div v-for="w in weeks" :key="w" class="wr-week" :class="{ 'is-done': weeksDone > w }">
      <span class="wr-week__n gr-digit">{{ w + 1 }}</span>
      <span class="wr-days">
        <i
          v-for="d in days"
          :key="d"
          class="wr-day"
          :class="[`wr-day--${kind(w, d)}`, { 'is-on': on(w, d) }]"
        />
      </span>
    </div>

    <p class="wr-cap gr-digit" aria-live="polite">{{ caption }}</p>

    <ul class="wr-legend" aria-label="Обозначения">
      <li><i class="wr-day wr-day--data is-on" /> {{ fokus ? 'цифры' : 'данные' }}</li>
      <template v-if="fokus">
        <!-- UD-127: до разбора владелец получает лайн ревью и ретроспективу (D-1275, D-1279) — день «перед разбором»;
             прежде «сводка», а недельная сводка в Фокусе приходит после разбора. -->
        <li><i class="wr-day wr-day--digest is-on" /> перед разбором</li>
        <li><i class="wr-day wr-day--review is-on" /> разбор полётов</li>
      </template>
      <template v-else>
        <li><i class="wr-day wr-day--review is-on" /> разбор полётов</li>
        <li><i class="wr-day wr-day--digest is-on" /> сводка</li>
      </template>
    </ul>
  </div>
</template>

<style scoped>
.wr { display: flex; flex-direction: column; gap: 12px; margin-top: 28px; }
.wr-week { display: flex; align-items: center; gap: 12px; }
.wr-week__n {
  width: 18px; text-align: right;
  font-size: 0.8125rem; color: var(--text-muted);
  transition: color 0.4s ease;
}
.wr-week.is-done .wr-week__n { color: var(--text); }
.wr-days { flex: 1 1 auto; display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px; }
.wr-day {
  display: block; aspect-ratio: 1; border-radius: 8px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
  transition: background 0.35s ease, box-shadow 0.35s ease;
}
/* День с данными — светлотой вверх на две ступени (§8): на третьем плане
   он сливался с пустым днём. */
.wr-day--data.is-on { background: var(--rim); box-shadow: inset 0 0 0 1px var(--rim); }
.wr-day--review.is-on { background: var(--surface); box-shadow: inset 0 0 0 3px var(--action-text); }
.wr-day--digest.is-on { background: var(--action-text); box-shadow: none; }
.wr-cap { margin: 6px 0 0 30px; font-size: 0.9375rem; color: var(--text-secondary); min-height: 1.4em; }
.wr-legend {
  list-style: none; margin: 4px 0 0 30px; padding: 0;
  display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 0.75rem; color: var(--text-muted);
}
.wr-legend li { display: inline-flex; align-items: center; gap: 6px; }
.wr-legend .wr-day { width: 12px; aspect-ratio: 1; border-radius: 4px; }
.wr-legend .wr-day--review.is-on { box-shadow: inset 0 0 0 2px var(--action-text); }
</style>
