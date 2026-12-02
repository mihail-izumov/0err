// @ts-nocheck
// Значки часов Фана. Пиксели 32×48 из `gderost/docs/мой-аэропорт/фан/иконки-часов/`.
// Нос вверху, как у силуэтов `planes.ts`. На домене Ультры этот файл не читается.
//
// Значок продукта (`PlaneIcon`) — по продукту: танк Трек, авто Фокус, Сокол Ультра.
// Стрелки циферблата — отдельно, слово 10.11: авто на секундах, Сокол на минутах,
// танк на часах. Все три одного размера, масштаб прежних секунд.
//
// Путь — в клетках сетки, угол (0, 0). На циферблате клетка масштабируется,
// центр сетки (16, 24) садится в ноль, и `RadarDial` крутит уже вокруг нуля.
//
// Краска b00m.fun. Синий печати — сетка часов. Стрелки:
// авто жёлтый, Сокол маджента, танк лайм. Шеврон и подсветка плитки
// ходят по этим трём цветам по нажатию (`FUN_CYCLE`).

import type { PlaneKey } from './planes'

export const FUN_SPRITE: Record<PlaneKey, string> = {
  s: 'M12 0h8v1h-8zM12 1h8v1h-8zM12 2h3v1h-3zM17 2h3v1h-3zM12 3h3v1h-3zM17 3h3v1h-3zM12 4h3v1h-3zM17 4h3v1h-3zM12 5h3v1h-3zM17 5h3v1h-3zM12 6h3v1h-3zM17 6h3v1h-3zM2 7h6v1h-6zM12 7h3v1h-3zM17 7h3v1h-3zM24 7h6v1h-6zM2 8h6v1h-6zM12 8h3v1h-3zM17 8h3v1h-3zM24 8h6v1h-6zM2 9h6v1h-6zM12 9h3v1h-3zM17 9h3v1h-3zM24 9h6v1h-6zM0 10h3v1h-3zM7 10h8v1h-8zM17 10h8v1h-8zM29 10h3v1h-3zM0 11h3v1h-3zM7 11h8v1h-8zM17 11h8v1h-8zM29 11h3v1h-3zM0 12h4v1h-4zM6 12h9v1h-9zM17 12h9v1h-9zM28 12h4v1h-4zM0 13h15v1h-15zM17 13h15v1h-15zM0 14h15v1h-15zM17 14h15v1h-15zM0 15h15v1h-15zM17 15h15v1h-15zM0 16h3v1h-3zM7 16h6v1h-6zM19 16h6v1h-6zM29 16h3v1h-3zM0 17h3v1h-3zM7 17h6v1h-6zM19 17h6v1h-6zM29 17h3v1h-3zM0 18h3v1h-3zM7 18h6v1h-6zM19 18h6v1h-6zM29 18h3v1h-3zM0 19h10v1h-10zM12 19h8v1h-8zM22 19h10v1h-10zM0 20h10v1h-10zM12 20h8v1h-8zM22 20h10v1h-10zM0 21h10v1h-10zM12 21h8v1h-8zM22 21h10v1h-10zM0 22h3v1h-3zM7 22h3v1h-3zM12 22h8v1h-8zM22 22h3v1h-3zM29 22h3v1h-3zM0 23h3v1h-3zM7 23h3v1h-3zM12 23h8v1h-8zM22 23h3v1h-3zM29 23h3v1h-3zM0 24h3v1h-3zM7 24h3v1h-3zM12 24h8v1h-8zM22 24h3v1h-3zM29 24h3v1h-3zM0 25h4v1h-4zM7 25h3v1h-3zM12 25h8v1h-8zM22 25h3v1h-3zM28 25h4v1h-4zM0 26h10v1h-10zM12 26h8v1h-8zM22 26h10v1h-10zM0 27h10v1h-10zM12 27h8v1h-8zM22 27h10v1h-10zM0 28h10v1h-10zM12 28h8v1h-8zM22 28h10v1h-10zM0 29h3v1h-3zM7 29h3v1h-3zM12 29h8v1h-8zM22 29h3v1h-3zM29 29h3v1h-3zM0 30h3v1h-3zM7 30h3v1h-3zM12 30h8v1h-8zM22 30h3v1h-3zM29 30h3v1h-3zM0 31h3v1h-3zM7 31h4v1h-4zM12 31h8v1h-8zM21 31h4v1h-4zM29 31h3v1h-3zM0 32h13v1h-13zM19 32h13v1h-13zM0 33h13v1h-13zM19 33h13v1h-13zM0 34h13v1h-13zM19 34h13v1h-13zM0 35h3v1h-3zM7 35h18v1h-18zM29 35h3v1h-3zM0 36h3v1h-3zM7 36h18v1h-18zM29 36h3v1h-3zM0 37h3v1h-3zM7 37h18v1h-18zM29 37h3v1h-3zM0 38h32v1h-32zM0 39h32v1h-32zM0 40h32v1h-32zM0 41h3v1h-3zM7 41h18v1h-18zM29 41h3v1h-3zM0 42h3v1h-3zM7 42h18v1h-18zM29 42h3v1h-3zM0 43h3v1h-3zM7 43h18v1h-18zM29 43h3v1h-3zM2 44h6v1h-6zM9 44h14v1h-14zM24 44h6v1h-6zM2 45h6v1h-6zM10 45h12v1h-12zM24 45h6v1h-6zM2 46h6v1h-6zM10 46h12v1h-12zM24 46h6v1h-6zM3 47h4v1h-4zM10 47h12v1h-12zM25 47h4v1h-4z',
  m: 'M9 0h14v1h-14zM9 1h14v1h-14zM7 2h6v1h-6zM15 2h2v1h-2zM19 2h6v1h-6zM7 3h6v1h-6zM15 3h2v1h-2zM19 3h6v1h-6zM5 4h8v1h-8zM15 4h2v1h-2zM19 4h8v1h-8zM4 5h9v1h-9zM15 5h2v1h-2zM19 5h9v1h-9zM2 6h11v1h-11zM15 6h2v1h-2zM19 6h11v1h-11zM2 7h11v1h-11zM15 7h2v1h-2zM19 7h11v1h-11zM2 8h11v1h-11zM15 8h2v1h-2zM19 8h11v1h-11zM0 9h13v1h-13zM15 9h2v1h-2zM19 9h13v1h-13zM0 10h13v1h-13zM15 10h2v1h-2zM19 10h13v1h-13zM0 11h32v1h-32zM0 12h9v1h-9zM23 12h9v1h-9zM0 13h8v1h-8zM24 13h8v1h-8zM0 14h7v1h-7zM25 14h7v1h-7zM0 15h6v1h-6zM26 15h6v1h-6zM2 16h6v1h-6zM24 16h6v1h-6zM2 17h6v1h-6zM24 17h6v1h-6zM2 18h2v1h-2zM9 18h4v1h-4zM15 18h2v1h-2zM19 18h4v1h-4zM28 18h2v1h-2zM2 19h2v1h-2zM8 19h5v1h-5zM15 19h2v1h-2zM19 19h5v1h-5zM28 19h2v1h-2zM2 20h2v1h-2zM6 20h7v1h-7zM15 20h2v1h-2zM19 20h7v1h-7zM28 20h2v1h-2zM2 21h2v1h-2zM6 21h7v1h-7zM15 21h2v1h-2zM19 21h7v1h-7zM28 21h2v1h-2zM2 22h2v1h-2zM6 22h7v1h-7zM15 22h2v1h-2zM19 22h7v1h-7zM28 22h2v1h-2zM2 23h2v1h-2zM6 23h7v1h-7zM15 23h2v1h-2zM19 23h7v1h-7zM28 23h2v1h-2zM2 24h2v1h-2zM6 24h7v1h-7zM15 24h2v1h-2zM19 24h7v1h-7zM28 24h2v1h-2zM2 25h2v1h-2zM6 25h7v1h-7zM15 25h2v1h-2zM19 25h7v1h-7zM28 25h2v1h-2zM2 26h3v1h-3zM6 26h7v1h-7zM15 26h2v1h-2zM19 26h7v1h-7zM27 26h3v1h-3zM2 27h11v1h-11zM15 27h2v1h-2zM19 27h11v1h-11zM2 28h11v1h-11zM15 28h2v1h-2zM19 28h11v1h-11zM2 29h11v1h-11zM15 29h2v1h-2zM19 29h11v1h-11zM2 30h11v1h-11zM15 30h2v1h-2zM19 30h11v1h-11zM2 31h11v1h-11zM15 31h2v1h-2zM19 31h11v1h-11zM0 32h4v1h-4zM8 32h5v1h-5zM15 32h2v1h-2zM19 32h5v1h-5zM28 32h4v1h-4zM0 33h13v1h-13zM15 33h2v1h-2zM19 33h13v1h-13zM0 34h4v1h-4zM8 34h5v1h-5zM15 34h2v1h-2zM19 34h5v1h-5zM28 34h4v1h-4zM0 35h13v1h-13zM15 35h2v1h-2zM19 35h13v1h-13zM0 36h4v1h-4zM8 36h5v1h-5zM15 36h2v1h-2zM19 36h5v1h-5zM28 36h4v1h-4zM0 37h32v1h-32zM0 38h32v1h-32zM2 39h28v1h-28zM2 40h28v1h-28zM2 41h2v1h-2zM6 41h20v1h-20zM28 41h2v1h-2zM2 42h2v1h-2zM28 42h2v1h-2zM2 43h4v1h-4zM26 43h4v1h-4zM4 44h8v1h-8zM14 44h4v1h-4zM20 44h8v1h-8zM5 45h7v1h-7zM14 45h4v1h-4zM20 45h7v1h-7zM7 46h18v1h-18zM9 47h14v1h-14z',
  h: 'M11 0h4v1h-4zM17 0h4v1h-4zM10 1h5v1h-5zM17 1h4v1h-4zM10 2h5v1h-5zM17 2h5v1h-5zM9 3h2v1h-2zM13 3h2v1h-2zM17 3h2v1h-2zM21 3h1v1h-1zM9 4h2v1h-2zM13 4h2v1h-2zM17 4h2v1h-2zM21 4h2v1h-2zM9 5h6v1h-6zM17 5h6v1h-6zM8 6h2v1h-2zM12 6h3v1h-3zM17 6h3v1h-3zM22 6h2v1h-2zM8 7h2v1h-2zM12 7h3v1h-3zM17 7h3v1h-3zM22 7h2v1h-2zM8 8h7v1h-7zM17 8h7v1h-7zM8 9h7v1h-7zM17 9h7v1h-7zM7 10h8v1h-8zM17 10h8v1h-8zM7 11h8v1h-8zM17 11h8v1h-8zM6 12h9v1h-9zM17 12h14v1h-14zM6 13h9v1h-9zM17 13h9v1h-9zM30 13h2v1h-2zM6 14h9v1h-9zM17 14h15v1h-15zM5 15h10v1h-10zM17 15h9v1h-9zM30 15h2v1h-2zM5 16h1v1h-1zM7 16h8v1h-8zM17 16h8v1h-8zM26 16h6v1h-6zM4 17h3v1h-3zM8 17h7v1h-7zM17 17h7v1h-7zM25 17h1v1h-1zM30 17h2v1h-2zM3 18h5v1h-5zM9 18h6v1h-6zM17 18h6v1h-6zM24 18h8v1h-8zM2 19h7v1h-7zM10 19h12v1h-12zM23 19h9v1h-9zM2 20h8v1h-8zM11 20h4v1h-4zM17 20h4v1h-4zM22 20h10v1h-10zM1 21h10v1h-10zM12 21h3v1h-3zM17 21h3v1h-3zM21 21h10v1h-10zM1 22h30v1h-30zM1 23h10v1h-10zM12 23h3v1h-3zM17 23h3v1h-3zM21 23h10v1h-10zM1 24h30v1h-30zM1 25h11v1h-11zM13 25h6v1h-6zM20 25h11v1h-11zM0 26h13v1h-13zM19 26h13v1h-13zM0 27h13v1h-13zM19 27h13v1h-13zM0 28h12v1h-12zM20 28h12v1h-12zM0 29h9v1h-9zM23 29h9v1h-9zM0 30h9v1h-9zM23 30h9v1h-9zM0 31h12v1h-12zM20 31h12v1h-12zM0 32h12v1h-12zM20 32h12v1h-12zM0 33h13v1h-13zM19 33h13v1h-13zM1 34h3v1h-3zM9 34h3v1h-3zM20 34h3v1h-3zM28 34h3v1h-3zM0 35h4v1h-4zM9 35h3v1h-3zM20 35h3v1h-3zM28 35h4v1h-4zM1 36h6v1h-6zM12 36h8v1h-8zM25 36h6v1h-6zM1 37h30v1h-30zM2 38h5v1h-5zM12 38h8v1h-8zM25 38h5v1h-5zM2 39h5v1h-5zM9 39h14v1h-14zM25 39h5v1h-5zM3 40h26v1h-26zM4 41h24v1h-24zM5 42h22v1h-22zM5 43h22v1h-22zM6 44h20v1h-20zM7 45h18v1h-18zM9 46h14v1h-14zM11 47h10v1h-10z',
}

export const FUN_ICON_BOX = '0 0 32 48'

// Стрелки. Секунды — авто, минуты — Сокол, часы — танк.
export const FUN_HAND: Record<PlaneKey, string> = {
  s: FUN_SPRITE.m,
  m: FUN_SPRITE.h,
  h: FUN_SPRITE.s,
}

export const FUN_BOOM = {
  yellow: '#FFD60A',
  magenta: '#FF0080',
  lime: '#C5F946',
} as const

export const FUN_HAND_INK: Record<PlaneKey, string> = {
  s: FUN_BOOM.yellow,
  m: FUN_BOOM.magenta,
  h: FUN_BOOM.lime,
}

// После первого нажатия шеврон, блик плитки и слово «Фан» листают эти три.
// До нажатия они синие (`funHue.ts`).
export const FUN_CYCLE = [FUN_BOOM.yellow, FUN_BOOM.magenta, FUN_BOOM.lime] as const

// Один размер на все три стрелки — прежний масштаб секунд, он был самым маленьким.
export const FUN_DIAL_SCALE: Record<PlaneKey, number> = {
  s: 2,
  m: 2,
  h: 2,
}

export function funDialTransform(key: PlaneKey): string {
  const k = FUN_DIAL_SCALE[key]
  const tx = (-16 * k).toFixed(2)
  const ty = (-24 * k).toFixed(2)
  return `translate(${tx} ${ty}) scale(${k})`
}
