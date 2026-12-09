import { describe, expect, it } from 'vitest'
import { buildDynamicPartner, IZUMOV, partnerByKey, telegramUserpic } from '../../src/invite/content'

describe('приглашения', () => {
  it('izumov с новыми текстами и CTA на /pro', () => {
    const p = partnerByKey('izumov')
    expect(p?.hello).toBe('Аналитика может больше.')
    expect(p?.ctaHref).toBe('/pro#generator')
    expect(IZUMOV.laterLabel).toBe('Оценить предложение')
    expect(IZUMOV.laterHref).toBe('/pro')
  })

  it('динамический партнёр собирает ref и фото Telegram', () => {
    const p = buildDynamicPartner('Павел Смирнов', 'motorin')
    expect(p.key).toBe('partner')
    expect(p.ctaHref).toBe('/apply?ref=motorin')
    expect(p.photo).toBe(telegramUserpic('motorin'))
    expect(partnerByKey('motorin')).toBeNull()
  })
})