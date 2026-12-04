import { MAX_RUBLES } from './rubles.js'
import { isTrackMarket } from './market-choice.js'
import type { TrackMarketId } from './market-choice.js'

export const INTENTS = [
  { id: 'sell', name: 'Продать' },
  { id: 'buy', name: 'Купить' },
  { id: 'boost', name: 'Усилить' },
] as const

const SCENARIO: Record<(typeof INTENTS)[number]['id'], string> = {
  sell: 'Оценка выхода (продажа)',
  buy: 'Оценка входа (покупка)',
  boost: 'Оценка потенциала',
}

export const APPLY_MARKETS = [
  { id: 'any', name: 'Для всех' },
  { id: 'logistics', name: 'Логистика' },
] as const

export type IntentId = (typeof INTENTS)[number]['id']
export type ApplyMarketId = (typeof APPLY_MARKETS)[number]['id']

const INTENT_IDS = new Set<string>(INTENTS.map((item) => item.id))
const MARKET_IDS = new Set<string>(APPLY_MARKETS.map((item) => item.id))

export interface ApplyRequest {
  intent: IntentId | ''
  market: ApplyMarketId
  rubles: number | null
  niche: TrackMarketId | ''
}

export function hashMentionsMarket(hash: string): boolean {
  return hash.replace(/^#/, '').split('/').some((part) => MARKET_IDS.has(part.trim().toLowerCase()))
}

export function parseApplyHash(hash: string): ApplyRequest {
  const request: ApplyRequest = { intent: '', market: 'any', rubles: null, niche: '' }
  const raw = hash.replace(/^#/, '').trim().toLowerCase()
  if (!raw) return request
  for (const part of raw.split('/')) {
    if (INTENT_IDS.has(part)) request.intent = part as IntentId
    else if (MARKET_IDS.has(part)) {
      request.market = part as ApplyMarketId
      if (isTrackMarket(part)) request.niche = part
    } else if (isTrackMarket(part)) request.niche = part
    else if (/^\d+$/.test(part)) {
      const value = Number(part)
      if (value > 0 && value <= MAX_RUBLES) request.rubles = value
    }
  }
  return request
}

export function formatApplyHash(
  intent: IntentId | '',
  market: ApplyMarketId,
  rubles?: number | null,
  niche?: TrackMarketId | '' | null,
): string {
  const parts: string[] = []
  if (intent) parts.push(intent)
  const picked = niche || ''
  if (market !== 'any') parts.push(market)
  if (picked && picked !== market) parts.push(picked)
  if (rubles && rubles > 0) parts.push(String(Math.min(Math.round(rubles), MAX_RUBLES)))
  return parts.length ? `#${parts.join('/')}` : ''
}

export function scenarioTitle(intent: IntentId | ''): string {
  if (!intent) return ''
  return SCENARIO[intent]
}

export function intentName(intent: IntentId | ''): string {
  return INTENTS.find((item) => item.id === intent)?.name ?? ''
}
