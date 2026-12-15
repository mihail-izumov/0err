import { describe, expect, it } from 'vitest'
import { pageScroll, routerScroll } from '../../src/shared/page-scroll'

const saved = { left: 0, top: 2200 }

describe('прокрутка при открытии', () => {
  it('обновление страницы открывает верх, даже если место записано', () => {
    expect(pageScroll({ name: 'response', hash: '' }, 0, saved)).toEqual({ kind: 'top' })
    expect(pageScroll({ name: 'home', hash: '' }, 0, saved)).toEqual({ kind: 'top' })
    expect(pageScroll({ name: 'legal', hash: '' }, 0, saved)).toEqual({ kind: 'top' })
  })

  it('обновление с якорем на заявке ставит якорь, а не низ', () => {
    expect(pageScroll({ name: 'response', hash: '#transparent' }, 0, saved)).toEqual({
      kind: 'hash',
      hash: '#transparent',
      top: 72,
    })
  })

  it('документы с собственным якорем при полной загрузке не отдают прокрутку роутеру', () => {
    expect(pageScroll({ name: 'legal', hash: '#start' }, 0, saved)).toEqual({ kind: 'keep' })
    expect(pageScroll({ name: 'invest-case', hash: '#units' }, 0, saved)).toEqual({ kind: 'keep' })
    expect(pageScroll({ name: 'invest-case-optima', hash: '#project' }, 0, saved)).toEqual({ kind: 'keep' })
    expect(pageScroll({ name: 'checkup-invest', hash: '#finance' }, 0, saved)).toEqual({ kind: 'keep' })
  })

  it('назад внутри сайта возвращает записанное место', () => {
    expect(pageScroll({ name: 'response', hash: '' }, 1, saved)).toEqual({
      kind: 'saved',
      left: 0,
      top: 2200,
    })
  })

  it('заявка с хэшем сценария не ищет якорь', () => {
    expect(pageScroll({ name: 'apply', hash: '#sell' }, 0, null)).toEqual({ kind: 'top' })
  })

  it('роутер получает верх, якорь или отказ', () => {
    expect(routerScroll({ kind: 'top' })).toEqual({ top: 0 })
    expect(routerScroll({ kind: 'hash', hash: '#lead', top: 72 })).toEqual({ el: '#lead', top: 72 })
    expect(routerScroll({ kind: 'keep' })).toBe(false)
    expect(routerScroll({ kind: 'saved', left: 4, top: 8 })).toEqual({ left: 4, top: 8 })
  })
})
