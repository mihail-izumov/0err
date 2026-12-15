import { describe, expect, it } from 'vitest'
import { listReels, stampFromName, titleFromName } from '../../src/reels/list'

describe('ролики главной', () => {
  it('новые с датой в имени стоят первыми', () => {
    const reels = listReels([
      { name: '2026-11-14-рост.mp4', stamp: stampFromName('2026-11-14-рост.mp4') ?? 0 },
      { name: '2026-12-10-сделки.mp4', stamp: stampFromName('2026-12-10-сделки.mp4') ?? 0 },
      { name: 'без-даты.mp4', stamp: 1 },
    ])
    expect(reels.map((item) => item.src)).toEqual([
      '/reels/2026-12-10-сделки.mp4',
      '/reels/2026-11-14-рост.mp4',
      '/reels/без-даты.mp4',
    ])
  })

  it('заголовок берёт имя без даты и расширения', () => {
    expect(titleFromName('2026-12-10-от-аналитики-к-реальным-сделкам.mp4'))
      .toBe('От аналитики к реальным сделкам')
    expect(stampFromName('2026-12-10-сделки.mp4')).toBe(Date.UTC(2026, 11, 10) / 1000)
    expect(stampFromName('просто.mp4')).toBeNull()
  })

  it('строка из txt важнее имени файла', () => {
    const [reel] = listReels([
      { name: '2026-12-10-slug.mp4', stamp: 1, title: 'От аналитики – к реальным сделкам' },
    ])
    expect(reel?.title).toBe('От аналитики – к реальным сделкам')
  })

  it('обложка — соседний файл того же имени', () => {
    const [reel] = listReels([
      { name: '2026-12-10-slug.mp4', stamp: 1, poster: '2026-12-10-slug.jpg' },
    ])
    expect(reel?.poster).toBe('/reels/2026-12-10-slug.jpg')
  })
})
