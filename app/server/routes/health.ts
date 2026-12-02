import type { FastifyInstance } from 'fastify'
import { LiveHealthSchema, ReadyHealthSchema } from '../../src/shared/contracts/health.js'

export function registerHealthRoutes(app: FastifyInstance): void {
  app.get('/api/health/live', async (_request, reply) => {
    const body = LiveHealthSchema.parse({ status: 'live' })
    return reply.status(200).send(body)
  })

  app.get('/api/health/ready', async (_request, reply) => {
    const body = ReadyHealthSchema.parse({ status: 'ready' })
    return reply.status(200).send(body)
  })
}
