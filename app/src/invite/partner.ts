import { buildDynamicPartner, partnerByKey, type InvitePartner } from './content'
import { storePartnerRef } from './partner-ref'

export function partnerKey(): string {
  if (typeof window === 'undefined') return ''
  const params = new URLSearchParams(window.location.search)
  const key = (params.get('from') || '').trim().toLowerCase()
  if (key === 'partner') return 'partner'
  return partnerByKey(key) ? key : ''
}

export function readPartner(): InvitePartner | null {
  if (typeof window === 'undefined') return null
  const params = new URLSearchParams(window.location.search)
  const key = (params.get('from') || '').trim().toLowerCase()

  if (key === 'partner') {
    const name = params.get('name') || ''
    const tg = params.get('tg') || ''
    if (!name.trim() && !tg.trim()) return null
    const partner = buildDynamicPartner(name, tg)
    storePartnerRef(partner)
    return partner
  }

  return key ? partnerByKey(key) : null
}