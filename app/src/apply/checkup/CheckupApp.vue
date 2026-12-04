<script setup lang="ts">
// @ts-nocheck
// CheckupApp.vue — страница «Чекап» (`/checkup`, UL-19, UD-151…UD-154; gderost D-1331, D-1339, D-1341, D-1347, D-1350,
// D-1352): клиент Ранскеил Фокуса после оплаты готовит разбор. Третья страница Ультры после главной и «Старта». Слово
// Михаила 13.10.2026, 10:54: «…сделать третью страницу, чтобы облегчить Павлу и клиенту забор информации и не присылать
// pdf, а прислать ссылку — у нас есть классный /join — хочу сделать так же, с той же логикой, дизайном и прочим, чтобы
// клиент бесшовно почувствовал, что тот опыт, который он получил при покупке, он получает и далее» (дословно —
// `tasks/UL-19-…/ЗАДАНИЕ.md` §0).
//
// Устроено как «Старт» (`fokus/FokusApp.vue`): шапка с шагами, карточки `fk-cfg`, выбор залитым кругом, поля, стики-низ
// (`fokus/StickyBar.vue`), модалка (`fokus/Modal.vue`), крышка в подвале. Компоненты «Старта» берутся как есть, стили
// классов `fk-…` — копией его правил (стиль там `scoped`); свои правила — `cu-…`.
//
// Версия 4 (13.10.2026, ЗАДАНИЕ §0г, схема §1в): шаг 1 — для владельца: шесть слайдов карусели Ультры и кнопка «Старт»,
// без стики-низа; со второго шага страница для того, кто держит цифры. Строки — серыми плашками с отметкой, ответ — в
// модалке с «Дальше», как части в «Комплектации» `/join`; у карточки виден счёт собранного. Драйверы — карточки направлений
// с раскрытием и быстрыми отметками. «Вклад» — модалка: слева драйверы, справа вклад и паспорт драйвера, как в Треке.
// Встреча по данным — календарь и колесо времени (`MeetPicker.vue`). «Что уйдёт Павлу» и вид сверху — одни блоки
// с отметками (`blocks`), текст Павлу копируется в буфер. Документы — баннером в модалку.
//
// Версия 5 (13.10.2026, ЗАДАНИЕ §0д — двадцать пять правок 18:47, схема §1г): шаг 1 — экран тест-драйва с `/join`
// (рынок, цена из ссылки со скидкой по инвайту Павла, разбор), путь до результата лентой, разгруженные слайды, петля роста
// и что дальше, комплектация модалкой (`KitModal.vue`); «Отправить Павлу» снята до сервера — сопроводительный текст
// и «Скачать PDF» (pdfmake грузится по нажатию); «Вклад» — по направлениям, как в Треке, со вторым дашбордом; подвала
// с B2B2B нет; документы — «Всё прозрачно.», ниже основного и в новом окне.
//
// Настройка — ссылкой: `?m=<рынок>&d=<дата разбора>&k=<класс чекапа>`, необязательно `&b=<модель>` и `&p=<цена>`
// (`checkup.js`, `readParams`). Имени клиента и его цифр в сборке нет. Ответы лежат в браузере клиента: на сервер
// страница ничего не шлёт; файл PDF и текст к нему человек отправляет Павлу и ответственному сам.
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Check, ChevronDown, ChevronRight, Copy, Download, FileDown, Layers, Minus, Plus, ShieldCheck, TriangleAlert, X } from 'lucide-vue-next'
import BrandLockup from '../../components/BrandLockup.vue'
import SiteFooter from '../../components/SiteFooter.vue'
import StickyBar from '../fokus/StickyBar.vue'
import Modal from '../fokus/Modal.vue'
import ContactInput from '../fokus/ContactInput.vue'
import LoopFigure from '../fokus/LoopFigure.vue'
import DutySign from '../fokus/DutySign.vue'
import LegalLinks from '../legal/LegalLinks.vue'
import UltraCarousel from '../carousel/UltraCarousel.vue'
import MeetPicker from './MeetPicker.vue'
import KitModal from './KitModal.vue'
import DutyModal from './DutyModal.vue'
import type { Slide } from '../carousel/slides'
import { FLOW, STEP1, DRIVE, LOOPS, CONFIG, rub } from '../fokus/content'
import { APPLY_MARKETS, INTENTS, formatApplyHash, hashMentionsMarket, parseApplyHash, scenarioTitle } from '../../shared/apply-request'
import { readMarketChoice, trackMarketName, writeMarketChoice } from '../../shared/market-choice'
import { caretAfterDigits, formatSum, groupDigits, rubleDigits } from '../../shared/rubles'
import { keep } from '../text'
import { track } from '../track'
import {
  STEPS, PAGE, HERO, TIME, HOW, LINK_PLACEHOLDER, MUST, DRIVERS, WEIGHT, SEND, VIEW, SINCE_BUCKETS, howName, confirmedFor, legacyKeyPrefix,
  readParams, datesFor, haveFor, modelOf, settleStandard, driversFor, onboarding, emptyState, mergeState, readiness,
  sections, buildMarkdown, buildPdf, coverText, mdName, pdfName, storageKey, sinceFromBucket, monthStrip, offer, pathPoints, timeSplit,
  mineDrivers, directionsOf, doingByDirection, closesBlock, ownDirOptions, dirTitleOf, settleMine, standardBack, movesFor, mineId, whoName, docId,
} from './checkup.js'

type Driver = { id: string; dir: string; title: string; hint: string; metric: string }
type MarketSet = { id: string; name: string; checked: string; directions: { id: string; title: string }[]; drivers: Driver[]; swap: { id: string; title: string }[] }
type Step = 1 | 2 | 3 | 4 | 5
type Row = { id?: string; label: string; value: string; ok: boolean; line?: string }

// Генераты рынков — по файлу на рынок; грузится только рынок из ссылки.
const SETS = import.meta.glob('./markets/*.json', { import: 'default' }) as Record<string, () => Promise<MarketSet>>

const route = useRoute()
const router = useRouter()
const params = reactive(readParams(typeof window === 'undefined' ? '' : window.location.search))
const intent = ref('')
const rubles = ref<number | null>(null)
const niche = ref('')
const contextEdit = ref(false)
const editIntent = ref('sell')
const editDigits = ref('')
const editSumInput = ref<HTMLInputElement | null>(null)

function syncRequest(hash: string) {
  const parsed = parseApplyHash(hash)
  intent.value = parsed.intent
  rubles.value = parsed.rubles
  const picked = parsed.niche || readMarketChoice()
  niche.value = picked
  if (picked) writeMarketChoice(picked)
  if (picked === 'logistics' || parsed.market === 'logistics') params.market = 'logistics'
  else if (hashMentionsMarket(hash)) params.market = ''
  else if (parsed.intent) params.market = ''
}

syncRequest(route.hash)
watch(() => route.hash, syncRequest)

const dates = datesFor(params.date)
const slides = computed(() => onboarding(dates, params.market) as unknown as ReadonlyArray<Slide>)
const modelSpec = computed(() => modelOf(params.market))
const marketChoice = computed(() => (params.market === 'logistics' ? 'logistics' : 'any'))
const nicheName = computed(() => trackMarketName(niche.value))
const scenarioLine = computed(() => {
  const title = scenarioTitle(intent.value)
  if (!title) return ''
  const nicheBit = nicheName.value ? ` · Ниша: ${nicheName.value}` : ''
  return `Сценарий: ${title}${nicheBit} · Сумма: ${formatSum(rubles.value)}`
})
const editSumText = computed(() => groupDigits(editDigits.value))

function writeHash() {
  const hash = formatApplyHash(intent.value, marketChoice.value, rubles.value, niche.value)
  if ((route.hash || '') === hash) return
  void router.replace({ path: route.path, query: route.query, hash })
}

function chooseMarket(id: 'any' | 'logistics') {
  params.market = id === 'logistics' ? 'logistics' : ''
  writeHash()
}

function openContext() {
  if (contextEdit.value) {
    contextEdit.value = false
    return
  }
  editIntent.value = intent.value || 'sell'
  editDigits.value = rubles.value ? String(rubles.value) : ''
  contextEdit.value = true
  void nextTick(() => editSumInput.value?.focus())
}

function onEditSum(event: Event) {
  const input = event.target as HTMLInputElement
  const caret = input.selectionStart ?? input.value.length
  const digitsBefore = input.value.slice(0, caret).replace(/\D/g, '').length
  editDigits.value = rubleDigits(input.value)
  const formatted = groupDigits(editDigits.value)
  void nextTick(() => {
    input.value = formatted
    const pos = caretAfterDigits(formatted, digitsBefore)
    input.setSelectionRange(pos, pos)
  })
}

function saveContext() {
  intent.value = editIntent.value
  rubles.value = editDigits.value ? Number(editDigits.value) : null
  contextEdit.value = false
  writeHash()
}
const today = new Date()
const set = ref<MarketSet | null>(null)
const s = reactive(emptyState())
if (params.model) s.model = params.model
const step = ref<Step | 'thanks'>(1)
// Модалки: обзор, ответ строки, вклад, документы, комплектация.
const modal = ref<'' | 'view' | 'row' | 'weight' | 'docs' | 'kit' | 'duty'>('')
const row = ref('')
const pickDrv = ref('')
const refine = ref(false)
const copied = ref(false)

const WHERE = Object.fromEntries(FLOW.where.options.map((o) => [o.id, o.name])) as Record<string, string>
const ctx = computed(() => ({ klass: params.klass, dates, market: params.market, set: set.value, where: WHERE }))
const r = computed(() => readiness(s, params.market))
const x = computed(() => sections(s, ctx.value))
const cover = computed(() => coverText(s, ctx.value))
const have = computed(() => haveFor(params.market, s.model, dates))
const shownDrivers = computed(() => driversFor(set.value, params.market, s.model) as Driver[])
const otherCount = computed(() => (set.value ? set.value.drivers.length - shownDrivers.value.length : 0))

// ── Шаг 1: экран тест-драйва `/join`, путь и петля (п. 18, п. 19, п. 19б) ─────────────
// Цена — из ссылки; прайс и строка покупки — модель `f1` `/join` (`LOOPS.f1`, `DRIVE`): второго списка нет.
const deal = offer(LOOPS.f1.price, params.price)
const path = computed(() => pathPoints(dates, today, s.meetDay))
// «Сравнить планы» — главная Ультры на стейдже, пока так (п. 19: «ссылка на https://ultra.stage.runscale.ru/ (пока так)»).
const COMPARE_HREF = 'https://ultra.stage.runscale.ru/'
const F4 = LOOPS.f4
// Свои драйверы клиента стоят в своих направлениях рядом с драйверами рынка (п. 13 правок 20:01).
const mine = computed(() => mineDrivers(s) as (Driver & { mine: true })[])
const isMineDir = (id: string) => s.mineDirs.some((d) => d.id === id)
// Версия 7 (слово Михаила 15.10): блоки шага — «Подтверждены владельцами» (если у рынка и модели они есть), «Ваши
// драйверы» (свои без направления), кнопка «Добавить свой драйвер», затем «Ещё драйверы рынка» по направлениям — свёрнуто,
// когда есть подтверждённые. Подтверждённый драйвер стоит только в первой группе.
const confirmedIds = computed(() => new Set(confirmedFor(params.market, s.model) as string[]))
const showMore = ref(false)
const driversOf = (id: string): Driver[] => {
  if (id === 'conf') return shownDrivers.value.filter((d) => confirmedIds.value.has(d.id))
  if (id === 'mine') return mine.value.filter((d) => !d.dir)
  // 16.10, 10:26: свои драйверы — только в карточке «Ваши драйверы» шага; направление своего выбирают в модалке «Вклад».
  return shownDrivers.value.filter((d) => d.dir === id && !confirmedIds.value.has(d.id))
}
const blockOf = (d: Driver) => (confirmedIds.value.has(d.id) ? 'conf' : (d as { mine?: boolean }).mine && !d.dir ? 'mine' : d.dir)
const allDirs = computed(() => directionsOf(set.value, s) as { id: string; title: string }[])
type Block = { id: string; title: string; line?: string; kind: 'conf' | 'mine' | 'dir' | 'mdir' | 'add' | 'more' }
// Слово Михаила 16.10, 10:04, «Две части: рынок и своё»: в части рынка — только направления рынка; свои направления и
// свои драйверы — в карточке «Ваши драйверы» списком и полем «Новый драйвер» (10:26).
const marketBlocks = computed<Block[]>(() => allDirs.value.filter((d) => !isMineDir(d.id) && driversOf(d.id).length).map((d) => ({ id: d.id, title: d.title, kind: 'dir' })))
const hasConf = computed(() => driversOf('conf').length > 0)
const moreCount = computed(() => marketBlocks.value.reduce((n, b) => n + driversOf(b.id).length, 0))
const dirs = computed<Block[]>(() => [
  ...(hasConf.value ? [{ id: 'conf', title: DRIVERS.confirmed, line: DRIVERS.confirmedLine, kind: 'conf' } as Block] : []),
  ...(!hasConf.value || showMore.value ? marketBlocks.value : []),
])
// Порядок на экране: свои группы, кнопка своего драйвера, раскрывашка «Ещё драйверы рынка», направления.
const stepBlocks = computed<Block[]>(() => {
  const top = dirs.value.filter((b) => b.kind === 'conf')
  const rest = dirs.value.filter((b) => b.kind === 'dir')
  return [...top, ...(hasConf.value ? [{ id: '__more', title: DRIVERS.more, kind: 'more' } as Block] : []), ...rest]
})
const markedIn = (list: Driver[]) => list.filter((d) => !!s.drv[d.id]).length
const doing = computed(() => [...(set.value ? set.value.drivers : []), ...mine.value].filter((d) => s.drv[d.id] === 'do'))
const MOVES = computed(() => movesFor(params.market))

// Свой драйвер — слово Михаила 16.10, 10:26: «тут просто добавляю, и группа „свои“ автоматически присваивается»; вес и
// паспорт — на шаге «Вклад» в модалке. Драйвер без направления, ответ «Делаем» сразу.
const mainDraft = ref('')
function addMineMain() {
  const title = mainDraft.value.trim()
  if (!title) return
  const id = mineId(s, 'mine')
  s.mine.push({ id, title, dir: '' })
  s.drv[id] = 'do'
  mainDraft.value = ''
}
function removeMine(id: string) {
  s.mine = s.mine.filter((m) => m.id !== id)
  for (const k of ['drv', 'num', 'tier', 'by', 'byOther', 'moves', 'sinceBucket', 'sinceYM', 'sinceEarlier', 'owner'] as const) delete (s[k] as Record<string, unknown>)[id]
}

// ── Строки шага «Цифры»: одна очередь на модалку ответа и «Дальше» ─────────────
const ABOUT_IDS = computed(() => x.value.about.rows.map((q) => q.id as string))
const MUST_IDS = computed(() => x.value.must.rows.map((q) => q.id as string))
const HAVE_IDS = computed(() => x.value.have.rows.map((q) => q.id as string))
const rowById = computed<Record<string, Row>>(() => Object.fromEntries([...x.value.about.rows, ...x.value.must.rows, ...x.value.have.rows].map((q) => [q.id as string, q as Row])))
// Одна очередь на весь чек-лист: «Дальше» ведёт от «О бизнесе» через обязательное к «Что есть», как части «Комплектации».
const QUEUE = computed(() => [...ABOUT_IDS.value, ...MUST_IDS.value, ...HAVE_IDS.value])
const nextOf = (id: string) => { const q = QUEUE.value; const i = q.indexOf(id); return i >= 0 && i < q.length - 1 ? q[i + 1] : '' }
const isHowRow = (id: string) => id === 'monthly' || id === 'plans' || HAVE_IDS.value.includes(id)
const howLine = (id: string) => (id === 'monthly' ? MUST.monthly.line(dates) : id === 'plans' ? MUST.plans.line(dates) : have.value.find((h) => h.id === id)?.line || '')
function openRow(id: string) { row.value = id; modal.value = 'row' }
function rowNext() {
  const n = nextOf(row.value)
  if (n) { row.value = n; return }
  // Версия 7 (правка Павла: «не очевидно, что ты дошёл до конца»): последняя строка закрывает модалку и ведёт вниз шага.
  modal.value = ''
  nextTick(() => { if (typeof window !== 'undefined') window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }) })
}
const rowPos = computed(() => QUEUE.value.indexOf(row.value) + 1)
// У «части бизнеса» в модалке — вопрос целиком (п. 14), в сводке — короткая подпись.
const rowTitle = computed(() => (row.value === 'scope' ? MUST.scope.name : rowById.value[row.value]?.label || ''))
/** Знак строки: собрано, «подготовлю», «нет», не отвечено. */
const stateOf = (id: string, ok: boolean) => (s.how[id] === 'prep' ? 'prep' : ok ? 'ok' : s.how[id] === 'none' ? 'none' : 'open')

// ── Модель бизнеса — выпадающим списком (п. 9): один ответ на шагах «Цифры» и «Драйверы» ──
// Слово Михаила 15.10, ~20:45: «Делаем» на стандарт модели становится «Стандартом» и при смене модели (`settleStandard`).
function setModel(v: string) { s.model = v; settleStandard(s, params.market) }

// ── Драйверы: карточки направлений раскрываются, первая неотмеченная открыта ──
const openDirs = reactive(new Set<string>())
function toggleDir(id: string) { if (openDirs.has(id)) openDirs.delete(id); else openDirs.add(id) }
function setMark(d: Driver, v: string) {
  const was = s.drv[d.id] || ''
  s.drv[d.id] = was === v ? '' : v
  // Направление отмечено целиком — сворачивается, следующее неотмеченное раскрывается: «нащёлкивать» подряд (созвон 13.10).
  // Слово Михаила 16.10, 10:04: только когда этот выбор заполнил последний пустой ответ (`closesBlock`); смена ответа
  // блок не сворачивает. Следующий блок встаёт наверх экрана — под пальцем не оказываются чужие кнопки.
  const b = blockOf(d)
  if (b === 'mine' || isMineDir(b)) return
  const list = driversOf(b)
  if (closesBlock(was, s.drv[d.id], markedIn(list), list.length)) {
    openDirs.delete(b)
    const next = dirs.value.find((q) => markedIn(driversOf(q.id)) < driversOf(q.id).length)
    if (next) {
      openDirs.add(next.id)
      nextTick(() => { if (typeof document !== 'undefined') document.querySelector(`[data-dir="${next.id}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' }) })
    }
  }
}
const dirSummary = (dir: string) => {
  const list = driversOf(dir)
  const n = (m: string) => list.filter((d) => s.drv[d.id] === m).length
  return [['делаем', n('do')], ['хотим', n('want')], ['пробовали', n('tried')], ['нет', n('no')], ['стандарт', n('std')]].filter(([, k]) => k).map(([w, k]) => `${w} ${k}`).join(', ')
}

// ── Вклад: модалка, слева драйверы, справа вклад и паспорт ─────────────────────
const MONTHS = monthStrip(today)
const drv = computed(() => doing.value.find((d) => d.id === pickDrv.value) || doing.value[0] || null)
function openWeight(id = '') { pickDrv.value = id || (doing.value.find((d) => !s.tier[d.id]) || doing.value[0])?.id || ''; refine.value = false; modal.value = 'weight' }
const wt = ref<HTMLElement | null>(null)
/** Новый драйвер — модалка встаёт наверх: вклад и имя драйвера видны сразу. */
function pickWeight(id: string) {
  pickDrv.value = id
  refine.value = false
  nextTick(() => { wt.value?.closest('.fm-panel')?.scrollTo({ top: 0, behavior: 'smooth' }) })
}
function weightNext() {
  const i = doing.value.findIndex((d) => d.id === drv.value?.id)
  if (i >= 0 && i < doing.value.length - 1) pickWeight(doing.value[i + 1].id); else modal.value = ''
}
function setTier(id: string, v: string) { s.tier[id] = s.tier[id] === v ? '' : v }
// Версия 7 (слово Михаила 17:39: «надо, чтобы на галочку ткнуть можно было слева»): галочка в левом списке снимает вес.
function unsetTier(id: string) { s.tier[id] = '' }
// Версия 7 (Артур: «я бы удалил это, но не удаляется»): драйвер уходит во «Стандарт» и из списка вклада.
function markStd(id: string) {
  const i = doing.value.findIndex((d) => d.id === id)
  s.drv[id] = 'std'
  s.tier[id] = ''
  const rest = doing.value
  if (!rest.length) return
  pickWeight(rest[Math.min(Math.max(i, 0), rest.length - 1)].id)
}
const stdBack = computed(() => standardBack(set.value, params.market, s) as Driver[])
/** «Вернуть в драйверы»: ответ снова «Делаем», драйвер встаёт в список вклада и открывается в модалке. */
function unStd(id: string) { s.drv[id] = 'do'; if (modal.value === 'weight') pickWeight(id); else openWeight(id) }
function setMoves(id: string, v: string) { s.moves[id] = s.moves[id] === v ? '' : v }
// Слово Михаила 16.10, 10:38: направление своего драйвера — в модалке «Вклад»; пустой ключ — «Ваши драйверы».
const OWN_DIRS = computed(() => ownDirOptions(set.value) as { id: string; title: string }[])
function setOwnDir(id: string, dir: string) { const m = s.mine.find((x) => x.id === id); if (m) m.dir = dir }
// 16.10, 15:25: направление своего — одним выпадающим списком в карточке и кнопкой «Изменить»; выбор в списке ещё не
// меняет направление, его меняет кнопка. При смене драйвера в списке слева выбор сбрасывается к текущему.
const dirDraft = ref('')
watch(() => [drv.value?.id, (drv.value as { dir?: string } | null)?.dir], () => { dirDraft.value = ((drv.value as { dir?: string } | null)?.dir) || '' }, { immediate: true })
const dirChanged = computed(() => !!drv.value && dirDraft.value !== ((drv.value as { dir?: string }).dir || ''))
function applyOwnDir() { if (drv.value) setOwnDir(drv.value.id, dirDraft.value) }
function setSince(id: string, b: string) {
  // Версия 7: повторное нажатие снимает ответ, как у остальных вопросов паспорта.
  if (s.sinceBucket[id] === b) { s.sinceBucket[id] = ''; s.sinceYM[id] = ''; s.sinceEarlier[id] = false; return }
  s.sinceBucket[id] = b
  const v = sinceFromBucket(b, today)
  s.sinceYM[id] = v.ym
  s.sinceEarlier[id] = v.earlier
}
function setSinceMonth(id: string, ym: string, earlier = false) { s.sinceBucket[id] = 'month-pick'; s.sinceYM[id] = ym; s.sinceEarlier[id] = earlier }
function toggleBy(id: string, v: string) {
  const now = s.by[id] || []
  s.by[id] = now.includes(v) ? now.filter((w: string) => w !== v) : [...now, v]
}
const isBy = (id: string, v: string) => (s.by[id] || []).includes(v)
const tierOf = (id: string) => WEIGHT.tiers.find((t) => t.id === s.tier[id])
// П. 8: список «Делаем» — группами направлений рынка, как активные драйверы в Треке (`DriverContrib.vue` gderost),
// переключатель «Направления / Вес»; второй дашборд — сколько драйверов в каждом направлении.
const weightBy = ref<'direction' | 'tier'>('direction')
const doingGroups = computed(() => {
  if (weightBy.value === 'tier') {
    return [...WEIGHT.tiers.map((t) => ({ id: t.id, title: t.name, items: doing.value.filter((d) => s.tier[d.id] === t.id) })),
      { id: '', title: WEIGHT.noTier, items: doing.value.filter((d) => !s.tier[d.id]) }].filter((g) => g.items.length)
  }
  // Слово Михаила 15.10, 20:17: всё своё — одной группой «Ваши драйверы», раскладка одна с дашбордом ниже.
  return doingByDirection(set.value, doing.value).filter((g) => g.items.length)
})
// П. 18 правок 20:01: «По направлениям» — от большего к меньшему; при равном счёте — порядок рынка, затем «Ваши драйверы».
const dirBars = computed(() => {
  const list = doingByDirection(set.value, doing.value).map((g, i) => ({ id: g.id, title: g.title, i, n: g.items.length }))
  list.sort((a, b) => b.n - a.n || a.i - b.i)
  const max = Math.max(1, ...list.map((d) => d.n))
  return list.map((d) => ({ ...d, w: d.n / max }))
})
// Полоса вклада и колонки под ней делят ширину одинаково (п. 2, баг: подписи стояли третями под полосой 50 / 30 / 20).
// Полоса стоит в той же сетке, что колонки: ширина колонки — доля, но не уже своей подписи, и полоса идёт за ней.
// Версия 7: полоса вклада без долей — три равные колонки (проценты сняты словом Михаила 15.10).
const tierCols = WEIGHT.tiers.map(() => 'minmax(0, 1fr)').join(' ')

// ── Разбор 90 минут: цифры и стратегия по доле собранного (п. 16) ──────────────
const split = computed(() => {
  const all = r.value.total + r.value.haveTotal
  return timeSplit(all ? (r.value.done + r.value.haveYes) / all : 0)
})

// ── Блоки сводки: «Что уйдёт Павлу» и вид сверху — одни и те же (п. 13, п. 15) ────
const blocks = computed(() => {
  const v = x.value
  // `miss` — строка под свёрнутым блоком: чего не хватает (п. 13), у драйверов — сколько обсудим, у вклада — без группы.
  const lack = (rows: Row[]) => { const n = rows.filter((q) => !q.ok).length; return n ? `${SEND.missing}: ${n}` : '' }
  const mustRows = [...v.about.rows, ...v.must.rows] as Row[]
  const list: { id: string; title: string; step: number; done: number; total: number; rows: Row[]; miss: string }[] = [
    { id: 'must', title: v.must.title, step: 2, done: v.must.done, total: v.must.total, rows: mustRows, miss: lack(mustRows) },
    { id: 'have', title: v.have.title, step: 2, done: v.have.yes, total: v.have.total, rows: v.have.rows as Row[], miss: lack(v.have.rows as Row[]) },
  ]
  if (set.value) {
    list.push({
      id: 'drivers', title: v.drivers.title, step: 3, done: v.drivers.total - v.drivers.open.length, total: v.drivers.total,
      rows: [
        ...v.drivers.groups.map((g) => ({ label: g.title, value: g.items.length ? g.items.map((i) => i.title).join('; ') : '—', ok: true })),
        { label: VIEW.no, value: String(v.drivers.no), ok: true },
        { label: VIEW.openTitle, value: String(v.drivers.open.length), ok: v.drivers.open.length === 0 },
      ],
      miss: v.drivers.open.length ? DRIVERS.open(v.drivers.open.length) : '',
    })
  }
  if (v.weight.total) {
    list.push({
      id: 'weight', title: v.weight.title, step: 4, done: v.weight.total - v.weight.left.length, total: v.weight.total,
      rows: [
        ...v.weight.tiers.map((t) => ({ label: t.name, value: t.items.length ? t.items.map((i) => i.title).join('; ') : '—', ok: true })),
        ...(v.weight.left.length ? [{ label: WEIGHT.noTier, value: v.weight.left.map((i) => i.title).join('; '), ok: false }] : []),
      ],
      miss: v.weight.left.length ? WEIGHT.left(v.weight.left.length) : '',
    })
  }
  list.push({ id: 'send', title: v.send.title, step: 5, done: v.send.rows.filter((q) => q.ok).length, total: v.send.rows.length, rows: v.send.rows as Row[], miss: lack(v.send.rows as Row[]) })
  return list
})
const openBlocks = reactive(new Set<string>())
function toggleBlock(id: string) { if (openBlocks.has(id)) openBlocks.delete(id); else openBlocks.add(id) }

// ── Черновик на устройстве ──────────────────────────────────────────────────
const KEY = storageKey(params)
onMounted(async () => {
  try {
    let raw = window.localStorage.getItem(KEY)
    if (!raw) {
      // Версия 7: ответы прежней версии хранились с датой разбора в ключе — берём последние сохранённые этого рынка.
      const pre = legacyKeyPrefix(params)
      const old = Object.keys(window.localStorage).filter((k) => k.startsWith(pre) && !k.endsWith(':ver')).sort()
      if (old.length) raw = window.localStorage.getItem(old[old.length - 1])
    }
    if (raw) Object.assign(s, mergeState(JSON.parse(raw)))
  } catch { /* приватное окно или запрет хранилища — страница работает без черновика */ }
  if (params.model && !s.model) s.model = params.model
  // Слово Михаила 15.10, ~20:45: прежние «Делаем» на прямой договор и НДС у экспедитора встают «Стандартом», во «Вклад»
  // они не возвращаются (разбор несданного Артуру, п. 2).
  settleStandard(s, params.market)
  // Версия 6: встреча по данным — не позже срока цифр. День из черновика позже срока снимается, его выберут заново.
  if (dates && s.meetDay && s.meetDay > `${dates.dueDate.getFullYear()}-${String(dates.dueDate.getMonth() + 1).padStart(2, '0')}-${String(dates.dueDate.getDate()).padStart(2, '0')}`) s.meetDay = ''
  const market = params.market
  const load = SETS[`./markets/${market}.json`]
  if (load) {
    const next = await load()
    if (params.market === market) set.value = next
  }
  // 16.10, 11:05: свои драйверы прежних версий с ответом «хотим», «пробовали», «нет» встают «Делаем» и доходят до «Вклада».
  if (params.market === market) settleMine(s, set.value)
  const first = dirs.value.find((q) => markedIn(driversOf(q.id)) < driversOf(q.id).length)
  if (first) openDirs.add(first.id)
  track('checkup-open', { market: params.market || 'none' })
})
watch(() => params.market, async (market) => {
  const load = SETS[`./markets/${market}.json`]
  const next = load ? await load() : null
  if (params.market !== market) return
  set.value = next
  settleStandard(s, market)
  settleMine(s, set.value)
})
watch(s, () => {
  try { window.localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* без хранилища — без черновика */ }
}, { deep: true })

// ── Выбор ───────────────────────────────────────────────────────────────────
function setHow(id: string, v: string) { s.how[id] = s.how[id] === v ? '' : v }
function toggleWhere(id: string) {
  if (FLOW.where.options.find((o) => o.id === id)?.locked) return
  const ids = FLOW.where.options.map((o) => o.id as string)
  s.where = s.where.includes(id) ? s.where.filter((w) => w !== id) : ids.filter((w) => w === id || s.where.includes(w))
}
const isWhere = (id: string) => !!FLOW.where.options.find((o) => o.id === id)?.locked || s.where.includes(id)

// ── Шаги ────────────────────────────────────────────────────────────────────
const stepNo = computed(() => (step.value === 'thanks' ? STEPS.length + 1 : step.value))
// Стики-низ — со второго шага (п. 6): первый шаг для владельца, счёт обязательного — для того, кто держит цифры.
const sticky = computed(() => step.value !== 'thanks' && step.value !== 1)
function goStep(n: Step) {
  step.value = n
  if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
}
function jump(n: number) {
  modal.value = ''
  goStep(n as Step)
}
function stickyGo() {
  if (step.value === 'thanks') return
  if (step.value < STEPS.length) goStep((step.value + 1) as Step)
  else downloadPdf()
}
/**
 * Версия файла на этом устройстве (п. 12 правок 20:01): каждая сборка .md или PDF — следующий номер; номер и время
 * сборки стоят в имени файла и в шапке документа. Без хранилища номер считается в памяти страницы.
 */
const VER_KEY = `${storageKey(params)}:ver`
let verMem = 0
function nextMeta() {
  let v = verMem
  try { v = Math.max(v, Number(window.localStorage.getItem(VER_KEY)) || 0) } catch { /* без хранилища — память страницы */ }
  v += 1
  verMem = v
  try { window.localStorage.setItem(VER_KEY, String(v)) } catch { /* без хранилища — память страницы */ }
  const meta = { version: v, made: new Date(), id: '' }
  meta.id = docId(params, meta)
  return meta
}
/** Отдать файл браузеру: ссылка на Blob и щелчок. */
function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
/** Цвет токена страницы в `#rrggbb`: pdfmake не читает `var(--…)` и `color-mix`, холст приводит любой цвет к hex. */
const root = ref<HTMLElement | null>(null)
function tokenHex(name: string): string {
  const v = getComputedStyle(root.value || document.documentElement).getPropertyValue(name).trim()
  const c = document.createElement('canvas').getContext('2d')
  if (!c || !v) return v
  c.fillStyle = v
  return String(c.fillStyle)
}
/**
 * «Скачать PDF» (п. 7). pdfmake и шрифт с кириллицей грузятся только по нажатию — страница от них не тяжелеет.
 * Документ собирает `buildPdf` из той же сводки, что обзор и .md. Не собрался — строка говорит скачать .md.
 */
const pdfState = ref<'' | 'wait' | 'fail'>('')
async function downloadPdf() {
  if (pdfState.value === 'wait') return
  pdfState.value = 'wait'
  try {
    // @ts-ignore — у сборки pdfmake нет типов, интерфейс один: createPdf(doc).getBlob(cb).
    const pm = (await import('pdfmake/build/pdfmake.min.js')).default
    // @ts-ignore
    const vfs = (await import('pdfmake/build/vfs_fonts.js')).default
    if (pm.addVirtualFileSystem) pm.addVirtualFileSystem(vfs); else pm.vfs = vfs
    const pal = {
      text: tokenHex('--text'), muted: tokenHex('--text-muted'), action: tokenHex('--action'),
      line: tokenHex('--line'), surface: tokenHex('--surface'),
    }
    const meta = nextMeta()
    const doc = buildPdf(s, ctx.value, pal, meta)
    await new Promise<void>((done) => pm.createPdf(doc).getBlob((b: Blob) => { save(b, pdfName(params, meta)); done() }))
    pdfState.value = ''
    track('checkup-pdf', { market: params.market || 'none', done: r.value.done, model: s.model || 'none' })
  } catch {
    pdfState.value = 'fail'
  }
}
/** «Скачать .md» — тот же отчёт файлом: по нему досылают недостающее. */
function download() {
  const meta = nextMeta()
  save(new Blob([buildMarkdown(s, ctx.value, meta)], { type: 'text/markdown;charset=utf-8' }), mdName(params, meta))
  track('checkup-md', { market: params.market || 'none' })
}
/** «Скопировать текст» — сопроводительный текст к PDF в буфер, без окна. Старый браузер — через выделение поля. */
async function copyText() {
  try {
    await navigator.clipboard.writeText(cover.value)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = cover.value
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    try { document.execCommand('copy') } catch { /* не скопировалось — текст остаётся в .md */ }
    ta.remove()
  }
  copied.value = true
  window.setTimeout(() => { copied.value = false }, 2200)
  track('checkup-copy', { market: params.market || 'none' })
}
const stickyCaption = computed(() => `${PAGE.must} ${PAGE.mustTag(dates)}`)
const stickyCta = computed(() => (step.value === STEPS.length ? (pdfState.value === 'wait' ? SEND.pdfWait : PAGE.send) : PAGE.next))
</script>

<template>
  <div ref="root" class="fk" :class="{ 'fk--sb': sticky }">
    <header class="fk-top">
      <BrandLockup class="fk-brand cu-brand" />
      <ol v-if="step !== 'thanks'" class="fk-steps cu-steps" aria-label="Шаги">
        <li v-for="(name, i) in STEPS" :key="name">
          <button
            type="button"
            :class="{ now: stepNo === i + 1, done: stepNo > i + 1 }"
            :disabled="stepNo === i + 1"
            :aria-current="stepNo === i + 1 ? 'step' : undefined"
            @click="goStep((i + 1) as Step)"
          ><span class="fk-step-n" aria-hidden="true">{{ i + 1 }}</span><span class="fk-step-l">{{ name }}</span></button>
        </li>
      </ol>
      <span v-else />
      <span />
    </header>

    <main class="fk-main">
      <!-- ШАГ 1, СТАРТ — для владельца (п. 4 правок 17:26): экран тест-драйва с `/join`, путь до результата, слайды,
           петля роста; кнопка «Начать подготовку к разбору» — синяя кнопка `/join` (п. 18, п. 17б, п. 19б). -->
      <section v-if="step === 1" class="fk-step cu-start">
        <header class="fk-drive">
          <h1 class="fk-h1">{{ STEP1.title }}</h1>
          <div v-if="scenarioLine || contextEdit" class="cu-context">
            <p v-if="scenarioLine">{{ scenarioLine }}</p>
            <button type="button" class="cu-edit" @click="openContext">Изменить</button>
            <form v-if="contextEdit" class="cu-context-edit" @submit.prevent="saveContext">
              <div class="cu-context-modes" role="radiogroup" aria-label="Сценарий">
                <button
                  v-for="item in INTENTS"
                  :key="item.id"
                  type="button"
                  role="radio"
                  :aria-checked="editIntent === item.id"
                  :class="{ on: editIntent === item.id }"
                  @click="editIntent = item.id"
                >{{ item.name }}</button>
              </div>
              <label class="cu-context-sum">
                <span>Сумма</span>
                <input
                  ref="editSumInput"
                  :value="editSumText"
                  inputmode="numeric"
                  autocomplete="off"
                  placeholder="0"
                  aria-label="Сумма"
                  @input="onEditSum"
                />
                <span>₽</span>
              </label>
              <button type="submit" class="cu-context-go">Готово</button>
            </form>
          </div>
          <div class="cu-industry">
            <span class="cu-industry-l">Отрасль:</span>
            <div class="cu-markets" role="radiogroup" aria-label="Отрасль">
              <button
                v-for="item in APPLY_MARKETS"
                :key="item.id"
                type="button"
                role="radio"
                :aria-checked="marketChoice === item.id"
                :class="{ on: marketChoice === item.id }"
                @click="chooseMarket(item.id)"
              >
                {{ item.name }}
              </button>
            </div>
          </div>
          <div class="fk-drive-body">
            <div class="cu-offer">
              <h2>{{ HERO.lead }}</h2>
              <ul class="cu-results">
                <li v-for="line in HERO.results" :key="line">{{ line }}</li>
              </ul>
              <p class="cu-next-note">{{ HERO.nextStep }}</p>
            </div>
            <div class="fk-buy">
              <p class="fk-buy-h"><b>Фокус</b></p>
              <div class="cu-pricebox">
                <div class="fk-price fk-buy-price">{{ rub(deal.price) }}<small>{{ LOOPS.f1.per }}</small></div>
                <p v-if="deal.pct" class="cu-deal"><s>{{ rub(deal.list) }}</s><span class="cu-badge">{{ HERO.discount(deal.pct) }}</span></p>
              </div>
              <button type="button" class="fk-btn primary fk-buy-go cu-go-btn" @click="goStep(2)">{{ PAGE.start }}</button>
              <div class="fk-buy-more">
                <button type="button" class="fk-buy-link" @click="modal = 'kit'"><span class="fk-buy-ic"><Layers :size="16" :stroke-width="2" aria-hidden="true" /></span><span>{{ HERO.kit }}</span><ChevronRight :size="16" aria-hidden="true" /></button>
              </div>
            </div>
          </div>
        </header>

        <!-- Версия 7 (вопрос 1 серии 15.10, правка Павла: «схему с самолетиками и датами поднять, сделать вторым
             блоком»): путь до результата — сразу под первым экраном, слайды ниже. -->
        <section v-if="path.length" class="cu-path cu-path--top" :aria-label="HERO.path">
          <h3 class="cu-sec-h">{{ HERO.path }}</h3>
          <ol class="cu-track">
            <li v-for="pt in path" :key="pt.id" class="cu-pt" :class="{ now: pt.now, done: pt.done, last: !pt.gap && pt.id === 'result' }">
              <span class="cu-dotp" aria-hidden="true" />
              <span class="cu-pt-t">
                <span class="cu-pt-date">{{ pt.abbr }}<small v-if="pt.mark" class="cu-now">{{ pt.mark }}</small></span>
                <b class="cu-pt-name">{{ pt.name }}</b>
                <small class="cu-pt-line">{{ pt.line }}</small>
              </span>
              <!-- Дни до следующей точки — на полосе к ней. -->
              <span v-if="pt.gap" class="cu-gap">{{ pt.gap }}</span>
            </li>
          </ol>
        </section>

        <div class="cu-slides">
          <UltraCarousel :key="marketChoice" :slides="slides" :label="PAGE.slides" />
        </div>

        <!-- Петля роста (версия 6, п. 6 правок 20:01): проще, с лентой пути внутри и бейджем «Доводим до результата»;
             что уже сказано в первом экране, здесь не повторяется. Лента пути с версии 7 стоит вторым блоком шага. -->
        <section class="cu-loop" :aria-label="HERO.loopTitle">
          <div class="cu-loop-top">
            <div class="cu-loop-fig"><LoopFigure id="f1" size="md" /></div>
            <div class="cu-loop-t">
              <h2 class="cu-loop-h">{{ HERO.loopTitle }}</h2>
              <p>{{ keep(HERO.loopLine) }}</p>
              <button type="button" class="cu-duty" @click="modal = 'duty'"><DutySign :size="18" :stroke-width="1.75" aria-hidden="true" /><span>{{ CONFIG.duty }}</span><ChevronRight :size="15" aria-hidden="true" /></button>
            </div>
          </div>
          <p class="cu-next">
            <span class="cu-next-fig"><LoopFigure id="f4" size="sm" /></span>
            <span>{{ HERO.nextLine(rub(F4.price), rub(deal.price)) }}</span>
          </p>
        </section>
        <button type="button" class="fk-btn primary fk-buy-go cu-go-btn cu-go-end" @click="goStep(2)">{{ PAGE.start }}</button>
      </section>

      <!-- ШАГ 2, ЦИФРЫ — чек-лист: короткие карточки со счётом, строка открывает ответ в модалке (п. 8, п. 10, п. 11). -->
      <section v-else-if="step === 2" class="fk-step cu-col">
        <header class="cu-head">
          <h1 class="fk-form-h">{{ PAGE.numbers }}</h1>
          <p class="fk-cfg-line">{{ keep(PAGE.numbersNote) }}</p>
        </header>
        <section v-for="card in [{ id: 'about', title: PAGE.about, rows: x.about.rows }, { id: 'must', title: PAGE.must, rows: x.must.rows }, { id: 'have', title: PAGE.have, rows: x.have.rows }]" :key="card.id" class="fk-cfg" :aria-label="card.title">
          <div class="cu-card-head">
            <!-- П. 8 правок 20:01: дата нужного — в одной строке с заголовком. -->
            <h2 class="fk-cfg-h">{{ card.title }}<template v-if="card.id === 'must'"> <span class="cu-due">{{ PAGE.mustTag(dates) }}</span></template></h2>
            <span class="cu-count" :class="{ full: card.rows.every((q) => q.ok) }">{{ PAGE.done(card.rows.filter((q) => q.ok).length, card.rows.length) }}</span>
          </div>
          <div class="cu-plates">
            <button v-for="q in card.rows" :key="q.id" type="button" class="cu-plate" :class="`is-${stateOf(q.id as string, q.ok)}`" @click="openRow(q.id as string)">
              <span class="cu-mark" aria-hidden="true">
                <Check v-if="stateOf(q.id as string, q.ok) === 'ok'" :size="14" :stroke-width="3" />
                <!-- П. 9 правок 20:01: часы без второй рамки — круг отметки и есть циферблат, стрелки той же толщины, что галочка. -->
                <svg v-else-if="stateOf(q.id as string, q.ok) === 'prep'" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.4V7.3l2.5 1.5" /></svg>
                <Minus v-else-if="stateOf(q.id as string, q.ok) === 'none'" :size="14" :stroke-width="3" />
              </span>
              <span class="cu-plate-t"><b>{{ q.label }}</b><small>{{ q.value }}</small></span>
              <ChevronRight :size="18" aria-hidden="true" />
            </button>
          </div>
          <!-- П. 16: вместо «чего нет — снимем на разборе» — сколько из 90 минут разбора уйдёт на цифры и сколько на стратегию. -->
          <div v-if="card.id === 'have'" class="cu-time">
            <p class="fk-cfg-line">{{ keep(PAGE.haveTag) }}</p>
            <p class="cu-time-h">{{ TIME.title }}</p>
            <div class="cu-time-bar" aria-hidden="true">
              <span class="cu-time-num" :style="{ flexGrow: split.numbers }" />
              <span class="cu-time-str" :style="{ flexGrow: split.strategy }" />
            </div>
            <div class="cu-time-legend">
              <span><i class="cu-time-num" />{{ TIME.numbers }}<b>{{ TIME.min(split.numbers) }}</b></span>
              <span><i class="cu-time-str" />{{ TIME.strategy }}<b>{{ TIME.min(split.strategy) }}</b></span>
            </div>
            <small class="cu-time-note">{{ TIME.note }}</small>
          </div>
        </section>
        <p class="cu-saved">{{ PAGE.saved }}</p>
      </section>

      <!-- ШАГ 3, ДРАЙВЕРЫ — плашка модели (п. 19), направления раскрываются, отметки — быстрым выбором. -->
      <section v-else-if="step === 3" class="fk-step cu-col">
        <header class="cu-head">
          <h1 class="fk-form-h">{{ DRIVERS.title }}</h1>
          <p class="fk-cfg-line cu-what">{{ keep(DRIVERS.what) }}</p>
          <p class="fk-cfg-line">{{ set ? keep(DRIVERS.line(set.name, set.checked)) : DRIVERS.lineNone }}</p>
        </header>
        <!-- П. 9: модель бизнеса — выпадающим списком, предвыбрана из ссылки («Экспедитор» у Фуры). -->
        <div v-if="set && modelSpec" class="cu-note-plate">
          <label class="cu-select">
            <span>{{ DRIVERS.modelPick }}</span>
            <span class="cu-select-box">
              <select :value="s.model" :aria-label="DRIVERS.modelPick" @change="setModel(($event.target as HTMLSelectElement).value)">
                <option value="">{{ DRIVERS.modelAll }}</option>
                <option v-for="o in modelSpec.options" :key="o.id" :value="o.id">{{ o.name }}</option>
              </select>
              <ChevronDown :size="18" aria-hidden="true" />
            </span>
          </label>
          <p>{{ DRIVERS.modelShown(shownDrivers.length, otherCount) }}</p>
        </div>
        <template v-if="set">
          <!-- Слово Михаила 16.10, 10:04 («где кнопка добавить свой драйвер бардак и неразбериха»), выбор «Две части: рынок и
               своё»: сначала драйверы рынка — отметить, затем своё одной карточкой. Направления «Ещё драйверов рынка» стоят
               под ней отступом. -->
          <div class="cu-part">
            <h2 class="cu-part-h">{{ DRIVERS.partMarket }}</h2>
            <p class="cu-part-line">{{ DRIVERS.how }}</p>
          </div>
          <template v-for="dir in stepBlocks" :key="dir.id">
            <!-- Версия 7: «Ещё драйверы рынка» свёрнуты, когда у рынка есть подтверждённые владельцами. -->
            <button v-if="dir.kind === 'more'" type="button" class="cu-more" :aria-expanded="showMore" @click="showMore = !showMore">
              <span class="cu-dir-t"><b>{{ DRIVERS.more }}</b><small>{{ DRIVERS.moreLine(moreCount) }}</small></span>
              <ChevronDown :size="18" :class="{ up: showMore }" aria-hidden="true" />
            </button>
            <section v-else class="fk-cfg cu-dir" :class="[`cu-dir--${dir.kind}`, { 'cu-dir--nested': hasConf && dir.kind === 'dir' }]" :data-dir="dir.id" :aria-label="dir.title">
              <button type="button" class="cu-dir-head" :aria-expanded="openDirs.has(dir.id)" @click="toggleDir(dir.id)">
                <span class="cu-dir-t"><b>{{ dir.title }}</b><small v-if="dirSummary(dir.id)">{{ dirSummary(dir.id) }}</small><small v-else-if="dir.line">{{ dir.line }}</small></span>
                <span class="cu-count" :class="{ full: markedIn(driversOf(dir.id)) === driversOf(dir.id).length }">{{ PAGE.done(markedIn(driversOf(dir.id)), driversOf(dir.id).length) }}</span>
                <ChevronDown :size="18" :class="{ up: openDirs.has(dir.id) }" aria-hidden="true" />
              </button>
              <div v-if="openDirs.has(dir.id)" class="cu-plates">
                <div v-for="d in driversOf(dir.id)" :key="d.id" class="cu-plate cu-plate--drv" :class="{ off: s.drv[d.id] === 'no' }">
                  <p class="cu-row-t">
                    <b>{{ d.title }}</b>
                    <small>{{ keep(d.hint) }}</small>
                  </p>
                  <div class="cu-seg cu-seg--marks" role="radiogroup" :aria-label="d.title">
                    <!-- Слово Михаила 15.10, 20:17: имя целиком и мелкая подпись, что ответ значит. -->
                    <button v-for="o in DRIVERS.marks" :key="o.id" type="button" role="radio" :aria-checked="s.drv[d.id] === o.id" @click="setMark(d, o.id)"><span class="cu-mark-t"><b>{{ o.name }}</b><small>{{ o.line }}</small></span></button>
                  </div>
                  <!-- П. 10: цифра драйвера полем; пустое уходит в PDF и .md задачей «прислать». -->
                  <label v-if="(s.drv[d.id] === 'do' || s.drv[d.id] === 'want') && d.metric" class="cu-num">
                    <span>{{ DRIVERS.num(d.metric, s.drv[d.id]) }}</span>
                    <input v-model="s.num[d.id]" class="fk-input cu-input" type="text" autocomplete="off" :placeholder="DRIVERS.numPlaceholder" />
                    <small v-if="!(s.num[d.id] || '').trim()">{{ DRIVERS.numLater }}</small>
                  </label>
                </div>
              </div>
            </section>
          </template>
          <p class="cu-open">{{ DRIVERS.open(x.drivers.open.length) }}</p>
        </template>

        <!-- Вторая часть — свои драйверы. Слово Михаила 16.10, 10:26: «тут просто добавляю, и группа „свои“ автоматически
             присваивается», вес и паспорт — на шаге «Вклад» в модалке; свои направления, добавление в направление, поле
             «Что ещё делаете…» и «Как у вас устроено сейчас» сняты. -->
        <div class="cu-part">
          <h2 class="cu-part-h">{{ DRIVERS.mineTitle }}</h2>
          <p class="cu-part-line">{{ DRIVERS.mineLine }}</p>
        </div>
        <section class="fk-cfg cu-mine-card" :aria-label="DRIVERS.mineTitle">
          <ul v-if="mine.length" class="cu-mine-list">
            <li v-for="d in mine" :key="d.id">
              <span class="cu-mine-t">{{ d.title }}<small v-if="d.dir && set && set.directions.some((x) => x.id === d.dir)">{{ dirTitleOf(set, d) }}</small></span>
              <button type="button" class="cu-x" :aria-label="`${WEIGHT.remove}: ${d.title}`" @click="removeMine(d.id)"><X :size="14" aria-hidden="true" /></button>
            </li>
          </ul>
          <form class="cu-mine-new" @submit.prevent="addMineMain">
            <label for="cu-mine-new" class="cu-mine-new-h">{{ DRIVERS.mineNew }}</label>
            <div class="cu-add">
              <input id="cu-mine-new" v-model="mainDraft" class="fk-input cu-input" type="text" autocomplete="off" :placeholder="DRIVERS.mineExample" />
              <button type="submit" class="cu-add-go" :disabled="!mainDraft.trim()"><Plus :size="16" aria-hidden="true" />{{ DRIVERS.mineGo }}</button>
            </div>
          </form>
        </section>
      </section>

      <!-- ШАГ 4, ВКЛАД — сводка 50 / 30 / 20 и вход в модалку разбора (п. 15, п. 17). -->
      <section v-else-if="step === 4" class="fk-step cu-col">
        <header class="cu-head">
          <h1 class="fk-form-h">{{ WEIGHT.title }}</h1>
          <!-- Слово Михаила 16.10, 11:18: под заголовком синий бейдж с треугольником и восклицательным знаком. -->
          <p class="cu-eng"><span class="cu-badge cu-badge--eng"><TriangleAlert :size="15" :stroke-width="2.25" aria-hidden="true" />{{ WEIGHT.engineer }}</span></p>
          <p class="fk-cfg-line">{{ keep(WEIGHT.line) }}</p>
        </header>
        <section v-if="!doing.length" class="fk-cfg">
          <p class="fk-cfg-line">{{ keep(WEIGHT.empty) }}</p>
          <button type="button" class="fk-go-link" @click="goStep(3)">{{ WEIGHT.back }}<ChevronRight :size="16" aria-hidden="true" /></button>
        </section>
        <template v-else>
          <section class="fk-cfg" :aria-label="WEIGHT.title">
            <div class="cu-bar" :style="{ gridTemplateColumns: tierCols }" aria-hidden="true">
              <span v-for="t in x.weight.tiers" :key="t.id" class="cu-bar-seg" :class="[`cu-bar-seg--${t.id}`, { on: t.items.length }]" />
            </div>
            <div class="cu-split-cols" :style="{ gridTemplateColumns: tierCols }">
              <div v-for="t in x.weight.tiers" :key="t.id" class="cu-split-col">
                <b>{{ t.name }}</b>
                <span class="cu-split-share">{{ WEIGHT.tiers.find((w) => w.id === t.id)?.hint }}</span>
                <span class="cu-split-n">{{ t.items.length }}</span>
              </div>
            </div>
            <p v-if="x.weight.left.length" class="cu-open">{{ WEIGHT.left(x.weight.left.length) }}</p>
            <button type="button" class="fk-btn primary" @click="openWeight()">{{ WEIGHT.open }}</button>
          </section>
          <!-- Второй дашборд (п. 8): сколько драйверов в каждом направлении рынка. -->
          <section v-if="dirBars.length" class="fk-cfg" :aria-label="WEIGHT.dirTitle">
            <h2 class="fk-cfg-h">{{ WEIGHT.dirTitle }}</h2>
            <ul class="cu-dirbars">
              <li v-for="b in dirBars" :key="b.id" :class="{ zero: !b.n }">
                <span class="cu-dirbars-t">{{ b.title }}</span>
                <span class="cu-dirbars-bar" aria-hidden="true"><i :style="{ width: `${b.w * 100}%` }" /></span>
                <b>{{ b.n }}</b>
              </li>
            </ul>
          </section>
          <section class="fk-cfg" :aria-label="WEIGHT.list">
            <div class="cu-card-head">
              <h2 class="fk-cfg-h">{{ WEIGHT.list }}</h2>
              <span class="cu-count">{{ WEIGHT.count(doing.length) }}</span>
            </div>
            <!-- Как активные драйверы в Треке: группами направлений, переключатель «Направления / Вес» (п. 8). -->
            <div v-if="doing.length >= 2" class="cu-by" role="tablist" :aria-label="WEIGHT.list">
              <button v-for="o in [{ id: 'direction', name: WEIGHT.byDirection }, { id: 'tier', name: WEIGHT.byTier }]" :key="o.id" type="button" role="tab" :aria-selected="weightBy === o.id" :class="{ on: weightBy === o.id }" @click="weightBy = o.id as 'direction' | 'tier'">{{ o.name }}</button>
            </div>
            <div v-for="g in doingGroups" :key="g.id || 'none'" class="cu-grp">
              <!-- П. 19 правок 20:01: число драйверов группы — в сером кружке. -->
              <p class="cu-grp-h">{{ g.title }}<span class="cu-grp-n">{{ g.items.length }}</span></p>
              <div class="cu-plates">
                <button v-for="d in g.items" :key="d.id" type="button" class="cu-plate" :class="tierOf(d.id) ? 'is-ok' : 'is-open'" @click="openWeight(d.id)">
                  <!-- 16.10, 11:18: пустой кружок читался «не подтверждён». 12:12: пустое место — «дырка»; у драйвера без веса
                       серый кружок с чёрточкой — «пока не в группе», не кнопка. -->
                  <span v-if="tierOf(d.id)" class="cu-mark" aria-hidden="true"><Check :size="14" :stroke-width="3" /></span>
                  <span v-else class="cu-mark cu-mark--off" aria-hidden="true"><Minus :size="14" :stroke-width="3" /></span>
                  <span class="cu-plate-t"><b>{{ d.title }}</b><small>{{ tierOf(d.id) ? tierOf(d.id)!.name : WEIGHT.noTier }}</small></span>
                  <ChevronRight :size="18" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        </template>
        <!-- 16.10, 15:23: стандарты — внизу шага, с возвратом в драйверы. -->
        <section v-if="stdBack.length" class="fk-cfg cu-std" :aria-label="WEIGHT.stdTitle">
          <p class="cu-std-h">{{ WEIGHT.stdTitle }}</p>
          <div v-for="d in stdBack" :key="d.id" class="cu-std-row">
            <span>{{ d.title }}</span>
            <button type="button" class="cu-std-back" @click="unStd(d.id)">{{ WEIGHT.stdBack }}</button>
          </div>
        </section>
      </section>

      <!-- ШАГ 5, ОТПРАВКА — встреча календарём и колесом (п. 7), сводка блоками с отметками (п. 13), серые кнопки (п. 12). -->
      <section v-else-if="step === 5" class="fk-step cu-col">
        <header class="cu-head"><h1 class="fk-form-h">{{ SEND.title }}</h1></header>
        <section class="fk-cfg" aria-labelledby="cu-meet-h">
          <h2 id="cu-meet-h" class="fk-cfg-h">{{ SEND.meet }}</h2>
          <p class="fk-cfg-line">{{ keep(SEND.meetLine) }}</p>
          <MeetPicker v-model:day="s.meetDay" v-model:time="s.meetTime" :last="dates ? dates.dueDate : null" />
          <p v-if="x.send.rows[0].ok" class="cu-chosen">{{ SEND.meetChosen(x.send.rows[0].value) }}</p>
        </section>
        <section class="fk-cfg" aria-labelledby="cu-where-h">
          <div class="cu-card-head cu-card-head--wrap">
            <h2 id="cu-where-h" class="fk-cfg-h">{{ SEND.where }}</h2>
            <span class="cu-badge cu-badge--lg">{{ SEND.whereTag(dates) }}</span>
          </div>
          <div class="fk-radios fk-checks cu-checks" role="group" :aria-label="SEND.where">
            <button v-for="o in FLOW.where.options" :key="o.id" type="button" role="checkbox" :aria-checked="isWhere(o.id)" :aria-disabled="o.locked || undefined" :class="{ locked: o.locked }" @click="toggleWhere(o.id)">
              <span class="fk-dot" /><span class="fk-radio-t"><b>{{ o.name }}<small v-if="o.locked" class="fk-tag">{{ FLOW.where.always }}</small></b><small>{{ keep(o.line) }}</small></span>
            </button>
          </div>
        </section>
        <section class="fk-cfg" aria-labelledby="cu-sum-h">
          <h2 id="cu-sum-h" class="fk-cfg-h">{{ SEND.sum }}</h2>
          <div class="cu-plates">
            <div v-for="b in blocks" :key="b.id" class="cu-blk">
              <button type="button" class="cu-blk-head" :aria-expanded="openBlocks.has(b.id)" @click="toggleBlock(b.id)">
                <b>{{ b.title }}</b>
                <span class="cu-count" :class="{ full: b.done === b.total }">{{ PAGE.done(b.done, b.total) }}</span>
                <ChevronDown :size="18" :class="{ up: openBlocks.has(b.id) }" aria-hidden="true" />
              </button>
              <p v-if="!openBlocks.has(b.id) && b.miss" class="cu-blk-miss">{{ b.miss }}</p>
              <ul v-if="openBlocks.has(b.id)" class="cu-checklist">
                <li v-for="q in b.rows" :key="q.label" :class="{ ok: q.ok }">
                  <span class="cu-mark" aria-hidden="true"><Check v-if="q.ok" :size="14" :stroke-width="3" /></span>
                  <span><b>{{ q.label }}</b><small>{{ q.value }}</small></span>
                </li>
              </ul>
            </div>
          </div>
        </section>
        <!-- П. 7: «Отправить Павлу» снята до сервера — сопроводительный текст сверху и «Скачать PDF». -->
        <section class="fk-cfg" aria-labelledby="cu-cover-h">
          <h2 id="cu-cover-h" class="fk-cfg-h">{{ SEND.cover }}</h2>
          <p class="fk-cfg-line">{{ keep(SEND.coverLine) }}</p>
          <pre class="cu-cover">{{ cover }}</pre>
          <button type="button" class="cu-grey cu-grey--wide" @click="copyText"><Copy :size="18" aria-hidden="true" />{{ copied ? SEND.copied : SEND.copy }}</button>
        </section>
        <div class="cu-go">
          <button type="button" class="fk-btn primary cu-pdf" :disabled="pdfState === 'wait'" @click="downloadPdf"><FileDown :size="18" aria-hidden="true" />{{ pdfState === 'wait' ? SEND.pdfWait : PAGE.send }}</button>
          <p v-if="pdfState === 'fail'" class="cu-fail">{{ SEND.pdfFail }}</p>
          <!-- П. 20 правок 20:01: «Скачать .md» на холсте страницы — белой плашкой с обводкой, серая сливалась с фоном. -->
          <button type="button" class="cu-grey cu-grey--wide cu-grey--page" @click="download"><Download :size="18" aria-hidden="true" />{{ SEND.md }}</button>
          <p class="fk-after">{{ SEND.files }} {{ SEND.nda }} <a class="cu-a" href="/confidentiality" target="_blank" rel="noopener">{{ SEND.ndaLink }}</a>.</p>
        </div>
      </section>

      <!-- «Всё прозрачно.» — баннером, полный блок в модалке (п. 9 правок 17:26); ниже основного (п. 21 правок 18:47). -->
      <button type="button" class="cu-docs" @click="modal = 'docs'">
        <span class="cu-docs-ic" aria-hidden="true"><ShieldCheck :size="22" :stroke-width="1.75" /></span>
        <span class="cu-plate-t"><b>{{ PAGE.docs }}</b><small>{{ PAGE.docsLine }}</small></span>
        <ChevronRight :size="18" aria-hidden="true" />
      </button>
    </main>

    <!-- Пилюля «Честная цифра × Ранскеил». Прежний блок B2B2B не возвращать. -->
    <div class="fk-foot" :class="{ 'fk-foot--sticky': sticky }">
      <SiteFooter />
    </div>

    <StickyBar v-if="sticky" :price="`${r.done} из ${r.total}`" :price-label="VIEW.title" :caption="stickyCaption" :change="PAGE.view" :cta="stickyCta" @open="modal = 'view'" @change="modal = 'view'" @go="stickyGo" />

    <!-- ОТВЕТ СТРОКИ — модалка с «Дальше» по своей карточке. -->
    <Modal :open="modal === 'row'" :title="rowTitle" @close="modal = ''">
      <div class="cu-ed">
        <p v-if="rowPos" class="cu-ed-pos">{{ PAGE.rowCount(rowPos, QUEUE.length) }}</p>
        <template v-if="row === 'scope'">
          <p class="fk-cfg-line">{{ keep(MUST.scope.line) }}</p>
          <div class="fk-radios" role="radiogroup" :aria-label="MUST.scope.name">
            <button v-for="o in MUST.scope.options" :key="o.id" type="button" role="radio" :aria-checked="s.scope === o.id" @click="s.scope = o.id">
              <span class="fk-dot" /><span class="fk-radio-t"><b>{{ o.name }}</b><small>{{ o.line }}</small></span>
            </button>
          </div>
          <input v-if="s.scope === 'part'" v-model="s.scopeName" class="fk-input cu-input" type="text" autocomplete="off" :aria-label="MUST.scope.options[1].line" :placeholder="MUST.scope.placeholder" />
        </template>
        <template v-else-if="row === 'model' && modelSpec">
          <div class="fk-radios" role="radiogroup" :aria-label="modelSpec.name">
            <button v-for="o in modelSpec.options" :key="o.id" type="button" role="radio" :aria-checked="s.model === o.id" @click="s.model = o.id">
              <span class="fk-dot" /><span class="fk-radio-t"><b>{{ o.name }}</b><small>{{ o.line }}</small></span>
            </button>
          </div>
        </template>
        <template v-else-if="isHowRow(row)">
          <p class="fk-cfg-line">{{ keep(howLine(row)) }}</p>
          <div class="cu-seg cu-seg--how" role="radiogroup" :aria-label="rowTitle">
            <button v-for="o in HOW" :key="o.id" type="button" role="radio" :aria-checked="s.how[row] === o.id" @click="setHow(row, o.id)"><span class="fk-dot" /><span>{{ howName(o, dates) }}</span></button>
          </div>
          <input v-if="s.how[row] === 'link'" v-model="s.link[row]" class="fk-input cu-input" type="url" inputmode="url" autocomplete="off" :aria-label="rowTitle" :placeholder="LINK_PLACEHOLDER" />
          <p v-if="s.how[row] === 'prep'" class="cu-need">{{ dates ? `Подготовите к ${dates.dueShort} — так и напишем Павлу` : 'Подготовите к сроку — так и напишем Павлу' }}</p>
          <p v-if="s.how[row] === 'file'" class="cu-need">{{ SEND.files }}</p>
        </template>
        <template v-else-if="row === 'basis'">
          <div class="fk-radios" role="radiogroup" :aria-label="MUST.basis.name">
            <button v-for="o in MUST.basis.when" :key="o.id" type="button" role="radio" :aria-checked="s.basis.when === o.id" @click="s.basis.when = o.id">
              <span class="fk-dot" /><span class="fk-radio-t"><b>{{ o.name }}</b><small>{{ o.line }}</small></span>
            </button>
          </div>
          <div class="cu-seg cu-seg--2" role="radiogroup" aria-label="НДС">
            <button v-for="o in MUST.basis.vat" :key="o.id" type="button" role="radio" :aria-checked="s.basis.vat === o.id" @click="s.basis.vat = o.id"><span class="fk-dot" /><span>{{ o.name }}</span></button>
          </div>
        </template>
        <template v-else-if="row === 'agreed'">
          <div class="fk-radios" role="radiogroup" :aria-label="rowTitle">
            <button v-for="o in MUST.agreed.options" :key="o.id" type="button" role="radio" :aria-checked="s.agreed === o.id" @click="s.agreed = o.id">
              <span class="fk-dot" /><span class="fk-radio-t"><b>{{ o.name }}</b><small>{{ o.line }}</small></span>
            </button>
          </div>
        </template>
        <template v-else-if="row === 'goal'">
          <p class="fk-cfg-line">{{ MUST.goal.line }}</p>
          <div class="cu-seg" role="radiogroup" :aria-label="rowTitle">
            <button v-for="o in MUST.goal.how" :key="o.id" type="button" role="radio" :aria-checked="s.goalHow === o.id" @click="s.goalHow = o.id"><span class="fk-dot" /><span>{{ o.name }}</span></button>
          </div>
          <input v-if="s.goalHow === 'text'" v-model="s.goal" class="fk-input cu-input" type="text" autocomplete="off" :aria-label="rowTitle" :placeholder="MUST.goal.placeholder" />
        </template>
        <template v-else-if="row === 'who'">
          <p class="fk-cfg-line">{{ keep(MUST.who.line) }}</p>
          <input v-model="s.who" class="fk-input cu-input" type="text" autocomplete="off" :aria-label="MUST.who.name" :placeholder="MUST.who.placeholder" />
          <ContactInput id="cu-contact" v-model="s.contact" :aria-label="MUST.who.contact" :placeholder="MUST.who.contactPlaceholder" />
        </template>
        <template v-else-if="row === 'whoPlan'">
          <p class="fk-cfg-line">{{ keep(MUST.whoPlan.line) }}</p>
          <button type="button" role="switch" class="fk-opt cu-opt cu-opt--flat" :class="{ on: s.whoPlanSame }" :aria-checked="s.whoPlanSame" @click="s.whoPlanSame = !s.whoPlanSame">
            <span class="fk-opt-t"><b>{{ MUST.whoPlan.same }}<template v-if="whoName(s)"> — {{ whoName(s) }}</template></b></span>
            <span class="fk-switch" aria-hidden="true"><span /></span>
          </button>
          <input v-if="!s.whoPlanSame" v-model="s.whoPlan" class="fk-input cu-input" type="text" autocomplete="off" :aria-label="MUST.whoPlan.name" :placeholder="MUST.whoPlan.placeholder" />
        </template>
        <button type="button" class="fk-btn primary cu-ed-go" @click="rowNext">{{ nextOf(row) ? PAGE.nextRow : PAGE.ready }}</button>
      </div>
    </Modal>

    <!-- ВКЛАД — слева драйверы, справа вклад и паспорт драйвера, как «Комплектация» на `/join` (п. 17). -->
    <Modal :open="modal === 'weight'" :title="WEIGHT.title" wide @close="modal = ''">
      <p class="cu-eng cu-eng--modal"><span class="cu-badge cu-badge--eng"><TriangleAlert :size="15" :stroke-width="2.25" aria-hidden="true" />{{ WEIGHT.engineer }}</span></p>
      <div v-if="drv || stdBack.length" ref="wt" class="cu-wt">
        <aside class="cu-wt-nav" :aria-label="WEIGHT.list">
          <p v-if="stdBack.length && doing.length" class="cu-std-h cu-wt-grp">{{ WEIGHT.doingTitle }}</p>
          <div class="cu-wt-list" role="tablist" :aria-label="WEIGHT.list">
            <div v-for="d in doing" :key="d.id" class="cu-wt-item">
              <button type="button" role="tab" :aria-selected="drv.id === d.id" :class="{ on: drv.id === d.id }" @click="pickWeight(d.id)">
                <span class="cu-mark-gap" aria-hidden="true" />
                <span>{{ d.title }}<small :class="{ none: !tierOf(d.id) }">{{ tierOf(d.id) ? tierOf(d.id)!.name : WEIGHT.noTier }}</small></span>
              </button>
              <!-- Версия 7: галочка — кнопка, нажатие снимает вес (слово Михаила 17:39). -->
              <button v-if="tierOf(d.id)" type="button" class="cu-mark ok cu-wt-check" :aria-label="WEIGHT.unset(d.title)" :title="WEIGHT.unset(d.title)" @click="unsetTier(d.id)"><Check :size="14" :stroke-width="3" aria-hidden="true" /></button>
              <!-- 16.10, 12:12 («там просто дырка»): без веса — серый кружок с чёрточкой; нажатие проходит в строку драйвера. -->
              <span v-else class="cu-mark cu-mark--off cu-wt-check" aria-hidden="true"><Minus :size="14" :stroke-width="3" /></span>
            </div>
          </div>
          <!-- 16.10, 15:23: отмеченный стандартом не пропадает, возвращается одной кнопкой; 15:25 — две группы слева:
               «Драйверы» и «Стандарты». -->
          <div v-if="stdBack.length" class="cu-std" :aria-label="WEIGHT.stdTitle">
            <p class="cu-std-h">{{ WEIGHT.stdTitle }}</p>
            <div v-for="d in stdBack" :key="d.id" class="cu-std-row">
              <span>{{ d.title }}</span>
              <button type="button" class="cu-std-back" @click="unStd(d.id)">{{ WEIGHT.stdBack }}</button>
            </div>
          </div>
        </aside>
        <div v-if="drv" class="cu-wt-main">
          <!-- П. 14 правок 20:01: дашборд вклада в модалке — тёмным, чтобы отделялся от блоков паспорта ниже. -->
          <div class="cu-wt-dash" data-theme="ultra-dark">
            <div class="cu-bar" :style="{ gridTemplateColumns: tierCols }" aria-hidden="true">
              <span v-for="t in x.weight.tiers" :key="t.id" class="cu-bar-seg" :class="[`cu-bar-seg--${t.id}`, { on: t.items.length }]" />
            </div>
            <div class="cu-split-cols" :style="{ gridTemplateColumns: tierCols }">
              <div v-for="t in x.weight.tiers" :key="t.id" class="cu-split-col">
                <b>{{ t.name }}</b>
                <span class="cu-split-share">{{ WEIGHT.tiers.find((w) => w.id === t.id)?.hint }}</span>
                <span class="cu-split-n cu-split-n--sm">{{ t.items.length }}</span>
              </div>
            </div>
          </div>
          <article class="cu-wt-hero">
            <b>{{ drv.title }}</b>
            <small v-if="!((drv as { mine?: boolean }).mine && OWN_DIRS.length > 1)">{{ WEIGHT.dir }}: {{ dirTitleOf(set, drv) }}</small>
            <div v-else class="cu-dir-pick">
              <label class="cu-select">
                <span>{{ WEIGHT.dir }}</span>
                <span class="cu-select-box">
                  <select v-model="dirDraft" :aria-label="WEIGHT.dir">
                    <option v-for="o in OWN_DIRS" :key="o.id || 'own'" :value="o.id">{{ o.title }}</option>
                  </select>
                  <ChevronDown :size="18" aria-hidden="true" />
                </span>
              </label>
              <button type="button" class="cu-dir-go" :disabled="!dirChanged" @click="applyOwnDir">{{ WEIGHT.dirApply }}</button>
            </div>
            <small>{{ WEIGHT.metric }}: {{ drv.metric }}, за 3 месяца</small>
          </article>
          <div class="cu-wt-part">
            <h3>{{ WEIGHT.tier }}</h3>
            <!-- Версия 7: имена ступеней без процентов и одна фраза (слово Михаила 15.10). -->
            <p class="cu-wt-line">{{ keep(WEIGHT.line) }}</p>
            <div class="cu-seg cu-tiers" role="radiogroup" :aria-label="WEIGHT.tier">
              <button v-for="t in WEIGHT.tiers" :key="t.id" type="button" role="radio" :aria-checked="s.tier[drv.id] === t.id" @click="setTier(drv.id, t.id)"><b>{{ t.name }}</b><small>{{ t.hint }}</small></button>
            </div>
            <button type="button" class="cu-grey cu-std-btn" @click="markStd(drv.id)">{{ WEIGHT.isStd }}</button>
          </div>
          <!-- 16.10, 15:25: блок «Направление» с чипами снят — выбор одним списком в карточке драйвера выше. -->
          <div class="cu-wt-part">
            <h3>{{ WEIGHT.moves }}</h3>
            <p class="cu-wt-line">{{ WEIGHT.movesLine }}</p>
            <div class="cu-chips" role="radiogroup" :aria-label="WEIGHT.moves">
              <button v-for="o in MOVES" :key="o.id" type="button" role="radio" class="cu-chip" :aria-checked="s.moves[drv.id] === o.id" @click="setMoves(drv.id, o.id)">{{ o.name }}</button>
            </div>
          </div>
          <div class="cu-wt-part">
            <h3>{{ WEIGHT.since }}</h3>
            <div class="cu-since" role="radiogroup" :aria-label="WEIGHT.since">
              <button v-for="b in SINCE_BUCKETS" :key="b.id" type="button" role="radio" :aria-checked="s.sinceBucket[drv.id] === b.id" @click="setSince(drv.id, b.id)">{{ b.name }}</button>
            </div>
            <button type="button" class="fk-go-link" :aria-expanded="refine" @click="refine = !refine">{{ WEIGHT.sinceRefine }}<ChevronDown :size="16" :class="{ up: refine }" aria-hidden="true" /></button>
            <div v-if="refine" class="cu-months">
              <button v-for="m in MONTHS" :key="m.ym" type="button" :class="{ on: s.sinceYM[drv.id] === m.ym && !s.sinceEarlier[drv.id] }" @click="setSinceMonth(drv.id, m.ym)"><b>{{ m.name }}</b><small>{{ m.year }}</small></button>
              <button type="button" :class="{ on: !!s.sinceEarlier[drv.id] && s.sinceBucket[drv.id] === 'month-pick' }" @click="setSinceMonth(drv.id, MONTHS[MONTHS.length - 1].ym, true)"><b>{{ WEIGHT.sinceEarlier }}</b><small>{{ MONTHS[MONTHS.length - 1].year }}</small></button>
            </div>
          </div>
          <div class="cu-wt-part">
            <h3>{{ WEIGHT.who }}</h3>
            <div class="cu-chips" role="group" :aria-label="WEIGHT.who">
              <button v-for="o in WEIGHT.by" :key="o.id" type="button" role="checkbox" class="cu-chip" :aria-checked="isBy(drv.id, o.id)" @click="toggleBy(drv.id, o.id)">{{ o.name }}</button>
            </div>
            <!-- П. 16 правок 20:01: «Другое» — своими словами. -->
            <input v-if="isBy(drv.id, 'other')" v-model="s.byOther[drv.id]" class="fk-input cu-input" type="text" autocomplete="off" :aria-label="WEIGHT.who" :placeholder="WEIGHT.byOtherPlaceholder" />
          </div>
          <div class="cu-wt-part">
            <h3>{{ WEIGHT.owner }}</h3>
            <input v-model="s.owner[drv.id]" class="fk-input cu-input" type="text" autocomplete="off" :aria-label="WEIGHT.owner" :placeholder="WEIGHT.ownerPlaceholder" />
          </div>
          <button type="button" class="fk-btn primary" @click="weightNext">{{ doing.findIndex((d) => d.id === drv!.id) < doing.length - 1 ? WEIGHT.next : WEIGHT.done }}</button>
        </div>
      </div>
    </Modal>

    <!-- ВИД СВЕРХУ — те же блоки, что «Что уйдёт Павлу», с отметками и переходом к шагу. -->
    <Modal :open="modal === 'view'" :title="VIEW.title" @close="modal = ''">
      <div class="cu-ov">
        <section v-for="b in blocks" :key="b.id" class="cu-ov-card">
          <div class="cu-ov-head"><h3 class="cu-ov-h">{{ b.title }}</h3><span class="cu-ov-big">{{ b.done }} из {{ b.total }}</span></div>
          <ul class="cu-checklist">
            <li v-for="q in b.rows" :key="q.label" :class="{ ok: q.ok }">
              <span class="cu-mark" aria-hidden="true"><Check v-if="q.ok" :size="14" :stroke-width="3" /></span>
              <span><b>{{ q.label }}</b><small>{{ q.value }}</small></span>
            </li>
          </ul>
          <button type="button" class="fk-go-link" @click="jump(b.step)">{{ VIEW.go }}<ChevronRight :size="16" aria-hidden="true" /></button>
        </section>
      </div>
      <div class="cu-go">
        <button type="button" class="fk-btn primary cu-pdf" :disabled="pdfState === 'wait'" @click="downloadPdf"><FileDown :size="18" aria-hidden="true" />{{ pdfState === 'wait' ? SEND.pdfWait : PAGE.send }}</button>
        <div class="cu-greys">
          <button type="button" class="cu-grey" @click="download"><Download :size="18" aria-hidden="true" />{{ SEND.md }}</button>
          <button type="button" class="cu-grey" @click="copyText"><Copy :size="18" aria-hidden="true" />{{ copied ? SEND.copied : SEND.copy }}</button>
        </div>
      </div>
    </Modal>

    <!-- Документы в новом окне (п. 4): человек посреди чек-листа его не теряет. -->
    <Modal :open="modal === 'docs'" :title="PAGE.docs" wide @close="modal = ''">
      <div class="cu-docs-body"><LegalLinks tone="light" :heading="false" blank /></div>
    </Modal>

    <DutyModal :open="modal === 'duty'" @close="modal = ''" />
    <KitModal :open="modal === 'kit'" loop="f1" :lines="DRIVE.lines" :price="rub(deal.price)" :compare-href="COMPARE_HREF" @close="modal = ''" />
  </div>
</template>

<style scoped>
/* ── Копия правил «Старта» (`fokus/FokusApp.vue`, стиль там `scoped`): шрифт, шапка с шагами, карточки, выбор кругом,
   поля, кнопки, спасибо, подвал. Меняется там — переносится сюда. ── */
.fk { font-family: 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Inter', system-ui, sans-serif; }
.fk { min-height: 100dvh; background: var(--bg); color: var(--text); font-size: 16px; line-height: 1.45; display: flex; flex-direction: column; -webkit-font-smoothing: antialiased; }
.fk * { box-sizing: border-box; }
:where(.fk) button { font: inherit; }
.fk-top { position: sticky; top: 0; z-index: 20; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px; padding: 10px 16px; background: var(--surface); border-bottom: 1px solid var(--line); }
.fk-brand { display: inline-flex; align-items: center; color: var(--text); text-decoration: none; justify-self: start; }
/* «РАНСКЕИЛ» на Ультре: кегль 22px, кегль шапки clamp(16px, 4.4vw, 22px). Две строки «честная / цифра» того же кегля, печать высотой в обе строки. */
.fk-brand.cu-brand { gap: 0.22em; font-size: clamp(16px, 4.4vw, 22px); color: var(--text); }
.cu-brand :deep(.mark) { width: 1.84em; height: 1.84em; }
.cu-brand :deep(.line) { font-size: 1em; }
.fk-steps { list-style: none; margin: 0; padding: 0; display: flex; gap: 10px; }
.fk-steps button { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 0; border: 0; background: none; color: var(--text-muted); cursor: pointer; }
.fk-step-n { width: 32px; height: 32px; border-radius: 50%; border: 1.5px solid var(--line); background: var(--surface); display: grid; place-items: center; font-weight: 600; font-size: 14px; }
.fk-step-l { font-size: 11px; line-height: 13px; font-weight: 600; }
.fk-steps button.done, .fk-steps button.now { color: var(--text); }
.fk-steps button.done .fk-step-n { border-color: var(--text); }
.fk-steps button.now .fk-step-n { border-color: var(--text); box-shadow: inset 0 0 0 1px var(--text); }
.fk-steps button:disabled { cursor: default; }
.fk-steps button:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; border-radius: 8px; }
.fk-main { flex: 1; width: 100%; max-width: 1100px; margin: 0 auto; padding: 44px 16px 64px; }
.fk-step { display: grid; gap: 28px; }
.fk-h1 { margin: 0; text-align: center; font-size: clamp(36px, 6vw, 60px); line-height: 1.02; font-weight: 700; letter-spacing: -0.03em; }
.fk-hero-sub { margin: -2px 0 2px; max-width: 30ch; font-size: clamp(19px, 2.4vw, 23px); line-height: 1.25; font-weight: 600; letter-spacing: -0.01em; color: var(--action-text); text-wrap: balance; }
.fk-hero-trim { margin: 0; font-size: 15px; color: var(--text-muted); }
.fk-drive-lines { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; text-align: left; width: 100%; max-width: 560px; }
.fk-drive-lines li { display: grid; grid-template-columns: 56px 1fr; gap: 16px; align-items: center; }
.fk-tile { width: 56px; height: 56px; border-radius: 10px; background: var(--surface-2); display: grid; place-items: center; color: var(--text); }
.fk-drive-t { display: grid; gap: 2px; }
.fk-drive-t b { font-size: 17px; font-weight: 600; }
.fk-drive-t small { font-size: 14px; line-height: 1.4; color: var(--text-muted); }
.fk-cfg { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 20px; display: grid; gap: 12px; align-content: start; }
.fk-cfg-h { margin: 0; font-size: 20px; line-height: 1.2; font-weight: 700; letter-spacing: -0.01em; }
.fk-cfg-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.fk-cfg-line { margin: 0; font-size: 14px; line-height: 1.45; color: var(--text-secondary); }
.fk-radios { display: grid; gap: 6px; }
.fk-radios button { display: grid; grid-template-columns: 20px 1fr; gap: 10px; align-items: start; text-align: left; border: 1.5px solid var(--line); background: var(--surface); border-radius: 12px; padding: 11px 12px; cursor: pointer; color: var(--text); }
.fk-radios button[aria-checked="true"] { border: 2px solid var(--action); padding: 10.5px 11.5px; }
.fk-dot { flex: none; width: 18px; height: 18px; margin-top: 1px; border-radius: 50%; border: 2px solid var(--line); background: var(--surface); }
.fk-radios button[aria-checked="true"] .fk-dot { border: 2px solid var(--text); background: var(--text); box-shadow: inset 0 0 0 3px var(--surface); }
.fk-radio-t { display: grid; gap: 2px; }
.fk-radio-t b { font-size: 15px; }
.fk-radio-t small { font-size: 13px; color: var(--text-muted); line-height: 1.3; }
.fk-checks button[role="checkbox"] .fk-dot { border-radius: 5px; }
.fk-checks button[aria-checked="true"] { border: 2px solid var(--action); padding: 10.5px 11.5px; }
.fk-checks button[aria-checked="true"] .fk-dot { border: 2px solid var(--action); background: var(--action); box-shadow: inset 0 0 0 3px var(--surface); }
.fk-checks button.locked { cursor: default; background: var(--surface-2); }
.fk-checks button.locked .fk-dot { border-color: var(--text-muted); background: var(--text-muted); }
.fk-tag { display: inline-block; margin-left: 8px; padding: 1px 7px; border-radius: 999px; background: var(--surface-3); color: var(--text-secondary); font-size: 11px; font-weight: 600; vertical-align: 1px; }
.fk-field { display: grid; gap: 8px; }
.fk-field-l { font-size: 14px; font-weight: 700; color: var(--text-secondary); }
.fk-input { width: 100%; border: 1.5px solid var(--line); border-radius: 8px; padding: 16px 18px; font: inherit; font-size: 17px; background: var(--surface); color: var(--text); }
.fk-input:focus { outline: none; border-color: var(--action); }
.fk-input::placeholder { color: var(--placeholder); }
.fk-opt { display: grid; grid-template-columns: minmax(0, 1fr) auto 44px; gap: 12px; align-items: center; width: 100%; text-align: left; border: 1.5px solid var(--line); background: var(--surface); border-radius: 12px; padding: 14px; cursor: pointer; color: var(--text); font: inherit; transition: background 160ms ease, border-color 160ms ease; }
.fk-opt.on { border: 2px solid var(--action); padding: 13.5px; background: var(--action-halo); }
.fk-opt-t { display: grid; gap: 2px; min-width: 0; }
.fk-opt-t b { font-size: 15px; }
.fk-switch { position: relative; width: 44px; height: 26px; border-radius: 999px; background: var(--surface-3); transition: background 160ms ease; }
.fk-switch span { position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: var(--surface); box-shadow: var(--card-shadow-sm); transition: transform 160ms ease; }
.fk-opt.on .fk-switch { background: var(--action); }
.fk-opt.on .fk-switch span { transform: translateX(18px); }
.fk-btn { width: 100%; border: 2px solid var(--text); background: var(--surface); color: var(--text); border-radius: 999px; padding: 14px 20px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; font-size: 14px; cursor: pointer; }
.fk-btn.primary { border-color: var(--action); background: var(--action); color: var(--action-ink); }
.fk-btn:focus { outline: none; }
.fk-btn:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
.fk-link { background: none; border: 0; padding: 0; color: var(--text); text-decoration: underline; text-underline-offset: 3px; font-size: 15px; font-weight: 600; cursor: pointer; }
.fk-go-link { justify-self: start; display: inline-flex; align-items: center; gap: 4px; background: none; border: 0; padding: 0; color: var(--text); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
.fk-go-link svg { width: 16px; height: 16px; }
.fk-after { margin: 0; font-size: 14px; line-height: 1.5; color: var(--text-secondary); }
.fk-form-h { margin: 0; font-size: clamp(28px, 3.6vw, 36px); line-height: 1.1; font-weight: 700; letter-spacing: -0.02em; }
.fk-thanks { max-width: 560px; margin: 0 auto; display: grid; gap: 18px; justify-items: center; text-align: center; }
.fk-check { width: 64px; height: 64px; border-radius: 50%; background: var(--surface); border: 3px solid var(--text); display: grid; place-items: center; }
.fk-check-dot { width: 40px; height: 40px; border-radius: 50%; background: var(--text); }
.fk-product { margin: -6px 0 10px; color: var(--text-muted); font-size: 17px; }
.fk-next { margin: 0; padding: 0; list-style: none; counter-reset: n; display: grid; gap: 12px; text-align: left; width: 100%; }
.fk-next li { counter-increment: n; display: grid; grid-template-columns: 28px 1fr; gap: 12px; font-size: 16px; color: var(--text); }
.fk-next li::before { content: counter(n); width: 28px; height: 28px; border-radius: 50%; border: 1.5px solid var(--text); display: grid; place-items: center; font-size: 13px; font-weight: 700; }
.fk-back { margin-top: 6px; }
.fk-tg-btn { width: 100%; margin-top: 14px; text-align: center; text-decoration: none; }
.fk-foot { padding: 8px 0 calc(28px + env(safe-area-inset-bottom, 0px)); }
.fk-foot--sticky { padding-bottom: calc(108px + env(safe-area-inset-bottom, 0px)); }
.fk--sb { padding-bottom: calc(84px + env(safe-area-inset-bottom, 0px)); }
@media (max-width: 760px) {
  .fk-top { grid-template-columns: 1fr auto 1fr; padding: 10px 12px; }
  .cu-brand :deep(.stack) { display: none; }
  .cu-brand :deep(.mark) { width: 20px; height: 20px; }
  .fk-steps { justify-content: center; gap: 8px; }
  .fk-main { padding: 28px 16px 56px; }
  .fk-step { gap: 22px; }
}

/* Первый экран тест-драйва — копия правил `/join` (`fokus/FokusApp.vue`: «Schedule a Drive», UD-116, UD-127). */
.fk-btn { font-weight: 700; }
.fk-drive { display: grid; gap: 16px; justify-items: stretch; text-align: center; padding-top: 0; }
.fk-drive-body { width: 100%; max-width: 1040px; margin: 0 auto; display: grid; grid-template-columns: minmax(0, 3fr) minmax(240px, 2fr); gap: 28px; align-items: start; }
.fk-drive-body .fk-drive-lines { max-width: none; }
.fk-drive-lines li:has(.fk-tile--art) { grid-template-columns: 60px 1fr; }
.fk-tile--art { width: 60px; height: 60px; background: var(--surface); padding: 4px; box-shadow: var(--card-shadow-sm); border-radius: 15px; }
.fk-price { font-size: 30px; line-height: 1.1; font-weight: 800; letter-spacing: -0.02em; display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; }
.fk-price small { font-size: 15px; font-weight: 500; color: var(--text-muted); letter-spacing: 0; }
.fk-buy { display: grid; gap: 12px; padding: 18px 18px 8px; border-radius: 20px; background: var(--surface); box-shadow: var(--card-shadow-sm); text-align: left; align-content: start; }
.fk-buy-h { margin: 0; display: grid; gap: 2px; }
.fk-buy-h b { font-size: 17px; font-weight: 700; }
.fk-buy-h small { font-size: 13px; color: var(--text-muted); }
.fk-buy-price { font-size: 34px; }
.fk-buy-more { display: grid; border-top: 1px solid var(--line); }
.fk-buy-link { display: grid; grid-template-columns: 30px minmax(0, 1fr) 16px; gap: 10px; align-items: center; width: 100%; padding: 12px 0; border: 0; background: none; color: var(--text); font: inherit; font-size: 15px; font-weight: 600; text-align: left; cursor: pointer; }
.fk-buy-link > svg:last-child { color: var(--text-muted); }
.fk-buy-link:hover > span:nth-child(2) { color: var(--action-text); }
.fk-buy-link:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
.fk-buy-ic { width: 30px; height: 30px; flex: none; border-radius: 9px; background: var(--surface-2); display: grid; place-items: center; color: var(--action); }
@media (max-width: 760px) {
  .fk-drive-body { grid-template-columns: minmax(0, 1fr); gap: 24px; }
  .fk-buy { gap: 12px; padding: 16px 16px 2px; border-radius: 18px; }
  .fk-buy-price { font-size: 28px; }
  .fk-buy-link { padding: 11px 0; font-size: 14px; }
}

/* ── Свои правила чекапа, версия 4 (UD-154) и 5 (UD-155). ── */
.cu-col { width: 100%; max-width: 640px; margin: 0 auto; gap: 16px; }
/* П. 16: шаги в шапке на равном расстоянии, нынешний — синим кругом. */
.cu-steps { display: grid; grid-template-columns: repeat(5, 64px); gap: 0; }
.cu-steps li { display: flex; justify-content: center; }
.cu-steps button.now .fk-step-n { background: var(--text); color: var(--action-ink); border-color: var(--text); box-shadow: none; }
.cu-steps button.now .fk-step-l { color: var(--text); font-weight: 700; }
@media (max-width: 420px) { .cu-steps { grid-template-columns: repeat(5, 54px); } }
/* Шаг 1: экран тест-драйва, путь, слайды на светлом холсте, петля (версия 5). */
/* Лента слайдов — во всю ширину страницы: в колонке 640 соседняя карточка обрезалась посередине. */
.cu-start { gap: 40px; }
/* П. 2 правок 20:01: отступы первого шага — ровным шагом между экраном, слайдами, петлёй и кнопкой; у ленты карусели
   свой запас под тень, его не прибавляем к шагу. */
.cu-start > .cu-slides { margin-top: -8px; margin-bottom: -8px; }
.cu-context {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px 16px;
  width: min(760px, 100%);
  margin: 0 auto;
  padding: 12px 16px;
  border-radius: 14px;
  background: var(--surface);
  box-shadow: var(--card-shadow-sm);
  text-align: left;
}
.cu-context p { margin: 0; flex: 1 1 280px; font-size: 16px; font-weight: 600; letter-spacing: -0.01em; color: var(--text); }
.cu-edit {
  border: 0;
  background: none;
  padding: 0;
  color: var(--text-secondary);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}
.cu-edit:focus-visible { outline: 2px solid var(--text); outline-offset: 3px; }
.cu-context-edit {
  flex: 1 1 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.cu-context-modes { display: flex; border: 1.5px solid var(--text); border-radius: 8px; overflow: hidden; }
.cu-context-modes button {
  border: 0;
  border-right: 1.5px solid var(--text);
  background: transparent;
  color: var(--text);
  padding: 8px 12px;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.cu-context-modes button:last-child { border-right: 0; }
.cu-context-modes button.on { background: var(--text); color: var(--action-ink); }
.cu-context-sum {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 12px;
  border: 1.5px solid var(--line);
  border-radius: 8px;
  background: var(--bg);
  font-size: 14px;
  font-weight: 600;
}
.cu-context-sum input {
  width: 140px;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-variant-numeric: tabular-nums;
}
.cu-context-sum input:focus { outline: none; }
.cu-context-go {
  min-height: 40px;
  padding: 0 14px;
  border: 0;
  border-radius: 8px;
  background: var(--text);
  color: var(--action-ink);
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}
.cu-industry {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}
.cu-industry-l { font-size: 15px; font-weight: 700; color: var(--text); }
.cu-industry .cu-markets { margin: 0; }
.cu-offer { display: grid; gap: 14px; text-align: left; align-content: start; }
.cu-offer h2 { margin: 0; font-size: clamp(26px, 3vw, 34px); line-height: 1.15; font-weight: 700; letter-spacing: -0.02em; }
.cu-results { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; }
.cu-results li { display: grid; grid-template-columns: 8px 1fr; gap: 10px; align-items: center; font-size: 16px; font-weight: 600; }
.cu-results li::before { content: ''; width: 8px; height: 8px; border-radius: 50%; background: var(--text); }
.cu-next-note { margin: 0; font-size: 14px; line-height: 1.45; color: var(--text-secondary); }
.cu-markets {
  display: flex;
  width: fit-content;
  margin: 4px auto 0;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  background: var(--surface-2);
}
.cu-markets button {
  border: 0;
  border-radius: 999px;
  padding: 8px 16px;
  background: transparent;
  color: var(--text-muted);
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.cu-markets button.on {
  background: var(--text);
  color: var(--surface);
}
.cu-request { margin: 10px 0 0; font-size: 15px; color: var(--text-secondary); }
.cu-market { margin: 8px 0 0; font-size: 16px; color: var(--text-secondary); }
.cu-market b { color: var(--text); font-weight: 700; }
.cu-pricebox { display: grid; gap: 6px; }
.cu-deal { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 14px; color: var(--text-muted); }
.cu-deal s { text-decoration-thickness: 1.5px; }
.cu-badge { display: inline-block; border-radius: 999px; padding: 3px 10px; background: var(--action-halo); color: var(--action-text); font-size: 13px; font-weight: 700; white-space: nowrap; }
.cu-badge--lg { font-size: 15px; padding: 5px 12px; }
.cu-eng { margin: 0; }
.cu-eng--modal { margin: -4px 0 18px; }
.cu-badge--eng { display: inline-flex; align-items: center; gap: 7px; font-size: 14px; padding: 6px 12px; white-space: normal; line-height: 1.25; }
.cu-badge--eng svg { flex: none; }
.cu-review { margin: 0; display: grid; grid-template-columns: 30px minmax(0, 1fr); gap: 10px; align-items: center; padding: 10px 12px; border-radius: 12px; background: var(--surface-2); }
.cu-review > span:last-child { display: grid; gap: 1px; }
.cu-review b { font-size: 14px; font-weight: 700; }
.cu-review small { font-size: 14px; color: var(--text-secondary); }
.cu-review .fk-buy-ic { background: var(--surface); }
.cu-go-btn { width: 100%; }
.cu-go-end { max-width: 420px; justify-self: center; }
.cu-sec-h { margin: 0; font-size: 13px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); }
/* Петля роста с лентой пути (версия 6, п. 6, п. 1, п. 2 правок 20:01): фигура и строка, бейдж обязательства,
   лента — на телефоне сверху вниз, на компьютере слева направо; что дальше — одной тихой строкой. */
.cu-loop { width: 100%; max-width: 980px; justify-self: center; display: grid; gap: 22px; padding: 24px; border-radius: 22px; background: var(--surface); box-shadow: var(--card-shadow-sm); }
.cu-loop-top { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 24px; align-items: center; }
.cu-loop-fig { display: grid; place-items: center; }
.cu-loop-fig :deep(.lf) { width: 100%; height: auto; }
.cu-loop-t { display: grid; gap: 10px; justify-items: start; }
.cu-loop-h { margin: 0; font-size: 22px; line-height: 1.2; font-weight: 700; letter-spacing: -0.01em; }
.cu-loop-t p { margin: 0; font-size: 15px; line-height: 1.5; color: var(--text-secondary); }
.cu-duty { display: inline-flex; align-items: center; gap: 8px; border: 0; border-radius: 999px; padding: 7px 12px 7px 10px; white-space: nowrap; background: var(--action-halo); color: var(--action-text); font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
.cu-duty:hover { background: var(--surface-2); }
.cu-duty:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
.cu-path { display: grid; gap: 14px; padding-top: 18px; border-top: 1px solid var(--line); min-width: 0; }
.cu-track { --rail: color-mix(in srgb, var(--text-muted) 32%, transparent); list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); }
.cu-pt { position: relative; display: grid; gap: 10px; align-content: start; padding: 24px 10px 0 0; min-width: 0; }
.cu-dotp { position: relative; z-index: 1; width: 16px; height: 16px; border-radius: 50%; border: 3px solid color-mix(in srgb, var(--text-muted) 60%, transparent); background: var(--surface); }
/* Полоса — от центра своей точки до центра следующей. */
.cu-pt:not(:last-child)::before { content: ''; position: absolute; top: 30px; left: 8px; right: -8px; height: 4px; border-radius: 2px; background: var(--rail); }
.cu-pt.done::before { background: var(--action); }
.cu-pt.done .cu-dotp { border-color: var(--action); background: var(--action); }
.cu-pt.now .cu-dotp { border-color: var(--action); box-shadow: 0 0 0 5px var(--action-halo); }
/* Дни до следующей точки — над её полосой, по центру. */
.cu-gap { position: absolute; top: 0; left: calc(50% + 4px); transform: translateX(-50%); font-size: 13px; font-weight: 700; color: var(--action-text); white-space: nowrap; }
.cu-pt-t { display: grid; gap: 3px; min-width: 0; }
.cu-pt-date { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 15px; font-weight: 700; color: var(--text); font-variant-numeric: tabular-nums; }
.cu-now { border-radius: 999px; padding: 1px 8px; background: var(--action); color: var(--action-ink); font-size: 11px; font-weight: 700; }
.cu-pt-name { font-size: 14px; line-height: 1.25; }
.cu-pt-line { font-size: 12.5px; line-height: 1.35; color: var(--text-muted); }
.cu-next { margin: 0; display: grid; grid-template-columns: 72px minmax(0, 1fr); gap: 14px; align-items: center; padding: 12px 14px; border-radius: 14px; background: var(--surface-2); font-size: 14px; line-height: 1.45; color: var(--text-secondary); }
.cu-next-fig :deep(.lf) { width: 100%; height: auto; display: block; }
@media (max-width: 760px) {
  .cu-start { gap: 28px; }
  .cu-loop { padding: 18px; gap: 18px; }
  .cu-loop-top { grid-template-columns: 96px minmax(0, 1fr); gap: 14px; align-items: start; }
  .cu-loop-h { font-size: 19px; }
  .cu-loop-t p { font-size: 14px; }
  .cu-duty { font-size: 13px; padding: 6px 10px 6px 8px; gap: 6px; }
  /* Телефон: лента сверху вниз — точка и полоса слева, дни — на полосе к следующей точке. */
  .cu-track { grid-template-columns: minmax(0, 1fr); }
  .cu-pt { grid-template-columns: 16px minmax(0, 1fr); gap: 12px; padding: 0 0 22px; }
  .cu-pt:last-child { padding-bottom: 0; }
  .cu-dotp { margin-top: 2px; }
  .cu-pt:not(:last-child)::before { top: 8px; bottom: -8px; left: 6px; right: auto; width: 4px; height: auto; }
  .cu-gap { position: static; transform: none; grid-column: 2; margin-top: -4px; font-size: 12px; }
}
/* Ячейка сетки без `min-width: 0` растягивается по ленте карусели — страница уезжает вбок. */
.cu-slides { margin: 0 -16px; min-width: 0; }
/* На светлом холсте тень карточки видна: лента режет её по своему краю. Запас снизу и сдвиг обратно — без резкой линии. */
.cu-slides :deep(.uc-scroll) { padding-bottom: 52px; margin-bottom: -32px; }
/* П. 20: точки листания на светлом холсте сливались с фоном — темнее и с подложкой. */
.cu-slides :deep(.uc-controls) { position: relative; z-index: 3; }
.cu-slides :deep(.uc-dots), .cu-slides :deep(.uc-play) { background: var(--surface) !important; box-shadow: 0 0 0 1px var(--line), var(--card-shadow-sm); }
.cu-slides :deep(.uc-dot) { background: var(--text-muted); }
.cu-slides :deep(.uc-dot--on) { background: var(--surface-3); }
.cu-head { display: grid; gap: 8px; }
/* П. 10: серые плашки вместо разделителей. */
.cu-card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.cu-card-head--wrap { flex-wrap: wrap; }
/* П. 15: дата нужного — крупно. */
.cu-due { margin-left: 0.3em; color: var(--action-text); white-space: nowrap; }
/* П. 16: разбор 90 минут — цифры и стратегия. */
.cu-time { display: grid; gap: 8px; margin-top: 6px; padding: 14px; border-radius: 14px; background: var(--surface-2); }
.cu-time-h { margin: 4px 0 0; font-size: 13px; font-weight: 700; color: var(--text); }
.cu-time-bar { display: flex; gap: 4px; height: 14px; }
.cu-time-bar span { flex-basis: 0; border-radius: 6px; transition: flex-grow 0.5s ease; }
/* П. 11 правок 20:01: «цифры» на полосе сливались с серой плашкой — заметнее. */
.cu-time-num { background: color-mix(in srgb, var(--text-muted) 55%, transparent); }
.cu-time-str { background: var(--action); }
.cu-time-legend { display: flex; justify-content: space-between; gap: 10px; font-size: 13px; color: var(--text-secondary); white-space: nowrap; }
.cu-time-legend span { display: inline-flex; align-items: center; gap: 6px; }
.cu-time-legend i { width: 10px; height: 10px; border-radius: 3px; flex: none; }
.cu-time-legend b { margin-left: 2px; color: var(--text); font-variant-numeric: tabular-nums; }
.cu-time-note { font-size: 12px; color: var(--text-muted); }
.cu-count { flex: none; font-size: 13px; font-weight: 700; color: var(--text-secondary); background: var(--surface-2); border-radius: 999px; padding: 4px 10px; font-variant-numeric: tabular-nums; }
.cu-count.full { background: var(--action-halo); color: var(--action-text); }
.cu-plates { display: grid; gap: 8px; }
.cu-plate { display: grid; grid-template-columns: 24px minmax(0, 1fr) 18px; gap: 12px; align-items: center; width: 100%; text-align: left; border: 0; border-radius: 14px; background: var(--surface-2); padding: 12px 14px; color: var(--text); font: inherit; cursor: pointer; }
.cu-plate > svg:last-child { color: var(--text-muted); }
.cu-plate:focus-visible, .cu-docs:focus-visible, .cu-dir-head:focus-visible, .cu-blk-head:focus-visible, .cu-grey:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
.cu-plate-t { display: grid; gap: 2px; min-width: 0; }
.cu-plate-t b { font-size: 15px; font-weight: 700; line-height: 1.3; }
.cu-plate-t small { font-size: 13px; line-height: 1.35; color: var(--text-muted); overflow-wrap: anywhere; }
.cu-plate.is-ok .cu-plate-t small { color: var(--text-secondary); }
.cu-mark { width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--line); background: var(--surface); display: grid; place-items: center; color: var(--action-ink); }
.cu-plate.is-ok .cu-mark, .cu-mark.ok, .cu-checklist li.ok .cu-mark { border-color: var(--action); background: var(--action); }
/* 16.10, 12:12: драйвер без веса — серый залитый кружок с чёрточкой, одно состояние «пока не в группе». */
.cu-mark--off, .cu-wt-list span.cu-mark--off { border-color: var(--surface-3); background: var(--surface-3); color: var(--text-muted); }
.cu-plate.is-prep .cu-mark { border-color: var(--action); color: var(--action-text); }
.cu-plate.is-none .cu-mark { color: var(--text-muted); }
.cu-plate--drv { grid-template-columns: minmax(0, 1fr); gap: 10px; cursor: default; }
.cu-plate--drv.off .cu-row-t { opacity: 0.45; }
.cu-row-t { margin: 0; display: grid; gap: 2px; }
.cu-row-t b { font-size: 15px; font-weight: 700; color: var(--text); }
.cu-row-t small { font-size: 13px; line-height: 1.35; color: var(--text-muted); }
.cu-note-plate { display: grid; gap: 10px; border-radius: 14px; background: var(--surface-2); padding: 14px; }
.cu-note-plate p { margin: 0; font-size: 14px; line-height: 1.45; color: var(--text-secondary); }
/* Направления драйверов — короткая карточка со счётом, раскрывается. */
.cu-dir { gap: 12px; }
.cu-dir-head { display: grid; grid-template-columns: minmax(0, 1fr) auto 18px; gap: 10px; align-items: center; width: 100%; text-align: left; border: 0; background: none; padding: 0; color: var(--text); font: inherit; cursor: pointer; }
.cu-dir-t { display: grid; gap: 2px; min-width: 0; }
.cu-dir-t b { font-size: 18px; font-weight: 700; line-height: 1.25; letter-spacing: -0.01em; }
.cu-dir-t small { font-size: 13px; color: var(--text-muted); }
.cu-dir-head svg, .cu-blk-head svg, .fk-go-link svg { transition: transform 160ms ease; }
svg.up { transform: rotate(180deg); }
/* Выбор сегментом. */
.cu-seg { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.cu-seg--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.cu-seg--4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.cu-seg button { display: flex; align-items: center; gap: 7px; min-width: 0; border: 1.5px solid var(--line); background: var(--surface); border-radius: 12px; padding: 10px 9px; color: var(--text); font-size: 14px; font-weight: 600; cursor: pointer; text-align: left; }
.cu-seg button > span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cu-seg button[aria-checked="true"] { border: 2px solid var(--action); padding: 9.5px 8.5px; }
.cu-seg button[aria-checked="true"] .fk-dot { border: 2px solid var(--text); background: var(--text); box-shadow: inset 0 0 0 3px var(--surface); }
.cu-seg button .fk-dot { margin-top: 0; width: 16px; height: 16px; }
.cu-seg button:focus-visible, .fk-radios button:focus-visible, .fk-opt:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
.cu-tiers button { flex-direction: column; align-items: center; justify-content: center; gap: 1px; padding: 8px 3px; text-align: center; }
.cu-tiers button[aria-checked="true"] { padding: 7.5px 2.5px; background: var(--action-halo); }
.cu-tiers button b { font-size: 13px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap; }
.cu-tiers button small { font-size: 12px; font-weight: 600; color: var(--text-muted); }
.cu-input { padding: 13px 14px; font-size: 16px; }
.cu-area { resize: vertical; min-height: 104px; padding: 13px 14px; font-size: 16px; line-height: 1.4; }
.cu-need { margin: 0; padding: 8px 10px; border-radius: 10px; background: var(--surface); font-size: 13px; line-height: 1.4; color: var(--text-secondary); }
.cu-opt { grid-template-columns: minmax(0, 1fr) 44px; }
.cu-opt--flat { border: 0; background: var(--surface-2); }
.cu-note-plate .cu-opt--flat { background: var(--surface); }
.cu-opt--flat.on { border: 0; padding: 14px; }
.cu-saved { margin: 0; text-align: center; font-size: 13px; color: var(--text-muted); }
.cu-open { margin: 0; text-align: center; font-size: 14px; font-weight: 600; color: var(--text-secondary); }
/* Вклад: полоса 50 / 30 / 20 и счёт по группам. */
.cu-bar { display: grid; gap: 4px; height: 10px; }
.cu-bar-seg { flex: 1 1 0; border-radius: 5px; background: var(--surface-3); transition: background 0.3s ease; }
.cu-bar-seg.on { background: var(--action); }
.cu-bar-seg--b.on { opacity: 0.7; }
.cu-bar-seg--c.on { opacity: 0.45; }
.cu-split-cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; }
.cu-split-col { display: grid; gap: 2px; min-width: 0; padding-right: 4px; }
.cu-split-col b { font-size: 13px; font-weight: 700; line-height: 1.2; white-space: nowrap; }
.cu-split-share { font-size: 12px; color: var(--text-muted); }
.cu-split-n { font-size: 26px; font-weight: 500; line-height: 1; font-variant-numeric: tabular-nums; }
.cu-split-n--sm { font-size: 20px; }
@media (max-width: 420px) { .cu-split-col b { font-size: 12px; letter-spacing: -0.01em; } }
/* Второй дашборд — направления полосами со счётом (п. 8). */
.cu-dirbars { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.cu-dirbars li { display: grid; grid-template-columns: minmax(0, 1fr) 24px; grid-template-areas: 't n' 'bar n'; gap: 4px 10px; align-items: center; }
.cu-dirbars-t { grid-area: t; font-size: 14px; font-weight: 600; line-height: 1.3; }
.cu-dirbars-bar { grid-area: bar; height: 8px; border-radius: 4px; background: var(--surface-2); overflow: hidden; }
.cu-dirbars-bar i { display: block; height: 100%; border-radius: 4px; background: var(--action); }
.cu-dirbars b { grid-area: n; font-size: 20px; font-weight: 600; text-align: right; font-variant-numeric: tabular-nums; }
.cu-dirbars li.zero .cu-dirbars-t, .cu-dirbars li.zero b { color: var(--text-muted); }
/* Список «Делаем» группами, переключатель «Направления / Вес» — как в Треке. */
.cu-by { display: flex; gap: 6px; }
.cu-by button { border: 1.5px solid var(--line); background: var(--surface); border-radius: 999px; padding: 7px 14px; color: var(--text); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.cu-by button.on { border: 2px solid var(--action); padding: 6.5px 13.5px; background: var(--action-halo); }
.cu-by button:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
.cu-grp { display: grid; gap: 8px; }
.cu-grp-h { margin: 6px 0 0; display: flex; align-items: baseline; gap: 8px; font-size: 13px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--text-muted); }
.cu-grp-n { min-width: 22px; height: 22px; padding: 0 6px; border-radius: 999px; background: var(--surface-2); display: inline-grid; place-items: center; font-size: 12px; font-variant-numeric: tabular-nums; letter-spacing: 0; color: var(--text-secondary); }
.cu-grp-h { align-items: center; }
/* Модель бизнеса — выпадающим списком (п. 9). */
.cu-select { display: grid; gap: 6px; }
.cu-select > span:first-child { font-size: 13px; font-weight: 700; color: var(--text-secondary); }
.cu-select-box { position: relative; display: block; }
.cu-select-box select { width: 100%; appearance: none; -webkit-appearance: none; border: 1.5px solid var(--line); border-radius: 12px; background: var(--surface); padding: 12px 40px 12px 14px; color: var(--text); font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
.cu-select-box select:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
.cu-select-box svg { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }
/* Цифра драйвера (п. 10). */
.cu-num { display: grid; gap: 6px; }
.cu-num > span { font-size: 13px; font-weight: 600; color: var(--text-secondary); }
.cu-num small { font-size: 12px; color: var(--text-muted); }
.cu-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.cu-chip { display: inline-flex; align-items: center; gap: 6px; border: 1.5px solid var(--line); background: var(--surface); border-radius: 999px; padding: 7px 12px; color: var(--text); font-size: 14px; font-weight: 600; cursor: pointer; }
.cu-chip[aria-checked="true"] { border: 2px solid var(--action); padding: 6.5px 11.5px; background: var(--action-halo); }
.cu-chip:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
/* Модалка ответа строки. */
.cu-ed { display: grid; gap: 14px; }
.cu-ed-go { margin-top: 4px; }
/* Модалка вклада — как «Комплектация» `/join`: слева драйверы, справа вклад и паспорт (п. 17). */
.cu-wt { display: grid; grid-template-columns: 280px minmax(0, 1fr); grid-template-areas: 'nav main'; gap: 24px; align-items: start; }
.cu-wt-nav { grid-area: nav; position: sticky; top: 0; }
.cu-wt-list { display: grid; gap: 4px; }
.cu-wt-list button { display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 10px; align-items: center; width: 100%; text-align: left; border: 1.5px solid transparent; background: none; border-radius: 12px; padding: 10px 12px; cursor: pointer; color: var(--text); font: inherit; font-size: 14px; font-weight: 600; line-height: 1.3; }
.cu-wt-list button span:last-child { display: grid; gap: 1px; }
.cu-wt-list button small { font-size: 12px; font-weight: 600; color: var(--action-text); }
.cu-wt-list button small.none { color: var(--text-muted); }
.cu-wt-list button.on { border-color: var(--action); background: var(--surface-2); }
.cu-wt-main { grid-area: main; display: grid; gap: 12px; min-width: 0; }
.cu-wt-dash { display: grid; gap: 10px; padding: 16px; border-radius: 16px; background: var(--bg); color: var(--text); }
.cu-wt-line { margin: -2px 0 2px; font-size: 13px; line-height: 1.4; color: var(--text-secondary); }
.cu-wt-hero { display: grid; gap: 4px; padding: 18px; border-radius: 18px; background: var(--surface-2); }
.cu-wt-hero b { font-size: 20px; line-height: 1.2; letter-spacing: -0.01em; }
.cu-wt-hero small { font-size: 13px; color: var(--text-secondary); line-height: 1.4; }
.cu-wt-part { display: grid; gap: 8px; padding: 14px; border-radius: 16px; background: var(--surface-2); }
.cu-wt-part h3 { margin: 0; font-size: 12px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); }
.cu-since { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.cu-since button, .cu-months button { border: 1.5px solid var(--line); background: var(--surface); border-radius: 12px; padding: 10px 6px; color: var(--text); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.cu-since button[aria-checked="true"], .cu-months button.on { border: 2px solid var(--action); padding: 9.5px 5.5px; background: var(--action-halo); }
.cu-months { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
.cu-months button { display: grid; gap: 0; padding: 8px 4px; }
.cu-months button.on { padding: 7.5px 3.5px; }
.cu-months button b { font-size: 14px; }
.cu-months button small { font-size: 11px; color: var(--text-muted); font-weight: 600; }
@media (max-width: 760px) {
  .cu-wt { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'nav' 'main'; gap: 12px; }
  .cu-wt-nav { top: -20px; z-index: 2; margin: -4px -16px 0; padding: 4px 16px 8px; background: var(--surface); }
  .cu-wt-list { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; }
  .cu-wt-list::-webkit-scrollbar { display: none; }
  .cu-wt-list button { flex: none; width: auto; max-width: 240px; border: 1.5px solid var(--line); border-radius: 999px; padding: 7px 12px; font-size: 13px; }
  .cu-wt-list button span:last-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }
  .cu-wt-list button small { display: none; }
  /* 16.10, 15:25: на телефоне группы — подписью перед рядом чипов, стандарты своим рядом ниже. */
  .cu-wt-grp, .cu-wt-nav .cu-std-h { margin: 0 0 4px; }
  .cu-wt-nav .cu-std { display: flex; flex-wrap: nowrap; align-items: center; gap: 6px; margin-top: 8px; overflow-x: auto; scrollbar-width: none; }
  .cu-wt-nav .cu-std::-webkit-scrollbar { display: none; }
  .cu-wt-nav .cu-std-h { flex: none; }
  .cu-wt .cu-wt-nav .cu-std-row { flex: none; flex-direction: row; align-items: center; gap: 8px; max-width: 250px; padding: 6px 12px; border-radius: 999px; font-size: 13px; }
  .cu-wt .cu-wt-nav .cu-std-row > span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  /* 16.10, 11:18: имя чипа не режется колонкой под метку — колонка по ширине имени. */
  .cu-wt-list button { grid-template-columns: 22px auto; }
}
/* Отправка: встреча, сводка блоками с отметками (п. 13), серые кнопки (п. 12). */
.cu-chosen { margin: 0; font-size: 15px; font-weight: 700; color: var(--action-text); }
.cu-checks button { border: 0; background: var(--surface-2); padding: 12px 14px; }
.cu-checks button[aria-checked="true"] { border: 0; padding: 12px 14px; background: var(--action-halo); }
.cu-blk { border-radius: 14px; background: var(--surface-2); padding: 12px 14px; display: grid; gap: 8px; }
.cu-blk-head { display: grid; grid-template-columns: minmax(0, 1fr) auto 18px; gap: 10px; align-items: center; width: 100%; border: 0; background: none; padding: 0; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.cu-blk-head b { font-size: 15px; font-weight: 700; }
.cu-blk-head .cu-count { background: var(--surface); }
.cu-blk-miss { margin: 0; font-size: 13px; color: var(--text-muted); }
.cu-checklist { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
.cu-checklist li { display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 10px; align-items: start; border-radius: 10px; background: var(--surface); padding: 8px 10px; }
.cu-checklist li > span:last-child { display: grid; gap: 1px; min-width: 0; }
.cu-checklist b { font-size: 14px; font-weight: 700; line-height: 1.3; }
.cu-checklist small { font-size: 13px; line-height: 1.35; color: var(--text-muted); overflow-wrap: anywhere; }
.cu-checklist li.ok small { color: var(--text-secondary); }
.cu-go { display: grid; gap: 12px; justify-items: stretch; text-align: center; margin-top: 4px; }
.cu-greys { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; width: 100%; }
.cu-grey { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 0; border-radius: 999px; background: var(--surface-3); color: var(--text); padding: 13px 14px; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
.cu-grey { white-space: nowrap; }
/* 16.10, 15:23: «Это стандарт, не драйвер» — кнопкой, не подписью; стандарты внизу серым с возвратом. */
.cu-std-btn { justify-self: start; padding: 9px 14px; }
.cu-std { display: grid; gap: 6px; margin-top: 10px; }
.cu-std-h { margin: 0; font-size: 12px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); }
.cu-std-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 12px; border-radius: 12px; background: var(--surface-2); color: var(--text-muted); font-size: 14px; font-weight: 600; }
.cu-std-row > span { min-width: 0; }
/* В левом списке модалки — имя строкой, «Вернуть в драйверы» под ним: имя не рвётся посреди слова. */
.cu-wt-nav .cu-std-row { flex-direction: column; align-items: flex-start; gap: 2px; padding: 10px 12px; }
.cu-wt-grp { margin: 0 0 6px 12px; }
.cu-wt-nav .cu-std { margin-top: 16px; }
.cu-wt-nav .cu-std-h { margin-left: 12px; }
.cu-dir-pick { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: end; margin-top: 6px; }
.cu-dir-go { border: 0; border-radius: 999px; padding: 12px 16px; background: var(--action); color: var(--action-ink); font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
.cu-dir-go:disabled { background: var(--surface-3); color: var(--text-muted); cursor: default; }
.cu-std-back { flex: none; border: 0; background: none; padding: 4px 0; color: var(--action-text); font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
.cu-a { color: var(--text); text-decoration: underline; text-underline-offset: 3px; }
.cu-docs-body :deep(.lx--light) { padding: 0; }
/* Документы — баннер (п. 9). */
.cu-docs { display: grid; grid-template-columns: 44px minmax(0, 1fr) 18px; gap: 12px; align-items: center; width: 100%; max-width: 640px; margin: 96px auto 0; text-align: left; border: 1px solid var(--line); border-radius: 16px; background: var(--surface); padding: 14px 16px; color: var(--text); font: inherit; cursor: pointer; }
.cu-docs > svg:last-child { color: var(--text-muted); }
.cu-docs-ic { width: 44px; height: 44px; border-radius: 12px; background: var(--surface-2); display: grid; place-items: center; color: var(--action-text); }
/* Вид сверху. */
.cu-ov { display: grid; gap: 12px; margin-bottom: 18px; }
.cu-ov-card { border-radius: 16px; padding: 14px; display: grid; gap: 10px; background: var(--surface-2); }
.cu-ov-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.cu-ov-h { margin: 0; font-size: 18px; line-height: 1.2; font-weight: 700; letter-spacing: -0.01em; }
.cu-ov-big { font-size: 22px; font-weight: 500; line-height: 1; font-variant-numeric: tabular-nums; white-space: nowrap; }
/* Итог: текст к файлу и PDF (п. 7). */
.cu-cover { margin: 0; padding: 14px; border-radius: 12px; background: var(--surface-2); font: inherit; font-size: 15px; line-height: 1.5; color: var(--text); white-space: pre-wrap; overflow-wrap: anywhere; }
.cu-grey--wide { width: 100%; }
.cu-grey--page { background: var(--surface); box-shadow: inset 0 0 0 1px var(--line); }
/* Свои драйверы и направления (п. 13 правок 20:01). */
.cu-mine { display: inline-flex; align-items: center; gap: 6px; }
.cu-mine-tag { border-radius: 999px; padding: 1px 8px; background: var(--surface); color: var(--text-secondary); font-size: 12px; font-weight: 700; }
.cu-x { width: 26px; height: 26px; border: 0; border-radius: 50%; background: var(--surface); color: var(--text-muted); display: grid; place-items: center; cursor: pointer; }
.cu-x:hover { color: var(--text); }
.cu-add { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: center; }
.cu-add--dir { grid-template-columns: minmax(0, 1fr) auto; }
.cu-add-go { border: 0; border-radius: 999px; padding: 12px 16px; background: var(--action); color: var(--action-ink); font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
.cu-add-btn { justify-self: start; display: inline-flex; align-items: center; gap: 6px; border: 1.5px dashed var(--line); border-radius: 999px; background: none; padding: 9px 14px; color: var(--action-text); font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
.cu-add-btn:hover { border-color: var(--action); }
.cu-add-btn--quiet { border: 0; padding: 4px 2px; color: var(--text-muted); font-weight: 600; }
.cu-add-btn--dir { justify-self: stretch; justify-content: center; padding: 14px; border-radius: 16px; background: var(--surface); }
.cu-add-btn:focus-visible, .cu-add-go:focus-visible, .cu-x:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
.cu-pdf { display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
.cu-pdf:disabled { opacity: 0.7; cursor: progress; }
.cu-fail { margin: 0; font-size: 14px; font-weight: 600; color: var(--warning-text); }
@media (max-width: 420px) {
  .cu-greys { grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); }
  .cu-grey { padding: 12px 10px; gap: 6px; font-size: 13.5px; }
  .cu-seg--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cu-seg button { padding: 10px 7px; gap: 6px; font-size: 13.5px; letter-spacing: -0.01em; }
  .cu-seg button[aria-checked="true"] { padding: 9.5px 6.5px; }
  .cu-tiers button { padding: 8px 3px; }
  .cu-tiers button[aria-checked="true"] { padding: 7.5px 2.5px; }
}

/* ── Версия 7 (15.10.2026, ЗАДАНИЕ §0з) ─────────────────────────────────────── */
/* Строка под заголовком — в левой колонке первого экрана, где стояли три строки сервиса. */
.cu-lead { margin: 0; max-width: 520px; justify-self: start; text-align: left; font-size: 22px; line-height: 1.35; font-weight: 600; letter-spacing: -0.01em; color: var(--text); }
/* Путь до результата — вторым блоком, своей карточкой, как «Петля роста». */
.cu-path--top { width: 100%; max-width: 980px; justify-self: center; padding: 24px; border-top: 0; border-radius: 22px; background: var(--surface); box-shadow: var(--card-shadow-sm); }
/* Счёт строк в модалке ответа. */
.cu-ed-pos { margin: -6px 0 0; font-size: 13px; font-weight: 600; color: var(--text-muted); }
/* Ответы строки: длинные слова — в две колонки. */
.cu-seg--how { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.cu-seg--how button > span:last-child { white-space: normal; line-height: 1.2; }
/* Пять ответов у драйвера: в ряд на компьютере, на телефоне три и два во всю ширину. Слово Михаила 15.10, 20:17 —
   имя целиком, без многоточия, и мелкая подпись, что ответ значит; выбранный — рамкой и заливкой, без точки. */
.cu-seg--marks { grid-template-columns: repeat(5, minmax(0, 1fr)); }
.cu-seg--marks button { justify-content: center; align-items: flex-start; padding: 9px 5px 10px; text-align: center; }
.cu-seg--marks button[aria-checked="true"] { padding: 8.5px 4.5px 9.5px; background: var(--action-halo); }
.cu-seg--marks button > span:last-child { overflow: visible; white-space: normal; }
.cu-mark-t { display: grid; justify-items: center; gap: 3px; min-width: 0; }
.cu-mark-t b { font-weight: 600; white-space: nowrap; }
.cu-mark-t small { font-size: 11.5px; line-height: 1.2; font-weight: 500; color: var(--text-muted); text-wrap: balance; }
/* «Что такое драйвер» — одна строка под заголовком шага, ярче подписи рынка под ней. */
.cu-what { color: var(--text); font-weight: 600; }
/* Своя кнопка драйвера — заметная, цветом действия. */
.cu-mine-add { display: grid; justify-items: start; }
.cu-mine-add .cu-add { width: 100%; }
.cu-add-main { display: inline-flex; align-items: center; gap: 8px; width: auto; padding-left: 20px; padding-right: 22px; }
/* «Ещё драйверы рынка» — раскрывашка карточкой. */
.cu-more { display: grid; grid-template-columns: minmax(0, 1fr) 18px; gap: 10px; align-items: center; width: 100%; text-align: left; border: 1px solid var(--line); border-radius: 16px; background: var(--surface); padding: 18px 20px; color: var(--text); font: inherit; cursor: pointer; }
.cu-more svg { transition: transform 160ms ease; color: var(--text-muted); }
.cu-more svg.up { transform: rotate(180deg); }
.cu-more:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
.cu-dir--conf { border-color: var(--action); }
/* Две части шага «Драйверы» (слово Михаила 16.10, 10:04, выбор «Две части: рынок и своё»); 10:26 — подписи частей
   крупнее («не видно»), своё — только список и поле «Новый драйвер». */
.cu-part { display: grid; gap: 4px; margin-top: 14px; }
.cu-part-h { margin: 0; font-size: 24px; line-height: 1.2; font-weight: 800; letter-spacing: -0.01em; color: var(--text); }
.cu-part-line { margin: 0; font-size: 15px; line-height: 1.4; color: var(--text-secondary); }
.cu-dir--nested { margin-left: 18px; }
.cu-mine-card { display: grid; gap: 14px; }
.cu-mine-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.cu-mine-list li { display: flex; align-items: center; justify-content: space-between; gap: 10px; border-radius: 14px; background: var(--surface-2); padding: 12px 14px; font-size: 15px; font-weight: 600; color: var(--text); }
.cu-mine-t { display: grid; gap: 2px; }
.cu-mine-t small { font-size: 13px; font-weight: 600; color: var(--text-secondary); }
.cu-mine-new { display: grid; gap: 10px; }
.cu-mine-new-h { font-size: 20px; line-height: 1.2; font-weight: 800; color: var(--text); }
.cu-add-go { display: inline-flex; align-items: center; gap: 6px; }
.cu-add-go:disabled { opacity: 0.45; cursor: default; }
@media (max-width: 760px) {
  .cu-dir--nested { margin-left: 10px; }
  .cu-part-h { font-size: 22px; }
}
/* Блок, который встаёт наверх после «нащёлкивания», не прячется под липкой лентой шагов. */
.cu-dir { scroll-margin-top: 104px; }
.cu-add-btn--dirlink { justify-self: center; }
/* Галочка в левом списке вклада — кнопкой поверх строки. */
.cu-wt-item { position: relative; }
.cu-wt-item > button[role="tab"] { width: 100%; }
.cu-mark-gap { width: 22px; height: 22px; }
.cu-wt-check { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); padding: 0; z-index: 1; }
/* 16.10, 15:40 («чекмарки криво стоят в кругах»): кнопке-галочке не достаётся сетка строки списка (22 px + 10 px) —
   иначе галочка в круге уезжала на 2 px вправо. Во всех кругах одна галочка 14 px: 13 px вставал на полпикселя. */
.cu-wt-list button.cu-wt-check { grid-template-columns: none; gap: 0; display: grid; place-items: center; width: 22px; height: 22px; max-width: none; padding: 0; border: 2px solid var(--action); border-radius: 50%; background: var(--action); color: var(--action-ink); cursor: pointer; }
.cu-split-share { line-height: 1.25; }
button.cu-wt-check:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
span.cu-wt-check { pointer-events: none; }
@media (max-width: 760px) {
  .cu-lead { justify-self: center; text-align: center; font-size: 18px; }
  .cu-path--top { padding: 18px; }
  .cu-seg--marks { grid-template-columns: repeat(6, minmax(0, 1fr)); }
  .cu-seg--marks button { grid-column: span 2; padding-left: 4px; padding-right: 4px; }
  .cu-seg--marks button:nth-child(n + 4) { grid-column: span 3; }
  .cu-seg--marks button[aria-checked="true"] { padding-left: 3.5px; padding-right: 3.5px; }
  .cu-wt-item { flex: none; }
  .cu-wt-check { left: 8px; }
  .cu-wt-list button.cu-wt-check { padding: 0; border-radius: 50%; }
  .cu-split-share { display: none; }
  .cu-tiers button small { font-size: 11px; line-height: 1.2; }
}
</style>
