// @ts-nocheck
// Значки частей и карточек комплектации петли (UD-123, gderost D-1275) — одно место для страницы, заказа, шторки
// и конфигуратора факта роста. Значки стоят там, где выбора нет (его слово 09.10, 11:45, п. 9); честная цифра, факт
// роста и багфикс — знаками (`KitSign.vue`).
import {
  CalendarClock, ChartBarDecreasing, ChartColumn, ChartPie, Check, Clock, FileText, Flag, Gauge, Globe, History, IdCard,
  Inbox, ListTodo, MessagesSquare, Plug, RefreshCw, Repeat2, Route, Send, ShieldCheck, Sparkles, Star, Target, UserRound,
} from 'lucide-vue-next'
import { defineComponent, h } from 'vue'
import type { KitIcon, KitId } from './content'
// UD-132 (п. 4, п. 5): чекап и прогноз — свои значки в стиле Ранскеил вместо одного спидометра на двоих.
import CheckupIcon from './CheckupIcon.vue'
import CourseIcon from './CourseIcon.vue'
import KitSign from './KitSign.vue'

/** Знак честной цифры значком — для плиток, где значок берётся из словаря без пропсов (страница Трека). */
export const HonestIcon = defineComponent({
  props: { size: { type: Number, default: 24 }, strokeWidth: { type: [Number, String], default: 2 } },
  setup: (p) => () => h(KitSign, { kind: 'number', size: p.size, strokeWidth: Number(p.strokeWidth) }),
})
/** Знак курса с дроном Трека — для мест, где значок берётся из словаря без пропсов (прогноз Трека). */
export const CourseTrack = defineComponent({
  props: { size: { type: Number, default: 24 }, strokeWidth: { type: [Number, String], default: 2 }, animate: Boolean },
  setup: (p) => () => h(CourseIcon, { size: p.size, strokeWidth: Number(p.strokeWidth), plane: 'track', animate: p.animate }),
})

export const KIT_ICON: Record<KitId, unknown> = {
  checkup: CheckupIcon, contour: Route, linereview: ChartBarDecreasing, tasks: ListTodo, datameet: CalendarClock, retro: FileText, review: MessagesSquare,
}
export const CARD_ICON: Record<KitIcon, unknown> = {
  gauge: Gauge, checkup: CheckupIcon, course: CourseIcon, contrib: ChartColumn, inbox: Inbox, spark: Sparkles, globe: Globe, passport: IdCard, split: ChartPie,
  log: History, shield: ShieldCheck, line: ChartBarDecreasing, send: Send, user: UserRound, clock: Clock, plug: Plug,
  refresh: RefreshCw, file: FileText, check: Check, flag: Flag, tasks: ListTodo, moved: Repeat2, target: Target, star: Star,
}
