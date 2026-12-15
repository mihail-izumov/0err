export type ReelFile = {
  name: string
  stamp: number
  poster?: string
  title?: string
}

export type Reel = {
  src: string
  title: string
  poster?: string
}

const DATE = /^(\d{4})-(\d{2})-(\d{2})(?:[-_ .]|$)/

export function stampFromName(name: string): number | null {
  const match = name.match(DATE)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (!year || month < 1 || month > 12 || day < 1 || day > 31) return null
  return Date.UTC(year, month - 1, day) / 1000
}

export function titleFromName(name: string): string {
  const stem = name.replace(/\.[^.]+$/, '')
  const rest = stem.replace(/^\d{4}-\d{2}-\d{2}[-_ .]*/, '')
  const raw = (rest || stem).replace(/[-_]+/g, ' ').trim()
  if (!raw) return stem
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

export function listReels(files: readonly ReelFile[], base = '/reels/'): Reel[] {
  return [...files]
    .sort((a, b) => b.stamp - a.stamp || b.name.localeCompare(a.name, 'ru'))
    .map((file) => ({
      src: `${base}${file.name}`,
      title: file.title || titleFromName(file.name),
      poster: file.poster ? `${base}${file.poster}` : undefined,
    }))
}
