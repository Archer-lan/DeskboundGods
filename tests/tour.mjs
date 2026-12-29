// Exercise real controls. The manual clock advances at two simulation steps per frame.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { chromium } from 'playwright-core'
const executablePath = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((x) => x && existsSync(x))
assert.ok(executablePath, 'Set CHROME to a Chromium-based browser executable')
const folder = resolve(process.argv.includes('--docs') ? 'docs/images' : 'test-output/tour')
mkdirSync(folder, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
const origin = server.resolvedUrls.local[0]
let browser
const errors = []
async function visit(path) {
  const page = await browser.newPage({ viewport: { width: 1536, height: 864 } })
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 240))
  })
  page.on('request', (req) => {
    if (/^https?:/.test(req.url()) && !req.url().startsWith(origin)) errors.push('External request')
  })
  await page.goto(origin + path + '?lab=1&manual=1&shadows&intro')
  await page.waitForFunction(() => window.__desk && document.querySelector('#boot').hidden)
  return page
}
try {
  browser = await chromium.launch({ executablePath, headless: true })
  const base = await visit('village.html')
  assert.equal(await base.evaluate(() => __desk.advance(20) && __desk.snapshot().s.tick), 20)
  await base.close()
  for (const night of [false, true]) {
    const p = await visit('')
    const advance = (steps) =>
      p.evaluate((steps) => {
        for (let i = 0; i < steps; i += 2) __desk.advance(Math.min(2, steps - i))
      }, steps)
    const camera = () => p.evaluate(() => __desk.snapshot().camera)
    const save = async (name) => {
      await p.mouse.move(9, 424)
      await p.evaluate(() => __desk.subframe(0.5))
      await p.screenshot({ path: resolve(folder, name + '.jpg'), quality: 93, animations: 'disabled' })
    }
    if (!night) await save('title')
    await p.click('#whole')
    await advance(252)
    if (night) {
      const lamp = await p.evaluate(() => __desk.anchors().switch)
      await p.mouse.click(lamp.x, lamp.y)
      await advance(57)
    }
    assert.equal(await p.evaluate(() => !!__desk.snapshot().s.on), !night)
    await p.keyboard.press('v')
    await advance(64)
    await p.waitForSelector('#edgeWalk')
    const start = await camera()
    const yaw = night ? 135 : 45,
      pitch = 36
    const dx = ((yaw - start.yaw + 540) % 360) - 180,
      dy = pitch - start.pitch
    const n = Math.ceil(Math.max(1, Math.abs(dx) / 72, Math.abs(dy) / 38))
    for (let i = 0; i < n; i++) {
      await p.mouse.move(602, 340)
      await p.mouse.down({ button: 'right' })
      await p.mouse.move(602 - dx / n / 0.19, 340 + dy / n / 0.16, { steps: 4 })
      await p.mouse.up({ button: 'right' })
      await advance(3)
    }
    await advance(32)
    const view = await camera()
    assert.ok(Math.abs(view.yaw - yaw) < 0.02 && Math.abs(view.pitch - pitch) < 0.02)
    await save(night ? 'night' : 'day')
    await p.click('#edgeWalk')
    await advance(65)
    assert.ok((await camera()).zoom < view.zoom)
    await p.keyboard.press('ArrowRight')
    await advance(62)
    await p.keyboard.press('Escape')
    await advance(68)
    assert.ok(Math.abs((await camera()).yaw - view.yaw) < 0.02)
    await p.keyboard.press('Home')
    await advance(64)
    assert.ok((await camera()).zoom < view.zoom)
    await p.close()
  }
  assert.deepEqual(errors, [])
  console.log('Passed both entries, day/night, orbit, tour and return')
} finally {
  await browser?.close()
  server.httpServer.close()
}
