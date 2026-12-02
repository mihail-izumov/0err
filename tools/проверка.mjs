import { readFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const failures = []

function need(relativePath) {
  const absolute = resolve(root, relativePath)
  if (!existsSync(absolute)) failures.push(`нет файла: ${relativePath}`)
  return absolute
}

function text(relativePath) {
  return readFileSync(need(relativePath), 'utf8')
}

const required = [
  'AGENTS.md',
  'docs/00-НАВИГАТОР.md',
  'docs/УСТРОЙСТВО.md',
  'docs/РЕШЕНИЯ.md',
  'docs/ЖУРНАЛ.md',
  'docs/БЭКЛОГ.md',
  'docs/ИСТОЧНИКИ.md',
  'tasks/00-ЗАДАЧИ.md',
  'materials/00-МАТЕРИАЛЫ.md',
  'tools/ЗАПУСК.command',
  'app/package.json',
  'app/index.html',
  'app/public/manifest.json',
  'app/public/sw.js',
  'app/public/favicon.svg',
  'app/src/main.ts',
  'app/server/index.ts',
]

for (const path of required) need(path)

const html = text('app/index.html')
const manifest = text('app/public/manifest.json')
const worker = text('app/public/sw.js')
const version = html.match(/apple-touch-icon-v(\d+)\.png/)?.[1]

if (!version) {
  failures.push('в index.html нет apple-touch-icon-vN.png')
} else {
  const icons = [
    `icon-192-v${version}.png`,
    `icon-512-v${version}.png`,
    `apple-touch-icon-v${version}.png`,
  ]
  for (const icon of icons) {
    if (!manifest.includes(icon)) failures.push(`manifest.json не содержит ${icon}`)
    if (!worker.includes(icon)) failures.push(`sw.js не содержит ${icon}`)
    need(`app/public/${icon}`)
  }
  if (!html.includes(`manifest.json?v=${version}`)) {
    failures.push(`index.html: метка манифеста не ?v=${version}`)
  }
}

if (!worker.includes('__BUILD_ID__')) {
  failures.push('в исходном sw.js нет плейсхолдера __BUILD_ID__')
}

if (failures.length) {
  console.error(failures.join('\n'))
  process.exit(1)
}

console.log(`каркас цел, иконки v${version}`)
