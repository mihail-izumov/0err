// @ts-nocheck
// consent.ts — состояние согласия для страницы (UL-14).
//
// Логика выбора и журнала — `consent-log.js` (чистый модуль под тестом),
// здесь — обвязка для Vue: открыт ли баннер, запуск и остановка Метрики,
// одна точка записи для баннера и для галочки в заявке.
//
// Метрика стоит в `<head>` (`config.mts`) функцией `__rsMetrika`, которая
// ничего не делает до согласия. Сохранённое «Принять все» запускает её там же,
// до бандла; новое «Принять все» — отсюда. «Только необходимые» после «Принять
// все» выключает счётчик флагом `disableYaCounter<ID>` и стирает его cookies.

import { ref } from 'vue'
import { getVisitorId } from '../invite-visit.js'
import { createConsentLog, readChoice, safeStorage, saveChoice, uuid } from './consent-log.js'
import { CONSENT_VERSION, METRIKA_ID, POLICY_VERSION, TERMS_VERSION } from './consent-config.js'
import { documentRefs } from '../legal/references.js'

type Decision = 'all' | 'necessary'

/** Баннер на экране. */
export const bannerOpen = ref(false)
/** Нижняя карточка с двумя кнопками или модалка с переключателями. */
export const bannerView = ref<'intro' | 'settings'>('intro')
/** Черновик переключателя аналитики в настройках. */
export const draftAnalytics = ref(false)
/** Текущий выбор: `null`, пока человек не ответил. */
export const choice = ref<Decision | null>(null)
/** Номер записи согласия последней заявки — для связи заявки с согласием на сервере. */
export const lastFormConsentId = ref('')

let log: ReturnType<typeof createConsentLog> | null = null
function journal() {
  if (typeof window === 'undefined') return null
  if (!log) log = createConsentLog({ browser: window, getId: getVisitorId })
  return log
}

type W = Window & {
  __rsMetrika?: () => void
  [k: `disableYaCounter${number}`]: boolean | undefined
}

function metrikaOn() {
  const w = window as W
  w[`disableYaCounter${METRIKA_ID}`] = false
  w.__rsMetrika?.()
}

function metrikaOff() {
  const w = window as W
  w[`disableYaCounter${METRIKA_ID}`] = true
  // Cookies Метрики живут на домене сайта и на родительском; стираем на обоих.
  const host = window.location.hostname
  const parent = host.split('.').slice(-2).join('.')
  for (const pair of document.cookie.split(';')) {
    const name = pair.split('=')[0].trim()
    if (!name.startsWith('_ym')) continue
    for (const domain of ['', `; domain=${host}`, `; domain=.${parent}`]) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain}`
    }
  }
}

/**
 * При загрузке страницы: прочесть выбор, показать окно, если выбора нет, дослать очередь.
 *
 * На главной по приглашению (`?from=…`, `?i=…`) снизу сама поднимается шторка
 * приглашения (`Invite.vue`), и окно про cookies закрывало её кнопку «Начать
 * на Треке». Там окно ждёт, пока человек закроет шторку и начнёт листать
 * страницу, — как у парков на страницах QR окно появлялось позже.
 */
/** Прочесть сохранённый выбор в `choice` — его показывает строка cookies в правовом блоке. */
export function loadChoice() {
  if (typeof window === 'undefined') return null
  const saved = readChoice(safeStorage(window))
  choice.value = saved?.decision ?? null
  return saved
}

/** После перезагрузки — снова включить Метрику, если выбор «Принять все» сохранён. */
export function applySavedConsent() {
  if (typeof window === 'undefined') return
  const saved = loadChoice()
  if (saved?.decision === 'all') metrikaOn()
}

export function startConsent(delayMs = 900) {
  if (typeof window === 'undefined') return
  const saved = loadChoice()
  void journal()?.flush()
  if (saved) return
  const invited =
    window.location.pathname === '/pro'
    || (window.location.pathname === '/' && /[?&](from|i)=/.test(window.location.search))
  if (!invited) {
    window.setTimeout(() => {
      bannerView.value = 'intro'
      bannerOpen.value = true
    }, delayMs)
    return
  }
  const onScroll = () => {
    if (window.scrollY < 120) return
    window.removeEventListener('scroll', onScroll)
    bannerView.value = 'intro'
    bannerOpen.value = true
  }
  window.addEventListener('scroll', onScroll, { passive: true })
}

/** Текст баннера, который видел человек, — он уходит в журнал вместе с решением. */
let bannerText = ''
export function setBannerText(text: string) { bannerText = text }

/** Решение по cookies: запомнить, включить или выключить Метрику, записать в журнал. */
export function decide(decision: Decision) {
  if (typeof window === 'undefined') return
  const before = choice.value
  saveChoice(safeStorage(window), decision, new Date().toISOString())
  choice.value = decision
  bannerOpen.value = false
  bannerView.value = 'intro'
  if (decision === 'all') metrikaOn()
  else if (before === 'all') metrikaOff()
  void journal()?.record({
    kind: 'cookies',
    decision,
    categories: { necessary: true, analytics: decision === 'all' },
    document: POLICY_VERSION,
    documentRefs: documentRefs(['policy']),
    text: bannerText,
  })
}

function syncDraftAnalytics() {
  if (typeof window === 'undefined') return
  const saved = readChoice(safeStorage(window))
  draftAnalytics.value = saved?.analytics ?? choice.value === 'all'
}

/** Карточка с «Принять все» / «Только необходимые». */
export function openCookieIntro() {
  if (typeof window === 'undefined') return
  bannerView.value = 'intro'
  bannerOpen.value = true
}

/** «Настроить» в блоке «Всё прозрачно» — модалка с переключателями. */
export function openCookieSettings() {
  if (typeof window === 'undefined') return
  syncDraftAnalytics()
  bannerView.value = 'settings'
  bannerOpen.value = true
}

/** Закрыть настройки: при уже сохранённом выборе — убрать окно; иначе — назад к карточке. */
export function closeCookieBanner() {
  if (choice.value) {
    bannerOpen.value = false
    bannerView.value = 'intro'
    return
  }
  bannerView.value = 'intro'
}

export function saveCookieSettings() {
  decide(draftAnalytics.value ? 'all' : 'necessary')
}

/**
 * Согласие в заявке `/join`: запись в журнал. Номер записи кладётся в событие
 * заявки, чтобы сервер связал заявку с согласием.
 */
// `extra` — версии документов, которые человек принял той же отправкой (UD-98):
// соглашение о конфиденциальности Фокуса, когда оно показано у кнопки.
// UL-18: заявка уходит на сервер после записи согласия — сервер Павла связывает их номером
// (`consentEventId`, ТЗ RS-86). `formConsentSettled()` отвечает, дошла ли последняя запись
// согласия: `false` — сервер не ответил, и заявку нет смысла слать следом, она ляжет в очередь.
let formConsentDone: Promise<'done' | 'drop' | 'keep'> = Promise.resolve('done')
export function formConsentSettled(): Promise<boolean> { return formConsentDone.then(result => result === 'done') }
export function formConsentResult() { return formConsentDone }

/** Дослать очередь журнала согласий (при заходе на страницу); заявки досылаются после неё. */
export function flushConsent(): Promise<unknown> {
  return journal()?.flush() ?? Promise.resolve()
}

export function recordFormConsent(text: string, form: string, extra: Record<string, unknown> = {}): string {
  const j = journal()
  if (!j) return ''
  const eventId = uuid()
  formConsentDone = j.recordResult({
    eventId,
    kind: 'personal_data',
    decision: 'given',
    document: CONSENT_VERSION,
    terms: TERMS_VERSION,
    policy: POLICY_VERSION,
    form,
    text,
    ...extra,
  }).then(({ result }) => result, () => 'keep')
  return eventId
}
