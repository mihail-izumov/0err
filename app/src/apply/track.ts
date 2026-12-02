// @ts-nocheck
// На Ультре событие уходило в будущий сервер и в Метрику. Здесь страница его только помнит в окне.
export function track(name: string, props?: Record<string, string | number>) {
  if (typeof window === 'undefined') return
  const w = window as unknown as { __ultraEvents?: { name: string; at: number; props?: Record<string, string | number> }[] }
  if (!w.__ultraEvents) w.__ultraEvents = []
  w.__ultraEvents.push({ name, at: Date.now(), props })
}
