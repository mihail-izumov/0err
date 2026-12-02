<!-- ⚠ КОПИЯ из gderost (`app/src/components/ultra/UltraFigure.vue`) от 29.09.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-03). -->
<script setup>
// @ts-nocheck
// ⚠ Мёртвые данные удалены 05.09 (страж круга 14). Вместе со схемами
// `ladder`, `loops`, `weight` и `score` из шаблона в сборку уезжали их
// массивы: коэффициенты дней недели, разметка месяца и — хуже всего —
// SCORE, то есть внутренний алгоритм отбора баллами со словами «балл»
// и «аномалия», которые совет снимал со страницы. Правило: удаляя
// схему, удаляй её данные в тот же прогон.

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useClock, clamp01 } from '../../composables/useClock.js'
import { WEEK_SHAPES } from '../../data/weekShape.js'
import { DOW_RU } from '../../composables/miniModel.js'

// Рисунки раздела «Ультра» — пять схем в одном месте: форма недели,
// полоса Гонки, основание с драйверами, точность по неделям, четвёртая
// функция. Три схемы из серых плашек сняты в v13 (см. ниже).
//
// Почему схемы, а не снимки экранов. Ранскеил продаёт не вид приложения:
// снимок дашборда показывает, как система выглядит, и ничего не говорит
// о том, как она работает. Схема показывает устройство — что из чего
// считается и в каком порядке, — и её можно проверить, прочитав главу рядом.
//
// ⚠ КАЖДАЯ СХЕМА ДВИЖЕТСЯ, и движение объясняет устройство раньше текста.
// Замечание Михаила: пока не прочитаешь абзац, схема непонятна, а должно быть
// наоборот — сперва движение, потом текст. Поэтому у каждой схемы есть цикл
// в несколько секунд, в котором она собирает себя в том порядке, в каком
// работает система: лесенка растёт снизу вверх, месяц заполняется день
// за днём, точность сходится неделя за неделей, сигнал идёт по кругу.
// Движение — только CSS, без библиотек; при `prefers-reduced-motion`
// схемы стоят в конечном состоянии, и это состояние — законченная картинка.
//
// Почему все в одном файле. Они делят одну сетку, одну толщину линии,
// один набор подписей и одну механику движения; разъехавшись по файлам,
// разошлись бы и по метрикам.
//
// ⚠ ЦВЕТ. Нейтральные фигуры красятся `--line`: схема стоит и на холсте,
// и на поднятом слое, и полоса цветом слоя пропадала бы на одном из фонов.
// Залитая синим фигура берёт `--action` и пишет по себе `--action-ink`;
// линия, риска и синий текст берут `--action-text` (DESIGN-STANDARD §9).
//
// Подписи внутри рисунка набраны 11 px прописными — нижняя граница.

const props = defineProps({
  kind: { type: String, required: true },
  onRaised: { type: Boolean, default: false },
  // Растяжение времени полос Гонки и драйверов: 1 — как в Треке. Карусель
  // ultra.runscale.ru задаёт своё, медленнее (U-116). Кадр покоя при
  // `prefers-reduced-motion` от него не зависит.
  slow: { type: Number, default: 1 },
})

const box = computed(() => (props.onRaised ? 'var(--surface-2)' : 'var(--surface)'))

// ── Форма недели: два режима ────────────────────────────────────────────────
//
// ⚠ ПЕРЕСОБРАНО 31.08 (третья просьба Михаила). Прежде здесь стоял один ряд
// из восьми чипов, и Автоформа выглядела восьмым пресетом — картинка
// не показывала главного: в Треке веса ставит человек, в Ультре их считает
// система и обновляет каждый день, и отсюда точность прогноза.
//
// Теперь два режима переключателем. «Форма руками» — отраслевые формы Трека
// и своя, точки на вершинах столбцов, статус «допущение». «Форма по цифрам» —
// форма, посчитанная по данным: отрасли исчезают, столбцы перетекают,
// статус меняется на «посчитано» и появляется строка обновления.
// Режимы сменяются сами, пока человек не тронул переключатель.
//
// Формы берутся из `data/weekShape.js` — те же, что человек выбирает
// у себя в Треке. Числа Автоформы и «своей» — иллюстрация: они обязаны
// быть не похожи ни на один живой ряд.
const SHAPE_MAX = 2.0
// ⚠ Обе константы ниже ЖИВЫЕ — их удаление 05.09 уронило схему формы недели
// и вместе с ней всю страницу. Правило после этого: удаляя данные схемы,
// проверяй ссылки не только в шаблоне, но и в вычисляемых.
//
// `AUTO_COEF` — иллюстрация посчитанной формы, ряд заведомо не похож ни на один
// живой (страж круга 14 проверил значение за значением).
const AUTO_COEF = [0.8, 0.78, 0.86, 0.94, 1.12, 1.5, 1.0]
const TAKT_IDS = ['games', 'restaurant', 'services', 'retail', 'neutral']
const TAKT = [
  ...TAKT_IDS.map((id) => {
    const s = WEEK_SHAPES.find((w) => w.id === id)
    return {
      id: s.id,
      chip: s.name.split(',')[0].replace('Ровная неделя', 'Ровная'),
      coef: s.coef,
    }
  }),
  { id: 'user', chip: 'Своя', coef: [0.9, 0.7, 1.0, 1.3, 0.85, 1.55, 1.2] },
]
const shapeMode = ref('takt')   // 'takt' | 'auto'
const taktIdx = ref(0)
const shapeTouched = ref(false)
let shapeTimer = null

function pickMode(m) {
  shapeMode.value = m
  shapeTouched.value = true
  if (shapeTimer) { clearInterval(shapeTimer); shapeTimer = null }
}
function pickTakt(i) {
  taktIdx.value = i
  shapeMode.value = 'takt'
  shapeTouched.value = true
  if (shapeTimer) { clearInterval(shapeTimer); shapeTimer = null }
}
onMounted(() => {
  if (props.kind !== 'weekshape') return
  const reduce = typeof window !== 'undefined'
    && window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) return
  // Цикл показа: три отрасли подряд, потом Автоформа — и заново.
  let step = 0
  shapeTimer = setInterval(() => {
    if (shapeTouched.value) return
    step = (step + 1) % 4
    if (step === 3) { shapeMode.value = 'auto' } else {
      shapeMode.value = 'takt'
      taktIdx.value = step % TAKT.length
    }
  }, 2200)
})
onBeforeUnmount(() => { if (shapeTimer) clearInterval(shapeTimer) })

const isAuto = computed(() => shapeMode.value === 'auto')
const shapeCoef = computed(() => (isAuto.value ? AUTO_COEF : TAKT[taktIdx.value].coef))
const shapeBars = computed(() => shapeCoef.value.map((c, i) => {
  const scale = Math.max(0.06, Math.min(1, c / SHAPE_MAX))
  return { i, d: DOW_RU[i], scale, top: 90 - scale * 82, weekend: i >= 5 }
}))

// ── Полосы Гонки и драйверов — язык ячеек прибора (U-101) ──────────────────
// ⚠ ПЕРЕСОБРАНЫ ПО ПРИБОРУ ПЕРВОГО ЭКРАНА (его слово 09.09: «держи главную
// анимацию как референс по точности, смыслам и визуалу»). Прежде обе полосы
// шли CSS-циклами со своими задержками: план — маленький серый квадрат, хвост —
// десять синих кубиков, и что есть что, не читалось; две строки текста в SVG
// шириной 300 обрезались на полуслове, подписи ПЛАН и ЦЕЛЬ у драйверов
// налезали друг на друга. Теперь обе полосы — ряд из двадцати четырёх ячеек
// с просветами, как ячейки полосы энергии; заливка ползёт внутри ячейки
// (правило U-92), всё считается от непрерывного времени `T` (правило U-94,
// `useClock`), текст стоит под схемой в HTML и переносится, подписи разведены
// по разным строкам.
const CELLS = 24
const CELL_GAP = 3
const CELL_W = (300 - CELL_GAP * (CELLS - 1)) / CELLS
const CELL_Y = 22
const CELL_H = 22
const cellX = (i) => i * (CELL_W + CELL_GAP)
const FIG_CYCLE = 6400
const FIG_FADE = 500                     // конец цикла — всё гаснет и начинается заново
const clock = (props.kind === 'modes' || props.kind === 'drivers') ? useClock(FIG_CYCLE - FIG_FADE - 1) : null
const tf = computed(() => (clock ? (clock.still.value ? clock.T.value : clock.T.value / props.slow) % FIG_CYCLE : FIG_CYCLE - FIG_FADE - 1))
const figFade = computed(() => (tf.value > FIG_CYCLE - FIG_FADE ? 1 - (tf.value - (FIG_CYCLE - FIG_FADE)) / FIG_FADE : 1))
// Доля заливки ячейки i при прогрессе p (в ячейках): целые — 1, текущая — дробь.
const cellFill = (p, i) => clamp01(p - i)
// Линейный ход от a до b за отрезок времени [t0, t0 + dur].
const ramp = (x, t0, dur, a, b) => a + (b - a) * clamp01((x - t0) / dur)

// Гонка: план — первые 16 ячеек, заполняются быстро и целиком; хвост до цели —
// восемь ячеек, синим, по одной «по рублю». Это и есть «бейтесь за каждый
// рубль» движением.
const MODES_PLAN = 16
const modesProgress = computed(() => {
  const x = tf.value
  if (x < 900) return ramp(x, 0, 900, 0, MODES_PLAN)
  return ramp(x, 1100, 3400, MODES_PLAN, CELLS)
})
// Хвост до цели — от жёлтого к красному по ячейкам (U-103, его вопрос):
// та же шкала, что у полосы энергии на первом экране, — жёлтый значит
// энергию, красная зона — предел. Гонка и есть ход к пределу.
const heat = (i) => Math.round(((i - MODES_PLAN) / (CELLS - MODES_PLAN - 1)) * 100)
const modesCells = computed(() => Array.from({ length: CELLS }, (_, i) => ({
  i,
  x: cellX(i),
  f: cellFill(modesProgress.value, i),
  plan: i < MODES_PLAN,
  fill: i < MODES_PLAN ? 'var(--text-muted)' : `color-mix(in srgb, var(--negative) ${heat(i)}%, var(--accent))`,
})))
const modesLate = computed(() => ramp(tf.value, 4600, 500, 0, 1))

// Драйверы: база — 16 ячеек, драйверы — четыре синих по одному, план —
// риска на их конце, дыра — две пунктирные ячейки, цель — правый край.
const DRV_BASE = 16
const DRV_N = 4
const DRV_HOLE = 2
const DRV_PLAN_CELL = DRV_BASE + DRV_N           // 20
const drvProgress = computed(() => {
  const x = tf.value
  if (x < 800) return ramp(x, 0, 800, 0, DRV_BASE)
  return ramp(x, 1000, 1800, DRV_BASE, DRV_PLAN_CELL)
})
const drvCells = computed(() => Array.from({ length: CELLS }, (_, i) => {
  const kind = i < DRV_BASE ? 'base' : (i < DRV_PLAN_CELL ? 'drv' : (i < DRV_PLAN_CELL + DRV_HOLE ? 'hole' : 'empty'))
  return { i, x: cellX(i), kind, f: kind === 'base' || kind === 'drv' ? cellFill(drvProgress.value, i) : 0 }
}))
const drvPlanX = computed(() => cellX(DRV_PLAN_CELL) - CELL_GAP / 2)
const drvMarker = computed(() => ramp(tf.value, 2900, 350, 0, 1))
const drvHole = computed(() => ramp(tf.value, 3300, 400, 0, 1))
const drvLate = computed(() => ramp(tf.value, 3900, 500, 0, 1))

// ── Схема «утро» снята в v13 (U-13, круг 16): ряд серых плашек с ярлыками
// конвейера читался обломками интерфейса. Данные удалены вместе с ней —
// правило этого файла (С-128). Подпись и порядок утра — docs/МЕТОД-Ультры.md.

// ── Точность по неделям месяца ──────────────────────────────────────────────
// Числа — свойство метода, а не данные клиента: они говорят, насколько
// точен расчёт, и ничего не сообщают о выручке. Срез назван в подписи.
// Срез 02.09.2026, после закрытия августа (`risk/RISKI-глубоко.md` контура
// данных). Прежний ряд 20,8 · 9,6 · 4,5 · 1,7 снят срезом 28.08 и устарел:
// третья неделя переехала за цель ±5%, и держать на витрине число, которое
// система больше не подтверждает, нельзя. Меняются данные — правится и текст
// вопроса «Почему в первую неделю месяца прогноз грубый» в `ultra.js`.
const ACCURACY = [
  { span: '1–7', v: 19.7 },
  { span: '8–14', v: 11.4 },
  { span: '15–21', v: 5.9 },
  { span: '22–31', v: 1.5 },
]
const ACC_BASE = 88
const ACC_K = 3.4
const ACC_GOAL_Y = ACC_BASE - 5 * ACC_K
// Подпись значения стоит над столбцом, но никогда ниже линии цели:
// у коротких столбцов она налезала на пунктир.
const accLabelY = (v) => Math.min(ACC_BASE - v * ACC_K - 6, ACC_GOAL_Y - 8)

// ── КРУГ СИГНАЛА — ПЕТЛЯ РАБОТЫ СИСТЕМЫ ─────────────────────────────────────
//
// ⚠ ВЕРНУТ 07.09 (U-58, слово Михаила): «дашборд с петлёй куда-то пропал,
// это плохо. вот её и надо поставить на главную, потому что если и говорить
// о системе Ранскеил, то он в таких непрерывных петлях». Схема родилась
// 31.08 (D-453) кольцом вместо строки плашек и была снята разбором v13
// вместе с «утром» и «разбором» под общим «ок, режь» (U-13) — совет судил
// по скриншотам прежнюю форму, «крестик из серых плашек», а не пересобранное
// кольцо. Возвращается показом ПЕРВОГО разворота: тема «Система Ранскеил»
// именно про непрерывность.
//
// Пять узлов на кольце, по кольцу бежит точка и зажигает узлы по очереди.
// Кольцо и есть возврат проверки в данные — отдельная стрелка ему не нужна.
const RING_CX = 150
const RING_CY = 86
const RING_R = 60
// Между действием и проверкой стоит отклик людей — оценка, отметка,
// комментарий: это то, что отличает «чувствовать» от «считать».
// ⚠ Узел называется «ПРОВЕРКА»: слово «замер» запрещено на экране (ГОЛОС.md).
const SIGNAL = ['СИГНАЛ', 'ДЕЙСТВИЕ', 'ОТКЛИК', 'ПРОВЕРКА', 'ДАННЫЕ'].map((name, i) => {
  const a = ((-90 + i * 72) * Math.PI) / 180
  return {
    i,
    name,
    x: Math.round((RING_CX + Math.cos(a) * RING_R) * 10) / 10,
    y: Math.round((RING_CY + Math.sin(a) * RING_R) * 10) / 10,
  }
})

// ── Схема «разбор» остаётся снятой (U-13).

// ── Четвёртая функция ───────────────────────────────────────────────────────
// Три функции у компании есть всегда, четвёртая появляется. Плитка роста
// приходит последней и синей: движение говорит то же, что фраза Павла,
// только раньше, чем её прочитают.
const FUNCTIONS = ['ФИНАНСЫ', 'ПРОДАЖИ', 'ОПЕРАЦИИ', 'РОСТ']
</script>

<template>
  <div class="uf mt-6 rounded-[20px] p-5" :style="{ background: box }">
    <!-- ЛЕСЕНКА: полосы растут снизу вверх, сперва факт, последней цель. -->
    <!-- ⚠ Схемы `ladder`, `loops`, `weight` и `score` удалены 05.09 (С-128).
         Ни одна из них не вызывалась со страницы, но все четыре уезжали
         в боевую сборку вместе с текстом внутри себя. Именно в таком
         непроверяемом слое страж круга 13 нашёл утечку коэффициентов
         действующего клиента (D-527): текст схем не судился тринадцать
         кругов, потому что генерат читаемой страницы его не печатает. -->
    <div v-if="kind === 'weekshape'">
      <!-- Два режима. Левый — то, что человек делает сам в Треке; правый —
           то, что делает система в Ультре. Разница читается переключателем
           раньше любого текста. -->
      <div
        class="flex rounded-full p-1"
        :style="{ background: onRaised ? 'var(--surface)' : 'var(--surface-2)' }"
        role="group"
      >
        <button
          v-for="m in [{ id: 'takt', name: 'Форма руками' }, { id: 'auto', name: 'Форма по цифрам' }]"
          :key="m.id"
          type="button"
          class="font-label h-9 flex-1 whitespace-nowrap rounded-full text-[0.75rem] uppercase transition-colors duration-300"
          :style="shapeMode === m.id
            ? { background: 'var(--action)', color: 'var(--action-ink)', '--caps-track': '0.1em' }
            : { color: 'var(--text-muted)', '--caps-track': '0.1em' }"
          :aria-pressed="shapeMode === m.id"
          @click="pickMode(m.id)"
        ><span class="gr-caps">{{ m.name }}</span></button>
      </div>

      <!-- Отрасли — только в левом режиме: это выбор человека. В правом
           на их месте строка обновления, и место не схлопывается. -->
      <div class="mt-3 min-h-[2rem]">
        <div v-if="!isAuto" class="-mx-1 flex flex-wrap gap-1.5 px-1">
          <button
            v-for="(s, i) in TAKT"
            :key="s.id"
            type="button"
            class="font-label h-8 whitespace-nowrap rounded-full px-3 text-[0.6875rem] uppercase transition-colors duration-200"
            :style="i === taktIdx
              ? { background: 'var(--line)', color: 'var(--text)', '--caps-track': '0.08em' }
              : { background: onRaised ? 'var(--surface)' : 'var(--surface-2)', color: 'var(--text-muted)', '--caps-track': '0.08em' }"
            :aria-pressed="i === taktIdx"
            @click="pickTakt(i)"
          ><span class="gr-caps">{{ s.chip }}</span></button>
        </div>
        <p v-else class="flex items-center gap-2 text-[0.8125rem] leading-snug" :style="{ color: 'var(--action-text)' }">
          <span class="uf-pulse inline-block h-2 w-2 shrink-0 rounded-full" :style="{ background: 'var(--action-text)' }"></span>
          Пересчитано по дням бизнеса. Обновляется каждый день.
        </p>
      </div>

      <svg viewBox="0 0 300 118" class="mt-4 w-full" role="img"
        :aria-label="isAuto ? 'Форма недели, посчитанная по данным' : 'Форма недели, выбранная вручную'">
        <line x1="4" y1="90" x2="296" y2="90" stroke="var(--line)" stroke-width="1" />
        <line x1="4" y1="49" x2="296" y2="49" stroke="var(--line)" stroke-width="1" stroke-dasharray="2 3" />
        <text x="296" y="45" font-size="9" text-anchor="end" fill="var(--text-muted)">= 1,0</text>
        <g v-for="b in shapeBars" :key="b.i">
          <rect
            class="uf-shape"
            :x="b.i * 42 + 4" y="8" width="30" height="82" rx="5"
            :fill="isAuto ? 'var(--action)' : 'var(--line)'"
            :style="{ transform: `scaleY(${b.scale})` }"
          />
          <!-- Точки на вершинах — в левом режиме: их тянут пальцем. -->
          <circle
            v-if="!isAuto"
            :cx="b.i * 42 + 19" :cy="b.top" r="4.5"
            fill="var(--text)" stroke="var(--surface)" stroke-width="2"
          />
          <text
            :x="b.i * 42 + 19" y="106" font-size="11" text-anchor="middle"
            letter-spacing="0.06em" fill="var(--text-muted)"
          >{{ b.d }}</text>
        </g>
      </svg>

      <!-- Статус — теми же словами, что в окне формы недели: допущение
           или посчитано. Это и есть разница между Треком и Ультрой. -->
      <div class="mt-3 flex items-center gap-3">
        <span
          class="font-label shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.6875rem] uppercase transition-colors duration-300"
          :style="isAuto
            ? { background: 'var(--action)', color: 'var(--action-ink)', '--caps-track': '0.08em' }
            : { background: onRaised ? 'var(--surface)' : 'var(--surface-2)', color: 'var(--text-muted)', '--caps-track': '0.08em' }"
        ><span class="gr-caps">{{ isAuto ? 'посчитано' : 'допущение' }}</span></span>
        <p class="text-[0.8125rem] leading-snug text-[var(--text-secondary)]">
          {{ isAuto ? 'Прогноз стоит на прошедших днях.' : 'Прогноз стоит на выбранной форме.' }}
        </p>
      </div>
    </div>

    <!-- ГОНКА: план заполняется первым и целиком, хвост до цели набирается
         по ячейке синим — ячейки те же, что на приборе первого экрана. -->
    <div v-else-if="kind === 'modes'">
      <svg viewBox="0 0 300 52" class="w-full" role="img"
        aria-label="План закрывается целиком, а хвост до цели набирается по дням"
        :style="{ opacity: figFade }">
        <text x="0" y="12" class="uf-mono" font-size="9" fill="var(--text-muted)">ПЛАН</text>
        <text x="300" y="12" class="uf-mono" font-size="9" text-anchor="end" fill="var(--negative)">ЦЕЛЬ</text>
        <g v-for="c in modesCells" :key="c.i">
          <rect :x="c.x" :y="CELL_Y" :width="CELL_W" :height="CELL_H" rx="4" fill="none" stroke="var(--line)" stroke-width="1" />
          <rect
            v-if="c.f > 0"
            :x="c.x" :y="CELL_Y" :width="CELL_W * c.f" :height="CELL_H" rx="4"
            :fill="c.fill"
          />
        </g>
      </svg>
      <p class="mt-4 text-[0.8125rem] leading-snug text-[var(--text-secondary)]">
        Стабильный рост держит план. Режим Гонки бьётся за каждый рубль до цели.
      </p>
      <p class="mt-1.5 text-[0.8125rem] leading-snug" :style="{ color: 'var(--action-text)', opacity: modesLate }">
        Разрыв между ними назван деньгами и разложен по дням.
      </p>
    </div>

    <!-- ДРАЙВЕРЫ: база заполняется первой, драйверы прирастают по одному,
         на их конце встаёт риска плана, дыра — пунктиром, цель — правый край.
         Подписи разведены: ПЛАН внизу, ЦЕЛЬ и ДРАЙВЕРЫ сверху. -->
    <div v-else-if="kind === 'drivers'">
      <svg viewBox="0 0 300 66" class="w-full" role="img"
        aria-label="План складывается из базы и драйверов; остаток — дыра"
        :style="{ opacity: figFade }">
        <text x="0" y="12" class="uf-mono" font-size="9" fill="var(--text-muted)">БАЗА</text>
        <text :x="cellX(DRV_BASE)" y="12" class="uf-mono" font-size="9" fill="var(--action-text)">ДРАЙВЕРЫ</text>
        <text x="300" y="12" class="uf-mono" font-size="9" text-anchor="end" fill="var(--text-muted)">ЦЕЛЬ</text>
        <g v-for="c in drvCells" :key="c.i">
          <rect
            :x="c.x" :y="CELL_Y" :width="CELL_W" :height="CELL_H" rx="4" fill="none"
            :stroke="c.kind === 'hole' ? 'var(--text-muted)' : 'var(--line)'"
            :stroke-width="c.kind === 'hole' ? 1.5 : 1"
            :stroke-dasharray="c.kind === 'hole' ? '2.5 2.5' : ''"
            :opacity="c.kind === 'hole' ? drvHole : 1"
          />
          <rect
            v-if="c.f > 0"
            :x="c.x" :y="CELL_Y" :width="CELL_W * c.f" :height="CELL_H" rx="4"
            :fill="c.kind === 'base' ? 'var(--text-muted)' : 'var(--action)'"
          />
        </g>
        <line :x1="drvPlanX" :y1="CELL_Y - 4" :x2="drvPlanX" :y2="CELL_Y + CELL_H + 4" stroke="var(--text)" stroke-width="1.5" :opacity="drvMarker" />
        <text :x="drvPlanX" :y="CELL_Y + CELL_H + 16" class="uf-mono" font-size="9" text-anchor="middle" fill="var(--text)" :opacity="drvMarker">ПЛАН</text>
      </svg>
      <p class="mt-3 text-[0.8125rem] leading-snug text-[var(--text-secondary)]">
        План = база × сезон × драйверы.
      </p>
      <p class="mt-1.5 text-[0.8125rem] leading-snug text-[var(--text-muted)]" :style="{ opacity: drvLate }">
        Пунктир — дыра: рост, не объяснённый ничем из запущенного.
      </p>
    </div>

    <!-- ТОЧНОСТЬ: столбцы вырастают слева направо и убывают — расчёт
         сходится к последней неделе; пунктир цели прочерчивается следом. -->
    <svg v-else-if="kind === 'accuracy'" viewBox="0 0 300 136" class="w-full" role="img"
      aria-label="Ошибка прогноза по ходу месяца: чем ближе к концу, тем точнее">
      <line x1="0" :y1="ACC_BASE" x2="300" :y2="ACC_BASE" stroke="var(--line)" stroke-width="1" />
      <line
        class="uf-dash"
        x1="0" :y1="ACC_GOAL_Y" x2="300" :y2="ACC_GOAL_Y"
        stroke="var(--action-text)" stroke-width="1" stroke-dasharray="3 3"
      />
      <text class="uf-late" x="298" :y="ACC_GOAL_Y - 22" font-size="11" text-anchor="end" fill="var(--action-text)">цель ±5%</text>
      <g v-for="(a, i) in ACCURACY" :key="a.span">
        <rect
          class="uf-grow-y"
          :x="i * 74 + 8" :y="ACC_BASE - a.v * ACC_K" width="46" :height="a.v * ACC_K" rx="5"
          fill="var(--line)"
          :style="{ '--i': i }"
        />
        <text
          class="uf-in"
          :x="i * 74 + 31" :y="accLabelY(a.v)" font-size="12" text-anchor="middle"
          font-weight="700" fill="var(--text)"
          :style="{ '--i': i }"
        >{{ String(a.v).replace('.', ',') }}%</text>
        <text
          :x="i * 74 + 31" y="105" font-size="11" text-anchor="middle" fill="var(--text-muted)"
        >{{ a.span }}</text>
      </g>
      <text x="8" y="128" font-size="11" fill="var(--text-muted)">закрытые дни месяца</text>
    </svg>

    <!-- КРУГ СИГНАЛА: точка бежит по кольцу и зажигает узлы по очереди.
         Кольцо и есть возврат проверки в данные (U-58). -->
    <svg v-else-if="kind === 'signal'" viewBox="0 0 300 172" class="w-full" role="img"
      aria-label="Круг сигнала: данные, сигнал, действие, отклик команды, проверка результата">
      <circle
        :cx="RING_CX" :cy="RING_CY" :r="RING_R"
        fill="none" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 3"
      />
      <g class="uf-orbit" :style="{ transformOrigin: `${RING_CX}px ${RING_CY}px` }">
        <circle :cx="RING_CX" :cy="RING_CY - RING_R" r="5" fill="var(--action-text)" />
      </g>
      <g v-for="n in SIGNAL" :key="n.name" class="uf-node" :style="{ '--i': n.i }">
        <rect
          :x="n.x - 38" :y="n.y - 12" width="76" height="24" rx="8"
          fill="var(--line)"
        />
        <rect
          class="uf-node-lit"
          :x="n.x - 38" :y="n.y - 12" width="76" height="24" rx="8"
          fill="var(--action)"
          :style="{ '--i': n.i }"
        />
        <text
          :x="n.x" :y="n.y + 4" font-size="10" text-anchor="middle" letter-spacing="0.06em"
          fill="var(--text)"
        >{{ n.name }}</text>
      </g>
      <text :x="RING_CX" :y="RING_CY + 4" font-size="12" font-weight="700" text-anchor="middle" letter-spacing="0.1em" fill="var(--text)">КРУГ</text>
    </svg>

    <!-- ЧЕТВЁРТАЯ ФУНКЦИЯ: три плитки стоят, четвёртая приходит последней. -->
    <svg v-else-if="kind === 'function'" viewBox="0 0 300 96" class="w-full" role="img"
      aria-label="Четыре функции компании: финансы, продажи, операции, рост">
      <g v-for="(f, i) in FUNCTIONS" :key="f" :class="i === 3 ? 'uf-arrive' : ''">
        <rect
          :x="i * 76" y="8" width="68" height="44" rx="10"
          :fill="i === 3 ? 'var(--action)' : 'var(--line)'"
        />
        <text
          :x="i * 76 + 34" y="34" font-size="10" text-anchor="middle" letter-spacing="0.08em"
          :fill="i === 3 ? 'var(--action-ink)' : 'var(--text)'"
        >{{ f }}</text>
      </g>
      <text x="0" y="78" font-size="11" fill="var(--text-secondary)">
        У каждой — свои цифры, свой ритм и свой ответственный.
      </text>
    </svg>
  </div>
</template>

<style scoped>
/* Движение схем. Все циклы — CSS, без библиотек и без таймеров.
   Конечное состояние каждой схемы — законченная картинка, поэтому при
   выключенном движении (prefers-reduced-motion) она просто стоит собранной. */

.uf-grow-x,
.uf-grow-y,
.uf-shape {
  transform-box: fill-box;
}
.uf-grow-x { transform-origin: left center; animation: uf-grow-x 5.2s ease-out infinite; animation-delay: calc(var(--i, 0) * 0.28s); }
.uf-grow-y { transform-origin: center bottom; animation: uf-grow-y 5.2s ease-out infinite; animation-delay: calc(var(--i, 0) * 0.32s); }
.uf-shape  { transform-origin: center bottom; transition: transform 0.7s cubic-bezier(0.32, 0.72, 0, 1); }

.uf-in   { animation: uf-in 5.2s ease-out infinite; animation-delay: calc(var(--i, 0) * 0.32s); }
.uf-late { animation: uf-late 5.2s ease-out infinite; }
.uf-dash { stroke-dashoffset: 0; animation: uf-dash 5.2s linear infinite; }

/* Месяц: клетка зажигается в свой день и держится до конца цикла. */
.uf-day  { animation: uf-day 6.4s linear infinite; animation-delay: calc(var(--i, 0) * 0.14s); }
.uf-week { animation: uf-week 6.4s linear infinite; animation-delay: calc(var(--i, 0) * 0.14s + 0.05s); }
.uf-month { animation: uf-month 6.4s linear infinite; }

/* Точка обновления Автоформы: форма пересчитывается, а не стоит. */
.uf-pulse { animation: uf-pulse 1.8s ease-in-out infinite; }
@keyframes uf-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }

/* Подписи полос — моно заглавными, как статусы прибора (U-101). */
.uf-mono { font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace; font-weight: 600; }

/* Четвёртая функция приходит последней. */
.uf-arrive { transform-box: fill-box; transform-origin: center; animation: uf-arrive 5.2s ease-out infinite; }

@keyframes uf-grow-x { 0% { transform: scaleX(0); } 14% { transform: scaleX(1); } 88% { transform: scaleX(1); } 100% { transform: scaleX(0); } }
@keyframes uf-grow-y { 0% { transform: scaleY(0); } 14% { transform: scaleY(1); } 88% { transform: scaleY(1); } 100% { transform: scaleY(0); } }
@keyframes uf-in     { 0% { opacity: 0; } 12% { opacity: 1; } 88% { opacity: 1; } 100% { opacity: 0; } }
@keyframes uf-late   { 0% { opacity: 0; } 40% { opacity: 0; } 52% { opacity: 1; } 90% { opacity: 1; } 100% { opacity: 0; } }
@keyframes uf-dash   { 0% { opacity: 0; } 45% { opacity: 0; } 60% { opacity: 1; } 92% { opacity: 1; } 100% { opacity: 0; } }

@keyframes uf-day   { 0% { fill: var(--line); } 1% { fill: var(--action-text); } 78% { fill: var(--action-text); } 80% { fill: var(--line); } 100% { fill: var(--line); } }
@keyframes uf-week  { 0% { stroke: var(--line); } 1% { stroke: var(--text); } 78% { stroke: var(--text); } 80% { stroke: var(--line); } 100% { stroke: var(--line); } }
@keyframes uf-month { 0% { fill: var(--line); } 64% { fill: var(--line); } 66% { fill: var(--action-text); } 92% { fill: var(--action-text); } 94% { fill: var(--line); } 100% { fill: var(--line); } }

/* Круг сигнала: точка бежит по кольцу, узлы зажигаются ей вслед (U-58). */
.uf-orbit { animation: uf-orbit 6s linear infinite; }
.uf-node-lit { opacity: 0; animation: uf-node 6s linear infinite; animation-delay: calc(var(--i, 0) * 1.2s); }
@keyframes uf-orbit { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes uf-node  { 0% { opacity: 0; } 2% { opacity: 1; } 22% { opacity: 1; } 30% { opacity: 0; } 100% { opacity: 0; } }
.uf-node text { transition: fill 0.2s; }

@keyframes uf-arrive { 0% { opacity: 0; transform: translateY(14px); } 40% { opacity: 0; transform: translateY(14px); } 56% { opacity: 1; transform: translateY(0); } 92% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(14px); } }


@media (prefers-reduced-motion: reduce) {
  .uf *,
  .uf-grow-x, .uf-grow-y, .uf-in, .uf-late, .uf-dash,
  .uf-day, .uf-week, .uf-month, .uf-orbit, .uf-node-lit, .uf-arrive, .uf-pulse {
    animation: none !important;
    opacity: 1;
    transform: none;
  }
  .uf-node-lit { opacity: 0; }
  .uf-shape { transition: none; }
}
</style>
