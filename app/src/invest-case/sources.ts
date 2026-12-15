import deckMd from './modals/deck.md?raw'
import happinessMd from './modals/happiness.md?raw'
import parqMd from './modals/parq.md?raw'
import salesMd from './modals/sales.md?raw'
import serenityMd from './modals/serenity.md?raw'
import unitsMd from './modals/units.md?raw'
import yoloMd from './modals/yolo.md?raw'
import type { CaseId } from './catalog'

export const CASE_MD: Record<CaseId, string> = {
  units: unitsMd,
  happiness: happinessMd,
  yolo: yoloMd,
  parq: parqMd,
  serenity: serenityMd,
}

export const SALES_MD = salesMd
export const DECK_MD = deckMd
