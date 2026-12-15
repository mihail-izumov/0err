export type CaseId =
  | 'gaps'
  | 'legal'
  | 'project'
  | 'rounds'
  | 'occupancy'
  | 'terminal'
  | 'market'
  | 'rooms'
  | 'aktivo'
  | 'bloks'

export const CASE_SCOPE: { id: CaseId; title: string; goal: string }[] = [
  {
    id: 'gaps',
    title: 'Что не закрыто',
    goal: 'FAQ: финансы 60–75%, операционка 10–30%. Тринадцать стопоров сделки.',
  },
  {
    id: 'legal',
    title: 'Юридический контур',
    goal: 'Привилегированные акции. Опцион 55 мес. 75% согласия на дешёвую допэмиссию префов.',
  },
  {
    id: 'project',
    title: 'Цифры проекта',
    goal: '1880 м², 409 мест, 144 млн ₽. Презентация: ROI 38,5%. Модель окупаемости: 36% при загрузке 90%.',
  },
  {
    id: 'rounds',
    title: 'Раунды и вход',
    goal: 'От 500 000 ₽. Раунды 500 / 550 / 600 ₽, ROI 36% / 32,8% / 30%.',
  },
  {
    id: 'occupancy',
    title: 'Загрузка и выкуп',
    goal: 'План 90%. Модель: 36% / 22% / 12% при 90 / 70 / 50%. Выкуп 55 мес.',
  },
  {
    id: 'terminal',
    title: 'Терминал инвестора',
    goal: '6 классов, 4 сборки, 14 реплик, 15 вопросов. В один объект 10–15% портфеля.',
  },
  {
    id: 'market',
    title: 'Рынок Самары',
    goal: 'Класс А: вакантность 4%. Монте Роза 30 000 м². SOK: вакантность 0%.',
  },
  {
    id: 'rooms',
    title: 'Profit Rooms',
    goal: '1495 м² с 2021. Таблица: заполняемость 97%. Тезис рынка: 90%. Выручка 4,7 млн ₽ / мес.',
  },
  {
    id: 'aktivo',
    title: 'AKTIVO',
    goal: 'ЗПИФ, вход от 300 тыс. ₽. Маркетинг 10–14%, окупаемость 7–10 лет.',
  },
  {
    id: 'bloks',
    title: 'BLOKS',
    goal: 'Коворкинги, загрузка 44–92%, выручка 4–10 млн ₽ / мес. Вход от 500 тыс. ₽.',
  },
]

export const CASE_IDS = CASE_SCOPE.map((item) => item.id)

export function isCaseId(value: string): value is CaseId {
  return CASE_IDS.includes(value as CaseId)
}
