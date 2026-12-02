import { spawn } from 'node:child_process'

const children = [
  spawn('pnpm', ['dev'], { stdio: 'inherit' }),
  spawn('pnpm', ['dev:server'], { stdio: 'inherit' }),
]

function stop() {
  for (const child of children) child.kill('SIGINT')
}

process.on('SIGINT', stop)
process.on('SIGTERM', stop)

for (const child of children) {
  child.on('exit', (code) => {
    stop()
    process.exit(code ?? 0)
  })
}
