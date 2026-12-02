// @ts-nocheck
// gate.ts — ворота документов Фокуса между стейджем и боевым (UL-14, UD-98).
//
// Стейдж и боевой собираются из одного `main`, поэтому «на боевой не выходит»
// решается адресом страницы, а не сборкой. Документы выходят на ultra.runscale.ru,
// только когда выполнены оба условия: в мастере gderost нет пропусков в квадратных
// скобках (их считает генератор, `fokusDocs.json` → `gaps`) и Михаил включил выход
// (`FOKUS_DOCS_ON_PROD`). Одним флагом открываются пять мест: две страницы, две
// строки правового блока и пункты переключателя, ссылки у кнопки заявки.
//
// При сборке страницы (SSR) адреса нет, поэтому статичная разметка собрана как для
// боевого: пока документы не вышли, черновик в HTML боевого не попадает, а стейдж
// открывает их после загрузки (`checkFokusDocs` в `onMounted`). Когда выход включён
// и пропусков нет (`FOKUS_DOCS_FINAL`), текст стоит в HTML сразу — читается без JS.
import { ref } from 'vue'
import { FOKUS_DOCS_ON_PROD, PROD_HOST } from '../consent/consent-config.js'
import FD from './fokusDocs.json'

export const FOKUS_DOC_IDS = ['confidentiality', 'offer'] as const
export type FokusDocId = (typeof FOKUS_DOC_IDS)[number]

/** Пропусков в мастерах нет — тексты готовы, осталось слово Михаила. */
export const FOKUS_DOCS_COMPLETE = FOKUS_DOC_IDS.every((id) => FD.docs[id].gaps.length === 0)
/** Документы действуют: можно на боевой. Тогда и плашки «Черновик» нет. */
export const FOKUS_DOCS_FINAL = FOKUS_DOCS_ON_PROD && FOKUS_DOCS_COMPLETE

/** Показывать ли документы Фокуса на этой странице. До `onMounted` — нет. */
export const fokusDocsShown = ref(FOKUS_DOCS_FINAL)

export function checkFokusDocs() {
  if (typeof window === 'undefined') return
  fokusDocsShown.value = FOKUS_DOCS_FINAL || window.location.hostname !== PROD_HOST
}

export const isFokusDoc = (id: string): id is FokusDocId => (FOKUS_DOC_IDS as readonly string[]).includes(id)
