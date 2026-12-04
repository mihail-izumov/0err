import { describe, expect, it } from 'vitest'
import { bandRubles, caretAfterDigits, compactRubles, entryAmount, formatSum, groupDigits, parseRubles } from '../../src/shared/rubles'

describe('сумма в рублях', () => {
  it('сокращает до тыс, млн и млрд', () => {
    expect(compactRubles(980)).toEqual({ num: '980', scale: '' })
    expect(compactRubles(250_000)).toEqual({ num: '250', scale: 'тыс' })
    expect(compactRubles(1_500_000)).toEqual({ num: '1,5', scale: 'млн' })
    expect(compactRubles(98_000_000)).toEqual({ num: '98', scale: 'млн' })
    expect(compactRubles(2_500_000_000)).toEqual({ num: '2,5', scale: 'млрд' })
  })

  it('набор — рубли, потолок триллион, в ключе по-прежнему тыс, млн и млрд', () => {
    expect(entryAmount('')).toMatchObject({ num: '0', scale: '', rubles: 0 })
    expect(entryAmount('25')).toMatchObject({ num: '25', scale: '', rubles: 25 })
    expect(entryAmount('25000')).toMatchObject({ num: '25', scale: 'тыс', rubles: 25_000 })
    expect(entryAmount('2500000')).toMatchObject({ num: '2,5', scale: 'млн', rubles: 2_500_000 })
    expect(entryAmount('2500000000')).toMatchObject({ num: '2,5', scale: 'млрд', rubles: 2_500_000_000 })
    expect(entryAmount('1000000000000')).toMatchObject({ num: '1000', scale: 'млрд', rubles: 1_000_000_000_000 })
    expect(entryAmount('9999999999999')).toMatchObject({ rubles: 1_000_000_000_000 })
    expect(formatSum(45_700_000_000)).toBe('45,7 млрд ₽')
    expect(formatSum(null)).toBe('не указана')
  })

  it('делит набор по три цифры и помнит каретку', () => {
    expect(groupDigits('25')).toBe('25')
    expect(groupDigits('2500')).toBe('2\u00a0500')
    expect(groupDigits('4566565')).toBe('4\u00a0566\u00a0565')
    expect(caretAfterDigits('4\u00a0566\u00a0565', 1)).toBe(1)
    expect(caretAfterDigits('4\u00a0566\u00a0565', 2)).toBe(3)
    expect(caretAfterDigits('4\u00a0566\u00a0565', 4)).toBe(5)
  })

  it('введённая сумма — середина, разброс не шире половины', () => {
    expect(bandRubles(2_000_000, 0)).toBe(1_000_000)
    expect(bandRubles(2_000_000, 0.5)).toBe(2_000_000)
    expect(bandRubles(2_000_000, 1)).toBe(3_000_000)
    expect(bandRubles(2_000_000, 2)).toBe(3_000_000)
  })

  it('понимает число, пробелы и суффикс', () => {
    expect(parseRubles('1500000')).toBe(1_500_000)
    expect(parseRubles('1 500 000')).toBe(1_500_000)
    expect(parseRubles('1,5 млн')).toBe(1_500_000)
    expect(parseRubles('2 млрд')).toBe(2_000_000_000)
    expect(parseRubles('250 тыс')).toBe(250_000)
    expect(parseRubles('')).toBeNull()
    expect(parseRubles('млн')).toBeNull()
  })
})