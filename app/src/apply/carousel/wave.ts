// @ts-nocheck
// Такт набора волной — те же числа, что во входе Трека
// (gderost `app/src/composables/introSim.js`, `WAVE` и `waveEnd`, Н-44):
// заголовок 13 мс на букву, текст 8 мс, пауза между ними 120 мс, дыхание
// после последней буквы 350 мс. Одно правило на задержки `WaveText` и на
// выход живого блока. Строку `WAVE` сверяет с gderost `tools/proverka.mjs`.
//
// ⚠ В КАРУСЕЛИ ВОЛНА СПОКОЙНЕЕ, ЧЕМ ВО ВХОДЕ ТРЕКА (UD-38, UL-07). Его слово
// 29.09: «анимацию надо сделать медленнее и плавнее, чтобы появилась
// медитативность и благородность». Числа `WAVE` остаются числами Трека
// и сверяются с ним; карусель растягивает их множителем `CALM.k`, а каждая
// буква проявляется `CALM.letter` мс (`.uc .ex-печ` в `UltraCarousel.vue`)
// вместо 0,3 с. Шапка набрана, когда последняя буква проявилась целиком
// и прошло `CALM.breath` — только тогда выходит показ.
import { буквВолны } from '../ultra/composables/typeWave.js'

export const WAVE = Object.freeze({ title: 13, text: 8, gap: 120, settle: 350 })

export const CALM = Object.freeze({ k: 1.7, letter: 700, breath: 250 })

/** Задержка текста: он начинается, когда набран заголовок. */
export function textDelay(title: string): number {
  return (буквВолны(title) * WAVE.title + WAVE.gap) * CALM.k
}

/** Когда шапка слайда набрана целиком — от открытия слайда, в миллисекундах. */
export function waveEnd(title: string, text = ''): number {
  const last = text
    ? textDelay(title) + Math.max(0, буквВолны(text) - 1) * WAVE.text * CALM.k
    : Math.max(0, буквВолны(title) - 1) * WAVE.title * CALM.k
  return last + CALM.letter + CALM.breath
}
