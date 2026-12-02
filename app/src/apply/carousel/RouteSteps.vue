<script setup lang="ts">
// @ts-nocheck
// Маршрут сигнала для слайда К3 «ПЕТЛЯ СИГНАЛА».
//
// Перенос шторки из gderost `app/src/components/ultra/RouteCard.vue` (U-86,
// U-101): список «точка — линия слева — карточка» и такт девять секунд,
// в котором шаги загораются по очереди, стили `.rc-*` один в один.
// Расхождения с оригиналом, названные вслух (UD-20):
//   • файл не копия: в карусели нужна только сама лента шагов, без карточки
//     с кнопкой-плюсом и без шторки — дверь в шторку на слайде не нужна,
//     слайд сам и есть показ;
//   • кегли на ступень меньше (шаг 0,875 rem, текст 0,75 rem): лента стоит
//     в карточке карусели под заголовком и текстом слайда, а не в шторке
//     на весь экран;
//   • заголовок шторки «Сначала алерт. Потом проверка. Потом команда.»
//     и строка «Сигнал — команда к действию.» сняты: слайд говорит своим
//     заголовком «Команда к действию.»;
//   • слова шагов — `ROUTE` в `ultraData.ts` с правками, названными там;
//   • ⚠ ЛЕНТА ЕДЕТ ЗА ГОРЯЩИМ ШАГОМ (его правка 24.09: «слайд „Команда
//     к действию“ перегружен и внизу не умещается, предлагаю добавить
//     градиент снизу поверх и сдвигать по мере анимации весь блок, чтобы
//     в центре всегда было то, что главное в анимации на момент»). Лента
//     стоит в окне на всё место под текстом слайда; шаг загорается по такту
//     оригинала (каждые 2,25 с из девяти), и лента плавно встаёт так, чтобы
//     он был посередине окна. Снизу поверх — растворение в цвет карточки,
//     чтобы обрез низа читался уходом, а не срезом;
//   • ⚠ И СВЕРХУ ТОЖЕ (UD-40, его слово 29.09: «алерт зарезается сверху,
//     когда карточки начинают ниже увеличиться — исправь»). Когда лента
//     уехала вверх за третьим шагом с сигналом, «Алерт» резался краем окна
//     прямо под текстом слайда. Сверху встаёт такое же растворение, пока
//     лента сдвинута, и уходит, когда она вернулась к первому шагу.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { tight } from '../ultra/i18n/typography.js'
import { ROUTE } from './ultraData'

// Такт шага — как `animation-delay: calc(var(--i) * 2.25s)` ниже.
const STEP_MS = 2250
const win = ref<HTMLElement | null>(null)
const list = ref<HTMLElement | null>(null)
const shift = ref(0)
let timer: number | null = null
let t0 = 0

function follow() {
  const w = win.value
  const l = list.value
  if (!w || !l) return
  const n = ROUTE.steps.length
  const i = Math.floor(((performance.now() - t0) / STEP_MS) % n)
  const li = l.children[i] as HTMLElement | undefined
  if (!li) return
  // Запас снизу — под растворение: последний шаг встаёт над ним.
  const room = w.clientHeight
  const maxShift = Math.max(0, l.scrollHeight + 40 - room)
  const want = li.offsetTop + li.offsetHeight / 2 - room / 2
  shift.value = Math.min(maxShift, Math.max(0, want))
}

onMounted(() => {
  t0 = performance.now()
  follow()
  // Проверка чаще такта: смена шага ловится за пятую часть секунды.
  timer = window.setInterval(follow, 200)
})
onBeforeUnmount(() => { if (timer !== null) window.clearInterval(timer) })

// Тон шага — тон кольца по порядку, результат приглушён (как в оригинале).
const TONES = ['var(--action-text)', 'var(--positive)', 'var(--warning)', 'var(--text-muted)']
</script>

<template>
  <div ref="win" class="rs-win">
  <ol ref="list" class="rc-route" data-anchor="ultra-lp-route" :style="{ transform: `translateY(${-shift}px)` }">
    <li v-for="(s, i) in ROUTE.steps" :key="s.head" :style="{ '--i': i, '--tone': TONES[i] }">
      <span class="rc-dot" />
      <div class="rc-card rounded-[14px] px-3 py-1.5" :style="{ background: 'var(--surface)' }">
        <p class="text-[0.875rem] font-bold leading-snug text-[var(--text)]">{{ s.head }}</p>
        <p class="mt-0.5 text-[0.75rem] leading-[1.25] text-[var(--text-secondary)]">{{ tight(s.text) }}</p>
        <div
          v-if="s.signal"
          class="rc-signal mt-1.5 rounded-[10px] px-2.5 py-1.5"
          :style="{ background: 'var(--surface-2)' }"
        >
          <p
            class="font-label text-[0.625rem] uppercase"
            :style="{ color: 'var(--text-muted)', '--caps-track': '0.1em' }"
          ><span class="gr-caps">{{ s.signal.from }}</span></p>
          <p class="mt-1 text-[0.75rem] leading-snug text-[var(--text)]">{{ tight(s.signal.body) }}</p>
        </div>
      </div>
    </li>
  </ol>
  <span class="rs-fade" aria-hidden="true" />
  <span class="rs-fade rs-fade--top" :class="{ 'is-on': shift > 0 }" aria-hidden="true" />
  </div>
</template>

<style scoped>
/* Окно ленты — всё место под текстом слайда; лента едет внутри. */
.rs-win {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
}
.rs-win .rc-route {
  transition: transform 0.7s cubic-bezier(0.4, 0, 0.2, 1);
  will-change: transform;
}
/* Растворение снизу поверх ленты — в цвет карточки. */
.rs-fade {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 72px;
  background: linear-gradient(to bottom, transparent, var(--bg));
  pointer-events: none;
}
/* Сверху — то же растворение, пока лента сдвинута вверх. */
.rs-fade--top {
  top: 0;
  bottom: auto;
  height: 56px;
  background: linear-gradient(to top, transparent, var(--bg));
  opacity: 0;
  transition: opacity 0.7s cubic-bezier(0.4, 0, 0.2, 1);
}
.rs-fade--top.is-on { opacity: 1; }
@media (prefers-reduced-motion: reduce) {
  .rs-win .rc-route { transition: none; }
  .rs-fade--top { transition: none; }
}

/* Стили маршрута — из `RouteCard.vue` один в один; точка 22 px вместо 26. */
.rc-route { list-style: none; margin: 0; padding: 0; }
.rc-route li {
  display: grid;
  grid-template-columns: 22px 1fr;
  gap: 10px;
  position: relative;
  padding-bottom: 6px;
}
.rc-route li:not(:last-child)::before {
  content: '';
  position: absolute;
  left: 10px;
  top: 22px;
  bottom: 0;
  width: 2px;
  background: var(--line);
}
.rc-dot {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 3px solid var(--tone);
  background: var(--surface);
  display: block;
  z-index: 1;
  animation: rc-dot 9s linear infinite;
  animation-delay: calc(var(--i, 0) * 2.25s);
}
@keyframes rc-dot {
  0%, 1% { background: var(--surface); }
  4%, 25% { background: var(--tone); }
  29%, 100% { background: var(--surface); }
}
.rc-card { animation: rc-card 9s linear infinite; animation-delay: calc(var(--i, 0) * 2.25s); }
@keyframes rc-card {
  0%, 1% { transform: translateY(0); }
  4%, 25% { transform: translateY(-2px); }
  29%, 100% { transform: translateY(0); }
}
.rc-signal { animation: rc-signal 9s linear infinite; }
@keyframes rc-signal {
  0%, 50% { opacity: 0.25; transform: translateY(4px); }
  56%, 96% { opacity: 1; transform: translateY(0); }
  100% { opacity: 0.25; transform: translateY(4px); }
}
@media (prefers-reduced-motion: reduce) {
  .rc-dot, .rc-card, .rc-signal { animation: none; }
  .rc-dot { background: var(--tone); }
  .rc-signal { opacity: 1; transform: none; }
}
</style>
