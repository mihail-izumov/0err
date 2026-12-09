import { nextTick } from 'vue'

/** Прокрутка к якорю после lazy-роута: ждём появления элемента в DOM. */
export async function scrollToAnchor(id: string): Promise<boolean> {
  const clean = id.replace(/^#/, '')
  for (let i = 0; i < 24; i++) {
    await nextTick()
    const el = document.getElementById(clean)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return true
    }
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve())
    })
  }
  return false
}