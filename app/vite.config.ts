import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { isAbsolute, relative, resolve } from 'node:path'
import { isArchivePath } from './src/shared/archive'
import { pagesBaseFrom, prefixLocationAssign, prefixPublicUrls, prefixVueSfc } from './src/shared/site-base'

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
      writeFileSync(resolve(dir, '404.html'), readFileSync(indexPath))
      writeFileSync(resolve(dir, '.nojekyll'), '')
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

export default defineConfig({
  plugins: [siteBasePlugin(siteBase), vue(), archiveRobotsPlugin(), swBuildIdPlugin(buildId), pagesShellPlugin()],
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
