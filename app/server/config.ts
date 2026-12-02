export type AppConfig = {
  host: string
  port: number
  logLevel: string
}

export function loadConfig(): AppConfig {
  const port = Number(process.env.PORT ?? 3001)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT должен быть целым числом от 1 до 65535')
  }
  return {
    host: process.env.HOST ?? '127.0.0.1',
    port,
    logLevel: process.env.LOG_LEVEL ?? 'info',
  }
}
