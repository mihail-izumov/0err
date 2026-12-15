import deckMd from './modals/deck.md?raw'
import franchiseMd from './modals/franchise.md?raw'
import networkMd from './modals/network.md?raw'
import offerMd from './modals/offer.md?raw'
import pointsMd from './modals/points.md?raw'
import realismMd from './modals/realism.md?raw'
import rivalsMd from './modals/rivals.md?raw'
import salesMd from './modals/sales.md?raw'
import type { CaseId } from './catalog'

export const CASE_MD: Record<CaseId, string> = {
  realism: realismMd,
  network: networkMd,
  points: pointsMd,
  franchise: franchiseMd,
  rivals: rivalsMd,
  offer: offerMd,
}

export const SALES_MD = salesMd
export const DECK_MD = deckMd
