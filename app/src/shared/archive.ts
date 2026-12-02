export const ARCHIVE_INDEX = '/archive'

export const archivePages: { text: string; to: string }[] = [
  { text: 'Фильтр потенциала', to: '/radar/filter' },
  { text: 'Журнал изменений', to: '/radar/index-smr/changelog/19-08-2025' },
  { text: 'Инструкция', to: '/radar/signal/instruction' },
  { text: 'Журнал', to: '/radar/signal/log' },
]

const archivePaths = new Set<string>([ARCHIVE_INDEX, ...archivePages.map((page) => page.to)])

export function isArchivePath(urlPath: string): boolean {
  const path = urlPath.split('?', 1)[0]?.split('#', 1)[0] ?? '/'
  const bare = path.length > 1 ? path.replace(/\/+$/, '') : path
  return archivePaths.has(bare)
}
