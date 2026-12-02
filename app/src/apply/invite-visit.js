import { TRACK_ORIGIN, TRACK_URL } from './track-config.js'

const VISITOR_KEY = 'runscale.ultra.visitor.v1'
const INVITE_KEY = 'runscale.ultra.invite.v1'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
let visitorPromise

export function validInvite(token) {
  return typeof token === 'string' && token.length >= 1 && token.length <= 512
}

// A readwrite transaction serializes first visits from multiple tabs. Resolve only
// after commit, so another tab can never observe an uncommitted value.
export function getVisitorId(idb = globalThis.indexedDB, crypto = globalThis.crypto) {
  if (visitorPromise) return visitorPromise
  visitorPromise = new Promise((resolve) => {
    if (!idb) { resolve(crypto.randomUUID()); return }
    let request
    try { request = idb.open('runscale-ultra', 1) }
    catch { resolve(crypto.randomUUID()); return }
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains('identity')) request.result.createObjectStore('identity')
    }
    request.onerror = () => resolve(crypto.randomUUID())
    request.onsuccess = () => {
      const db = request.result
      let id
      try {
        const tx = db.transaction('identity', 'readwrite')
        const store = tx.objectStore('identity')
        const read = store.get(VISITOR_KEY)
        read.onsuccess = () => {
          id = UUID.test(read.result) ? read.result : crypto.randomUUID()
          if (id !== read.result) store.put(id, VISITOR_KEY)
        }
        tx.oncomplete = () => { db.close(); resolve(id) }
        tx.onabort = () => { db.close(); resolve(id || crypto.randomUUID()) }
        tx.onerror = () => { /* onabort handles transaction failure */ }
      } catch { db.close(); resolve(crypto.randomUUID()) }
    }
  })
  return visitorPromise
}

export function createInviteVisit({ browser, fetcher = fetch, onHref, getId = getVisitorId, now = Date.now }) {
  let active = true
  let token = null
  let generation = 0
  let controller = null
  let timer = null
  let inFlight = null
  let finished = false
  let retryMs = 1000
  let nextAttemptAt = 0

  function plainHref() {
    return token ? `${TRACK_URL}#i=${encodeURIComponent(token)}` : null
  }

  function clearCurrent() {
    generation++
    controller?.abort()
    controller = null
    if (timer !== null) browser.clearTimeout(timer)
    timer = null
    inFlight = null
    finished = false
    retryMs = 1000
    nextAttemptAt = 0
  }

  function currentToken() {
    const incoming = new URL(browser.location.href).searchParams.get('i')
    if (incoming !== null) {
      if (validInvite(incoming)) {
        try { browser.sessionStorage.setItem(INVITE_KEY, incoming) } catch {}
        return incoming
      }
      try { browser.sessionStorage.removeItem(INVITE_KEY) } catch {}
      return null
    }
    try {
      const saved = browser.sessionStorage.getItem(INVITE_KEY)
      return validInvite(saved) ? saved : null
    } catch { return null }
  }

  function refresh() {
    const next = currentToken()
    if (next === token) return
    clearCurrent()
    token = next
    onHref(plainHref(), token)
    if (token) void report()
  }

  function schedule(delay, version) {
    if (!active || version !== generation) return
    nextAttemptAt = now() + delay
    timer = browser.setTimeout(() => { timer = null; void report() }, delay)
    retryMs = Math.min(retryMs * 2, 30000)
  }

  function report() {
    if (!active || !token || finished) return Promise.resolve()
    if (inFlight) return inFlight
    if (now() < nextAttemptAt) return Promise.resolve()
    const inviteToken = token
    const version = generation
    inFlight = (async () => {
      let delay = retryMs
      try {
        const visitorId = await getId()
        if (!active || version !== generation) return
        const requestController = new AbortController()
        controller = requestController
        const timeout = browser.setTimeout(() => requestController.abort(), 8000)
        let response
        try {
          response = await fetcher(`${TRACK_ORIGIN}/api/v1/invites/ultra-open`, {
            method: 'POST', credentials: 'omit',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ inviteToken, visitorId }),
            signal: requestController.signal,
          })
        } finally { browser.clearTimeout(timeout) }
        if (!active || version !== generation) return
        if (response.status === 200) {
          const result = await response.json()
          const url = new URL(result.trackUrl)
          if (url.origin !== TRACK_ORIGIN) throw new Error('Unexpected track origin')
          finished = true
          onHref(result.trackUrl, token)
        } else if (response.status === 429) {
          const seconds = Number(response.headers.get('Retry-After'))
          delay = Math.max(delay, Number.isFinite(seconds) && seconds >= 0 ? seconds * 1000 : 60000)
        } else if (response.status >= 400 && response.status < 500) {
          finished = true
        }
      } catch { /* Analytics never blocks navigation; retry transient failures. */ }
      finally {
        if (version === generation) {
          controller = null
          inFlight = null
          if (!finished) schedule(delay, version)
        }
      }
    })()
    return inFlight
  }

  function online() {
    if (!token || finished || inFlight || now() < nextAttemptAt) return
    if (timer !== null) { browser.clearTimeout(timer); timer = null }
    void report()
  }

  browser.addEventListener('online', online)
  browser.addEventListener('popstate', refresh)
  browser.addEventListener('hashchange', refresh)
  refresh()

  return {
    refresh,
    destroy() {
      active = false
      clearCurrent()
      browser.removeEventListener('online', online)
      browser.removeEventListener('popstate', refresh)
      browser.removeEventListener('hashchange', refresh)
    },
  }
}
