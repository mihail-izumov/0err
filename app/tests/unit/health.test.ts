import { describe, expect, it } from 'vitest'
import { LiveHealthSchema, ReadyHealthSchema } from '../../src/shared/contracts/health'

describe('health contract', () => {
  it('принимает live и ready', () => {
    expect(LiveHealthSchema.parse({ status: 'live' })).toEqual({ status: 'live' })
    expect(ReadyHealthSchema.parse({ status: 'ready' })).toEqual({ status: 'ready' })
  })

  it('отклоняет чужой статус', () => {
    expect(LiveHealthSchema.safeParse({ status: 'ready' }).success).toBe(false)
    expect(ReadyHealthSchema.safeParse({ status: 'live' }).success).toBe(false)
  })
})
