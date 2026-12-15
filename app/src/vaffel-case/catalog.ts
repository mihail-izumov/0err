export type CaseId = 'realism' | 'network' | 'points' | 'franchise' | 'rivals' | 'offer'

export const CASE_SCOPE: { id: CaseId; title: string; goal: string }[] = [
  {
    id: 'realism',
    title: 'Реалистичность плана',
    goal: 'Стратегия 2025: 55%. Детализация 53,1%, данные 60,3%, цели 51,6%. После рекомендаций 70–75%.',
  },
  {
    id: 'network',
    title: 'Цифры сети',
    goal: 'Презентация: 130 точек и 1 млрд ₽ в 2024. Модель окупаемости: 49 франчайзи в декабре 2024.',
  },
  {
    id: 'points',
    title: 'Собственные точки',
    goal: 'Октябрь: Гороховая 3,52 млн ₽, Восстания 2,26 млн ₽, Ленина 3,05 млн ₽.',
  },
  {
    id: 'franchise',
    title: 'Франшиза',
    goal: 'План 2025: 70 франшиз, 50 лайт и 20 больших. Роялти 33 млн ₽ на 01.11.2024.',
  },
  {
    id: 'rivals',
    title: 'Конкуренты',
    goal: 'Петербург: Британские Пекарни, Здрасте, Чико, В Лаваше. Категория: пицца, бургеры, шаверма, суши.',
  },
  {
    id: 'offer',
    title: 'Вход деньгами',
    goal: 'Займы 25–35% на 1–3 года. Доля 30% в ресторане, окупаемость около 2 лет.',
  },
]

export const CASE_IDS = CASE_SCOPE.map((item) => item.id)

export function isCaseId(value: string): value is CaseId {
  return CASE_IDS.includes(value as CaseId)
}
