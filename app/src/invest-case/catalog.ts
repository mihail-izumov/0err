export type CaseId =
  | 'units'
  | 'happiness'
  | 'yolo'
  | 'parq'
  | 'serenity'

export const CASE_SCOPE: { id: CaseId; title: string; goal: string }[] = [
  {
    id: 'units',
    title: 'Цифры юнитов',
    goal: 'Презентация: $145–245 тыс., ROI 12,46–15,20%. Модель окупаемости: ROI 14,64–15,70%.',
  },
  {
    id: 'happiness',
    title: 'Happiness',
    goal: 'Вилла $400 000, сутки $300, чистый год около $55 200, 14–16%.',
  },
  {
    id: 'yolo',
    title: 'Hey, YOLO',
    goal: '29 вилл, от $130 180. 1 спальня ROI 15%, 2 спальни ROI 12%.',
  },
  {
    id: 'parq',
    title: 'PARQ Family',
    goal: '110 вилл, 4,1 га. Юнит 75 м² за $168 000, ROI 13%, загрузка 90%.',
  },
  {
    id: 'serenity',
    title: 'SERENITY',
    goal: 'Таунхаус от $240 000: 15,1% и 20,3%. Вилла $330 000: 15,3% и 19,7%.',
  },
]

export const CASE_IDS = CASE_SCOPE.map((item) => item.id)

export function isCaseId(value: string): value is CaseId {
  return CASE_IDS.includes(value as CaseId)
}
