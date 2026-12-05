export interface CounterItem {
  key: string
  title: string
  forms: readonly [string, string, string]
  value: number
}

export const COUNTERS: {
  asOf: string
  items: CounterItem[]
}

export interface WeekRow {
  week: string
  month: string
  from: string
  n: number
}

export interface ScoreMonth {
  id: string
  label: string
  values: number[]
  dates?: string[]
}

export interface ReviewOutcome {
  publish: boolean
  clarity: number
  usefulness: number
  votes: number
  need: number
  from?: string
}

export const TELEMETRY: {
  weekly?: { checkups?: WeekRow[]; reviews?: WeekRow[] }
  signalScores?: ScoreMonth[]
  reviewOutcome?: ReviewOutcome
}
