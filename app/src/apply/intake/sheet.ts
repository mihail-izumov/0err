/** Адрес веб-приложения Apps Script после выкладки «tools/заявки.gs». Токен бота сюда не писать. */
export const APPLY_SHEET_URL = 'https://script.google.com/macros/s/AKfycbyrgwdbqe-J0fuUsHIF7CKYOTobl7o2HGM_gN-nM12SyOFqLkdWOOcr-Gg7iS4XQfjS/exec'

export interface ApplicationBody {
  deal: string
  price: string
  market: string
  premises: string
  checks: string
  link: string
  goal: string
  limits: string
  growthLink: string
  name: string
  role: string
  phone: string
  channel: string
  email: string
  inn: string
  partnerRef: string
  paymentMethod?: string
  taskNote?: string
}

export async function postApplication(body: ApplicationBody): Promise<void> {
  if (!APPLY_SHEET_URL) throw new Error('empty')
  await fetch(APPLY_SHEET_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  })
}
