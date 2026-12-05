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
