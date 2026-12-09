import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')

const winVenvPython = path.join(rootDir, 'backend', '.venv', 'Scripts', 'python.exe')
const unixVenvPython = path.join(rootDir, 'backend', '.venv', 'bin', 'python')
const pythonBin = existsSync(winVenvPython)
  ? winVenvPython
  : existsSync(unixVenvPython)
    ? unixVenvPython
    : 'python'

const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm'

const backend = spawn(
  pythonBin,
  ['backend/manage.py', 'runserver', '127.0.0.1:8000'],
  { cwd: rootDir, stdio: 'inherit' }
)

const frontend = spawn(
  npmBin,
  ['--prefix', 'Staybite', 'run', 'dev'],
  { cwd: rootDir, stdio: 'inherit', shell: process.platform === 'win32' }
)

function shutdown(code = 0) {
  if (!backend.killed) backend.kill()
  if (!frontend.killed) frontend.kill()
  process.exit(code)
}

backend.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`[dev] Backend exited with code ${code}`)
    shutdown(code)
  }
})

frontend.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`[dev] Frontend exited with code ${code}`)
    shutdown(code)
  }
})

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))
