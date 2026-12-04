import { readdirSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseLegal } from '../../src/presale/parse'

const root = resolve(import.meta.dirname, '../../src/presale')

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = resolve(dir, name)
    return statSync(path).isDirectory() ? files(path) : [path]
  })
}

describe('предпродажный чекап', () => {
  it('держит якоря SLA и раздел cookies в политике', () => {
    const sla = parseLegal(readFileSync(resolve(root, 'legal/sla_checkup_0err.md'), 'utf8'), true)
    expect(sla.sections.map((section) => section.id)).toEqual(
      expect.arrayContaining(['start-checkup', 'delivery', 'acceptance']),
    )
    const first = sla.sections[0]
    expect(first.title.startsWith('1.')).toBe(true)
    expect(first.body).toContain('Обязательность согласования')
    expect(first.body).toContain('id="request"')
    expect(first.body).toContain('id="payment"')
    const policy = parseLegal(readFileSync(resolve(root, 'legal/policy_0err.md'), 'utf8'))
    expect(policy.sections.some((section) => section.id === 'cookies')).toBe(true)
    expect(policy.sections.length).toBeGreaterThan(5)
  })

  it('не содержит стоп-слов и старых коротких адресов документов', () => {
    const stop = /аудит|оценк|оцени|суперленд|космопорт|ендовицк|ps-793/i
    const stale = /https:\/\/0err\.ru\/(offer|sla|policy|consent|confidentiality|terms)(?![a-z/-])/
    for (const path of files(root)) {
      const text = readFileSync(path, 'utf8')
      expect(text, path).not.toMatch(stop)
      if (path.endsWith('.md')) expect(text, path).not.toMatch(stale)
    }
  })
})
