import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { isAbsolute, resolve } from 'node:path'
import { isArchivePath } from './src/shared/archive'

const packageJson = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')) as {
  version: string
}
const buildId = String(Date.now())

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
  plugins: [vue(), archiveRobotsPlugin(), swBuildIdPlugin(buildId)],
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(packageJson.version),
    'import.meta.env.VITE_BUILD_ID': JSON.stringify(buildId),
  },
  base: '/',
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:3001',
    },
  },
})
