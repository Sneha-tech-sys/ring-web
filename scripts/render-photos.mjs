// Renders the shop photos from the 3D rings themselves, so every image matches
// the ring it belongs to (two views, in both themes).
//
//   1. npm run dev            (leave it running)
//   2. npm run photos         (writes public/photos/<ring>-<view>-<theme>.webp)
//
// Leave the project files alone while it runs: saving a file makes the dev
// server refresh the page mid-shot. Re-running only redoes missing images
// (set FORCE=1 to redo them all).
//
// Needs Chrome or Edge. Set BROWSER=<path to the .exe> if it is not found.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { RINGS } from '../src/data/rings.js'

const URL_BASE = process.env.STUDIO_URL ?? 'http://localhost:5173/?studio'
const WIDTH = 800
const HEIGHT = 1000
const BLANK_BYTES = 4000 // an empty frame compresses to about 2 kB
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'photos')
mkdirSync(out, { recursive: true })

const browser = [
  process.env.BROWSER,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((path) => path && existsSync(path))
if (!browser) throw new Error('Chrome or Edge not found. Set BROWSER to its path.')

const port = 9400 + Math.floor(Math.random() * 400)
const proc = spawn(
  browser,
  ['--headless=new', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', `--remote-debugging-port=${port}`,
    `--user-data-dir=${mkdtempSync(join(tmpdir(), 'ring-studio-'))}`, `--window-size=${WIDTH},${HEIGHT}`, '--no-first-run', 'about:blank'],
  { stdio: 'ignore' },
)
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

let target
for (let i = 0; i < 40 && !target; i++) {
  await sleep(500)
  try {
    target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page')
  } catch {}
}
if (!target) throw new Error('Could not connect to the browser.')

const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((resolve) => (ws.onopen = resolve))
let id = 0
const pending = new Map()
ws.onmessage = (event) => {
  const message = JSON.parse(event.data)
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message.result ?? message.error)
    pending.delete(message.id)
  }
}
const send = (method, params = {}) =>
  new Promise((resolve) => {
    pending.set(++id, resolve)
    ws.send(JSON.stringify({ id, method, params }))
  })
const evaluate = async (expression) =>
  (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value

await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false })
await send('Page.navigate', { url: URL_BASE })
for (let i = 0; i < 60; i++) {
  await sleep(1000)
  if (await evaluate('typeof window.__studio === "function" && !!document.querySelector("canvas")')) break
}
await sleep(6000) // first frame: shaders compile and the HDRI loads

let count = 0
for (const theme of ['dark', 'light']) {
  for (const ring of RINGS) {
    for (const view of [1, 2]) {
      const ok = await evaluate(`window.__studio(${JSON.stringify({ ring: ring.id, view, theme })})`)
      if (!ok) throw new Error(`Studio did not accept ${ring.id}`)
      const file = join(out, `${ring.id}-${view}-${theme}.webp`)
      count++
      // Re-running the script only redoes missing or blank images.
      if (!process.env.FORCE && existsSync(file) && statSync(file).size > BLANK_BYTES) continue
      // Without a GPU a frame can take seconds: wait, and retry blank captures.
      for (let attempt = 0; attempt < 5; attempt++) {
        await sleep(view === 2 ? 7000 : 4000)
        const { data } = await send('Page.captureScreenshot', { format: 'webp', quality: 86 })
        const image = Buffer.from(data, 'base64')
        writeFileSync(file, image)
        if (image.length > BLANK_BYTES) break
      }
      process.stdout.write(`\r${count} / ${RINGS.length * 4}`)
    }
  }
}
console.log(`\nWrote ${count} photos to public/photos`)
ws.close()
proc.kill()
process.exit(0)
