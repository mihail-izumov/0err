import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { isAbsolute, relative, resolve } from 'node:path'
import { isArchivePath } from './src/shared/archive'
import { applyOgShell, PRO_OG_SHELL, START_OG_SHELL } from './src/shared/og-shell'
import { listReels, stampFromName, type ReelFile } from './src/reels/list'
import { pagesBaseFrom, prefixLocationAssign, prefixPublicUrls, prefixVueSfc, withSiteBase } from './src/shared/site-base'

const packageJson = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')) as {
  version: string
}
const buildId = String(Date.now())
const siteBase = pagesBaseFrom(process.env.PAGES_BASE)

function swBuildIdPlugin(id: string): Plugin {
  let outDir = 'dist'
  let root = process.cwd()
  return {
    name: 'sw-build-id',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir || 'dist'
      root = config.root || process.cwd()
    },
    closeBundle() {
      const swPath = isAbsolute(outDir) ? resolve(outDir, 'sw.js') : resolve(root, outDir, 'sw.js')
      if (!existsSync(swPath)) return
      const source = readFileSync(swPath, 'utf8')
      writeFileSync(swPath, source.replaceAll('__BUILD_ID__', id))
    },
  }
}

function publicAssets(root: string): string[] {
  const dir = resolve(root, 'public')
  if (!existsSync(dir)) return []
  const files: string[] = []
  const walk = (current: string) => {
    for (const name of readdirSync(current)) {
      const absolute = resolve(current, name)
      if (statSync(absolute).isDirectory()) walk(absolute)
      else files.push(relative(dir, absolute).split('\\').join('/'))
    }
  }
  walk(dir)
  return files
}

function siteBasePlugin(base: string): Plugin {
  let root = process.cwd()
  return {
    name: 'site-base',
    enforce: 'pre',
    configResolved(config) {
      root = config.root || process.cwd()
    },
    transform(code, id) {
      if (base === '/') return
      const file = id.split('?', 1)[0] ?? id
      if (file.includes('node_modules')) return
      const next = file.endsWith('.vue')
        ? prefixVueSfc(code, base)
        : (file.endsWith('.ts') || file.endsWith('.js') ? prefixLocationAssign(code, base) : code)
      if (next === code) return
      return next
    },
    generateBundle(_options, bundle) {
      if (base === '/') return
      const files = publicAssets(root)
      for (const item of Object.values(bundle)) {
        if (item.type === 'chunk') {
          item.code = prefixPublicUrls(item.code, base, files)
          continue
        }
        if (typeof item.source !== 'string') continue
        if (!/\.(?:css|html|js)$/.test(item.fileName)) continue
        item.source = prefixPublicUrls(item.source, base, files)
      }
    },
  }
}

function pagesShellPlugin(): Plugin {
  let outDir = 'dist'
  let root = process.cwd()
  return {
    name: 'pages-shell',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir || 'dist'
      root = config.root || process.cwd()
    },
    closeBundle() {
      const dir = isAbsolute(outDir) ? outDir : resolve(root, outDir)
      const indexPath = resolve(dir, 'index.html')
      if (!existsSync(indexPath)) return
      const shell = readFileSync(indexPath, 'utf8')
      writeFileSync(resolve(dir, '404.html'), shell)
      writeFileSync(resolve(dir, '.nojekyll'), '')
      for (const meta of [PRO_OG_SHELL, START_OG_SHELL]) {
        const subDir = resolve(dir, meta.distDir)
        mkdirSync(subDir, { recursive: true })
        writeFileSync(resolve(subDir, 'index.html'), applyOgShell(shell, meta))
      }
    },
  }
}

function archiveRobotsPlugin(): Plugin {
  return {
    name: 'archive-robots',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '/').split('?', 1)[0] ?? '/'
        if (isArchivePath(path)) res.setHeader('X-Robots-Tag', 'noindex, nofollow')
        next()
      })
    },
  }
}

const VIDEO_EXT = /\.(mp4|webm|m4v)$/i
const POSTER_EXT = ['.jpg', '.jpeg', '.webp', '.png']
const VIRTUAL_REELS = 'virtual:reels'
const RESOLVED_REELS = `\0${VIRTUAL_REELS}`

function gitStamp(root: string, name: string): number {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%ct', '--', `public/reels/${name}`], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
    const value = Number(out)
    return Number.isFinite(value) ? value : 0
  } catch {
    return 0
  }
}

function collectReels(root: string): ReelFile[] {
  const dir = resolve(root, 'public/reels')
  if (!existsSync(dir)) return []
  const names = readdirSync(dir)
  const present = new Set(names)
  const files: ReelFile[] = []
  for (const name of names) {
    if (name.startsWith('.') || !VIDEO_EXT.test(name)) continue
    const abs = resolve(dir, name)
    if (!statSync(abs).isFile()) continue
    const stem = name.replace(/\.[^.]+$/, '')
    const poster = POSTER_EXT.map((ext) => stem + ext).find((file) => present.has(file))
    const titlePath = resolve(dir, `${stem}.txt`)
    const title = present.has(`${stem}.txt`)
      ? readFileSync(titlePath, 'utf8').trim().split('\n')[0]?.trim() || undefined
      : undefined
    files.push({
      name,
      stamp: stampFromName(name) ?? (gitStamp(root, name) ?? statSync(abs).mtimeMs / 1000),
      poster,
      title,
    })
  }
  return files
}

function reelsPlugin(base: string): Plugin {
  let root = process.cwd()
  const loadList = () => {
    const prefix = withSiteBase('/reels/', base)
    return `export const reels = ${JSON.stringify(listReels(collectReels(root), prefix))}`
  }
  return {
    name: 'reels-list',
    resolveId(id) {
      if (id === VIRTUAL_REELS) return RESOLVED_REELS
    },
    load(id) {
      if (id === RESOLVED_REELS) return loadList()
    },
    configureServer(server) {
      root = server.config.root
      const dir = resolve(root, 'public/reels')
      server.watcher.add(dir)
      server.watcher.on('all', (_event, file) => {
        if (!file.replaceAll('\\', '/').includes('/public/reels/')) return
        const mod = server.moduleGraph.getModuleById(RESOLVED_REELS)
        if (mod) void server.reloadModule(mod)
      })
    },
    configResolved(config) {
      root = config.root || process.cwd()
    },
  }
}

export default defineConfig({
  plugins: [siteBasePlugin(siteBase), vue(), archiveRobotsPlugin(), reelsPlugin(siteBase), swBuildIdPlugin(buildId), pagesShellPlugin()],
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(packageJson.version),
    'import.meta.env.VITE_BUILD_ID': JSON.stringify(buildId),
  },
  base: siteBase,
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:3001',
    },
  },
})
