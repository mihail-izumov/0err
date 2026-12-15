import dayOneMd from './day-one.md?raw'
import galaMd from './pack/gala.md?raw'
import khvorostovskyMd from './pack/khvorostovsky.md?raw'
import modelexMd from './pack/modelex.md?raw'
import wpsMd from './pack/wps.md?raw'
import financeMd from './scope/finance.md?raw'
import hrMd from './scope/hr.md?raw'
import legalMd from './scope/legal.md?raw'
import marketingMd from './scope/marketing.md?raw'
import opsMd from './scope/ops.md?raw'
import type { PackId, ScopeId } from './catalog'

export const SCOPE_MD: Record<ScopeId, string> = {
  finance: financeMd,
  legal: legalMd,
  hr: hrMd,
  marketing: marketingMd,
  ops: opsMd,
}

export const DAY_ONE_MD = dayOneMd

export const PACK_MD: Partial<Record<PackId, string>> = {
  wps: wpsMd,
  khvorostovsky: khvorostovskyMd,
  modelex: modelexMd,
  gala: galaMd,
}
