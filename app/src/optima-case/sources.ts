import aktivoMd from './modals/aktivo.md?raw'
import bloksMd from './modals/bloks.md?raw'
import deckMd from './modals/deck.md?raw'
import gapsMd from './modals/gaps.md?raw'
import legalMd from './modals/legal.md?raw'
import marketMd from './modals/market.md?raw'
import occupancyMd from './modals/occupancy.md?raw'
import projectMd from './modals/project.md?raw'
import roomsMd from './modals/rooms.md?raw'
import roundsMd from './modals/rounds.md?raw'
import salesMd from './modals/sales.md?raw'
import terminalMd from './modals/terminal.md?raw'
import type { CaseId } from './catalog'

export const CASE_MD: Record<CaseId, string> = {
  gaps: gapsMd,
  legal: legalMd,
  project: projectMd,
  rounds: roundsMd,
  occupancy: occupancyMd,
  terminal: terminalMd,
  market: marketMd,
  rooms: roomsMd,
  aktivo: aktivoMd,
  bloks: bloksMd,
}

export const SALES_MD = salesMd
export const DECK_MD = deckMd
