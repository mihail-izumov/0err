import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { formatApplyHash } from '../../src/shared/apply-request'
import {
  contactError,
  dealName,
  formatPhone,
  innDigits,
  isInnValid,
  letterHref,
  parseQueryAmount,
  priceFace,
  priceLabel,
  readRequest,
  summaryItems,
} from '../../src/apply/intake/model'

describe('запрос на /apply', () => {
  it('десятичная сумма в запросе — миллионы, целое — рубли', () => {
    expect(parseQueryAmount('70.1')).toBe(70_100_000)
    expect(parseQueryAmount('70,1')).toBe(70_100_000)
    expect(parseQueryAmount('70100000')).toBe(70_100_000)
    expect(parseQueryAmount('0')).toBeNull()
    expect(parseQueryAmount('нет')).toBeNull()
  })

  it('читает хэш с главной и query из задания', () => {
    expect(readRequest('#sell/70100000', '', '')).toEqual({ intent: 'sell', rubles: 70_100_000, niche: '' })
    expect(readRequest('#buy/driving', 'sell', '70.1')).toEqual({ intent: 'sell', rubles: 70_100_000, niche: 'driving' })
    expect(readRequest('', 'boost', null)).toEqual({ intent: 'boost', rubles: null, niche: '' })
    expect(dealName('sell')).toBe('Продать бизнес')
    expect(dealName('buy')).toBe('Купить бизнес')
    expect(dealName('boost')).toBe('Усилить бизнес')
    expect(priceFace(70_100_000)).toBe('70,1 млн ₽')
    expect(priceLabel()).toBe('Цель')
  })

  it('с главной приходят режим, сумма и рынок', () => {
    const sell = formatApplyHash('sell', 'any', 56_800_000, 'driving')
    expect(readRequest(sell, '', '')).toEqual({ intent: 'sell', rubles: 56_800_000, niche: 'driving' })
    const buy = formatApplyHash('buy', 'logistics', 2_500_000, 'logistics')
    expect(readRequest(buy, '', '')).toEqual({ intent: 'buy', rubles: 2_500_000, niche: 'logistics' })
    const boost = formatApplyHash('boost', 'any', null, '')
    expect(readRequest(boost, '', '')).toEqual({ intent: 'boost', rubles: null, niche: '' })
  })

  it('сводка продажи и роста собирает выбранное и пакет', () => {
    const sell = summaryItems({
      intent: 'sell',
      rubles: 70_100_000,
      format: 'Общепит',
      premises: 'Аренда (ТРЦ / стрит-ритейл)',
      checks: ['Подтвердить реальную прибыль'],
      link: '',
      goal: 'Удвоить (×2)',
      limits: ['Низкая маржа / высокие расходы'],
      growthLink: 'https://example.test',
    })
    expect(sell.map((row) => row.label)).toEqual(['Запрос', 'Цель', 'Рынок', 'Помещение', 'Приоритеты', 'Пакет'])
    expect(sell.at(-1)?.value).toContain('25 000 ₽')

    const growth = summaryItems({
      intent: 'boost',
      rubles: null,
      format: '',
      premises: '',
      checks: [],
      link: 'не эта',
      goal: 'Удвоить (×2)',
      limits: [],
      growthLink: '',
    })
    expect(growth.map((row) => row.value)).toContain('Удвоить (×2)')
    expect(growth.some((row) => row.value === 'не эта')).toBe(false)
  })

  it('телефон, контакт и письмо', () => {
    expect(formatPhone('89991234567')).toBe('+7 (999) 123-45-67')
    expect(formatPhone('+7 (999) 123-45-67-extra')).toBe('+7 (999) 123-45-67')
    expect(innDigits('77 02-7083893')).toBe('77027083893'.slice(0, 12))
    expect(isInnValid('7707083893')).toBe(true)
    expect(isInnValid('1234567890')).toBe(false)
    const base = {
      name: 'Олег',
      role: 'Собственник / Партнер',
      phone: '+7 (999) 123-45-67',
      email: 'a@b.ru',
      inn: '',
      consent: true,
      intent: 'buy' as const,
    }
    expect(contactError({ ...base, name: '', role: '', phone: '', email: '', consent: false, intent: '' })).toMatch(/обращаться/)
    expect(contactError({ ...base, role: '' })).toMatch(/роль/)
    expect(contactError({ ...base, email: '' })).toMatch(/e-mail/)
    expect(contactError({ ...base, email: 'not-mail' })).toMatch(/корректный/)
    expect(contactError({ ...base, intent: 'sell', inn: '' })).toMatch(/ИНН/)
    expect(contactError({ ...base, intent: 'sell', inn: '1234567890' })).toMatch(/ИНН/)
    expect(contactError({ ...base, intent: 'sell', inn: '7707083893' })).toBe('')
    expect(contactError({ ...base, consent: false })).toMatch(/согласие/)
    expect(contactError(base)).toBe('')
    expect(letterHref([{ label: 'Сценарий', value: 'Продажа бизнеса' }], [])).toContain('mailto:mikhail@gderost.ru')
  })

  it('в текстах страницы нет запрещённых корней', () => {
    const dir = join(dirname(fileURLToPath(import.meta.url)), '../../src/apply/intake')
    const sources = readdirSync(dir)
      .filter((name) => name.endsWith('.ts') || name.endsWith('.vue'))
      .map((name) => readFileSync(join(dir, name), 'utf8'))
      .join('\n')
    expect(sources).not.toMatch(/аудит/i)
    expect(sources).not.toMatch(/оценк/i)
    expect(sources).not.toMatch(/оцени/i)
  })
})
