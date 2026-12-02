<!-- ⚠ КОПИЯ из gderost (`app/src/components/ultra/ContourRings.vue`) от 29.09.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-03). -->
<script setup>
// @ts-nocheck
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import BottomSheet from '../BottomSheet.vue'
import { tight } from '../../i18n/typography.js'

// Три контура Ранскеила — показ первого разворота «Ультры» (U-68, 08.09).
//
// Заменяет круг сигнала (U-58): пять узлов со стрелками и подпись мелким
// текстом Михаил назвал шумом, а саму бегущую точку — «очень хрупко, а должно
// выглядеть мощно и надёжно». Сегменты идут один за другим, как индикатор
// на приборах Garmin и Suunto.
//
// ⚠ ХОД СТАЛ НЕПРЕРЫВНЫМ (U-92, его правка 08.09): «сегменты нужно чтобы
// заливались быстрее, но не дискретно сегментами, а заливкой внутри
// сегментов — быстрее и плавнее». Прежде сегмент вспыхивал целиком раз
// в 430 мс; теперь заливка ползёт внутри сегмента от деления к делению,
// и круг закрывается за 3,2 с вместо 5,2. Той же правкой сняты четыре
// рывка цикла — смена контура, уход красной заливки, смена имени в центре
// и возврат к чекапам: каждый стык теперь идёт затуханием, а не подменой
// кадра. Заливка риска больше не режется рамкой картинки: SVG отдаёт
// `overflow: visible`, и волны уходят за края экрана, как он просил.
// Между центром и внутренней дорожкой оставлен просвет в четыре единицы —
// жёлтые сегменты сливались с жёлтым центром (его пункт 1).
//
// ЧТО ПОКАЗАНО. Три контура идут ОДНОВРЕМЕННО, каждый своим тактом (U-94;
// до того — по очереди, и паузы между ними он назвал паузами). Перед сбоем
// два сегмента чекапов идут приглушённым красным — риск считается ЗАРАНЕЕ,
// а не объявляется по факту (его правка). На сбое круг заливается целиком,
// и из центра расходятся волны — приём взят с экрана SOS у Apple по его же
// ссылке. Дальше сигнал, заливка втягивается в ядро, работа идёт как шла.
// Алгоритм и его довод — в разделе «Состояние показа» ниже.
//
// Это ответ на его вопрос «зачем это всё крутится»: контуры крутятся, чтобы
// риск был назван до конца месяца.
//
// ⚠ ЦВЕТ ОПОЗНАЁТ ОБЪЕКТ, А НЕ СОСТОЯНИЕ — отступление от §7 стандарта,
// названо решением U-68. Приём Apple Watch: имя контура звучит в тексте тем
// же цветом, что кольцо. Красный из ряда изъят и отдан риску.
//
// ⚠ ИМЯ И ТАКТ — НАД КОЛЬЦАМИ (его правка): в центре строка «между
// разборами» не помещалась внутрь внутреннего кольца, а на сбое центр всё
// равно закрывается заливкой. Шрифт — `font-brand` и `font-label`, то есть
// Univers Bold Condensed и Univers Condensed: «тонкий и высокий компактный».
//
// ⚠ ЗАЗОРЫ МЕЖДУ СЕГМЕНТАМИ СТОЯТ НА КРУПНЫХ ДЕЛЕНИЯХ (его правка,
// «точность вежливость королей»). Для этого зазор задаётся в ГРАДУСАХ,
// а не в пикселях длины дуги: у колец разный радиус, и одинаковая длина
// давала разный угол. Плюс сегмент сдвинут на половину зазора, иначе
// просвет прижимался к делению слева, а не садился на него.
//
// При `prefers-reduced-motion` движения нет: стоит кадр конца первого круга
// чекапов — внешнее кольцо почти замкнуто, два других на своих долях.

const props = defineProps({
  data: { type: Object, required: true },
  // Набор токенов раздела — шторка уезжает в body и холст сама не получает.
  theme: { type: String, default: '' },
  // Растяжение времени показа: 1 — как в Треке, 1,6 — всё идёт в 1,6 раза
  // медленнее, весь цикл целиком. Раздел «Ультра» его не передаёт; карусель
  // ultra.runscale.ru, где кольца стоят копией, задаёт своё (U-116).
  slow: { type: Number, default: 1 },
})

// ── Геометрия ───────────────────────────────────────────────────────────────
const CX = 150
const CY = 150
// Толщина дорожки: плотно, как у Apple. Радиусы дают зазор 3 px между ними.
const W = 20
const RADII = [118, 95, 72]
// Свободный круг внутри последней дорожки. Внутренний край дорожки —
// 72 − 10 = 62; центр на четыре единицы меньше, чтобы между ним и жёлтыми
// сегментами оставался просвет холста (U-92, его пункт 1: «жёлтые лепестки
// сливаются с жёлтым центром»). Просвет на единицу шире зазора между
// дорожками (3), иначе читался бы их продолжением, а не границей центра.
const CORE_R = 58
// Сегментов ровно столько, сколько крупных делений по краю.
const SEGS = 12
// Зазор задан в ГРАДУСАХ, а не в длине дуги: у дорожек разный радиус,
// и одинаковая длина давала бы разный угол.
const GAP_DEG = 3
// Сегмент, на котором работа встаёт и поднимается риск.
const BREAK_AT = 7
const WARN_FROM = BREAK_AT - 2

const TONE = {
  blue: 'var(--action-text)',
  green: 'var(--positive)',
  amber: 'var(--warning)',
}
const colorOf = (i) => TONE[props.data.rings[i]?.tone] || 'var(--action-text)'

// Цвета слов в строке под показом: те же три тона плюс красный у риска.
// Красный в ряду контуров не участвует — он изъят из него и отдан риску
// (U-68), поэтому и в тексте он значит ровно одно.
const TINT = { ...TONE, alarm: 'var(--negative)' }

// Раскраска строки по словарю `leadTint` — карта «слово → тон». Строка
// в данных остаётся целой: проверки голоса, тест и генерат читают фразу,
// а не набор кусков.
const leadParts = computed(() => {
  const text = tight(props.data.lead)
  const tint = props.data.leadTint || {}
  const keys = Object.keys(tint)
  if (!keys.length) return [{ t: text }]
  return text
    .split(new RegExp(`(${keys.join('|')})`, 'g'))
    .filter(Boolean)
    .map((t) => ({ t, tone: tint[t] }))
})

const len = (r) => 2 * Math.PI * r
const step = (r) => len(r) / SEGS
const gapLen = (r) => (len(r) * GAP_DEG) / 360

// Деления по внешнему краю — гребёнка прибора (его п. 9 и п. 3 второго
// круга, образец `ferrari-luce-interior-14.jpg`: мелкая частая насечка,
// каждая пятая длиннее, крупная — на границе сегмента). Двести сорок меток
// через 1,5°: мелкие тонкие и короткие, средние каждая пятая, крупные каждая
// двадцатая. Первый заход (120 через 3°) он назвал «не сделал» — насечка
// была вдвое реже образца.
const TICKS = Array.from({ length: 240 }, (_, i) => {
  const a = ((i * 1.5) - 90) * Math.PI / 180
  const rank = i % 20 === 0 ? 2 : (i % 5 === 0 ? 1 : 0)
  const outer = 140
  const inner = rank === 2 ? 131 : (rank === 1 ? 135 : 137.8)
  return {
    i,
    x1: CX + outer * Math.cos(a),
    y1: CY + outer * Math.sin(a),
    x2: CX + inner * Math.cos(a),
    y2: CY + inner * Math.sin(a),
    rank,
  }
})

// ── Состояние показа ────────────────────────────────────────────────────────
// ⚠ ТРИ КОНТУРА ИДУТ ОДНОВРЕМЕННО (U-94, его правка 08.09: «сделай так,
// чтобы чекапы, разборы и задачи шли одновременно, но придумай алгоритм,
// чтобы логика была более-менее правдивая к нашему случаю… пусть всё будет
// непрерывно без пауз»). Прежний показ вёл контуры ПО ОЧЕРЕДИ: активен один,
// замкнулся — пауза — следующий; это он и назвал паузами.
//
// Вопрос картинки: что крутится в Ультре каждый день и откуда берётся сигнал.
//
// АЛГОРИТМ — такты из данных контура, время сжато: один «день» = DAY мс.
//   · Чекапы (внешнее кольцо) — сегмент в день, круг за 12 дней. ×7/нед.
//   · Разборы (среднее) — сегмент раз в 3,5 дня, круг в 3,5 раза дольше.
//     ×2/нед. Заливка ползёт непрерывно: сегмент замкнулся — разбор прошёл.
//   · Задачи (внутреннее) — идут тем же тактом, что разборы, отставая на
//     TASK_LAG: задача рождается на разборе и закрывается до следующего —
//     «→ результат». ⚠ До U-97 задачи шли всплеском 700 мс внутри промежутка
//     875 мс и стояли 17 % кадров — Михаил увидел это как «дискретно».
//     Отставание оставлено смыслом, стоп снят.
//   · Кольца не останавливаются: круг замкнулся — прежний круг гаснет
//     за LAP_FADE, поверх него уже идёт новый. Под красной заливкой кольца
//     продолжают идти и к её уходу успевают сдвинуться — мир не ждёт сигнала.
//   · Риск рождается из чекапа, как в жизни: на одном круге чекапов два
//     сегмента идут приглушённо-красным (риск считается заранее), седьмой
//     встаёт красным целиком — в тот же кадр заливка идёт из центра.
//     Дальше «РИСК ПЛАНА» → «СИГНАЛЫ» → заливка втягивается в ядро
//     и перекрашивается в синий (U-93) → работа как шла.
//   · Цикл — 36 дней (9 с), кратен кругу чекапов; сбой на 19-м дне
//     (19 mod 12 = 7 — седьмой сегмент круга). Первый взгляд длится две
//     секунды, а сюжет ради которого всё крутится — риск и сигнал — раньше
//     приходил на одиннадцатой; теперь на пятой (U-97).
//
// ⚠ ЦЕНТР — ИТОГ, КОЛЬЦА — РАБОТА (U-97, его слово «делай»). Прежний центр
// называл контуры по таймеру-фокусу (моя выдумка из U-94): при трёх
// одновременных контурах «активного» нет, и имя, меняющееся без связи
// с кольцами, читалось «дашборд грузится». Теперь центр говорит про месяц:
// «МЕСЯЦ · по плану» → «РИСК ПЛАНА · прогноз < план» → «СИГНАЛЫ · → команде»
// → снова «МЕСЯЦ · по плану». В работе центр нейтральный, чуть светлее
// холста; красный и синий приходят в него событием. Контуры называет строка
// под кольцами цветом и ряд плашек-статусов под прибором. Довод: строка
// под кольцами уже говорит «месяц идёт по плану» — центр, говорящий то же,
// делает картинку и подпись одним утверждением.
const DAY = 250                       // мс на один день
const LAP_DAYS = SEGS                 // круг чекапов — 12 дней
const REVIEW_DAYS = 3.5               // разбор раз в 3,5 дня — ×2/нед.
const REVIEW_MS = REVIEW_DAYS * DAY
const TASK_LAG = 120                  // задачи отстают от разборов на столько
const LAP_FADE = 420                  // прежний круг гаснет столько

// Цикл — 36 дней: три круга чекапов. Сбой на 19-м дне: 19 mod 12 = 7,
// то есть ровно на седьмом сегменте второго круга (BREAK_AT), а цикл
// замыкается на границе круга (36 mod 12 = 0).
const CYCLE_DAYS = 36
const CYCLE = CYCLE_DAYS * DAY
const BREAK_DAY = 19
const WARN_DAY = BREAK_DAY - 2
const LAP_END_DAY = BREAK_DAY - BREAK_AT + LAP_DAYS   // конец круга со сбоем
const T_BREAK = BREAK_DAY * DAY
const RISK_IN = 700
const RISK_HOLD = 1800
const FLOOD_IN = 760                  // втягивание заливки в ядро
const SIGNAL = 1500                   // сигнал держится столько, втягивание внутри
const T_RISK = T_BREAK + RISK_IN
const T_SIGNAL = T_RISK + RISK_HOLD
const T_WORK = T_SIGNAL + SIGNAL      // 8 750 — до конца цикла работа
// Радиус полной заливки и доля ядра от него: втягивание кончается на ядре.
// Полная заливка кончается на внешнем крае кольца чекапов (118 + 10):
// над кольцами стоит полоса энергии, и красный за неё не заходит (U-100,
// его п. 2). Ореолы волн тоже режутся этим радиусом.
const FLOOD_R = RADII[0] + W / 2
const CORE_SHARE = CORE_R / FLOOD_R
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const clamp01 = (v) => Math.min(1, Math.max(0, v))

const T = ref(0)            // мс от старта показа, непрерывно
let raf = null
let tStart = 0
let still = false

// Положение в цикле и фаза риска — всё считается от времени, состояния нет.
const tc = computed(() => T.value % CYCLE)
const phase = computed(() => {
  const x = tc.value
  if (x >= T_BREAK && x < T_RISK) return 'risk-in'
  if (x >= T_RISK && x < T_SIGNAL) return 'risk'
  if (x >= T_SIGNAL && x < T_WORK) return 'signal'
  return 'work'
})
// Радиус заливки долей от полного и доля красного в ней.
const wave = computed(() => {
  const x = tc.value
  if (phase.value === 'risk-in') return (x - T_BREAK) / RISK_IN
  if (phase.value === 'risk') return 1
  if (phase.value === 'signal') return 1 - easeInOut(clamp01((x - T_SIGNAL) / FLOOD_IN)) * (1 - CORE_SHARE)
  return 0
})
const flood = computed(() => (phase.value === 'signal'
  ? 1 - easeInOut(clamp01((tc.value - T_SIGNAL) / FLOOD_IN))
  : 1))
const alarmed = computed(() => phase.value !== 'work')

// Центр: месяц → риск плана → сигналы → месяц.
const head = computed(() => {
  if (phase.value === 'risk' || phase.value === 'risk-in') return props.data.alarm
  if (phase.value === 'signal') return props.data.signal
  return props.data.month
})
// Ядро в работе нейтральное, чуть светлее холста; красный и синий приходят
// событием. Чернила: на нейтральном — основные, на цветном — тёмные (все
// цвета события светлые).
const coreFill = computed(() => {
  if (phase.value === 'risk' || phase.value === 'risk-in') return 'var(--negative)'
  if (phase.value === 'signal') return 'var(--action-text)'
  return 'var(--surface-2)'
})
const coreInk = computed(() => (phase.value === 'work' ? 'var(--text)' : 'var(--accent-ink)'))

// ── Плашка-статус (образец — MODE: DRY на панели Ferrari Luce, его п. 2):
// моно, заглавные, тонкая обводка и слабая заливка тоном чернил.
//
// ⚠ ЗНАКИ → < × РИСУЮТСЯ ГЕОМЕТРИЕЙ, А НЕ ШРИФТОМ (U-100). Три круга подряд
// знак-текстом не удавалось поставить в рост строки и по её середине:
// в моно-шрифте у стрелки и «меньше» свои метрики, `dominant-baseline`
// на `tspan` WebKit держит нестрого, и знак уезжал вниз и мельчал. Его
// правило: повторяется правка — меняется место, а не сила приёма. Теперь
// текст плашки режется на части, знак — `path` высотой в прописную букву,
// центр знака — на середине строки; шрифт к нему отношения не имеет.
const PILL_FONT = 8.5
const PILL_CHAR = PILL_FONT * 0.62      // знак моно ≈ 0,62 кегля
const PILL_CAP = PILL_FONT * 0.72       // высота прописной
const PILL_PAD = 7
const PILL_H = 14
const PILL_GAP = 2                      // между частями
const SIGN = /([→<×])/
const SIGN_W = { '→': PILL_CAP * 1.15, '<': PILL_CAP * 0.7, '×': PILL_CAP * 0.85 }
function pillLayout(text) {
  const parts = text.split(SIGN).filter(Boolean).map((s) => {
    const sign = SIGN.test(s)
    return { s: sign ? s : s.trim(), sign, w: sign ? SIGN_W[s] : s.trim().length * PILL_CHAR }
  }).filter((p) => p.w > 0)
  const inner = parts.reduce((w, p) => w + p.w, 0) + PILL_GAP * (parts.length - 1) * 2
  const width = Math.round(inner + PILL_PAD * 2)
  let x = -inner / 2
  const items = parts.map((p) => {
    const item = { ...p, x }
    x += p.w + PILL_GAP * 2
    return item
  })
  return { width, items }
}
// Контур знака в коробке шириной w и высотой PILL_CAP с центром в (0, 0).
function signPath(s, w) {
  const h = PILL_CAP
  const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2
  if (s === '→') return `M ${x0} 0 H ${x1} M ${x1 - h * 0.42} ${y0 + h * 0.12} L ${x1} 0 L ${x1 - h * 0.42} ${y1 - h * 0.12}`
  if (s === '<') return `M ${x1} ${y0 + h * 0.1} L ${x0} 0 L ${x1} ${y1 - h * 0.1}`
  return `M ${x0} ${y0} L ${x1} ${y1} M ${x1} ${y0} L ${x0} ${y1}`
}
const headPill = computed(() => pillLayout(head.value.tact))
const PILL_Y = CY + 5                  // верх плашки; строка сбита к имени (его п. 3)
const PILL_CY = PILL_Y + PILL_H / 2

// ── Ход каждого кольца: прогресс 0…12 дробный и возраст круга для затухания.
function ringState(i) {
  const t = T.value
  const day = t / DAY
  if (i === 0) {
    // Чекапы: сегмент в день. На дне сбоя седьмой сегмент встаёт целиком
    // в тот же кадр, что и заливка (U-93 — паузы между ними нет).
    const cd = day % CYCLE_DAYS
    let p = day % LAP_DAYS
    if (cd >= BREAK_DAY && cd < BREAK_DAY + 1) p = BREAK_AT + 1
    const lapStart = Math.floor(day / LAP_DAYS) * LAP_DAYS * DAY
    return { p, fade: t >= LAP_DAYS * DAY ? t - lapStart : Infinity }
  }
  // Разборы — непрерывно, сегмент за 3,5 дня; задачи — тем же ходом
  // с отставанием TASK_LAG (U-97: непрерывно вместо всплеска со стопом).
  const tt = i === 1 ? t : Math.max(0, t - TASK_LAG)
  const p = (tt / REVIEW_MS) % SEGS
  const lapMs = REVIEW_MS * SEGS
  const lapStart = Math.floor(tt / lapMs) * lapMs
  return { p, fade: tt >= lapMs ? tt - lapStart : Infinity }
}

// Красные сегменты чекапов — только в круге со сбоем: два предупреждения
// и сам разрыв; держатся до конца круга, затем гаснут вместе с ним.
function warnLevel(i, s) {
  if (i !== 0) return 0
  const cd = (T.value / DAY) % CYCLE_DAYS
  if (cd < WARN_DAY || cd >= LAP_END_DAY) return 0
  if (s === BREAK_AT && cd >= BREAK_DAY) return 2
  if (s >= WARN_FROM && s < BREAK_AT) return 1
  return 0
}

function segAttrs(r, s, f = 1) {
  // Сегмент начинается на полшага зазора ПОСЛЕ деления и кончается за
  // полшага ДО следующего: тогда просвет садится на деление серединой,
  // а не прижимается к нему боком. Знак смещения отрицательный —
  // `stroke-dashoffset` сдвигает узор против направления рисования.
  // `f` — доля сегмента, залитая к этому кадру: заливка ползёт внутри
  // сегмента от деления к делению (U-92).
  const g = gapLen(r)
  const vis = (step(r) - g) * f
  return {
    'stroke-dasharray': `${vis} ${len(r) - vis}`,
    'stroke-dashoffset': -(s * step(r)) - g / 2,
  }
}
// Полный круг из двенадцати сегментов одним узором — для гаснущего круга.
function lapAttrs(r) {
  const g = gapLen(r)
  return { 'stroke-dasharray': `${step(r) - g} ${g}`, 'stroke-dashoffset': -g / 2 }
}

// Что рисовать по каждому кольцу в этом кадре. Приглушения нет (U-97):
// все три контура идут в полный цвет, «активного» среди них не бывает.
const rings = computed(() => props.data.rings.map((ring, i) => {
  const { p, fade } = ringState(i)
  const full = Math.min(SEGS, Math.floor(p + 1e-6))
  const segs = Array.from({ length: full }, (_, s) => ({ s, f: 1 }))
  const rest = p - full
  if (full < SEGS && rest > 0.001) segs.push({ s: full, f: rest })
  return {
    i,
    r: RADII[i],
    color: colorOf(i),
    name: ring.name,
    tact: ring.tact,
    segs: segs.map(({ s, f }) => {
      const w = warnLevel(i, s)
      return { s, f, color: w ? 'var(--negative)' : colorOf(i), opacity: w === 1 ? 0.5 : 1 }
    }),
    // Прежний круг гаснет, пока новый начинается поверх.
    lapFade: fade < LAP_FADE ? 1 - fade / LAP_FADE : 0,
  }
}))

// ── Полоса энергии над прибором (его п. 10, затем п. 1 второго круга: «убери
// „энергия роста“, анимацию переделай как нажатие педали газа — то больше,
// то меньше, то максимум; сегменты длиннее, видно, какие заполнены, какие
// пустые — один в один как `ferrari-luce-дуга-крупно.png`»). Образец: длинные
// плашки с закруглёнными концами по окружности, заполненные — светлые с тёмной
// обводкой, пустые — тёмные с серой; голова заполнения обведена синим.
// Жёлтый образца не берётся: в этом приложении жёлтый значит долг (D-654).
// Подписи и числа у полосы нет: число без статуса на витрине запрещено.
const ENERGY_N = 12               // было 16: по два сегмента с краёв снято (его п. 4)
const ENERGY_R = 154
const ENERGY_W = 7
const ENERGY_SPAN = 150           // короче полуокружности — сегменты длиннее
const ENERGY_GAP_DEG = 5          // свободный просвет между ячейками (его п. 4)
const ENERGY_RED_FROM = ENERGY_N - 4   // дошли до последних четырёх — всё красное
const energyAngles = (() => {
  const from = 180 + (180 - ENERGY_SPAN) / 2
  return { from, to: from + ENERGY_SPAN, span: ENERGY_SPAN / ENERGY_N }
})()
const arcPath = (a0, a1, r) => {
  const pt = (a) => [CX + r * Math.cos(a * Math.PI / 180), CY + r * Math.sin(a * Math.PI / 180)]
  const [x0, y0] = pt(a0)
  const [x1, y1] = pt(a1)
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`
}
const ENERGY_SEGS = Array.from({ length: ENERGY_N }, (_, i) => {
  const { from, span } = energyAngles
  return { i, d: arcPath(from + i * span + ENERGY_GAP_DEG / 2, from + (i + 1) * span - ENERGY_GAP_DEG / 2, ENERGY_R) }
})
// Серая обводка вокруг всей полосы — объединяет ячейки в один прибор
// (его п. 4). Дорожка идёт ровно по крайним ячейкам: её круглый торец
// шире торца ячейки на две единицы, и этого довольно; прежний вынос
// на полтора градуса плюс торец отставал от ячеек заметно (U-100, его п. 1).
const ENERGY_TRACK = arcPath(energyAngles.from + ENERGY_GAP_DEG / 2, energyAngles.to - ENERGY_GAP_DEG / 2, ENERGY_R)
const ENERGY_TRACK_W = ENERGY_W + 2 + 4
// ⚠ ПОЛОСА ИДЁТ ПО СМЫСЛУ ЦИКЛА (U-100, его п. 4: «проверь синхронизацию…
// они как будто живут своей жизнью… если нужна — сделай по своему
// усмотрению»). Нужна: две независимые анимации на одном приборе читаются
// двумя приборами. Теперь полоса рассказывает ту же историю, что кольца:
// в работе энергия ходит в средней-верхней зоне, как педаль газа; на риске
// падает почти до нуля — прогноз ушёл от плана; на сигнале уходит в пол
// до красной зоны — команда догоняет план; с новым циклом сходит с красной
// зоны обратно в рабочую. Красная зона — последние четыре ячейки, его
// слово: это предел, а не беда.
const lerp = (a, b, k) => a + (b - a) * k
function pedalAt(x) {
  const s = x / 1000
  const wave = 0.62 + 0.18 * Math.sin(2 * Math.PI * s / 4.1) + 0.1 * Math.sin(2 * Math.PI * s / 1.7 + 0.8)
  // начало цикла: сход с красной зоны в рабочую за 1,4 с
  if (x < 1400) return lerp(1, wave, easeInOut(x / 1400))
  if (x < T_BREAK) return wave
  // сбой и риск: падение за 650 мс, дальше почти пусто с лёгкой дрожью
  const low = 0.12 + 0.03 * Math.sin(2 * Math.PI * s / 0.9)
  if (x < T_BREAK + 650) return lerp(wave, low, easeInOut((x - T_BREAK) / 650))
  if (x < T_SIGNAL) return low
  // сигнал: газ в пол за 700 мс — до красной зоны, и держим до конца цикла
  if (x < T_SIGNAL + 700) return lerp(low, 1, easeInOut((x - T_SIGNAL) / 700))
  return 1
}
const pedal = computed(() => clamp01(pedalAt(tc.value)))
const energyLit = computed(() => Math.round(pedal.value * ENERGY_N))
// Заливка жёлтая его словом (п. 4) — в «Ультре» жёлтый на этой полосе значит
// энергию; дошли до последних четырёх ячеек — все заполненные краснеют.
function energySeg(i) {
  const lit = energyLit.value
  if (i >= lit) return { fill: 'var(--surface)', rim: 'var(--line)' }
  const hot = lit > ENERGY_RED_FROM
  return { fill: hot ? 'var(--negative)' : 'var(--accent)', rim: 'var(--bg)' }
}

function frame(now) {
  T.value = (now - tStart) / props.slow
  raf = window.requestAnimationFrame(frame)
}

onMounted(() => {
  still = typeof window !== 'undefined'
    && window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (still) { T.value = LAP_DAYS * DAY - 1; return }
  tStart = window.performance.now()
  raf = window.requestAnimationFrame(frame)
})
onBeforeUnmount(() => { if (raf) window.cancelAnimationFrame(raf) })

// ── Шторка ──────────────────────────────────────────────────────────────────
// ⚠ ДВЕРЬ ВЫНЕСЕНА ИЗ ПОКАЗА (U-81, его правка 09.09). Два захода подряд
// пытались подсказать нажатие внутри самой картинки — залитый центр (U-71)
// и круглый плюс в центре (U-76), — и оба он отверг одними словами:
// «по-прежнему непонятно, как открыть модалку… я уже говорил об этом».
// Теперь открывает её плашка со стрелкой под показом: «Так работает Ранскеил
// Ультра.» — то самое место, где читатель спрашивает, как это устроено.
// Кольца стали картинкой и ничего не открывают.
//
// Вчерашнее деление «контур ↔ маршрут» (U-76) отменено: делить он просит
// иначе — «Сначала алерт. Потом проверка. Потом команда.» и отдельно
// «Сигнал — команда к действию», со ссылкой в другом месте страницы.
// Первая шторка собрана здесь; состав второй ждёт его слова.
const sheet = ref('')            // '' · 'route'
const sheetColor = (tone) => TONE[tone] || 'var(--action-text)'
</script>

<template>
  <div class="mt-6" data-anchor="ultra-contours">
    <!-- ⚠ ИМЯ ВЕРНУЛОСЬ В ЦЕНТР, А ЦЕНТР ЗАЛИТ (U-71, его правка 08.09):
         «теперь непонятно, что надо кликнуть, предлагаю заполнять внутреннее
         кольцо цветом в цвет тех сегментов какие сейчас активны и текст
         внутри, а сам размер всего блока больше — 90 процентов экрана,
         чтобы текст внутри гарантированно уместился». Показ во всю ширину
         даёт строке такта место; ролью кнопки центр больше не занят (U-81). Чернила на заливке тёмные: все четыре цвета — светло-синий,
         зелёный, жёлтый и красный — светлые, и тёмный ink даёт на них
         контраст выше белого. -->
    <!-- ⚠ КОЛЬЦА БОЛЬШЕ НЕ КНОПКА (U-81, его правка 09.09: «по-прежнему
         непонятно, как открыть модалку… предлагаю убрать ссылку на модалку
         с анимации и сделать „Так работает Ранскеил Ультра.“ как плашку
         со стрелкой»). Две попытки подсказать нажатие внутри самого показа —
         залитый центр (U-71) и круглый плюс (U-76) — он отверг обе: дверь
         должна стоять отдельным предметом, а не прятаться в картинке. -->
    <!-- ⚠ КАРТИНКА НЕ РЕЖЕТ СВОИ ВОЛНЫ (U-92, его пункт 3: «красный круг
         рваный, обрезается по периметру — убрать рамку-ограничение, чтобы
         анимация уходила за пределы экрана без границ»). Волны риска доходят
         до радиуса 204 при половине холста 150, и рамка SVG срезала их
         квадратом с закруглёнными углами. `overflow: visible` на SVG отдаёт
         им страницу; по ширине их режет уже край экрана — прокрутка
         в оболочке `overflow-x: hidden`, вбок ничего не уезжает. -->
    <!-- Ряд плашек контуров снят (U-99, его п. 1): строка под прибором
         называет такты сама. -->
    <!-- Полоса энергии роста над прибором и гребёнка шкалы требуют места
         сверху: viewBox начинается выше нуля. -->
    <div class="cr-stage mt-2">
      <svg
        viewBox="0 -12 300 304"
        class="cr-svg mx-auto block w-full"
        role="img"
        :aria-label="`${head.name}: ${head.tact}`"
      >
        <!-- Полоса энергии: серая обводка-дорожка вокруг всей полосы, в ней
             ячейки с закруглёнными концами — заполненные жёлтые, пустые
             тёмные; дошли до последних четырёх — все красные (его п. 4). -->
        <path :d="ENERGY_TRACK" fill="none" stroke="var(--line)" :stroke-width="ENERGY_TRACK_W" stroke-linecap="round" opacity="0.7" />
        <path :d="ENERGY_TRACK" fill="none" stroke="var(--bg)" :stroke-width="ENERGY_TRACK_W - 2.4" stroke-linecap="round" />
        <template v-for="e in ENERGY_SEGS" :key="`energy-${e.i}`">
          <path :d="e.d" fill="none" :stroke="energySeg(e.i).rim" :stroke-width="ENERGY_W + 2" stroke-linecap="round" />
          <path :d="e.d" fill="none" :stroke="energySeg(e.i).fill" :stroke-width="ENERGY_W" stroke-linecap="round" />
        </template>

        <!-- Гребёнка шкалы: тонкая · средняя · крупная на границе сегмента. -->
        <line
          v-for="k in TICKS"
          :key="k.i"
          :x1="k.x1" :y1="k.y1" :x2="k.x2" :y2="k.y2"
          stroke="var(--line)"
          :stroke-width="k.rank === 2 ? 1.8 : (k.rank === 1 ? 1 : 0.6)"
          :opacity="k.rank === 2 ? 1 : (k.rank === 1 ? 0.85 : 0.6)"
        />

        <!-- Дорожки трёх контуров. -->
        <circle
          v-for="r in RADII"
          :key="`track-${r}`"
          :cx="CX" :cy="CY" :r="r"
          fill="none" stroke="var(--line)" :stroke-width="W" opacity="0.45"
        />

        <!-- Три контура идут одновременно (U-94). У каждого кольца: гаснущий
             прежний круг, если он только что замкнулся, и сегменты нового —
             целые на долю 1, текущий на долю `f`: заливка ползёт внутри
             сегмента, а не вспыхивает целиком (U-92). Красные сегменты —
             только у чекапов в круге со сбоем. -->
        <template v-for="ring in rings" :key="`ring-${ring.i}`">
          <circle
            v-if="ring.lapFade > 0"
            :cx="CX" :cy="CY" :r="ring.r"
            fill="none"
            :stroke="ring.color"
            :stroke-width="W"
            :opacity="ring.lapFade"
            v-bind="lapAttrs(ring.r)"
            :transform="`rotate(-90 ${CX} ${CY})`"
          />
          <circle
            v-for="g in ring.segs"
            :key="`seg-${ring.i}-${g.s}`"
            :cx="CX" :cy="CY" :r="ring.r"
            fill="none"
            :stroke="g.color"
            :stroke-width="W"
            :opacity="g.opacity"
            v-bind="segAttrs(ring.r, g.s, g.f)"
            :transform="`rotate(-90 ${CX} ${CY})`"
          />
        </template>

        <!-- Ядро — итог месяца (U-97). В работе нейтральное, чуть светлее
             холста; красный и синий приходят событием, цвет переходит
             CSS-переходом. -->
        <circle :cx="CX" :cy="CY" :r="CORE_R" class="cr-core" :style="{ fill: coreFill }" />

        <!-- Риск: заливка идёт из центра и накрывает все три контура,
             за ней расходятся волны — приём экрана SOS. На уходе (U-93)
             круги втягиваются к радиусу ядра и по дороге перекрашиваются
             в синий через `color-mix` по доле `flood`; ореолы при этом
             тают. -->
        <template v-if="wave > 0">
          <circle
            v-for="(k, n) in [1.55, 1.28, 1]"
            :key="`wave-${n}`"
            :cx="CX" :cy="CY"
            :r="Math.min(FLOOD_R, Math.max(0, wave * FLOOD_R * k))"
            :fill="`color-mix(in srgb, var(--negative) ${Math.round(flood * 100)}%, var(--action-text))`"
            :opacity="n === 2 ? 0.95 : (n === 1 ? 0.32 : 0.16) * flood"
          />
        </template>

        <!-- Имя состояния и его статус-плашка — компактно, друг к другу
             (его п. 3), без разрядки (его п. 1). Плашка — моно заглавными,
             обводка и заливка тоном чернил (его п. 2, образец Ferrari Luce).
             Смена — перекрёстным затуханием (U-92). -->
        <Transition name="cr-head" mode="out-in">
          <g :key="head.name">
            <text
              :x="CX" :y="CY - 2"
              text-anchor="middle"
              font-family="'Ranscale Display', 'Helvetica Neue Condensed', Impact, sans-serif"
              font-size="21"
              :fill="coreInk"
            >{{ head.name }}</text>
            <rect
              :x="CX - headPill.width / 2" :y="PILL_Y"
              :width="headPill.width" :height="PILL_H"
              rx="3.5"
              :fill="`color-mix(in srgb, ${coreInk} 10%, transparent)`"
              :stroke="`color-mix(in srgb, ${coreInk} 45%, transparent)`"
              stroke-width="0.75"
            />
            <template v-for="(it, n) in headPill.items" :key="n">
              <path
                v-if="it.sign"
                :d="signPath(it.s, it.w)"
                :transform="`translate(${CX + it.x + it.w / 2} ${PILL_CY})`"
                fill="none"
                :stroke="coreInk"
                stroke-width="1.3"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <text
                v-else
                :x="CX + it.x" :y="PILL_CY + PILL_CAP / 2"
                text-anchor="start"
                class="cr-mono"
                :font-size="PILL_FONT"
                :fill="coreInk"
              >{{ it.s }}</text>
            </template>
          </g>
        </Transition>

      </svg>
    </div>

    <!-- Строка под показом. Имена контуров звучат в ней цветом своего кольца,
         помеха росту — красным: приём Apple, названный Михаилом дословно
         («мне очень нравится, что они используют названия кольца потом
         в предложении и выделяют слово цветом»). Текст остаётся ОДНОЙ строкой
         в данных, раскраска — представление: иначе проверки голоса и тест
         читали бы куски вместо фразы. Крупно и по центру (U-95). -->
    <p class="gr-balance mt-6 text-center text-[1.375rem] leading-snug tracking-tight text-[var(--text)]">
      <template v-for="(p, i) in leadParts" :key="i"
      ><span
        v-if="p.tone"
        class="font-semibold"
        :style="{ color: TINT[p.tone] }"
      >{{ p.t }}</span><template v-else>{{ p.t }}</template></template>
    </p>
    <!-- Вывод под показом — он же дверь в устройство (U-81). Плашка со
         стрелкой: утверждение о продукте и есть то место, где читатель
         спрашивает «а как это работает». Ширина — по тексту со стрелкой,
         стрелка сразу за фразой, точки нет (U-97, его п. 7). -->
    <div class="mt-4 flex justify-center">
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-[20px] px-5 py-3.5 text-left active:opacity-80 gr-solid gr-rim"
        :style="{ background: 'var(--surface)' }"
        data-test="ultra-contours-open"
        @click="sheet = 'route'"
      >
        <span class="text-[1.0625rem] font-bold leading-snug text-[var(--text)]">{{ tight(data.close) }}</span>
        <!-- Стрелка белая, не синяя (U-99, его п. 6). -->
        <span class="shrink-0 text-[1.25rem] leading-none text-[var(--text)]">→</span>
      </button>
    </div>


    <!-- ⚠ ШТОРКА СУЖЕНА ДО ТРЁХ КОНТУРОВ (U-86, его правка 09.09: «в модалке
         „так работает Ультра“ останется ТОЛЬКО Контур чекапов… + Контур
         разборов… + Контур задач…»). Маршрут сигнала уехал в свою шторку
         со своей карточкой — `RouteCard.vue`. -->
    <BottomSheet :open="sheet === 'route'" :theme="theme" @close="sheet = ''">
      <div class="pb-4">
        <h2 class="gr-balance text-[1.5rem] font-bold leading-tight tracking-tight text-[var(--text)]">
          {{ tight(data.loopsTitle) }}
        </h2>

        <!-- Имя контура внутри заголовка красится цветом своего кольца —
             приём Apple Watch. -->
        <section v-for="l in data.sheet.loops" :key="l.id" class="mt-7 first:mt-6">
          <h3 class="gr-balance text-[1.125rem] font-bold leading-snug text-[var(--text)]">
            <span :style="{ color: sheetColor(l.tone) }">{{ tight(l.title) }}</span>
          </h3>
          <p class="mt-2 text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">
            {{ tight(l.lead) }}
          </p>
          <p class="mt-1.5 text-[0.8125rem] leading-snug text-[var(--text-muted)]">
            {{ tight(l.flip) }}
          </p>
          <div v-if="l.items" class="mt-3 grid grid-cols-2 gap-2">
            <div
              v-for="it in l.items"
              :key="it.head"
              class="rounded-[16px] p-3"
              :style="{ background: 'var(--surface)' }"
            >
              <p class="text-[0.875rem] font-semibold leading-snug text-[var(--text)]">{{ it.head }}</p>
              <p class="mt-1 text-[0.75rem] leading-snug text-[var(--text-secondary)]">
                {{ tight(it.text) }}
              </p>
            </div>
          </div>
        </section>
      </div>
    </BottomSheet>
  </div>
</template>

<style scoped>
/* Сцена показа: прежде здесь стояла кнопка, теперь картинка (U-81).
   Волны риска выходят за рамку картинки — ни сцена, ни SVG их не режут. */
.cr-stage { display: block; width: 100%; overflow: visible; }
.cr-svg { overflow: visible; }

/* Ядро меняет цвет переходом: жёлтый → красный на сбое, красный → синий
   под уходящей заливкой, синий → синий на возврате к чекапам. */
.cr-core { transition: fill 520ms ease; }

/* Имя и такт в центре сменяются перекрёстным затуханием. */
.cr-head-enter-active, .cr-head-leave-active { transition: opacity 220ms ease; }
.cr-head-enter-from, .cr-head-leave-to { opacity: 0; }

/* Моно для статусов и подписи дуги: системный моноширинный, заглавными,
   без разрядки (его п. 1). */
.cr-mono {
  font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace;
  text-transform: uppercase;
  font-weight: 600;
}

@media (prefers-reduced-motion: reduce) {
  .cr-core { transition: none; }
  .cr-head-enter-active, .cr-head-leave-active { transition: none; }
}
</style>
