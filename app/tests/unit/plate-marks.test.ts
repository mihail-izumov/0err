import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

function read(file: string): string {
  return readFileSync(new URL(`../../public/brand/${file}`, import.meta.url), 'utf8')
}

function bars(file: string): string[] {
  return [...read(file).matchAll(/<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="4" rx="1"\/>/g)]
    .map((match) => `${match[2]}:${match[1]}x${match[3]}`)
}

describe('иконки пластин', () => {
  it('кадр 04 совпадает с неподвижной печатью', () => {
    expect(bars('mark-04.svg')).toEqual(bars('honest-digit.svg'))
  })

  it('три кадра разные, тёмные и без анимации', () => {
    const shapes = ['mark-17.svg', 'mark-04.svg', 'mark-31.svg'].map((file) => bars(file).join('|'))
    expect(new Set(shapes).size).toBe(3)
    for (const file of ['mark-17.svg', 'mark-04.svg', 'mark-31.svg']) {
      const svg = read(file)
      expect(svg).toContain('fill="#242820"')
      expect(svg).not.toMatch(/animate|style=/)
    }
  })
})
