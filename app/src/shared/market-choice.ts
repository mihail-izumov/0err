import { TRACK_MARKETS, type TrackMarketId } from './track-markets.js'

export type { TrackMarketId }

const KEY = '0err-market'

export function isTrackMarket(id: string): id is TrackMarketId {
  return TRACK_MARKETS.some((item) => item.id === id)
}

export function trackMarketName(id: string): string {
  return TRACK_MARKETS.find((item) => item.id === id)?.name ?? ''
}

export function readMarketChoice(): TrackMarketId | '' {
  try {
    const raw = localStorage.getItem(KEY) ?? ''
    return isTrackMarket(raw) ? raw : ''
  } catch {
    return ''
  }
}

export function writeMarketChoice(id: TrackMarketId | ''): void {
  try {
    if (!id) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, id)
  } catch {
    // Закрытое хранилище не мешает выбору на этой вкладке.
  }
}
