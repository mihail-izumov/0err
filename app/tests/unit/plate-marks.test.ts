import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

function read(file: string): string {
  return readFileSync(new URL(`../../public/brand/${file}`, import.meta.url), 'utf8')
}

function bars(file: string): string[] {
  return [...read(file).matchAll(/<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="4" rx="1"\/>/g)]
    .map((match) => `${match[2]}:${match[1]}x${match[3]}`)
}

const plates = ['mark-vpravo.svg', 'mark-stupeni.svg', 'mark-k-shvu.svg']

describe('иконки пластин', () => {
  it('три узнаваемых кадра разные, тёмные и без анимации', () => {
    const shapes = plates.map((file) => bars(file).join('|'))
    expect(new Set(shapes).size).toBe(3)
    const still = bars('honest-digit.svg').join('|')
    for (const file of plates) {
      const svg = read(file)
      expect(svg).toContain('fill="#242820"')
      expect(svg).not.toMatch(/animate|style=/)
      expect(bars(file).join('|')).not.toBe(still)
    }
  })
})
