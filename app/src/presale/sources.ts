import confidentialityMd from './legal/confidentiality_0err.md?raw'
import consentMd from './legal/consent_0err.md?raw'
import offerMd from './legal/oferta_checkup_0err.md?raw'
import partnerOfferMd from './legal/partner_offer_0err.md?raw'
import policyMd from './legal/policy_0err.md?raw'
import slaMd from './legal/sla_checkup_0err.md?raw'
import termsMd from './legal/terms_0err.md?raw'
import financeMd from './scope/finance.md?raw'
import hrMd from './scope/hr.md?raw'
import legalMd from './scope/legal.md?raw'
import marketingMd from './scope/marketing.md?raw'
import opsMd from './scope/ops.md?raw'
import { DOCS, type DocSlug, type ScopeId } from './catalog'
import { parseLegal, type ParsedLegal } from './parse'

const RAW: Record<DocSlug, string> = {
  terms: termsMd,
  confidentiality: confidentialityMd,
  policy: policyMd,
  consent: consentMd,
  offer: offerMd,
  'partner-offer': partnerOfferMd,
  sla: slaMd,
}

export const PARSED: Record<DocSlug, ParsedLegal> = Object.fromEntries(
  DOCS.map((doc) => [doc.slug, parseLegal(RAW[doc.slug], doc.subheads)]),
) as Record<DocSlug, ParsedLegal>

export const SCOPE_MD: Record<ScopeId, string> = {
  finance: financeMd,
  legal: legalMd,
  hr: hrMd,
  marketing: marketingMd,
  ops: opsMd,
}
