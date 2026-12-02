<script setup lang="ts">
// @ts-nocheck
// Карусель Ультры — семь живых слайдов вместо девяти картинок галереи
// WOODLED (его слово 24.09: «это будут не png, а ты сделаешь отдельный vue
// с анимацией типа как сейчас в треке работает первый онбординг»).
//
// Как вход-показ Трека (`StoryOnboarding.vue` в gderost), внутри вертикальной
// карточки ленты: ярлык → заголовок набирается волной → текст следом, якоря
// под синим маркером → живой блок выходит, когда шапка набрана (`waveEnd`,
// тот же такт, что во входе, растянутый множителем `CALM`), и играет сам.
// Отыграла — лента плавно едет к следующей. Человек взял ленту пальцем,
// колесом или нажал точку — автоход встаёт до кнопки «играть». Лента дошла
// до последнего — автоход встаёт; кнопка начинает с первого.
//
// ⚠ КАРТОЧКА РАСКРЫВАЕТСЯ ОДИН РАЗ И ДАЛЬШЕ СТОИТ (UD-38, UL-07; прежде
// UD-36, UL-06, RS-30). Его слово 29.09: «когда я открываю новый экран на
// мобилке то там уже есть весь контент и он стирается и заново появляется,
// а надо чтобы карточка была пустой но с предзагрузкой чтобы когда её
// открываю сначала появился текст и потом вся остальная анимация один раз
// и далее осталась и при перемещении и переключении уже не обновлялась,
// а вот в десктоп надо сразу всё загружать потому что в отличие от айфона
// видно все слайды сразу». Что было: UD-36 держал соседнюю карточку
// заполненной — шапка набрана, показ живой, — а волна шапки играла при
// первом приезде в центр и гасила уже видимые буквы.
// Теперь так:
//   • телефон — карточка, которую ещё не открывали, пустая: рамка без
//     ярлыка, шапки и показа. Встала в центр впервые — ярлык проявляется,
//     шапка набирается, после неё выходит показ. Показ монтируется в этот
//     момент, а не заранее: его время (круг колец, стопки) иначе шло бы
//     невидимо, и человек увидел бы середину, а не начало;
//   • широкий экран (от `WIDE` px, видно несколько карточек) — лента встала
//     на экран, и раскрываются все карточки разом, сдвигом `FAN` слева
//     направо;
//   • раскрытая карточка не перерисовывается никогда: шапка стоит, показ
//     не снимается и не ставится заново — ни у края, ни при возврате,
//     ни при переезде ленты.
//
// ⚠ СПОКОЙНЫЙ ТЕМП (UD-38). Его слово 29.09: «анимацию надо сделать
// медленнее и плавнее, чтобы появилась медитативность и благородность,
// хотя например в карточке петля сигнала кажется всё ок со скоростью самой
// анимации». Волна шапки и прокрас маркера дольше (`CALM` в `wave.ts`),
// показ выходит за `BLOCK_IN`, лента переезжает скольжением `GLIDE` вместо
// рывка прокрутки браузера. Внутри показов время растянуто параметрами
// из gderost (`SLOW`, `PACE` в `slides.ts`, U-115 и U-116 там), переходы
// стопок и приборов — стилем обёртки ниже. Маршрут К3 не тронут.
//
// ⚠ ПРАВКИ ЕГО СЛОВОМ 24.09 (UL-05 п. 3, дословно в задании): «гуляет вёрстка,
// какие-то тексты выше, какие-то ниже… надо тексты сверху зафиксировать
// в одном месте + есть проблема на десктопе — переключатели слайдов находятся
// так низко, что когда переключаю, не вижу верх слайда, а слайдер мышкой
// работает резко и плохо… но размер слайдов не менять». Отсюда четыре вещи,
// размер карточки прежний (360 × 680):
//   • ярлык и заголовок у всех карточек стоят в одной точке сверху, показ
//     встаёт сразу под текстом (его вторая правка 24.09: «слайд „Играть
//     жёстче“ — внизу карточка зарезается, и нужно всё поднять выше»).
//     Шапка одной высоты по самой высокой, которая стояла тут первым
//     ходом, опускала показы на сотню пикселей и резала К6 и К3 — снята;
//   • К7 и К9 без показа сняты (UD-30) — слов посреди карточки больше нет;
//   • на широком экране стрелки по бокам центральной карточки на её
//     середине: видны вместе с верхом слайда;
//   • мышь: карточку тянут, и лента встаёт на соседнюю, а не где бросили;
//     колесо и тачпад вбок листают ровно на одну карточку за жест.
//     Пальцем на телефоне — родная прокрутка с прилипанием, как было.
//
// ⚠ ТРЕТЬЯ ПРАВКА 24.09 (UD-34): «в слайдере текст слишком прилипает
// к верху, нужно везде добавить больше воздуха» — поле карточки сверху
// 34 px вместо 20, шаги между ярлыком, заголовком, текстом и показом шире;
// Водяной знак из трёх стрелок внизу пустых карточек (та же правка) снят
// его словом 29.09 (UD-40, UL-07 §7): у К4 — «убери анимированные стрелки»,
// у К5 и К8 на его месте строка «как это работает» (`note` в `slides.ts`).
//
// ⚠ ВТОРОЙ ПАКЕТ 29.09 (UD-40, дословно — `UL-07/ЗАДАНИЕ.md` §7): у К3
// лента шагов уходит под растворение и сверху (`RouteSteps.vue`); у К8
// показ стоит ниже текста и срок задачи стоит своей плашкой; у К1 большой
// красный круг риска залит целиком; у К4 вкладки набраны шрифтом ярлыка.
//
// Блоки — копии готовых показов из шторок раздела «Ультра» (UD-17, UD-20):
// файлы в `ultra/components/ultra/` не правятся. Лишнее у колец (строка под
// прибором повторяет текст К1, плашка-дверь ведёт в шторку про парки)
// прячется стилем этой обёртки.
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { SLIDES as ULTRA_SLIDES, PACE, SLOW, type Slide } from './slides'
import { PRODUCT_PACE } from './products'
import { FLOW_ROWS, DIGEST_ROWS } from './products/data'
// UD-127: лайн ревью Фокуса — те же сообщения инженера роста, что в карточке «Лайн ревью» на `/join`.
import { TECH_SIGNALS } from '../fokus/content'
import { WAVE, CALM, waveEnd, textDelay } from './wave'
import { CONTOURS, RISK } from './ultraData'
import { SIGNALS, CHAT, BUGFIXES, TASKS } from './examples'
import { track } from '../track'
import { разметка } from '../ultra/composables/typeWave.js'
import SlideWave from './SlideWave.vue'
import RouteSteps from './RouteSteps.vue'
import ContourRings from '../ultra/components/ultra/ContourRings.vue'
import RiskDash from '../ultra/components/ultra/RiskDash.vue'
import HeroSignals from '../ultra/components/ultra/HeroSignals.vue'
import UltraFigure from '../ultra/components/ultra/UltraFigure.vue'
import TrackerChat from '../ultra/components/ultra/TrackerChat.vue'
import BugfixFeed from '../ultra/components/ultra/BugfixFeed.vue'
import TaskRow from '../ultra/components/ultra/TaskRow.vue'
import FlowRows from './products/FlowRows.vue'
import WeekRhythm from './products/WeekRhythm.vue'
import OwnerDigest from './products/OwnerDigest.vue'
import FocusPath from './products/FocusPath.vue'
import MarketTop from './products/MarketTop.vue'
import TrackIntro from './products/TrackIntro.vue'
import TrackPlan from './products/TrackPlan.vue'
import TrackShare from './products/TrackShare.vue'
// UD-153: комплектация тест-драйва — онбординг страницы «Чекап» (UL-19).
import KitRows from './products/KitRows.vue'
// UD-154: безопасность данных — слайд онбординга «Чекапа».
import LegalRows from './products/LegalRows.vue'
// UD-155: показы «Чекапа» версии 5 — полоса разбора и строки парами.
import PrepBar from './products/PrepBar.vue'
import PairRows from './products/PairRows.vue'

// Набор слайдов и подпись приходят от переключателя продуктов (UL-12, UD-51):
// Трек, Фокус или Ультра. Без пропсов — слайды Ультры, как было. Набор
// читается один раз при монтировании: переключатель ставит карусели ключ
// продукта, и смена набора — это новый экземпляр со своим состоянием и
// таймерами, а не перерисовка живой ленты.
const props = withDefaults(defineProps<{
  slides?: ReadonlyArray<Slide>
  label?: string
}>(), {
  slides: () => ULTRA_SLIDES,
  label: 'Ранскеил Ультра',
})
const SLIDES = props.slides

const N = SLIDES.length
// Широкий экран: видно несколько карточек сразу, лента раскрывается целиком.
const WIDE = 760
// Показ выходит под шапкой за столько; лента починок К6 — ещё через SECOND_MS.
const BLOCK_IN = 1200
const SECOND_MS = 3600
// Переезд на соседнюю карточку, мс; через несколько карточек — дольше,
// но не больше полутора таких переездов.
const GLIDE = 1000
// Сдвиг раскрытия соседних карточек на широком экране, мс.
const FAN = 420

// Строка «как это работает» под показом (UD-40): якоря `[[…]]` под тем же
// маркером, что в шапке, — разметкой `typeWave.js`, текст экранируется там.
const noteHtml = (t: string) => разметка(t)

const root = ref<HTMLElement | null>(null)
const scroller = ref<HTMLElement | null>(null)
const current = ref(0)
// Автоход включён с открытия: человек долистал до ленты — она играет.
const playing = ref(true)
// Лента хоть раз встала на экран: до этого ни одна карточка не раскрыта,
// иначе волна отыграла бы под сгибом, пока её никто не видит.
const seen = ref(false)
const onScreen = ref(false)
const wide = ref(false)
// Счётчик показов каждой карточки: ключ полосы прогресса под точкой.
const runs = ref<number[]>(new Array(N).fill(0))
// Раскрытие карточки (UD-38) — три ступени, каждая раз и навсегда:
// `opened` — видны ярлык и шапка; `waving` — шапка набирается волной
// (при `prefers-reduced-motion` стоит сразу); `shown` — показ смонтирован;
// `second` — у К6 вышла лента починок.
const opened = ref<boolean[]>(new Array(N).fill(false))
const waving = ref<boolean[]>(new Array(N).fill(false))
const shown = ref<boolean[]>(new Array(N).fill(false))
const second = ref<boolean[]>(new Array(N).fill(false))
// Раскрытие заведено (может ждать, пока карточка доедет).
const planned: boolean[] = new Array(N).fill(false)
// Когда кончится раскрытие карточки, по `performance.now()`: автоход
// не увозит карточку, пока она раскрывается.
const introEnd: number[] = new Array(N).fill(0)
const introTimers: number[] = []

let reduced = false
let nextTimer: number | null = null
let scrollDebounce: number | null = null
let snapTimer: number | null = null
let autoTimer: number | null = null
let wheelQuiet: number | null = null
let isAuto = false
let io: IntersectionObserver | null = null
let pokeT: number | null = null
// Скольжение ленты: пока оно идёт, прилипание выключено (`is-gliding`).
const gliding = ref(false)
let glideRaf: number | null = null

// Мышь тянет ленту: пока тянут, прилипание выключено (класс `is-dragging`).
const dragging = ref(false)
let drag: { x: number; left: number; moved: boolean; id: number; from: number } | null = null
let eatClick = false
// Колесо и тачпад вбок: одна карточка за жест. Жест кончается, когда
// события колеса молчат четверть секунды (у тачпада хвост инерции).
let wheelAcc = 0
let wheelLock = false

const slideMs = (i: number) => Math.max(0, introEnd[i] - performance.now()) + SLIDES[i].hold
const progressKey = computed(() => `${current.value}-${runs.value[current.value]}-${playing.value}`)

function clear(t: number | null) { if (t !== null) window.clearTimeout(t) }

function later(fn: () => void, ms: number) {
  const t = window.setTimeout(() => {
    const k = introTimers.indexOf(t)
    if (k >= 0) introTimers.splice(k, 1)
    fn()
  }, ms)
  introTimers.push(t)
}

/**
 * Раскрыть карточку — один раз за жизнь страницы (UD-38): через `delay`
 * (карточка ещё едет) проявляется ярлык и набирается шапка, после неё
 * выходит показ, у К6 следом — лента починок. Раскрытую не трогает.
 */
function open(i: number, delay = 0) {
  if (planned[i]) return
  planned[i] = true
  const s = SLIDES[i]
  if (reduced) {
    opened.value[i] = true
    shown.value[i] = true
    second.value[i] = true
    introEnd[i] = 0
    return
  }
  const head = waveEnd(s.title, s.text)
  introEnd[i] = performance.now() + delay + head + BLOCK_IN
  later(() => {
    opened.value[i] = true
    waving.value[i] = true
    later(() => {
      shown.value[i] = true
      if (s.block === 'team') later(() => { second.value[i] = true }, SECOND_MS)
    }, head)
  }, delay)
}

/** Широкий экран: раскрыть всю ленту, от центральной карточки к краям. */
function openAll() {
  for (let i = 0; i < N; i++) open(i, Math.abs(i - current.value) * FAN)
}

/**
 * Карточка встала в центр: раскрыть, если ещё не раскрыта, завести автоход.
 * `arrive` — сколько карточка ещё едет: раскрытие ждёт, пока она встанет.
 */
function activate(i: number, arrive = 0) {
  runs.value[i] += 1
  open(i, arrive)
  schedule()
  track('slide', { n: i + 1, id: SLIDES[i].id, set: props.label })
}

function schedule() {
  clear(nextTimer)
  nextTimer = null
  if (!playing.value || !onScreen.value) return
  nextTimer = window.setTimeout(() => {
    if (current.value < N - 1) go(current.value + 1)
    else { playing.value = false; track('carousel_end') }
  }, slideMs(current.value))
}

function stopGlide() {
  if (glideRaf !== null) window.cancelAnimationFrame(glideRaf)
  glideRaf = null
  gliding.value = false
}

/**
 * Лента скользит к карточке сама, мягко разгоняясь и мягко вставая (UD-38):
 * `scrollTo({ behavior: 'smooth' })` браузера — рывок за треть секунды, и его
 * длительность не задаётся. Прилипание на время скольжения выключено, иначе
 * оно тянуло бы ленту к ближайшей карточке на каждом кадре. Возвращает,
 * сколько длится переезд, — раскрытие карточки ждёт его конца.
 */
function scrollToSlide(i: number): number {
  const box = scroller.value
  if (!box) return 0
  const card = box.querySelectorAll<HTMLElement>('[data-slide]')[i]
  if (!card) return 0
  const max = box.scrollWidth - box.clientWidth
  const to = Math.max(0, Math.min(max, card.offsetLeft + card.offsetWidth / 2 - box.offsetWidth / 2))
  stopGlide()
  const from = box.scrollLeft
  const d = to - from
  if (Math.abs(d) < 1) return 0
  if (reduced) { box.scrollLeft = to; return 0 }
  const cards = Math.abs(d) / (card.offsetWidth + 12)
  const ms = Math.round(GLIDE * Math.min(1.5, 0.6 + 0.4 * Math.max(1, cards)))
  isAuto = true
  gliding.value = true
  clear(autoTimer)
  const t0 = performance.now()
  const frame = (now: number) => {
    const k = Math.min(1, (now - t0) / ms)
    box.scrollLeft = from + d * (0.5 - Math.cos(Math.PI * k) / 2)
    if (k < 1) { glideRaf = window.requestAnimationFrame(frame); return }
    glideRaf = null
    gliding.value = false
    // Прилипание вернулось на ту же точку; хвост событий прокрутки — не человек.
    autoTimer = window.setTimeout(() => { isAuto = false }, 160)
  }
  glideRaf = window.requestAnimationFrame(frame)
  return ms
}

function go(i: number) {
  current.value = i
  activate(i, scrollToSlide(i))
}

/** Человек взял ленту сам — автоход встаёт. */
function takeOver() {
  if (!playing.value) return
  playing.value = false
  clear(nextTimer)
}

/** Палец лёг на ленту: скольжение отдаёт её человеку. */
function onTouchStart() {
  if (glideRaf !== null) { stopGlide(); isAuto = false }
  takeOver()
}

function select(i: number) {
  takeOver()
  if (i !== current.value) go(i)
}

/** Шаг на соседнюю карточку — стрелки, колесо, отпущенная мышь. */
function step(d: number) {
  const i = Math.min(N - 1, Math.max(0, current.value + d))
  select(i)
}

function onPointerDown(e: PointerEvent) {
  if (e.pointerType !== 'mouse' || e.button !== 0 || !scroller.value) return
  takeOver()
  stopGlide()
  drag = { x: e.clientX, left: scroller.value.scrollLeft, moved: false, id: e.pointerId, from: current.value }
}

function onPointerMove(e: PointerEvent) {
  const box = scroller.value
  if (!drag || !box || e.pointerId !== drag.id) return
  const dx = e.clientX - drag.x
  if (!drag.moved) {
    if (Math.abs(dx) < 6) return
    drag.moved = true
    dragging.value = true
    clear(snapTimer)
    box.setPointerCapture(e.pointerId)
  }
  box.scrollLeft = drag.left - dx
}

function onPointerUp(e: PointerEvent) {
  const box = scroller.value
  if (!drag || !box || e.pointerId !== drag.id) return
  const d = drag
  drag = null
  if (!d.moved) return
  eatClick = true
  const dx = e.clientX - d.x
  const card = box.querySelector<HTMLElement>('[data-slide]')
  const pitch = card ? card.offsetWidth + 12 : 372
  // Дотянул на треть карточки — встаёт соседняя; дальше — сколько протянул.
  let n = Math.round(-dx / pitch)
  if (n === 0 && Math.abs(dx) > pitch / 3) n = dx < 0 ? 1 : -1
  const i = Math.min(N - 1, Math.max(0, d.from + n))
  if (i !== current.value) go(i)
  else scrollToSlide(i)
  // Прилипание возвращается, когда лента доехала.
  snapTimer = window.setTimeout(() => { dragging.value = false }, 700)
}

/** Щелчок, которым кончилось перетаскивание, карточку не выбирает. */
function onClickCapture(e: MouseEvent) {
  if (!eatClick) return
  eatClick = false
  e.stopPropagation()
  e.preventDefault()
}

function onWheel(e: WheelEvent) {
  const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0
  // Колесо вниз-вверх прокручивает страницу, лента его не трогает.
  if (!dx) return
  e.preventDefault()
  takeOver()
  clear(wheelQuiet)
  wheelQuiet = window.setTimeout(() => { wheelLock = false; wheelAcc = 0 }, 240)
  if (wheelLock) return
  wheelAcc += dx
  if (Math.abs(wheelAcc) >= 30) {
    wheelLock = true
    step(wheelAcc > 0 ? 1 : -1)
  }
}

let resizeTimer: number | null = null
function onResize() {
  clear(resizeTimer)
  resizeTimer = window.setTimeout(() => {
    wide.value = window.innerWidth >= WIDE
    if (wide.value && seen.value) openAll()
  }, 150)
}

function togglePlay() {
  if (playing.value) { takeOver(); return }
  playing.value = true
  if (current.value === N - 1) go(0)
  else schedule()
}

function onScroll() {
  // Ленту ведёт мышь или она сама едет к карточке — центр решает не прокрутка.
  if (isAuto || dragging.value) return
  clear(scrollDebounce)
  scrollDebounce = window.setTimeout(() => {
    if (isAuto || dragging.value) return
    const box = scroller.value
    if (!box) return
    const mid = box.scrollLeft + box.offsetWidth / 2
    let best = 0
    let dist = Infinity
    box.querySelectorAll<HTMLElement>('[data-slide]').forEach((c, i) => {
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid)
      if (d < dist) { dist = d; best = i }
    })
    if (best !== current.value) { current.value = best; activate(best) }
  }, 140)
}

/** Лента уже в кадре: модалка режет высокую карусель, и доля пересечения
 *  со всем блоком часто не доходит до 0.15 — показ тогда не монтируется. */
function stripInView(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  if (r.width < 8 || r.height < 8) return false
  const overlap = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0)
  return overlap > 24 || !!el.closest('.fm, [role="dialog"]')
}
function revealStrip() {
  const el = scroller.value
  if (!el || !stripInView(el)) return
  if (!seen.value) {
    seen.value = true
    if (wide.value) openAll()
    activate(current.value)
  }
  if (!onScreen.value) { onScreen.value = true; schedule() }
}
function watchStrip() {
  const el = scroller.value
  if (!el || io) return
  el.addEventListener('wheel', onWheel, { passive: false })
  // Два порога. Любое пересечение с кадром начинает набор: из-под первого
  // экрана видно, как печатается шапка. Видно больше половины — лента
  // «на экране», и только тогда идёт автоход.
  io = new IntersectionObserver((entries) => {
    const e = entries[0]
    if (!e) return
    const r = e.isIntersecting ? e.intersectionRatio : 0
    if (r > 0 && !seen.value) {
      seen.value = true
      if (wide.value) openAll()
      activate(current.value)
    }
    const was = onScreen.value
    onScreen.value = r >= 0.55 || (r > 0 && !!el.closest('.fm, [role="dialog"]'))
    if (onScreen.value && !was) schedule()
    if (!onScreen.value && was) { clear(nextTimer); nextTimer = null }
  }, { threshold: [0, 0.01, 0.15, 0.55, 1] })
  io.observe(el)
  requestAnimationFrame(() => revealStrip())
  pokeT = window.setTimeout(revealStrip, 400)
}
onMounted(() => {
  reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  wide.value = window.innerWidth >= WIDE
  window.addEventListener('resize', onResize)
  nextTick(() => watchStrip())
})

onBeforeUnmount(() => {
  io?.disconnect()
  if (pokeT !== null) window.clearTimeout(pokeT)
  window.removeEventListener('resize', onResize)
  scroller.value?.removeEventListener('wheel', onWheel)
  clear(nextTimer); clear(scrollDebounce)
  clear(snapTimer); clear(wheelQuiet); clear(resizeTimer); clear(autoTimer)
  introTimers.forEach((t) => window.clearTimeout(t))
  stopGlide()
})
</script>

<template>
  <section ref="root" class="uc" data-theme="ultra-dark" aria-roledescription="карусель" :aria-label="label">
    <div
      ref="scroller"
      class="uc-scroll"
      :class="{ 'is-dragging': dragging, 'is-gliding': gliding }"
      @scroll.passive="onScroll"
      @touchstart.passive="onTouchStart"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @click.capture="onClickCapture"
    >
      <article
        v-for="(s, i) in SLIDES"
        :key="s.id"
        data-slide
        class="uc-card"
        :class="[`uc-card--${s.block}`, { 'is-current': i === current }]"
        :data-market="s.market || undefined"
        :aria-current="i === current ? 'true' : undefined"
        @click="i !== current && select(i)"
      >
        <!-- Шапка стоит в карточке с открытия страницы, но видна только
             у раскрытой (UD-38): пустая карточка — рамка без слов. -->
        <div class="uc-head" :class="{ 'is-open': opened[i] }">
          <p
            class="font-label uc-label uppercase"
            :style="{ '--caps-track': '0.14em' }"
          ><span class="gr-caps">{{ s.label }}</span></p>
          <SlideWave
            :key="`t-${s.id}`"
            tag="h3"
            class="uc-title gr-balance"
            :text="s.title"
            :tint="s.tint"
            :step="WAVE.title * CALM.k"
            :play="waving[i]"
          />
          <SlideWave
            :key="`x-${s.id}`"
            class="uc-text gr-balance"
            :text="s.text"
            :step="WAVE.text * CALM.k"
            :delay="textDelay(s.title)"
            :play="waving[i]"
          />
        </div>

        <div class="uc-block">
          <!-- Показ монтируется, когда шапка набрана, и больше не снимается
               (UD-38): ни у края, ни при возврате, ни при переезде ленты.
               Ключа от счётчика у него нет — Vue не ставит его заново. -->
          <Transition name="uc-rise">
            <div v-if="shown[i]" class="uc-fit" :class="`uc-fit--${s.block}`">
              <ContourRings v-if="s.block === 'rings'" :data="CONTOURS" theme="ultra-dark" :slow="SLOW" />
              <RiskDash v-else-if="s.block === 'risk'" :pulse="RISK.pulse" :number="RISK.number" :figure="RISK.figure" :step="PACE.risk" />
              <HeroSignals v-else-if="s.block === 'signals'" :signals="SIGNALS" :step="PACE.signals" />
              <RouteSteps v-else-if="s.block === 'route'" />
              <UltraFigure v-else-if="s.block === 'race'" kind="modes" :slow="SLOW" />
              <template v-else-if="s.block === 'team'">
                <TrackerChat :chat="CHAT" />
                <Transition name="uc-rise">
                  <BugfixFeed v-if="second[i]" :items="BUGFIXES" :step="PACE.bugfixes" />
                </Transition>
              </template>
              <TaskRow v-else-if="s.block === 'tasks'" :tasks="TASKS" :step="PACE.tasks" />
              <!-- Показы Фокуса и Трека (UL-12, UD-51) — `products/`. -->
              <FlowRows v-else-if="s.block === 'flow'" :rows="s.flow || FLOW_ROWS" :step="PRODUCT_PACE.flow" />
              <!-- UD-127: ритм Фокуса — цифры раз в неделю, лайн ревью, разбор полётов (прежде — ритм Ультры, цифры каждый день). -->
              <WeekRhythm v-else-if="s.block === 'week'" :step="PRODUCT_PACE.week" fokus />
              <HeroSignals v-else-if="s.block === 'review'" :signals="TECH_SIGNALS" :step="PACE.signals" />
              <OwnerDigest v-else-if="s.block === 'digest'" :rows="DIGEST_ROWS" :step="PRODUCT_PACE.digest" />
              <FocusPath v-else-if="s.block === 'path'" :step="PRODUCT_PACE.path" />
              <MarketTop v-else-if="s.block === 'markets'" :step="PRODUCT_PACE.markets" />
              <TrackIntro v-else-if="s.block === 'intro' && s.intro" :step="s.intro" :cycle="PRODUCT_PACE.intro" />
              <!-- UD-135: роль драйверов в плане и месяц по ссылке — показы Трека из приложения. -->
              <TrackPlan v-else-if="s.block === 'plan'" :cycle="PRODUCT_PACE.intro" />
              <TrackShare v-else-if="s.block === 'share'" :cycle="PRODUCT_PACE.intro" />
              <KitRows v-else-if="s.block === 'kit'" :step="PRODUCT_PACE.digest" />
              <LegalRows v-else-if="s.block === 'legal'" :step="PRODUCT_PACE.digest" />
              <PrepBar v-else-if="s.block === 'prep'" :step="PRODUCT_PACE.digest" />
              <PairRows v-else-if="s.block === 'pairs' && s.rows" :rows="s.rows" :mark="s.mark || 'check'" :step="PRODUCT_PACE.digest" />
              <!-- eslint-disable-next-line vue/no-v-html -- разметка экранирует текст -->
              <p v-if="s.note" class="uc-note gr-wave gr-balance" v-html="noteHtml(s.note)" />
            </div>
          </Transition>
        </div>
      </article>
    </div>

    <!-- Стрелки на широком экране — по бокам центральной карточки, на её
         середине (UL-05 п. 3): листать, не теряя верх слайда. -->
    <button
      type="button"
      class="uc-arrow uc-arrow--prev"
      :style="{ background: 'var(--surface)', color: 'var(--text)' }"
      :disabled="current === 0"
      aria-label="Предыдущий слайд"
      @click="step(-1)"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M14.5 5.5 L8 12 L14.5 18.5" />
      </svg>
    </button>
    <button
      type="button"
      class="uc-arrow uc-arrow--next"
      :style="{ background: 'var(--surface)', color: 'var(--text)' }"
      :disabled="current === N - 1"
      aria-label="Следующий слайд"
      @click="step(1)"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M9.5 5.5 L16 12 L9.5 18.5" />
      </svg>
    </button>

    <!-- Управление — от галереи клона: точки с полосой хода у текущей
         и кнопка «играть / пауза». -->
    <div class="uc-controls">
      <div
        class="uc-dots"
        :style="{ background: 'var(--surface)' }"
      >
        <template v-for="(s, i) in SLIDES" :key="`d-${s.id}`">
          <button
            v-if="i === current"
            type="button"
            class="uc-dot uc-dot--on"
            :aria-label="`Слайд ${i + 1}: ${s.label}`"
            @click="select(i)"
          >
            <span
              :key="progressKey"
              class="uc-dot__fill"
              :style="{
                background: 'var(--action)',
                animation: playing && onScreen ? `progressFill ${slideMs(i)}ms linear forwards` : 'none',
                transform: playing && onScreen ? undefined : 'scaleX(1)',
              }"
            />
          </button>
          <button
            v-else
            type="button"
            class="uc-dot"
            :aria-label="`Слайд ${i + 1}: ${s.label}`"
            @click="select(i)"
          />
        </template>
      </div>
      <button
        type="button"
        class="uc-play"
        :style="{ background: 'var(--surface)', color: 'var(--text)' }"
        :aria-label="playing ? 'Пауза' : 'Играть'"
        @click="togglePlay"
      >
        <svg v-if="playing" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="6" y="4.5" width="4" height="15" rx="1.6" />
          <rect x="14" y="4.5" width="4" height="15" rx="1.6" />
        </svg>
        <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M8.5 5.2 c0-1.05 1.15-1.7 2.04-1.12 l9.1 5.85 c0.83 0.53 0.83 1.74 0 2.27 l-9.1 5.85 c-0.89 0.57 -2.04 -0.07 -2.04 -1.12 z" />
        </svg>
      </button>
    </div>
  </section>
</template>

<style>
/* Стили карусели не изолированы: им нужно достать до корней перенесённых
   блоков (отступы сверху и лишние элементы колец), а копии не правятся. */
.uc {
  --uc-w: min(86vw, 360px);
  --uc-h: 680px;
  /* Высота плашки маркера от низа коробки строки (UD-38, ниже у `mark`). */
  --uc-mark-h: 1.22em;
  position: relative;
  padding: 8px 0 12px;
  background: transparent;
  color: var(--text);
}
.uc-scroll {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  /* Снизу 56 и по бокам 8: у ленты overflow-x: auto, поэтому тень
     карточки (0 24px 48px -24px) режется и снизу, и с боков. Запас
     держит скругление и тень внутри ленты, точки остаются под ней. */
  padding: 28px 8px 56px;
}
.uc-scroll::-webkit-scrollbar { display: none; }
/* Мышью ленту тянут: рука над лентой, прилипание выключено, пока тянут. */
@media (hover: hover) and (pointer: fine) {
  .uc-scroll { cursor: grab; }
}
.uc-scroll.is-dragging {
  cursor: grabbing;
  scroll-snap-type: none;
  user-select: none;
}
.uc-scroll.is-dragging .uc-card { cursor: grabbing; }
/* Лента скользит сама (`scrollToSlide`): прилипание ждёт, пока она встанет. */
.uc-scroll.is-gliding { scroll-snap-type: none; }

.uc-card {
  flex: 0 0 var(--uc-w);
  height: var(--uc-h);
  scroll-snap-align: center;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  /* Сверху 34 px воздуха (UD-34): шапка не прилипает к краю карточки. */
  padding: 34px 20px 18px;
  position: relative;
  border-radius: 28px;
  background: var(--bg);
  box-shadow: inset 0 1px 0 var(--rim-glow), inset 0 0 0 1px color-mix(in srgb, var(--rim) 55%, transparent), var(--card-shadow);
  overflow: hidden;
  /* ⚠ Карточки плотные, соседние не приглушаются (его правка 24.09:
     «карточки по-прежнему прозрачные»): прозрачность карточки пропускала
     титан сквозь неё. Как в галерее App Store, все карточки в полную силу;
     центральную выделяет то, что в ней идёт набор. */
  cursor: pointer;
}
.uc-card:first-child { margin-left: calc(50% - var(--uc-w) / 2); }
/* Центральная карточка не режет свой показ: волны риска у колец выходят
   за прибор (в Ультре их режет только край экрана), поэтому у неё поля
   открыты и она стоит над соседями. */
.uc-card.is-current { overflow: visible; position: relative; z-index: 2; }
.uc-card:last-child { margin-right: calc(50% - var(--uc-w) / 2); }
.uc-card.is-current { cursor: default; }

/* Шапка своей высоты: ярлык и заголовок сверху, показ сразу под текстом.
   У нераскрытой карточки шапка стоит на месте, но не видна — карточка
   пустая, а высота показа под ней уже та, что будет (UD-38). */
.uc-head { flex: none; visibility: hidden; }
.uc-head.is-open { visibility: visible; }
.uc-head.is-open .uc-label { animation: uc-fade 0.9s ease both; }
@keyframes uc-fade { from { opacity: 0; } to { opacity: 1; } }
.uc-label {
  margin: 0 0 14px;
  font-size: 0.75rem;
  line-height: 1;
  color: var(--action-text);
}
.uc-title {
  margin: 0;
  font-size: 1.625rem;
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.02em;
  color: var(--text);
}
.uc-text {
  margin: 14px 0 0;
  font-size: 1.0625rem;
  line-height: 1.4;
  color: var(--text-secondary);
}
.uc-block {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  margin-top: 26px;
}
/* Блок встаёт сразу под текстом (его правки 24.09: «тексты сверху
   зафиксировать в одном месте», «всё поднять выше»). Прежде он вставал
   по центру свободного места и уезжал к низу карточки. */
.uc-fit {
  margin-top: 0;
  margin-bottom: auto;
}
/* Показ выходит под набранной шапкой один раз — медленно, с мягкой
   остановкой (UD-38; во входе Трека тот же приём `.gr-rise` за 0,45 с). */
.uc-rise-enter-active {
  transition: opacity 1.2s cubic-bezier(0.22, 0.61, 0.36, 1), transform 1.2s cubic-bezier(0.22, 0.61, 0.36, 1);
}
.uc-rise-enter-from { opacity: 0; transform: translateY(18px); }

/* ── Спокойный темп (UD-38) ────────────────────────────────────────────────
   Буквы шапки проявляются дольше и мягче, маркер прокрашивается дольше.
   Такт волны — `CALM` в `wave.ts`; здесь — длительность одной буквы. */
.uc .ex-печ { animation-duration: 0.7s; animation-timing-function: cubic-bezier(0.25, 0.1, 0.25, 1); }

/* ⚠ МАРКЕР БЕЗ СКРУГЛЕНИЙ И ВЫШЕ (UD-38). Его слово 29.09 со снимком
   «Рост — это команда.»: «убери полностью скругления углов и сделай чуть
   выше ту часть маркера, которая идёт выше центра строки, потому что сейчас
   визуально маркер ниже центра строки, но учти, что некоторые буквы типа
   р и у — у них кончики ниже, чем обычные буквы». Низ плашки прежний —
   0,05 em под коробкой строки, под выносными «р», «у», «д» остаётся поле;
   растёт верх: плашка 1,22 em вместо 1,1, её верх на 0,2 em над заглавными
   вместо 0,08, середина поднялась на 0,06 em — между серединой строчных
   и серединой заглавных.
   Плашка — ступень градиента на всю коробку, а не картинка высотой 1,22 em:
   картинку выше 1,1 em Chromium прижимал к краю коробки, и её низ уезжал
   вверх на треть пикселя кегля (проверено снимками на копии). Чтобы верху
   было куда расти, коробка поднята полем сверху — строку поле у строчного
   элемента не раздвигает. Стиль `.gr-wave mark` — копия gderost и здесь
   не правится; Трек этой правкой не меняется. */
.uc .gr-wave mark {
  border-radius: 0;
  padding-top: 0.12em;
  background-image: linear-gradient(
    to bottom,
    transparent calc(100% - var(--uc-mark-h)),
    color-mix(in srgb, var(--action) 26%, transparent) calc(100% - var(--uc-mark-h))
  );
  background-position: 0 0;
  background-size: 0 100%;
  animation-name: uc-mark-fill;
  animation-duration: 0.9s;
  animation-timing-function: cubic-bezier(0.45, 0, 0.2, 1);
}
@keyframes uc-mark-fill { to { background-size: 100% 100%; } }

/* Стопки (К2 сигналы, К6 починки, К8 задачи): карточка приходит сверху
   и оседает дольше и мягче. Положения и порядок переходов — те же, что
   в Треке (`.gr-stack-*` в копии `main.css`, `.hs-card` в `HeroSignals`):
   спрятанная гаснет на месте и сдвигается уже невидимой. */
.uc .gr-stack-card,
.uc .uc-fit--signals .hs-card {
  transition: transform 1.1s cubic-bezier(0.22, 0.61, 0.36, 1), opacity 1s ease;
}
.uc .gr-stack-card--hidden,
.uc .uc-fit--signals .hs-card--hidden {
  transition: opacity 0.8s ease, transform 0s linear 0.8s;
}
/* Кольца К1: заливка ядра и смена надписи в центре — вслед растянутому
   времени (`SLOW`). */
.uc .uc-fit--rings .cr-core { transition: fill 0.9s ease; }
.uc .uc-fit--rings .cr-head-enter-active,
.uc .uc-fit--rings .cr-head-leave-active { transition: opacity 0.5s ease; }
/* Риски К4: смена прибора, дни пульса и полосы точности — в 1,6 раза дольше. */
.uc .uc-fit--risk .rd-swap-enter-active,
.uc .uc-fit--risk .rd-swap-leave-active { transition: opacity 0.6s ease; }
.uc .uc-fit--risk .ps-day { animation-duration: 0.6s; animation-delay: calc(var(--i, 0) * 22ms); }
.uc .uc-fit--risk .uf-grow-y,
.uc .uc-fit--risk .uf-in { animation-duration: 8.3s; animation-delay: calc(var(--i, 0) * 0.5s); }
.uc .uc-fit--risk .uf-late,
.uc .uc-fit--risk .uf-dash { animation-duration: 8.3s; }

/* Корни перенесённых блоков стоят со своими отступами сверху (`mt-6…mt-8`):
   на странице Ультры они отделяют блок от заголовка, здесь отступ даёт
   карточка. */
.uc-fit > *:first-child { margin-top: 0 !important; }
.uc-fit--team > * + * { margin-top: 14px !important; }
/* Кольца: строка под прибором повторяет текст К1, плашка-дверь ведёт
   в шторку с примерами парков — в карусели обе спрятаны. */
.uc-fit--rings [data-anchor="ultra-contours"] > p,
.uc-fit--rings [data-anchor="ultra-contours"] > div.mt-4 { display: none; }
.uc-fit--rings [data-anchor="ultra-contours"] > .cr-stage { margin-top: 0; }
.uc-fit--signals .hs { max-width: none; }
/* К5 «Мастерплан» (UD-132, п. 6): показ ПЛАН → ЦЕЛЬ остаётся, подписи копии про Режим Гонки спрятаны — слайд о Мастерплане. */
.uc-fit--race [data-anchor] p, .uc-fit--race p { display: none; }
/* Маршрут К3 занимает всё место под текстом: лента шагов едет внутри него
   за горящим шагом (`RouteSteps.vue`). */
.uc-fit--route { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }

.uc-arrow {
  display: none;
  position: absolute;
  z-index: 3;
  /* Середина карточки: поле секции 8 + поле ленты 24 + половина карточки. */
  top: calc(32px + var(--uc-h) / 2);
  width: 52px;
  height: 52px;
  margin-top: -26px;
  border: 0;
  padding: 0;
  border-radius: 50%;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: inset 0 1px 0 var(--rim-glow), 0 6px 20px var(--scrim);
  transition: opacity 0.2s ease;
}
.uc-arrow:disabled { opacity: 0; pointer-events: none; }
/* Стрелка стоит за краем центральной карточки, на соседней, и не закрывает
   её показ. */
.uc-arrow--prev { left: calc(50% - var(--uc-w) / 2 - 60px); }
.uc-arrow--next { right: calc(50% - var(--uc-w) / 2 - 60px); }
@media (min-width: 760px) and (hover: hover) {
  .uc-arrow { display: inline-flex; }
}
/* ── Второй пакет 29.09 (UD-40) ─────────────────────────────────────────── */

/* Строка «как это работает» под показом К5 и К8 — на месте снятого знака.
   Маркер прокрашивается, когда показ уже встал. */
.uc-note {
  margin: 18px 0 0;
  font-size: 0.9375rem;
  line-height: 1.45;
  color: var(--text-secondary);
}
.uc .uc-note mark { animation-delay: 0.9s; }

/* К8: показ ниже текста — новая задача приходит в стопку сверху
   (`.gr-stack-card--hidden` стоит на 18 px выше), и с отступом 26 px
   она вставала вплотную к «заводятся сами». */
.uc-card--tasks .uc-block { margin-top: 48px; }
/* К8: срок задачи — своей плашкой рядом с плашкой драйвера. Плашка драйвера
   обведена, срок залит поверхностью: две вещи, два вида. Файл `TaskRow.vue` —
   копия gderost, поэтому вид задаёт обёртка. */
.uc .uc-fit--tasks .gr-stack-card .gr-digit {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--text);
  font-weight: 600;
  font-size: 0.75rem;
  line-height: 1.25;
}

/* К1: большой красный круг риска залит целиком. Главный круг заливки —
   последний круг холста (`ContourRings.vue`, копия gderost), у него
   прозрачность 0,95, и сквозь красное проступали кольца. Ореолы волн
   остаются прозрачными. */
.uc .uc-fit--rings .cr-core ~ circle:last-of-type { opacity: 1; }

/* К4: вкладки «Пульс прогнозов» и «Точность ±5 %» — шрифтом ярлыка
   карточки вместо моноширинного (`RiskDash.vue`, копия gderost). */
.uc .uc-fit--risk .rd-tab {
  font-family: 'Ranscale Label', 'Helvetica Neue Condensed', sans-serif;
  font-size: 0.75rem;
  letter-spacing: 0.08em;
}
.uc-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
.uc-dots {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 48px;
  padding: 0 22px;
  border-radius: 999px;
  box-shadow: inset 0 1px 0 var(--rim-glow), 0 6px 20px var(--scrim);
}
.uc-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: 0;
  padding: 0;
  background: var(--line);
  cursor: pointer;
}
.uc-dot--on {
  position: relative;
  width: 26px;
  border-radius: 4px;
  overflow: hidden;
}
.uc-dot__fill {
  position: absolute;
  inset: 0;
  transform-origin: left center;
}
.uc-play {
  width: 48px;
  height: 48px;
  border: 0;
  padding: 0;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: inset 0 1px 0 var(--rim-glow), 0 6px 20px var(--scrim);
}

@media (prefers-reduced-motion: reduce) {
  .uc-rise-enter-active { transition: none; }
  .uc-head.is-open .uc-label { animation: none; }
  .uc .ex-печ { animation-duration: 0.01s; }
  .uc .gr-wave mark { animation-duration: 0.01s; animation-delay: 0s; }
  .uc .gr-stack-card,
  .uc .uc-fit--signals .hs-card { transition: none; }
}
</style>
