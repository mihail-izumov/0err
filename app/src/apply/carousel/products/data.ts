// @ts-nocheck
// Строки показов Фокуса (UL-12, UD-51). Драйверы — тройка рынка «Семейные парки
// и игровые центры» из снимка Трека (`../trackData.ts`): наш рынок, мы сами на
// Ультре с парками (D-1210). Имена людей вымышленные (U-28 gderost), сумм нет (D-08).

import { TRACK_MARKETS } from '../trackData'

const PARKS = TRACK_MARKETS.find((m) => m.id === 'games')?.top ?? []
const titles = PARKS.map((d) => d.title)

// Кто сдаёт и как — три способа его слова 11:31: «сдать тремя способами — супер, берём».
export const FLOW_ROWS = [
  { title: titles[0] ?? 'Пакет дня рождения', who: 'Марина, администратор', how: 'форма' as const },
  { title: titles[1] ?? 'Группы садов в будни', who: 'Олег, менеджер групп', how: 'файл' as const },
  { title: titles[2] ?? 'Гости праздника с приглашением', who: 'Ирина, маркетинг', how: 'ссылка' as const },
]

// Ход драйвера за неделю — словом; третья строка без данных, как в потоке.
export const DIGEST_ROWS = [
  // UD-132 (п. 6): статусы честной цифры, как в показе на `/join` (`OUTSIDE_ROWS`).
  { title: titles[0] ?? 'Пакет дня рождения', move: 'counted' as const },
  { title: titles[1] ?? 'Группы садов в будни', move: 'said' as const },
  { title: titles[2] ?? 'Гости праздника с приглашением', move: 'none' as const },
]
