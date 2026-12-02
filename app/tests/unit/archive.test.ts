import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { buildApp } from '../../server/app'
import { isArchivePath } from '../../src/shared/archive'

describe('архив', () => {
  it('узнаёт список и саму страницу архива', () => {
    expect(isArchivePath('/archive')).toBe(true)
    expect(isArchivePath('/archive/')).toBe(true)
    expect(isArchivePath('/radar/filter?x=1')).toBe(true)
    expect(isArchivePath('/radar/index-smr/changelog/19-08-2025')).toBe(true)
    expect(isArchivePath('/radar/signal/instruction')).toBe(true)
    expect(isArchivePath('/radar/signal/log')).toBe(true)
    expect(isArchivePath('/')).toBe(false)
    expect(isArchivePath('/radar/overview')).toBe(false)
    expect(isArchivePath('/checkup/go-no-go')).toBe(false)
  })

  const roots: string[] = []

  afterEach(async () => {
    await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })))
  })

  it('ставит noindex только на архив', async () => {
    const root = await mkdtemp(join(tmpdir(), '0err-archive-'))
    roots.push(root)
    await writeFile(join(root, 'index.html'), '<!doctype html><title>x</title>')
    const app = await buildApp({
      config: { host: '127.0.0.1', port: 0, logLevel: 'silent' },
      logger: false,
      serveStatic: true,
      staticRoot: root,
    })
    const archived = await app.inject({ method: 'GET', url: '/radar/filter' })
    const index = await app.inject({ method: 'GET', url: '/archive' })
    const home = await app.inject({ method: 'GET', url: '/' })
    const live = await app.inject({ method: 'GET', url: '/radar/overview' })
    expect(archived.headers['x-robots-tag']).toBe('noindex, nofollow')
    expect(index.headers['x-robots-tag']).toBe('noindex, nofollow')
    expect(home.headers['x-robots-tag']).toBeUndefined()
    expect(live.headers['x-robots-tag']).toBeUndefined()
    await app.close()
  })
})
