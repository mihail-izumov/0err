// outbox.js — очередь записей для сервера с повтором (UL-18).
//
// Одна логика на два потока: журнал согласий (`consent-log.js`, UL-14) и заявку
// «Старта» (`../request/request-log.js`, UL-18). До 12.10 она жила внутри журнала
// согласий; заявке нужна ровно та же, поэтому вынесена сюда, а не скопирована
// (правило gderost Н-44: правило, которое читают два места, живёт одной функцией).
//
// Правила доставки — из ТЗ Павлу RS-77 и RS-86 (gderost `docs/задачи/тз/`):
// запись сначала ложится в очередь в `localStorage`, потом уходит POST-запросом
// без cookies (`credentials: 'omit'`) с `keepalive`, ответ ждём 8 секунд.
// 2xx и 409 («уже есть») — доставлено, запись уходит из очереди. 4xx, кроме 408
// и 429, — запись кривая, повторять бессмысленно, она тоже уходит. Остальное
// (5xx, 408, 429, обрыв сети, тайм-аут) — запись ждёт следующей отправки.
//
// Модуль без Vue и без глобальных объектов: браузер передаётся параметром,
// поэтому логика проверяется тестами `tests/consent-log.test.mjs` и `tests/request-log.test.mjs`.

/** `localStorage` браузера или `null`: при запрете cookies само обращение к нему бросает ошибку. */
export function safeStorage(browser) {
  try { return browser?.localStorage ?? null } catch { return null }
}

/** Номер записи. Можно взять заранее и передать в запись полем `eventId`. */
export function uuid(crypto = globalThis.crypto) {
  if (crypto?.randomUUID) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = Math.floor(Math.random() * 16)
    return (ch === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

/**
 * Общая шапка записи для сервера: версия формата, номер, сайт, время и пояс
 * устройства, страница и метка партнёра из ссылки. Метка берётся как есть
 * (обрезка, нижний регистр, до 64 знаков): по ней считается доля партнёра,
 * и незнакомая метка не должна теряться.
 */
export function envelope(browser, now = () => Date.now()) {
  let page = ''
  let from = ''
  try {
    const url = new URL(browser.location.href)
    page = url.pathname
    from = (url.searchParams.get('from') || '').trim().toLowerCase().slice(0, 64)
  } catch { /* ничего */ }
  let tz = ''
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '' } catch { /* ничего */ }
  return {
    v: 1,
    eventId: uuid(browser.crypto),
    site: 'ultra.runscale.ru',
    page,
    at: new Date(now()).toISOString(),
    tz,
    from,
  }
}

// Очередь живёт в `localStorage`; если хранилище закрыто (запрет сайта,
// особый режим браузера), — в памяти вкладки: запись хотя бы попытается уйти.
function queueStore(storage, key, max) {
  let mem = []
  const ok = (() => {
    if (!storage) return false
    try { storage.setItem(key + '.probe', '1'); storage.removeItem(key + '.probe'); return true } catch { return false }
  })()
  return {
    read() {
      if (!ok) return mem.slice()
      try {
        const q = JSON.parse(storage.getItem(key) || '[]')
        return Array.isArray(q) ? q.filter((e) => e && typeof e.eventId === 'string') : []
      } catch {
        return []
      }
    },
    write(q) {
      const kept = q.slice(-max)
      if (!ok) { mem = kept; return }
      try {
        if (kept.length) storage.setItem(key, JSON.stringify(kept))
        else storage.removeItem(key)
      } catch { mem = kept }
    },
  }
}

/**
 * Очередь. `browser` — объект с `localStorage`, `setTimeout`, `clearTimeout`;
 * `endpoint` — адрес сервера; `key` и `max` — где и сколько записей держать.
 */
export function createOutbox({ browser, fetcher = globalThis.fetch, endpoint, key, max, timeoutMs = 8000 }) {
  const queue = queueStore(safeStorage(browser), key, max)
  let flushing = null

  async function sendOne(e) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null
    const timer = browser.setTimeout(() => controller?.abort(), timeoutMs)
    try {
      const res = await fetcher(endpoint, {
        method: 'POST',
        credentials: 'omit',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(e),
        signal: controller?.signal,
      })
      if ((res.status >= 200 && res.status < 300) || res.status === 409) return 'done'
      if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) return 'drop'
      return 'keep'
    } catch {
      return 'keep'
    } finally {
      browser.clearTimeout(timer)
    }
  }

  /**
   * Отправить всё, что лежит в очереди. Два вызова подряд не шлют одно дважды.
   * Возвращает исход по номерам записей: `done`, `drop` или `keep`.
   */
  function flush() {
    if (flushing) return flushing
    flushing = (async () => {
      const pending = queue.read()
      const results = {}
      const gone = new Set()
      let down = false
      for (const e of pending) {
        // Сервер недоступен — остальное подождёт, исход у них тот же.
        const r = down ? 'keep' : await sendOne(e)
        results[e.eventId] = r
        if (r !== 'keep') gone.add(e.eventId)
        else down = true
      }
      // Пока шла отправка, в очередь могли лечь новые записи — не затираем их.
      queue.write(queue.read().filter((e) => !gone.has(e.eventId)))
      return results
    })().finally(() => { flushing = null })
    return flushing
  }

  /** Только положить запись в очередь (тот же номер заменяет прежнюю); уйдёт со следующей отправкой. */
  function enqueue(e) {
    queue.write([...queue.read().filter((x) => x.eventId !== e.eventId), e])
  }

  /**
   * Положить запись в очередь и отправить. Запись с тем же номером заменяет
   * прежнюю: повтор заявки уходит одним номером, сервер узнаёт дубль.
   * Возвращает исход этой записи.
   */
  async function put(e) {
    enqueue(e)
    // Идущая отправка прочла очередь до этой записи — дождаться и отправить снова.
    if (flushing) await flushing
    const results = await flush()
    return results[e.eventId] ?? (queue.read().some((x) => x.eventId === e.eventId) ? 'keep' : 'done')
  }

  return { put, enqueue, flush, pending: () => queue.read() }
}
