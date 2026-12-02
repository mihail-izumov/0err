<!-- Показы слайдов Трека из стартового онбординга gderost.ru (UL-13, UD-59). Его слово
     07.10, 09:26: «в слайдере трека добавь слайды из стартового онбординга gderost.ru в том
     стиле, как ты это уже делаешь в других слайдах».

     Источник — показ входа Трека `app/src/components/intro/IntroSim.vue` gderost, все четыре
     шага (с 07.10, 10:08: «возьми все»): та же мысль на слайд, те же элементы и расписание.
       · «Рост без стресса» — три строки по очереди: «Надо сегодня», «Драйверы роста»,
         «Сигналы к действию», у каждой номер в скобках точками — копии `DotMark.vue`,
         `DotNumber.vue` и `dotGrid.js` gderost, начертание фирстиля Ранскеил (его слово
         07.10, 10:41: «забери цифры 1-2-3 точками… это часть фирстиля ранскеил»);
       · «День делает месяц» — вчерашний день вносится, встаёт «Надо сегодня»;
       · «Берите то, что работает» — вид «Все», из трёх драйверов выбираются два, третий
         зачёркивается;
       · «Оставляйте сильное, меняйте слабое» — две строки по очереди, у первой «Видно»,
         у второй «Заменить?».
     Слова, числа и расписание — генерат `trackIntro.json` (`node tools/онбординг-трека.mjs`
     из gderost): слова показа — слова живых экранов Трека, «Надо сегодня» месяца-примера
     посчитано ядром Трека `computeMini`. Своей арифметики и своих подписей здесь нет.

     ⚠ ЧЕМ ОТЛИЧАЕТСЯ ОТ ИСТОЧНИКА, НАЗВАНО ВСЛУХ (UD-59):
       · не копия файла: `IntroSim.vue` стоит на ядре Трека и наборе драйверов всех рынков
         (около мегабайта данных); здесь показ собран теми же токенами, что показы Фокуса
         и Трека в карусели, а числа приходят готовыми из генерата;
       · во входе показ играет один раз; в карусели слайд возвращается по кругу, поэтому
         показ проигрывается заново раз в `cycle` мс;
       · барабан цифр «Надо сегодня» до внесения (`SlotNumber.vue`) заменён тем же
         перебором цифр в одной строке. Движение выключено настройкой — шаг встаёт сразу. -->
<script setup lang="ts">
// @ts-nocheck
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { Check, TriangleAlert, X } from 'lucide-vue-next'
import INTRO from '../trackIntro.json'
import { dayLabel, formatK } from '../../ultra/i18n/format.js'
import DotMark from '../../ultra/components/icons/DotMark.vue'
import DotNumber from '../../ultra/components/icons/DotNumber.vue'

type Step = 'welcome' | 'morning' | 'drivers' | 'week'
type Act = { at: number; do: string; i?: number; v?: string }

const props = defineProps<{ step: Step; cycle: number }>()

const W = INTRO.words
const PLAY = INTRO.play as Record<Step, Act[]>

// Состояние показа — как `emptyState()` и `applyAction()` входа.
const empty = () => ({ rows: 0, entered: false, drivers: [false, false, false], rated: '' as string, weak: false, wrows: 0 })
const state = reactive(empty())
function apply(a: Act) {
  if (a.do === 'row' && a.i !== undefined) state.rows = Math.max(state.rows, a.i + 1)
  else if (a.do === 'enter') state.entered = true
  else if (a.do === 'driver' && a.i !== undefined) state.drivers[a.i] = true
  else if (a.do === 'rate') state.rated = a.v ?? ''
  else if (a.do === 'weak') state.weak = true
  else if (a.do === 'wrow' && a.i !== undefined) state.wrows = Math.max(state.wrows, a.i + 1)
}

// Суммы плотно, k и млн, как во входе (слово Михаила 23.09 в gderost).
const rubK = (v: number) => `${formatK(v)} ₽`
const put = (s: string, map: Record<string, string>) => Object.entries(map).reduce((acc, [k, v]) => acc.split(`{${k}}`).join(v), s)

// Вчера читателя — подпись момента, числа — месяца-примера (D-987 gderost).
function yesterdayISO(now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const yesterdayLine = put(W.yesterday, { дата: dayLabel(yesterdayISO()) })
const enteredLine = put(W.entered, { сумма: rubK(INTRO.numbers.yesterday) })
const needText = rubK(INTRO.numbers.need)

// До внесения цифры «Надо сегодня» перебираются, после — встают (D-987 gderost).
const rolling = ref('')
let rollTimer: ReturnType<typeof setInterval> | null = null
function startRoll() {
  stopRoll()
  rollTimer = setInterval(() => {
    rolling.value = needText.replace(/\d/g, () => String(Math.floor(Math.random() * 10)))
  }, 70)
}
function stopRoll() { if (rollTimer) clearInterval(rollTimer); rollTimer = null }
const needShown = computed(() => (state.entered || !rolling.value ? needText : rolling.value))

// Драйверы: строки в порядке входа — возврат, допродажа, слабый день;
// индекс в состоянии — как `pickIdx` входа [0, 2, 1].
const picks = [
  { name: W.driverReturn, idx: 0 },
  { name: W.driverUpsell, idx: 2 },
  { name: W.driverWeekday, idx: 1 },
]
const PICKS = PLAY.drivers.filter((a) => a.do === 'driver').length
const chosen = computed(() => state.drivers.filter(Boolean).length)
const struck = (idx: number) => !state.drivers[idx] && chosen.value >= PICKS

// Расписание: проигрывается при монтировании и заново раз в `cycle` мс.
let timers: ReturnType<typeof setTimeout>[] = []
let loop: ReturnType<typeof setInterval> | null = null
const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
function play() {
  timers.forEach(clearTimeout)
  timers = []
  Object.assign(state, empty())
  if (reduced) { PLAY[props.step].forEach(apply); return }
  if (props.step === 'morning') startRoll()
  for (const a of PLAY[props.step]) {
    timers.push(setTimeout(() => {
      apply(a)
      if (a.do === 'enter') stopRoll()
    }, a.at))
  }
}
onMounted(() => {
  play()
  if (!reduced) loop = setInterval(play, props.cycle)
})
onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  if (loop) clearInterval(loop)
  stopRoll()
})
</script>

<template>
  <div class="ti" :data-anchor="`track-intro-${step}`">
    <!-- Рост без стресса: три строки по очереди, номер в скобках -->
    <ul v-if="step === 'welcome'" class="ti-rows">
      <li v-for="(r, k) in W.rows" :key="r.head" class="ti-r" :class="{ on: state.rows > k }">
        <!-- Номер точками, как в показе входа: скобки цветом линии на холсте,
             цифра синим текста на чёрном (`IntroSim.vue` gderost). -->
        <span class="ti-num" aria-hidden="true">
          <DotMark kind="bracket-left" :style="{ color: 'var(--line-on-color)' }" />
          <DotNumber :value="k + 1" :style="{ color: 'var(--action-on-black)' }" />
          <DotMark kind="bracket-right" :style="{ color: 'var(--line-on-color)' }" />
        </span>
        <span>
          <b class="ti-r-head">{{ r.head }}</b>
          <span class="ti-r-text">{{ r.text }}</span>
        </span>
      </li>
    </ul>

    <!-- День делает месяц -->
    <article v-else-if="step === 'morning'" class="ti-card gr-solid gr-rim">
      <div class="ti-row">
        <span class="ti-muted">{{ yesterdayLine }}</span>
        <span class="ti-entered" :class="{ on: state.entered }">
          <Check class="ti-ic" :stroke-width="2.5" aria-hidden="true" />{{ enteredLine }}
        </span>
      </div>
      <div class="ti-need">
        <p class="ti-muted ti-small">{{ W.need }}</p>
        <p class="ti-big gr-digit" :class="{ rolling: !state.entered }">{{ needShown }}</p>
      </div>
    </article>

    <!-- Берите то, что работает -->
    <article v-else-if="step === 'drivers'" class="ti-card gr-solid gr-rim">
      <div class="ti-sides" aria-hidden="true">
        <span v-for="(s, k) in W.sides" :key="s" class="ti-side" :class="{ on: k === 0 }">{{ s }}</span>
      </div>
      <ul class="ti-list">
        <li
          v-for="p in picks"
          :key="p.name"
          class="ti-pick"
          :class="{ chosen: state.drivers[p.idx], struck: struck(p.idx) }"
        >
          <span class="ti-mark" aria-hidden="true">
            <Check v-if="state.drivers[p.idx]" class="ti-ic-s" :stroke-width="3" />
            <X v-else-if="struck(p.idx)" class="ti-ic-s" :stroke-width="3" />
          </span>
          <span class="ti-pick-name"><span>{{ p.name }}</span></span>
        </li>
      </ul>
    </article>

    <!-- Оставляйте сильное, меняйте слабое -->
    <ul v-else class="ti-list ti-week">
      <li class="ti-wrow gr-solid gr-rim" :class="{ on: state.wrows > 0 }">
        <span class="ti-wname">{{ W.driverReturn }}</span>
        <span class="ti-badge" :class="{ on: !!state.rated }">
          <Check class="ti-ic-s" :stroke-width="3" aria-hidden="true" />{{ W.rateSeen }}
        </span>
      </li>
      <li class="ti-wrow gr-solid gr-rim" :class="{ on: state.wrows > 1 }">
        <span class="ti-wname">{{ W.driverUpsell }}</span>
        <span class="ti-badge" :class="{ on: state.weak }">
          <TriangleAlert class="ti-ic-s" :stroke-width="2.25" aria-hidden="true" />{{ W.badgeReplace }}
        </span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.ti { margin-top: 24px; }
.ti-card { border-radius: 20px; padding: 18px 16px; background: var(--surface); }
.ti-muted { color: var(--text-muted); font-size: 0.875rem; white-space: nowrap; }
.ti-small { margin: 0; font-size: 0.8125rem; }

/* Рост без стресса */
.ti-rows { list-style: none; margin: 0; padding: 0 4px; display: flex; flex-direction: column; gap: 22px; }
.ti-r { display: flex; align-items: flex-start; gap: 14px; opacity: 0; transform: translateY(8px); transition: opacity 0.5s ease, transform 0.5s ease; }
.ti-r.on { opacity: 1; transform: none; }
.ti-num { display: flex; flex: none; width: 36px; align-items: center; justify-content: center; gap: 3px; padding-top: 7px; line-height: 0; }
.ti-r-head { display: block; font-size: 1.125rem; font-weight: 700; line-height: 1.3; color: var(--text); }
.ti-r-text { display: block; margin-top: 4px; font-size: 1rem; line-height: 1.35; color: var(--text-secondary); }

/* День делает месяц */
.ti-row { display: flex; min-height: 2rem; align-items: center; justify-content: space-between; gap: 12px; }
.ti-entered {
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 0.875rem; font-weight: 600; font-variant-numeric: tabular-nums;
  color: var(--positive);
  white-space: nowrap;
  opacity: 0; transform: translateY(8px);
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.ti-entered.on { opacity: 1; transform: none; }
.ti-ic { width: 16px; height: 16px; }
.ti-need { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--line); }
.ti-big {
  margin: 2px 0 0;
  font-size: 2.5rem; font-weight: 700; line-height: 1.15; font-variant-numeric: tabular-nums;
  color: var(--text);
  transition: color 0.3s ease;
}
.ti-big.rolling { color: var(--text-muted); }

/* Берите то, что работает */
.ti-sides { display: flex; gap: 6px; }
.ti-side {
  display: flex; flex: 1; min-height: 32px; align-items: center; justify-content: center;
  border-radius: 999px; border: 1px solid var(--line);
  font-size: 0.8125rem; font-weight: 500; color: var(--text-muted);
}
.ti-side.on { border-color: transparent; background: var(--action); color: var(--action-ink); }
.ti-list { list-style: none; margin: 12px 0 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.ti-pick {
  display: flex; min-height: 52px; align-items: center; gap: 12px;
  padding: 0 14px; border-radius: 14px;
  background: var(--surface-2);
  font-size: 1rem; font-weight: 600; color: var(--text);
  transition: background-color 0.3s ease, color 0.3s ease;
}
.ti-pick.chosen { background: var(--action); color: var(--action-ink); }
.ti-pick.struck { color: var(--text-muted); }
.ti-mark {
  display: flex; flex: none; width: 20px; height: 20px; align-items: center; justify-content: center;
  border-radius: 50%; border: 1.5px solid var(--line); color: var(--text-muted);
}
.ti-pick.chosen .ti-mark { border-color: transparent; background: var(--action-ink); color: var(--action); }
.ti-ic-s { width: 14px; height: 14px; }
.ti-pick-name { flex: 1; min-width: 0; padding: 8px 0; line-height: 1.3; }
/* Зачёркивание рисуется слева направо, линия тоньше системной (`.gr-strike` gderost, D-984). */
.ti-pick-name > span { background: linear-gradient(currentColor, currentColor) no-repeat 0 55% / 0 1.5px; transition: background-size 0.5s ease; }
.ti-pick.struck .ti-pick-name > span { background-size: 100% 1.5px; }

/* Оставляйте сильное, меняйте слабое */
.ti-week { margin-top: 0; }
.ti-wrow {
  display: flex; min-height: 56px; align-items: center; justify-content: space-between; gap: 12px;
  padding: 0 14px; border-radius: 14px; background: var(--surface);
  opacity: 0; transform: translateY(8px);
  transition: opacity 0.5s ease, transform 0.5s ease;
}
.ti-wrow.on { opacity: 1; transform: none; }
.ti-wname { font-size: 0.9375rem; font-weight: 600; color: var(--text); }
.ti-badge {
  display: inline-flex; flex: none; align-items: center; gap: 4px; white-space: nowrap;
  padding: 4px 10px; border-radius: 999px;
  background: var(--surface-2); border: 1px solid var(--line);
  font-size: 0.75rem; font-weight: 600; color: var(--text);
  opacity: 0; transform: scale(0.9);
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.ti-badge.on { opacity: 1; transform: none; }

@media (prefers-reduced-motion: reduce) {
  .ti-r, .ti-entered, .ti-big, .ti-pick, .ti-pick-name > span, .ti-wrow, .ti-badge { transition: none; }
}
</style>
