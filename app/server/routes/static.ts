import fastifyStatic from '@fastify/static'
import type { FastifyInstance } from 'fastify'
import { extname, resolve, sep } from 'node:path'
import { isArchivePath } from '../../src/shared/archive.js'

function cacheHeader(filePath: string): string {
  const hashed = filePath.includes(`${sep}assets${sep}`) || filePath.includes('/assets/')
  return hashed ? 'public, max-age=31536000, immutable' : 'no-cache'
}

export async function registerStaticRoutes(app: FastifyInstance, root = resolve('dist')): Promise<void> {
  await app.register(fastifyStatic, {
    root,
    wildcard: false,
    index: false,
    cacheControl: false,
    setHeaders(reply, filePath) {
      reply.setHeader('Cache-Control', cacheHeader(filePath))
    },
  })

  app.get('/', async (_request, reply) => reply.sendFile('index.html'))
  app.get('/pro', async (_request, reply) => reply.sendFile('pro/index.html'))
  app.get('/pro/', async (_request, reply) => reply.sendFile('pro/index.html'))

  app.get('/api/*', async (_request, reply) => {
    return reply.code(404).send({
      error: { code: 'not_found', message: 'Маршрут не найден' },
    })
  })

  app.get('/*', async (request, reply) => {
    const path = request.url.split('?', 1)[0] ?? '/'
    if (extname(path)) {
      return reply.code(404).send({
        error: { code: 'not_found', message: 'Файл не найден' },
      })
    }
    if (isArchivePath(path)) reply.header('X-Robots-Tag', 'noindex, nofollow')
    return reply.sendFile('index.html')
  })
}
