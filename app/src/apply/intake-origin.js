import { TRACK_ORIGIN } from './track-config.js'

// Приём заявки и согласия проверяется на том же окружении, что и форма.
// Публичные ссылки Трека и инвайты продолжают использовать TRACK_ORIGIN.
export function intakeEndpoint(browser, path) {
  let host = ''
  try { host = new URL(browser.location.href).hostname } catch { /* без браузера — боевой адрес */ }
  const origin = host === 'ultra.stage.runscale.ru' ? 'https://gderost.codriven.ru'
    : host === 'localhost' || host === '127.0.0.1' ? `http://${host}:3001` : TRACK_ORIGIN
  return origin + path
}
