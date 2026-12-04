import { describe, expect, it } from 'vitest'
import { formatApplyHash, hashMentionsMarket, parseApplyHash, scenarioTitle } from '../../src/shared/apply-request'

describe('хэш заявки', () => {
  it('режим с главной — один сегмент, рынок для всех не пишется', () => {
    expect(formatApplyHash('sell', 'any')).toBe('#sell')
    expect(formatApplyHash('buy', 'any')).toBe('#buy')
    expect(formatApplyHash('boost', 'any')).toBe('#boost')
    expect(parseApplyHash('#boost')).toEqual({ intent: 'boost', market: 'any', rubles: null, niche: '' })
    expect(hashMentionsMarket('#sell')).toBe(false)
  })

  it('рынок дописывается вторым сегментом, порядок сегментов не важен', () => {
    expect(formatApplyHash('sell', 'logistics')).toBe('#sell/logistics')
    expect(parseApplyHash('#sell/logistics')).toEqual({ intent: 'sell', market: 'logistics', rubles: null, niche: 'logistics' })
    expect(parseApplyHash('#logistics/buy')).toEqual({ intent: 'buy', market: 'logistics', rubles: null, niche: 'logistics' })
    expect(hashMentionsMarket('#any')).toBe(true)
  })

  it('пустой хэш и чужие куски не выдумывают запрос', () => {
    expect(formatApplyHash('', 'any')).toBe('')
    expect(parseApplyHash('')).toEqual({ intent: '', market: 'any', rubles: null, niche: '' })
    expect(parseApplyHash('#invite')).toEqual({ intent: '', market: 'any', rubles: null, niche: '' })
    expect(formatApplyHash('', 'logistics')).toBe('#logistics')
  })

  it('сумма — отдельный сегмент, рынок и сценарий не путает', () => {
    expect(formatApplyHash('buy', 'any', 45_700_000_000)).toBe('#buy/45700000000')
    expect(parseApplyHash('#buy/45700000000')).toEqual({ intent: 'buy', market: 'any', rubles: 45_700_000_000, niche: '' })
    expect(formatApplyHash('sell', 'logistics', 2_500_000)).toBe('#sell/logistics/2500000')
    expect(parseApplyHash('#2500000/logistics/sell')).toEqual({ intent: 'sell', market: 'logistics', rubles: 2_500_000, niche: 'logistics' })
    expect(formatApplyHash('boost', 'any', 0)).toBe('#boost')
    expect(parseApplyHash('#buy/99999999999999')).toEqual({ intent: 'buy', market: 'any', rubles: null, niche: '' })
    expect(scenarioTitle('sell')).toBe('Оценка выхода (продажа)')
    expect(scenarioTitle('buy')).toBe('Оценка входа (покупка)')
    expect(scenarioTitle('boost')).toBe('Оценка потенциала')
    expect(scenarioTitle('')).toBe('')
  })

  it('ниша Трека едет отдельным сегментом и не путается с суммой', () => {
    expect(formatApplyHash('sell', 'any', null, 'driving')).toBe('#sell/driving')
    expect(parseApplyHash('#sell/driving')).toEqual({ intent: 'sell', market: 'any', rubles: null, niche: 'driving' })
    expect(formatApplyHash('sell', 'any', 2_500_000, 'logistics')).toBe('#sell/logistics/2500000')
    expect(parseApplyHash('#driving/2500000/sell')).toEqual({ intent: 'sell', market: 'any', rubles: 2_500_000, niche: 'driving' })
    expect(formatApplyHash('sell', 'logistics', null, 'logistics')).toBe('#sell/logistics')
  })
})
