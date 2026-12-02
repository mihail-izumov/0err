// ⚠ КОПИЯ из gderost (`app/src/composables/pulseMath.js`) от 24.09.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-03).
// Счёт полосы дней «пульс прогнозов» (U-101).
//
// ⚠ ОДНО ПРАВИЛО — ОДНА ФУНКЦИЯ (Н-44). Число пульса и доля дней без красного
// раньше лежали в данных руками рядом с рядом дней, заданным в компоненте,
// и разошлись: «Система работает штатно · 88» и тут же «44,4 % дней без
// красного» при полосе, где зелёного четыре пятых. Теперь ряд дней — в данных
// витрины, числа считаются отсюда, и тест сверяет строки данных с этим счётом.
//
// Пульс — здоровье ряда: зелёный день даёт единицу, жёлтый половину, красный
// ноль; доля — просто дни без красного. Ряд вымышленный (U-67), правило
// счёта при этом честное — оно же встанет на настоящие числа.

export const GREEN = 'green'
export const AMBER = 'amber'
export const RED = 'red'

/** Ряд из N дней по спискам номеров красных и жёлтых дней. */
export function pulseDays({ length = 90, red = [], amber = [] }) {
  const r = new Set(red)
  const a = new Set(amber)
  return Array.from({ length }, (_, n) => (r.has(n) ? RED : (a.has(n) ? AMBER : GREEN)))
}

/** Число пульса 0–100 и доля дней без красного, строками витрины. */
export function pulseStats(days) {
  const n = days.length
  if (!n) return { value: '0', share: '0%', greens: 0, ambers: 0, reds: 0 }
  const greens = days.filter((d) => d === GREEN).length
  const ambers = days.filter((d) => d === AMBER).length
  const reds = n - greens - ambers
  const value = Math.round(((greens + ambers * 0.5) / n) * 100)
  const share = ((n - reds) / n) * 100
  return {
    value: String(value),
    share: `${share.toFixed(1).replace('.', ',')}%`,
    greens, ambers, reds,
  }
}
