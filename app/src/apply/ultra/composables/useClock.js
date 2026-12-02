// ⚠ КОПИЯ из gderost (`app/src/composables/useClock.js`) от 24.09.2026. Источник правды — там; здесь файл не правится, а заменяется копией (UL-03).
// Часы показа (U-101): одно непрерывное время для схем, которые идут
// как прибор на первом экране. Правило взято из `ContourRings.vue`:
// состояния нет, каждый кадр считается от `T`, и потому пауз и подмен
// кадра не бывает по устройству. При `prefers-reduced-motion` время стоит
// на переданном кадре — схема показывает законченную картинку.
import { onBeforeUnmount, onMounted, ref } from 'vue'

export function useClock(stillAt = 0) {
  const T = ref(0)
  const still = ref(false)
  let raf = null
  let t0 = 0
  function frame(now) {
    T.value = now - t0
    raf = window.requestAnimationFrame(frame)
  }
  onMounted(() => {
    still.value = typeof window !== 'undefined'
      && window.matchMedia
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still.value) { T.value = stillAt; return }
    t0 = window.performance.now()
    raf = window.requestAnimationFrame(frame)
  })
  onBeforeUnmount(() => { if (raf) window.cancelAnimationFrame(raf) })
  return { T, still }
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v))
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const lerp = (a, b, k) => a + (b - a) * k
