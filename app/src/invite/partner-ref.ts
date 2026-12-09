import type { InvitePartner } from './content'

export const PARTNER_REF_KEY = '0err_partner_ref'

export function storePartnerRef(partner: InvitePartner) {
  if (partner.key !== 'partner') return
  const tg = new URLSearchParams(window.location.search).get('tg')?.trim().replace(/^@+/, '')
  const ref = tg || partner.name.trim()
  if (!ref) return
  try {
    sessionStorage.setItem(PARTNER_REF_KEY, ref)
  } catch {
    // storage closed
  }
}

export function savePartnerRef(ref: string) {
  const value = ref.trim()
  if (!value) return
  try {
    sessionStorage.setItem(PARTNER_REF_KEY, value)
  } catch {
    // storage closed
  }
}

export function readPartnerRef(): string {
  try {
    return sessionStorage.getItem(PARTNER_REF_KEY) || ''
  } catch {
    return ''
  }
}

export function captureRefFromSearch(search: string) {
  const ref = new URLSearchParams(search).get('ref')?.trim()
  if (ref) savePartnerRef(ref)
}