/**
 * Одна подписка на visualViewport: координаты видимой области и отступ снизу
 * (панель браузера / клавиатура). Нужно в Telegram in-app и iOS Safari.
 */
let started = false

export function startVisualViewport() {
  if (started || typeof window === 'undefined') return
  const vv = window.visualViewport
  if (!vv) return
  started = true

  const apply = () => {
    const root = document.documentElement
    const top = Math.round(vv.offsetTop)
    const left = Math.round(vv.offsetLeft)
    const w = Math.round(vv.width)
    const h = Math.round(vv.height)

    root.style.setProperty('--gr-vv-top', `${top}px`)
    root.style.setProperty('--gr-vv-left', `${left}px`)
    root.style.setProperty('--gr-vv-w', `${w}px`)
    root.style.setProperty('--gr-vv-h', `${h}px`)

    const bottom = Math.abs(vv.scale - 1) > 0.01
      ? 0
      : Math.max(0, Math.round(window.innerHeight - top - h))
    root.style.setProperty('--lp-edge-bottom', `${bottom}px`)

    const hidden = Math.max(0, window.innerHeight - h)
    root.style.setProperty('--gr-kb', hidden > 60 ? `${Math.round(hidden)}px` : '0px')
  }

  vv.addEventListener('resize', apply)
  vv.addEventListener('scroll', apply)
  apply()
}