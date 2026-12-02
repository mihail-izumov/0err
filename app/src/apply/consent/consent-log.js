// consent-log.js — выбор по cookies и журнал согласий (UL-14).
//
// Закон требует, чтобы оператор мог доказать согласие (ч. 3 ст. 9 152-ФЗ),
// поэтому каждое решение человека — «Принять все», «Только необходимые»,
// галочка согласия в заявке — уходит записью на сервер Павла. У парков
// (boom-fun, `CookieConsent.vue`) запись шла в Google Apps Script; здесь —
// на тот же сервер gderost.ru, куда уже уходит открытие приглашения
// (`invite-visit.js`, `/api/v1/invites/ultra-open`). Формат записи и что
// делает сервер — ТЗ Павлу `gderost/docs/задачи/тз/ТЗ-RS-77-ультра-журнал-согласий.md`.
//
// Запись не теряется: сначала она ложится в очередь в `localStorage`,
// потом отправляется; дошла (2xx или 409 «уже есть») — уходит из очереди.
// Сервер ещё не готов или сеть оборвалась — запись ждёт следующего визита.
// Ответ 4xx на кривую запись её выбрасывает, иначе она ломилась бы вечно.
//
// Модуль без Vue и без глобальных объектов: браузер передаётся параметром,
// поэтому логика проверяется тестом `tests/consent-log.test.mjs`.

import { TRACK_ORIGIN } from '../track-config.js'
import { CONSENT_KEY, POLICY_VERSION, QUEUE_KEY, QUEUE_MAX } from './consent-config.js'
import { createOutbox, envelope, safeStorage, uuid } from './outbox.js'
import { intakeEndpoint } from '../intake-origin.js'

// Очередь и повтор с 12.10 живут в `outbox.js` одной функцией на журнал и заявку (UL-18).
export { safeStorage, uuid }

export const CONSENT_ENDPOINT = `${TRACK_ORIGIN}/api/v1/consents/ultra`

const DECISIONS = new Set(['all', 'necessary'])

/** Сохранённый выбор, если он сделан по действующей политике; иначе `null`. */
export function readChoice(storage) {
  try {
    const raw = storage?.getItem(CONSENT_KEY)
    if (!raw) return null
    const c = JSON.parse(raw)
    if (!c || !DECISIONS.has(c.decision) || c.policy !== POLICY_VERSION) return null
    return { decision: c.decision, analytics: c.decision === 'all', policy: c.policy, at: c.at }
  } catch {
    return null
  }
}

/** Запомнить выбор. Хранилище недоступно (приватный режим) — выбор живёт до закрытия вкладки. */
export function saveChoice(storage, decision, at) {
  const c = { decision, analytics: decision === 'all', policy: POLICY_VERSION, at }
  try { storage?.setItem(CONSENT_KEY, JSON.stringify(c)) } catch { /* ничего */ }
  return c
}

/**
 * Журнал. `browser` — объект с `localStorage`, `location`, `setTimeout`,
 * `clearTimeout`, `crypto`; `getId` — номер посетителя из `invite-visit.js`.
 */
export function createConsentLog({ browser, fetcher = globalThis.fetch, getId, now = () => Date.now() }) {
  const box = createOutbox({ browser, fetcher, endpoint: intakeEndpoint(browser,'/api/v1/consents/ultra'), key: QUEUE_KEY, max: QUEUE_MAX })

  /** Номер и результат доставки: отсутствие записи в очереди может означать отказ сервера. */
  async function recordResult(fields) {
    let visitorId = ''
    try { visitorId = getId ? String(await getId()) : '' } catch { /* ничего */ }
    const e = { ...envelope(browser, now), visitorId, ...fields }
    const result = await box.put(e)
    return { eventId: e.eventId, result }
  }

  async function record(fields) { return (await recordResult(fields)).eventId }

  return { record, recordResult, flush: box.flush, pending: box.pending }
}
