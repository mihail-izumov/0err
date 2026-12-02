import Fastify, { type FastifyInstance } from 'fastify'
import helmet from '@fastify/helmet'
import type { AppConfig } from './config.js'
import { registerHealthRoutes } from './routes/health.js'
import { registerStaticRoutes } from './routes/static.js'

type BuildAppOptions = {
  config: AppConfig
  logger?: boolean
  serveStatic?: boolean
  staticRoot?: string
}

export async function buildApp(options: BuildAppOptions): Promise<FastifyInstance> {
  const app = Fastify({
    logger: options.logger === false
      ? false
      : { level: options.config.logLevel },
  })

  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        workerSrc: ["'self'"],
        manifestSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
  })

  registerHealthRoutes(app)
  if (options.serveStatic) {
    await registerStaticRoutes(app, options.staticRoot)
  }

  return app
}
