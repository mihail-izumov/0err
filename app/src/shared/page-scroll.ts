// Куда ставить окно. Полная загрузка, включая обновление, открывает верх.
// Назад и вперёд внутри сайта возвращают сохранённое место.

export type SavedScroll = { left?: number, top?: number } | null

export type PageScroll =
  | { kind: 'saved', left: number, top: number }
  | { kind: 'hash', hash: string, top: number }
  | { kind: 'keep' }
  | { kind: 'top' }

const SELF_HASH = new Set(['legal', 'presale-legal', 'invest-case', 'invest-case-vaffel', 'invest-case-optima', 'checkup-invest'])

let held: PageScroll = { kind: 'top' }

export function pageScroll(
  to: { name?: string | symbol | null, hash: string },
  fromMatched: number,
  saved: SavedScroll,
): PageScroll {
  if (fromMatched > 0 && saved) {
    return { kind: 'saved', left: saved.left ?? 0, top: saved.top ?? 0 }
  }
  if (to.hash && typeof to.name === 'string' && SELF_HASH.has(to.name)) return { kind: 'keep' }
  if (to.name === 'apply' || to.name === 'apply2') return { kind: 'top' }
  if (to.hash) return { kind: 'hash', hash: to.hash, top: 72 }
  return { kind: 'top' }
}

export function routerScroll(spot: PageScroll): { left: number, top: number } | { el: string, top: number } | false | { top: number } {
  if (spot.kind === 'saved') return { left: spot.left, top: spot.top }
  if (spot.kind === 'hash') return { el: spot.hash, top: spot.top }
  if (spot.kind === 'keep') return false
  return { top: 0 }
}

export function rememberPageScroll(spot: PageScroll) {
  held = spot
}

export function heldPageScroll(): PageScroll {
  return held
}
