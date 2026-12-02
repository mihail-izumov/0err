// Токен приглашения Трека — base64url. Копируем его из GET-параметра как есть,
// не разбирая и не кодируя полезную нагрузку повторно.
export function inviteHash(search, hash) {
  const tokens = search.startsWith('?')
    ? search.slice(1).split('&').filter((part) => part.startsWith('i=')).map((part) => part.slice(2))
    : []
  if (tokens.length === 1 && /^[A-Za-z0-9_-]+$/.test(tokens[0])) {
    return `#i=${tokens[0]}`
  }
  // Ссылки старого формата по-прежнему открываются.
  return /^#i=[A-Za-z0-9_-]+$/.test(hash) ? hash : ''
}

export function withInviteHash(url, hash) {
  return /^#i=[A-Za-z0-9_-]+$/.test(hash) ? `${url}${hash}` : url
}

export function buildTrackUrl(baseUrl, partner, search, hash) {
  const params = new URLSearchParams({ from: 'ultra' })
  if (partner) params.set('partner', partner)
  return withInviteHash(`${baseUrl}?${params.toString()}`, inviteHash(search, hash))
}
