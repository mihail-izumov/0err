import { resolve } from 'node:path'
import { buildApp } from './app.js'
import { loadConfig } from './config.js'

const config = loadConfig()
const serveStatic = process.env.SERVE_STATIC === '1'
const app = await buildApp({
  config,
  logger: true,
  serveStatic,
  staticRoot: serveStatic ? resolve('dist') : undefined,
})

let stopping = false
async function stop(signal: NodeJS.Signals): Promise<void> {
  if (stopping) return
  stopping = true
  app.log.info({ signal }, 'server stopping')
  try {
    await app.close()
  } catch (error) {
    app.log.error({ err: error }, 'server shutdown failed')
    process.exitCode = 1
  }
}

process.once('SIGINT', () => void stop('SIGINT'))
process.once('SIGTERM', () => void stop('SIGTERM'))

try {
  await app.listen({ host: config.host, port: config.port })
} catch (error) {
  app.log.error({ err: error }, 'server startup failed')
  await app.close()
  process.exitCode = 1
}
