// After npm run build: node tests/routes.mjs [farm|road|mixed|rescue|requests|curios ...]
// Manual mode fixes the game clock only. Inputs always go to the actual controls.
// The route is driven by completed events; delays and upper bounds are not timing assertions.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { preview } from 'vite'
import { chromium } from 'playwright-core'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { resolve, basename } from 'node:path'

let server, origin
const here = fileURLToPath(new URL('.', import.meta.url)),
  root = resolve(here, '..')
const file = resolve(root, 'dist/index.html')
const sha = (val) => createHash('sha256').update(val).digest('hex')
const hash = (f) => sha(readFileSync(f))
const id = hash(file),
  names = ['farm', 'road', 'mixed', 'rescue', 'requests', 'curios'],
  only = process.argv.slice(2)
assert.ok(only.every((name) => names.includes(name)))
const chosen = only.length ? [...new Set(only)] : names
const tag = only.length ? 'village-' + chosen.join('-') : 'village'
const out = resolve(root, 'test-output/routes', id.slice(0, 10))
mkdirSync(out, { recursive: true })
process.env.GRAYBOX_RESULTS = out
const { snap, advance, project, pick } = await import('./browser.mjs')
const { bridge, aim, letGo, drag, field, road } = await import('./play.mjs')
const { tap, pour, clickGift } = await import('./meal.mjs')
const exe = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((s) => s && existsSync(s))
assert.ok(exe, 'Set CHROME to a local browser executable')
const viewport = { width: 1280, height: 720 }
const report = {
  sha256: id,
  build: basename(file),
  script: hash(fileURLToPath(import.meta.url)),
  started: new Date().toISOString(),
  viewport,
  chosen,
  method: [
    'Local Vite preview. Fresh browser context per route. No state writes or case fixtures. Real pointer, wheel and keyboard input through Chrome with the manual game clock at 20 Hz. All fixed steps execute, rendering and observations sample selected states.',
    'Completion uses recorded events and inventory, not identical event timestamps or incidental animation timing. Short labels and role data are observations. No human playtest, frame rate, mesh intersections or all-frame coverage claimed.',
  ],
  cases: {},
}
const save = () =>
  writeFileSync(
    resolve(out, tag + '.json'),
    JSON.stringify(report, (_, x) => (typeof x === 'number' ? +x.toFixed(6) : x), 2) + '\n',
  )
const count = (s, k) => s.log.filter((e) => e.kind === k).length
const happened = (k) => (s) => count(s, k) > 0
const U = 32000
const dish = { x: -1.2, z: -3.05 },
  near = { x: -4, z: 0.5 },
  far = { x: -6.5, z: 0.5 },
  cap = { x: -12.5, z: 0.5 }
const a = Math.atan2(11.9, 13.5),
  inlet = { x: 4.5 * Math.cos(a), z: 4.5 * Math.sin(a) - 4 }
const actors = ['child', 'braids', 'driver', 'farmer', 'artisan', 'bun']
function ledger(s) {
  const n = s.night,
    t = s.runtime.town
  const all = [
    ...t.food,
    ...n.plates,
    n.gift,
    ...n.couriers.map((c) => c.food),
    t.sites.granary.sack,
  ].filter(Boolean)
  assert.equal(s.stock, t.food.length, 'Public basket and stock disagree at ' + s.tick)
  assert.equal(all.length, t.serial, 'A meal vanished or duplicated at ' + s.tick)
  assert.equal(new Set(all.map((x) => x.id)).size, t.serial, 'Duplicate meal ID at ' + s.tick)
  assert.equal(new Set(n.couriers.map((x) => x.id)).size, n.couriers.length)
  assert.equal(new Set(n.couriers.map((x) => x.target)).size, n.couriers.length)
  assert.ok(s.eaten >= 0 && s.eaten <= 6 && s.cart.food >= 0 && s.cart.food <= 6)
  return t.serial
}
async function test(browser, key) {
  const row = (report.cases[key] = {
    checks: [],
    errors: [],
    samples: 0,
    shots: {},
    stages: [],
    prayers: [],
    roles: {},
    triggers: [],
    reloaded: [],
    inputPrefix: [],
  })
  const p = await browser.newPage({ viewport, deviceScaleFactor: 1 })
  p.setDefaultTimeout(10000)
  p.on('pageerror', (e) => row.errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') row.errors.push(m.text().slice(0, 240))
  })
  p.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(origin))
      row.errors.push('network ' + r.url().slice(0, 120))
  })
  const check = (ok, label) => {
    assert.ok(ok, label)
    row.checks.push(label)
  }
  let s, d, previousP, previousText
  const read = async (n = 0) => {
    if (n) assert.ok(await advance(p, n), 'Manual advance unavailable')
    d = await snap(p)
    s = d.s
    row.samples++
    ledger(s)
    const r = s.runtime
    for (const id of actors) {
      const o = s.people[id]
      assert.ok(o && Number.isFinite(o.x + o.z + o.angle))
      const roles = (row.roles[id] ??= {})
      const k = [r.town.working[id] || '-', o.motion, o.job || '-', o.doing ? 'work' : 'free'].join('/')
      if (o.doing) {
        assert.ok(o.job === id, 'Occupation assigned to wrong actor: ' + id + ' @' + s.tick)
        assert.equal(o.motion, 'idle', 'Working through another action: ' + id + ' @' + s.tick)
      }
      if (!Object.hasOwn(roles, k)) roles[k] = s.tick
    }
    if (previousP !== s.prayer) {
      row.prayers.push({
        tick: s.tick,
        id: s.prayer,
        eaten: s.eaten,
        field: r.farm.wait,
        road: s.wait,
        blocked: r.blocked,
        driver: s.cart.driver,
        carrier: r.farm.carrier,
        served: s.night.served,
      })
      previousP = s.prayer
    }
    const text = await p.evaluate(() =>
      ['attention', 'chapterNote', 'watching'].map((k) => {
        const x = document.getElementById(k)
        return x?.getClientRects().length ? x.innerText.trim() : ''
      }),
    )
    if (String(text) !== previousText) {
      row.triggers.push({
        tick: s.tick,
        prayer: s.prayer,
        attention: text[0],
        chapter: text[1],
        watch: text[2],
      })
      previousText = String(text)
    }
    return s
  }
  const until = async (label, predicate, limit, step = 30) => {
    const start = s.tick
    while (!predicate(s) && s.tick - start < limit) await read(Math.min(step, limit - s.tick + start))
    check(predicate(s), label)
    return s
  }
  const still = async (label, photo = true) => {
    const { live, info } = await p.evaluate(() => ({
      live: window.__desk.live?.(),
      info: window.__desk.info(),
    }))
    const n = s.night,
      r = s.runtime,
      w = s.water
    const stage = {
      label,
      tick: s.tick,
      prayer: s.prayer,
      meal: s.eaten,
      stock: s.stock,
      aid: s.aid,
      serial: ledger(s),
      life: s.life,
      jobs: r.town.working,
      people: Object.fromEntries(
        actors.map((id) => [
          id,
          [s.people[id].motion, s.people[id].x, s.people[id].z, s.people[id].job, s.people[id].doing],
        ]),
      ),
      road: [s.bridge.cart, r.phase, s.cart.driver, s.cart.food, s.cart.distance, s.lamps.length],
      fields: w.plots.map((v) => [v.water, v.growth]),
      farm: [r.farm.phase, r.farm.carrier, r.farm.wait, w.capLeft, w.bowl],
      room: [n.invited, n.plates.filter(Boolean).length, n.gift?.id, n.served, n.taken, n.review],
      render: info.draw,
      camera: d.camera,
    }
    if (live)
      stage.braids = {
        mode: live.mode,
        motion: live.motion,
        p: live.p,
        portion: live.portion,
        water: live.water,
        fit: live.fit,
        gray: live.gray,
        rig: sha(JSON.stringify(live.rig)).slice(0, 12),
      }
    row.stages.push(stage)
    if (photo) {
      const name = tag + '-' + key + '-' + label + '.jpg'
      const bytes = await p.screenshot({ quality: 90, path: resolve(out, name) })
      row.shots[name] = { tick: s.tick, sha256: sha(bytes) }
    }
    save()
    return stage
  }
  const order = (...list) => {
    let i = -1
    for (const k of list) {
      i = s.log.findIndex((x, j) => x.kind === k && j > i)
      assert.ok(i >= 0, 'Missing ordered ' + k + ' in ' + list)
    }
    row.checks.push('Ordered ' + list.join(' > '))
  }
  const pause = async (reload) => {
    const before = await snap(p)
    await p.click('#pause')
    if (before.s.night.review >= 0 || before.camera.seated || before.s.learned) {
      const during = before.s.night.review >= 0 ? 'review' : before.camera.seated ? 'seat' : 'day'
      await p.click('#guide')
      check(
        (await p.isVisible('#sunGuide')) === !!before.s.learned,
        'Sun hint matches discovery ' + during,
      )
      await p.click('#tabStudy')
      if (during !== 'day') check(!(await p.isVisible('#mapGo')), 'Guide respects ' + during)
      const atGuide = await snap(p)
      assert.deepEqual(atGuide.s, before.s)
      assert.deepEqual(atGuide.camera, before.camera)
      assert.deepEqual(atGuide.inputs, before.inputs)
      await p.keyboard.press('Escape')
      check(
        await p.evaluate(
          () => document.activeElement.id === 'guide' && document.getElementById('note').open,
        ),
        'Guide stays paused ' + during,
      )
    }
    const saved = await snap(p)
    check(saved.paused && !(await advance(p, 10)), 'Paused game rejects clock input @' + s.tick)
    if (reload) {
      row.inputPrefix.push(...saved.inputs)
      await p.reload()
      await p.waitForFunction(() => !!window.__desk && document.getElementById('boot').hidden)
      const loaded = await snap(p)
      check(loaded.paused && loaded.s.tick === before.s.tick, 'Reload restores paused progress')
      assert.deepEqual(loaded.s.hazard, before.s.hazard)
      assert.deepEqual(loaded.s.cart, before.s.cart)
      assert.deepEqual(loaded.s.log, before.s.log)
      row.reloaded.push(loaded.s.tick)
    }
    await p.click('#resume')
    await read()
    check(!d.paused && s.tick === before.s.tick, 'Resume keeps exact simulation step')
    if (!reload) assert.deepEqual(s, before.s)
  }
  const restart = async () => {
    const generation = d.generation
    await p.click('#pause')
    await p.click('#restart')
    await p.click('#reset')
    await read()
    check(
      d.generation === generation + 1 && !d.paused && s.tick === 0 && s.eaten === 0,
      'New generation with initial need',
    )
    check(
      s.stock === 0 &&
        s.eaten === 0 &&
        s.pieces === 0 &&
        !s.gifts.length &&
        !s.hazard.victims.length &&
        !s.cart.food &&
        s.night.taken === -1 &&
        s.night.invited === -1 &&
        s.water.cupLeft === 8 * U &&
        s.on,
      'No old water, food, victims or supper after restart',
    )
    check(
      !d.camera.seated && !d.camera.follow && !s.night.gift && !s.night.plates.some(Boolean),
      'Clear table and default camera',
    )
  }
  const feed = async () => {
    const tryPlate = async () => {
      const preview = await drag(p, 'cookie', dish, 0.427)
      assert.ok(
        preview?.valid && Math.hypot(preview.pose.x - dish.x, preview.pose.z - dish.z) < 0.06,
        'Plate must accept a biscuit',
      )
    }
    await tryPlate()
    await letGo(p, true)
    await read()
    check(
      s.pieces === 0 && s.prayer === 1 && !s.gifts.length,
      'Cancelling leaves the tin and prayer untouched',
    )
    await tryPlate()
    await letGo(p)
    await read()
    check(
      s.eaten === 0 && s.pieces === 1 && s.gifts.length === 1 && !s.runtime.giftInHand,
      'Drop waits for a real pickup',
    )
    const second = await drag(p, 'cookie', dish, 0.427)
    check(!second?.valid, 'No stack of biscuits on one dish')
    await letGo(p)
    await read()
    await until('One villager holds the biscuit', (q) => !!q.runtime.giftInHand, 480, 4)
    check(!s.gifts.length && !s.eaten && s.pieces === 1, 'Single owner before delivery')
    await still('pickup')
    await until('First meal collected', (q) => q.eaten === 6, 480, 4)
    order('feed', 'pickup', 'collect', 'eat')
    check(
      ['feed', 'pickup', 'collect', 'eat'].every((k) => count(s, k) === 1) &&
        s.aid === 0 &&
        !s.runtime.giftInHand &&
        !s.gifts.length &&
        s.pieces === 1 &&
        s.prayer !== 1,
      'Exactly one delivery feeds six, hungry prayer ends',
    )
    await read(8)
    await still('eat')
  }
  const cross = async () => {
    await bridge(p)
    await read(5)
    check(s.bridge.cart && s.bridge.foot && !s.cart.food, 'Pencil carries both a cart and a walker')
    await still('bridge', false)
  }
  const lit = async (at = road) => {
    await aim(p, at)
    await read(1)
  }
  const cartTrip = async () => {
    const midpoint = (min, max) => (v) =>
      v.cart.distance > v.runtime.route.entry + min && v.cart.distance < v.runtime.route.exit - max
    await until(
      'Empty cart crosses',
      (v) => v.runtime.phase === 'out' && v.cart.food === 0 && midpoint(0.3, 0.3)(v),
      620,
      18,
    )
    await still('outbound', false)
    await until(
      'Returns with six portions on bridge',
      (v) => v.runtime.phase === 'back' && v.cart.food === 6 && midpoint(0.4, 0.4)(v),
      840,
      16,
    )
    await still('cargo')
  }
  const watering = async (at, duration) => {
    const before = s.water.cupLeft
    await pour(p, at, duration)
    await read(1)
    check(
      s.water.cupLeft < before && !s.water.held && !s.water.tilting && !s.water.drops.length,
      'Tilt, stop and settle water @' + s.tick,
    )
  }
  const farming = async () => {
    await feed()
    await read(Math.max(0, 2292 - s.tick))
    await watering(cap, 54)
    check(s.water.capLeft > 0, 'Bottle cap receives water')
    await watering(near, 44)
    await until('Crop regrows', happened('growing'), 260, 6)
    await still('green')
    await until('Crop bears ears', happened('ear'), 1900, 48)
    await still('ear')
    await until('Villager takes one bowl', (v) => v.water.bowl === U, 1500, 10)
    await still('bowl')
    await pause(false)
    await until(
      'Irrigation removes full bowl',
      (q) => count(q, 'irrigate') > 0 && q.water.bowl === 0,
      900,
      7,
    )
    await until('Harvest enters public store', happened('harvest'), 900, 16)
    await until('An independent harvest', happened('farmIndependent'), 4400, 48)
    check(
      count(s, 'scoop') >= 2 && count(s, 'irrigate') >= 2 && count(s, 'harvest') >= 2 && s.stock >= 14,
      'Two real bowl deliveries, two seven-portion crops',
    )
    order('watered', 'growing', 'ear', 'ripe', 'grain', 'harvest', 'farmIndependent')
  }
  const highway = async () => {
    await cross()
    await read(2395)
    await lit()
    await cartTrip()
    await until('Borrowed light for first delivery', happened('deliver'), 850, 10)
    check(
      s.eaten === 6 && s.cart.food === 0 && !s.pieces && s.runtime.signal >= 0,
      'First cart feeds six and starts lamp handoff',
    )
    await still('signal')
    await read(Math.max(0, 4200 - s.tick))
    await lit(field)
  }
  const mixed = async () => {
    await read(1451)
    await watering(near, 44)
    await until('Farm feeds village before road', happened('harvest'), 3000, 25)
    check(s.eaten === 6 && s.stock === 1 && !s.cart.trip, 'Six fed, one stored by first crop')
    await read(300)
    await still('water-needed')
    await cross()
    await read(295)
    await lit()
    await read(499)
    await watering(far, 44)
    await until(
      'Full cart at the crossing',
      (v) =>
        v.cart.food === 6 &&
        v.cart.distance < v.runtime.route.exit &&
        v.cart.distance > v.runtime.route.entry,
      420,
      15,
    )
    await still('cargo')
    await until('First cart delivers', happened('deliver'), 600, 15)
    await read(238)
    await lit(field)
  }
  const build = async () => {
    if (key !== 'farm') {
      await until('Village lights complete', (v) => v.lamps.length === 3, 1300, 30)
      await still('relay')
      await until('Full independent delivery', happened('independent'), 3900, 40)
      check(
        s.log.some((e) => e.kind === 'deliver' && !e.borrowed) && s.runtime.cartIndependent,
        'Independent cart completed a whole route',
      )
      order('leave', 'load', 'signal', 'deliver', 'lamp', 'learned', 'independent', 'plan')
    }
    const site = key === 'farm' ? 'granary' : 'station'
    await until('Builders deliver materials', happened('materials'), 1600)
    await still('building')
    await until('Invitation arrives after completion', (v) => v.night.invited >= 0, 2800)
    check(
      s.night[site].done >= 0 && s.night.invited >= s.night[site].done && s.stock >= 7,
      'Completed ' + site + ' with real supplies for seven',
    )
    check(count(s, 'materials') >= 4 && count(s, 'invite') === 1, 'Four loads and one invitation')
    order(
      'plan',
      site === 'granary' ? 'granaryTrial' : 'trial',
      site === 'granary' ? 'sackBack' : 'passed',
      'materials',
      'built',
      'invite',
    )
    await still('invitation')
  }
  const finish = async () => {
    const stock = s.stock,
      mode = key === 'farm' ? 'water' : 'lamp'
    await tap(p, 'switch')
    await read(1)
    check(!s.on && s.night.taken < 0, 'Lights off starts supper, no auto-take')
    await until('One worker carries supper', (v) => v.night.couriers.some((c) => c.food), 600, 15)
    await still('tray', false)
    await until('Blue dish ready', happened('giftReady'), 1450, 12)
    await still('offer')
    await until('Seventh serving offered', (v) => v.night.served >= 0, 480, 8)
    const n = s.night
    check(
      s.eaten === 6 &&
        !s.prayer &&
        n.gift &&
        n.plates.length === 6 &&
        n.plates.every(Boolean) &&
        n.taken === -1 &&
        n.review < 0,
      'Six plates and seventh gift, no stale prayer',
    )
    check(
      count(s, 'plate') === 6 &&
        count(s, 'tray') === 7 &&
        count(s, 'giftReady') === 1 &&
        count(s, 'feast') === 1 &&
        s.stock === stock - 7,
      'Supper debit once per plate and gift',
    )
    const expected = { farm: 7, road: 5, mixed: 19 }[key]
    check(s.stock === expected, 'Same post-supper public stock as prior route: ' + expected)
    const sources = [...n.plates, n.gift].map((v) => v.source)
    check(
      key === 'mixed'
        ? sources.includes('trip') && sources.includes('plot')
        : sources.every((x) => x === (key === 'farm' ? 'plot' : 'trip')),
      'Meals retain their actual source',
    )
    await read(62)
    check(s.night.taken === -1, 'Player decides when to take')
    await clickGift(p)
    await read()
    check(
      s.night.review === 0 && s.night.story === mode && s.night.reviewLength === 300,
      'Accepted ' + mode + ' callback with full review',
    )
    await read(64)
    await still('toast')
    await pause(false)
    await until('Return to table', (v) => v.night.review === -1, 400, 15)
    check(
      d.camera.seated && s.runtime.town.seated && count(s, 'take') === 1 && count(s, 'reviewEnd') === 1,
      'Review finishes once on the seated camera',
    )
    await pause(false)
    const seated = actors.map((id) => s.people[id])
    check(
      seated.every((o) => ['eat', 'sit', 'toast'].includes(o.motion)) &&
        new Set(seated.map((o) => o.x + ',' + o.z)).size === 6,
      'Six distinct seated villagers',
    )
    order('invite', 'evening', 'tray', 'giftReady', 'feast', 'take', 'reviewEnd')
    await still('seated')
    {
      const before = await snap(p),
        mail = (row.mail = { files: {}, sha256: id })
      const capture = async (tag) => {
        const name = key + '-' + tag + '.jpg',
          path = resolve(out, name)
        await p.screenshot({ path, quality: 94 })
        mail.files[name] = hash(path)
      }
      await p.click('#pause')
      await p.click('#snap')
      await p.waitForSelector('#print')
      assert(await p.isVisible('#turnCard'))
      await p.click('#turnCard')
      await p.waitForTimeout(200)
      await capture('letter')
      const data = await p.evaluate(() => {
        const c = document.getElementById('reply')
        return {
          text: c.getAttribute('aria-label'),
          route: c.dataset.route,
          raw: c.toDataURL('image/png').split(',')[1],
        }
      })
      const { text, route, raw } = data
      const download = p.waitForEvent('download')
      await p.click('#saveCard')
      const file = await download,
        name = key + '-letter.png',
        path = resolve(out, name)
      await file.saveAs(path)
      assert.equal(sha(Buffer.from(raw, 'base64')), hash(path))
      mail.files[name] = hash(path)
      Object.assign(mail, { text, route, download: file.suggestedFilename(), tick: before.s.tick })
      await p.click('#reply')
      await p.waitForSelector('#folio')
      const peek = () =>
        p.evaluate(() => {
          const c = document.querySelector('#folioPage'),
            r = c.getBoundingClientRect(),
            k = document.querySelector('#tools')
          return {
            w: c.width,
            h: c.height,
            title: c.getAttribute('aria-label'),
            width: r.width,
            left: r.left,
            top: r.top,
            right: r.right,
            bottom: r.bottom,
            toolbar: k.scrollWidth,
            edge: k.getBoundingClientRect().top,
          }
        })
      mail.view = await peek()
      assert.equal(mail.view.title, text)
      assert.equal(mail.view.w, 2220)
      assert.equal(mail.view.h, 1275)
      await capture('opened')
      await p.keyboard.press('t')
      mail.words = await p.innerText('#words')
      assert.equal('给桌边的你。' + mail.words.replaceAll('\n', '') + ' 黄帽子和大家。', text)
      await capture('reading')
      await p.click('#readInk')
      if (key === 'mixed') {
        await p.setViewportSize({ width: 640, height: 360 })
        await p.waitForTimeout(200)
        mail.small = await peek()
        await capture('small')
        assert(mail.small.top >= 0 && mail.small.bottom <= mail.small.edge)
        await p.click('#readInk')
        await capture('words')
        assert((await p.innerText('#words')).includes('车轮声'))
        await p.keyboard.press('t')
        await p.click('#fitInk')
        await capture('fitted')
        await p.setViewportSize({ width: 360, height: 640 })
        await p.waitForTimeout(240)
        mail.narrow = await peek()
        assert.ok(mail.narrow.toolbar <= 360 && mail.narrow.left > 0)
        await capture('portrait')
        await p.keyboard.press('t')
        await capture('words-portrait')
        await p.click('#readInk')
        await p.setViewportSize(viewport)
        await p.waitForTimeout(240)
      }
      await p.keyboard.press('Escape')
      assert((await p.isVisible('#reply')) && !(await p.isVisible('#folio')))
      await p.click('#turnCard')
      assert(
        (await p.isVisible('#print')) &&
          !(await p.isVisible('#reply')) &&
          !(await p.innerText('#cardMessage')).includes('请求'),
      )
      await p.keyboard.press('Escape')
      await p.click('#resume')
      const after = await snap(p)
      assert.equal(after.s.tick, before.s.tick)
      assert.deepEqual(after.s.night, before.s.night)
      assert.deepEqual(after.s.log, before.s.log)
      mail.checked = true
    }

    row.outcome = {
      invited: n.invited,
      served: n.served,
      taken: s.night.taken,
      reviewEnd: s.log.find((e) => e.kind === 'reviewEnd').step,
      story: s.night.story,
      stock: s.stock,
      eaten: s.eaten,
      serial: ledger(s),
      sources,
      seatMotion: seated.map((o) => o.motion),
    }
    await p.mouse.wheel(0, 120)
    await p.waitForFunction(() => window.__desk.snapshot().camera.zoom > 31.96)
    await tap(p, 'switch')
    await read(62)
    check(
      !d.camera.seated && s.on && s.stock === expected && s.night.taken >= 0,
      'Player can leave the table and relight without another debit',
    )
  }
  const emergency = async () => {
    await cross()
    await lit()
    // Start pouring while the fully loaded cart is just leaving the far bank.
    // The last drops fall five ticks after release. Do not force a hazard.
    await until(
      'Full first cart approaches channel',
      (v) => v.cart.food === 6 && v.runtime.phase === 'back' && v.cart.distance <= 9.65,
      1800,
      6,
    )
    check(s.cart.trip === 1 && s.bridge.cart, 'Hold the original cart on the usable bridge')
    await watering(inlet, 80)
    await until('Player water brings on a real flood', (q) => q.hazard.victims.length === 1, 145, 3)
    check(
      s.water.flooded && s.cart.food === 6 && s.prayer === 0,
      'Emergency suppresses routine requests, grain retained',
    )
    const id = s.hazard.victims[0].id
    await still('distress')
    await pause(true)
    const paper = await drag(p, 'paper', inlet)
    check(paper?.valid, 'Paper may be placed at the inlet')
    await letGo(p)
    await read(4)
    await until('Victim begins climbing', (v) => v.hazard.victims[0]?.stage === 'climb', 500, 4)
    await still('climb')
    await until('Victim reaches the bank', happened('landed'), 650, 10)
    check(
      s.hazard.victims[0].rescuedBy === 'player' && s.hazard.remembered.includes(id),
      'The rescue belongs to the player',
    )
    await still('safe')
    await until('Original shipment reaches home', happened('deliver'), 2400, 15)
    check(
      s.eaten === 6 &&
        s.log.filter((e) => e.kind === 'deliver' && e.trip === 1).length === 1 &&
        count(s, 'landed') === 1,
      'One original trip, no duplicate delivery',
    )
    order('load', 'distress', 'reach', 'landed', 'deliver')
    row.outcome = {
      victims: s.hazard.victims,
      remembered: s.hazard.remembered,
      eaten: s.eaten,
      trips: s.cart.trip,
      stock: s.stock,
    }
  }
  const requests = async () => {
    const seen = new Set()
    const watch = async (count, step) => {
      for (let k = 0; k < count; k++) {
        await read(step)
        for (const id of actors) if (s.people[id].doing) seen.add(id)
      }
    }
    await watch(40, 25)
    check(
      !s.eaten && !s.stock && !s.pieces && !s.cart.food && s.cart.trip === 0,
      'Waiting does not conjure a meal',
    )
    await still('waiting')
    await feed()
    await watch(44, 20)
    check(s.prayer !== 1 && s.eaten === 6, 'Old hunger prayer stays cleared after a late feed')
    await still('village')
    await cross()
    await watch(8, 25)
    check(![1, 2, 5].includes(s.prayer), 'Completed crossing does not leave a missing bridge request')
    await still('dark')
    await lit()
    await watch(15, 25)
    check(
      ![1, 2, 5, 6].includes(s.prayer) && s.cart.trip > 0,
      'Lit crossing clears old light and bridge requests',
    )
    await still('working')
    check(
      actors.every((id) => seen.has(id)),
      'All six villagers take on their own activity while waiting or between duties',
    )
    row.outcome = { eaten: s.eaten, trip: s.cart.trip, observedWorking: [...seen], prayer: s.prayer }
  }
  const curios = async () => {
    const items = {
      mill: [-8.17, 5.16, 1.96],
      storybook: [-9.66, -5.65, 1.64],
      bell: [13.21, 0.02, 1.71],
    }
    row.clicks = []
    const touch = async (name) => {
      const [x, z, y] = items[name]
      let point = await project(p, { x, z }, y),
        hit = await pick(p, point.x, point.y)
      if (name === 'mill' && hit.target !== name) {
        // An early draft had the tower nearer the cup.
        point = await project(p, { x: -8.9, z }, y)
        hit = await pick(p, point.x, point.y)
      }
      check(hit.target === name, 'Ray hits ' + name + ' @' + s.tick)
      await p.mouse.click(point.x, point.y)
      await read(1)
      row.clicks.push({ name, point, hit, life: s.life, tick: s.tick })
    }
    await read(260)
    const before = s.water.cupLeft
    await touch('storybook')
    check(
      s.life.hint === 'cookie' && s.pieces === 0 && !s.eaten,
      'Butterfly points to biscuit without giving food',
    )
    await read(23)
    await still('hint')
    await touch('mill')
    check(
      s.life.pump === U && s.life.amount === 0 && s.water.cupLeft === before,
      'Turning mill reserves one existing bowl',
    )
    await read(19)
    check(
      s.life.amount > 0 && s.life.amount < U && s.life.amount === before - s.water.cupLeft,
      'Partial transfer debited matching water',
    )
    await still('transfer')
    await touch('mill')
    await read(54)
    const i = s.life.target
    check(
      i >= 0 &&
        s.water.plots[i].planted &&
        s.water.plots[i].water === U &&
        s.water.cupLeft === before - U &&
        !s.life.pump,
      'Repeated click does not double the first pump stroke',
    )
    await touch('mill')
    await read(57)
    check(
      s.water.plots[i].water === 2 * U &&
        s.water.cupLeft === before - 2 * U &&
        s.water.plots[i].growth > 0,
      'Second stroke irrigates the plot and starts growth',
    )
    await cross()
    await read(20)
    check(!s.cart.trip && s.runtime.unlit, 'Road still needs light')
    await touch('bell')
    const start = s.life.bell
    await read(27)
    check(
      s.life.light && s.cart.trip === 1 && s.cart.distance > 0,
      'Real cart begins moving with temporary bell light',
    )
    await still('fireflies')
    await touch('bell')
    check(s.life.bell === start, 'Bell cooldown rejects duplicate light')
    await read(start + 241 - s.tick)
    check(
      !s.life.light && s.water.priorSuns.every((x) => x.until < s.tick),
      'Firefly road light expires after 12 seconds',
    )
    await read(160)
    check(!s.eaten && !s.stock && !s.gifts.length, 'Scenery clicks grant no free meals')
    await still('expired')
    await read(130)
    await touch('bell')
    const bell = s.life.bell
    check(bell > start && s.life.light, 'Bell available after cooldown')
    await tap(p, 'switch')
    await read(2)
    await tap(p, 'switch')
    await read(5)
    row.relight = {
      tick: s.tick,
      on: s.on,
      light: s.life.light,
      unexpired: s.water.priorSuns.filter((x) => x.until >= s.tick),
      wait: s.wait,
    }
    check(
      row.relight.unexpired.length === 0 && !s.life.light,
      'Switching off ends the bell illumination with no hidden areas on relight',
    )
    row.outcome = {
      bell,
      stock: s.stock,
      eaten: s.eaten,
      remaining: s.water.cupLeft,
      triggered: s.log.filter((e) => e.kind === 'wonder').map((x) => [x.step, x.item]),
    }
  }
  const remember = () => {
    if (!d) return
    row.inputs = [...row.inputPrefix, ...d.inputs]
    row.events = s.log
    row.last = {
      tick: s.tick,
      wait: s.wait,
      prayer: s.prayer,
      stock: s.stock,
      cart: s.cart,
      night: s.night,
      life: s.life,
      hazard: s.hazard,
      people: s.people,
    }
  }
  try {
    await p.goto(origin + '?lab=1&manual=1&intro&shadows')
    await p.waitForFunction(() => !!window.__desk && document.querySelector('#boot').hidden, null, {
      timeout: 30000,
    })
    row.env = await p.evaluate(() => window.__desk.info())
    assert.ok(row.env.manual)
    await p.click('#whole')
    await p.mouse.move(60, 114)
    await read()
    check(s.tick === 0 && s.eaten === 0 && !s.night.gift && !!s.life, 'Normal study opening')
    await still('entry', key === 'requests')
    if (key === 'rescue') await emergency()
    else if (key === 'requests') await requests()
    else if (key === 'curios') await curios()
    else {
      if (key === 'farm') {
        await read(257)
        await farming()
      } else if (key === 'road') await highway()
      else await mixed()
      await build()
      await finish()
    }
    remember()
    await restart()
    await still('restart', key === 'requests')
    row.restart = {
      generation: d.generation,
      tick: s.tick,
      cart: s.cart.trip,
      night: s.night.invited,
      life: s.life,
    }
    check(!row.errors.length, 'No uncaught scripts, errors or external fetches')
    row.pass = true
  } catch (e) {
    row.pass = false
    row.failure = String(e.stack || e).slice(0, 1300)
    try {
      d = await snap(p)
      s = d.s
      if (!row.last) remember()
      await still('failure')
    } catch {}
  } finally {
    await p.close()
    save()
    console.log(
      key,
      row.pass ? 'OK' : 'FAIL',
      row.samples,
      row.checks.length,
      row.outcome || '',
      row.failure || '',
    )
  }
}
let browser
try {
  console.log(out)
  server = await preview({ root, preview: { host: '127.0.0.1', port: 0, open: false } })
  origin = server.resolvedUrls.local[0]
  browser = await chromium.launch({
    executablePath: exe,
    headless: true,
    args: [
      '--disable-background-networking',
      '--no-first-run',
      '--disable-sync',
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
    ],
  })
  report.browser = basename(exe) + ' ' + browser.version()
  for (const name of chosen) {
    if (hash(file) !== id) break
    await test(browser, name)
  }
  report.unchanged = hash(file) === id
  report.complete = report.unchanged && chosen.every((name) => report.cases[name]?.pass)
  if (!report.complete) process.exitCode = 1
} finally {
  report.finished = new Date().toISOString()
  save()
  await browser?.close()
  server?.httpServer.close()
}
