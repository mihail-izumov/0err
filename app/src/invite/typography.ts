const NBSP = '\u00a0'
const NBH = '\u2011'

const NAMES = ['Ранскеил Трек', 'Честная цифра', 'Где Рост']

function tight(text: string): string {
  let out = String(text)
  for (const name of NAMES) {
    out = out.split(name).join(name.split(' ').join(NBSP))
  }
  for (let i = 0; i < 2; i += 1) {
    out = out.replace(/(^|[\s(«])([А-Яа-яЁёA-Za-z]{1,2}) /g, `$1$2${NBSP}`)
  }
  return out
}

export function keep(text: string): string {
  return tight(text)
    .replace(/(\d) /g, `$1${NBSP}`)
    .replace(/([А-Яа-яЁёA-Za-z])-([А-Яа-яЁёA-Za-z])/g, `$1${NBH}$2`)
}