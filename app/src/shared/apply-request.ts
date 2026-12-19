import { MAX_RUBLES } from './rubles.js'
import { isTrackMarket } from './market-choice.js'
import type { TrackMarketId } from './market-choice.js'

export const INTENTS = [
  { id: 'sell', name: 'Продать' },
  { id: 'buy', name: 'Купить' },
  { id: 'boost', name: 'Усилить' },
  { id: 'masterplan', name: 'Мастерплан 2027' },
] as const

const SCENARIO: Record<(typeof INTENTS)[number]['id'], string> = {
  sell: 'Подготовка к продаже бизнеса',
  buy: 'Проверка бизнеса перед покупкой',
  boost: 'Усиление бизнеса и поиск точек роста',
  masterplan: 'Мастерплан 2027',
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

function normalizeIntent(raw: string | null): IntentId | '' {
  if (!raw) return ''
  const clean = raw.trim().toLowerCase()
  if (INTENT_IDS.has(clean)) return clean as IntentId
  if (
    clean === 'retro' ||
    clean === 'retro-checkup' ||
    clean === 'retro2026' ||
    clean === 'retro2027' ||
    clean === 'masterplan2027'
  ) {
    return 'masterplan'
  }
  return ''
}

export function hashMentionsMarket(hash: string): boolean {
  return hash.replace(/^#/, '').split('/').some((part) => MARKET_IDS.has(part.trim().toLowerCase()))
}

export function parseApplyHash(hash: string, search = ''): ApplyRequest {
  const request: ApplyRequest = { intent: '', market: 'any', rubles: null, niche: '' }

  if (search) {
    const params = new URLSearchParams(search.replace(/^\?/, ''))
    const fromQuery =
      normalizeIntent(params.get('scenario')) ||
      normalizeIntent(params.get('intent')) ||
      normalizeIntent(params.get('mode'))
    if (fromQuery) request.intent = fromQuery
  }

  const raw = hash.replace(/^#/, '').trim().toLowerCase()
  if (!raw) return request
  for (const part of raw.split('/')) {
    const asIntent = normalizeIntent(part)
    if (asIntent) request.intent = asIntent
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
