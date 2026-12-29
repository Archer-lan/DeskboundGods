import './style.css'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { type Intent, type UiFrame, type Start, type Point } from './contract'
import { create, dispatch, step } from './sim'
import { createActors } from './actors'
import { createWorld } from './world'
import { Controls } from './controls'
import { DeskView } from './view'
import { Clock } from './clock'
import { U } from './hydro'
import { makeReview } from './review'
import { Session } from './session'
import { study } from './study'
import { ritual } from './ritual'
import { scenario } from './sim/fixtures'
import { rescueButton, listLost, restore } from './recovery'

const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const build = 'R4b · 0.4.2'
const boot = get('boot')
const note = get<HTMLDialogElement>('note')
const canvas = get<HTMLCanvasElement>('desk')
const report = get('debug')
const options = new URLSearchParams(location.search)
const lab = options.get('lab') === '1'
const observe = !lab && options.has('observe')
const manual = lab && options.get('manual') === '1'
const start = lab && options.get('case')?.startsWith('withdraw') ? 'support' : options.get('seed')
const seed: Start = lab && (start === 'support' || start === 'narrow') ? start : 'normal'
const ui: UiFrame = {
  time: 0,
  hover: null,
  lifted: null,
  follow: null,
  preview: null,
  debug: lab && options.has('debug'),
}
const env = {
  build,
  browser: navigator.userAgent,
  viewport: [innerWidth, innerHeight],
  renderer: '',
  glb: false,
}
const fixture = lab ? options.get('case') || '' : ''
const session = new Session(build, [seed, fixture, lab ? 'lab' : observe ? 'observe' : 'game'].join('/'))
let s = create(seed),
  clock = new Clock(),
  generation = 1
let saveNow = () => {}
let trace: object[] = [],
  inputs: object[] = []
function record(kind: string, data?: object) {
  if (kind === 'down') session.action++
  if (lab || observe) trace.push({ tick: s.tick, kind, ...data })
}
let desk: DeskView
function command(intent: Intent) {
  if (lab || observe) inputs.push({ tick: s.tick, intent: structuredClone(intent) })
  session.action++
  const pending = !!s.pending
  const wasReviewing = s.night.review >= 0
  dispatch(s, intent)
  if (s.night.review >= 0 && !wasReviewing) desk.beginReview()
  if (wasReviewing && s.night.review < 0) desk.interrupt()
  if (
    !!s.pending !== pending ||
    intent.type === 'take' ||
    intent.type === 'interrupt' ||
    intent.type === 'switch'
  )
    saveNow()
}
function debugText() {
  const b = ui.preview?.bridge ?? s.bridge,
    c = s.cart
  const w = s.water,
    f = s.runtime.farm
  const n = (a: number) => Number(a).toFixed(2)
  return [
    build +
      '  #' +
      generation +
      ' / ' +
      s.tick +
      ' · ' +
      n(s.tick / 20) +
      's  ' +
      s.seed +
      '  舍去 ' +
      clock.skipped +
      ' ms',
    '搭接 ' +
      n(b.near) +
      ' / ' +
      n(b.far) +
      ' | 净宽 ' +
      n(b.width) +
      ' | 台阶 ' +
      n(b.step) +
      ' | ' +
      (b.cart ? '通车' : b.foot ? '步行' : b.reason),
    '灯心 ' +
      n(s.light.x) +
      ' ' +
      n(s.light.z) +
      ' | 村灯 ' +
      s.lamps.length +
      ' | 太阳纹 ' +
      (s.sun ? '亮' : '暗') +
      ' | ' +
      s.wait,
    '车次 ' +
      c.trip +
      ' ' +
      c.driver +
      ' ' +
      c.phase +
      '  ' +
      n(c.distance) +
      'H  车内 ' +
      c.food +
      '  借光 ' +
      Number(c.borrowed),
    '分食 ' +
      s.eaten +
      '　救济 ' +
      s.aid +
      '　公粮 ' +
      s.stock +
      '　站口 ' +
      s.station +
      '　 ' +
      (s.pending ? '撤离中' : ''),
    '杯 ' +
      n(w.cupLeft / U) +
      '  盖 ' +
      n(w.capLeft / U) +
      '  碗 ' +
      n(w.bowl / U) +
      '  纸可吸 ' +
      n(w.paperLeft / U) +
      '  积水 ' +
      n(w.flood / U) +
      '  滩 ' +
      n(w.shoal / U),
    w.plots
      .map((p, i) => '田' + (i + 1) + ' ' + n(p.water / U) + '碗 ' + n(p.growth / 20) + 's')
      .join('  ') +
      '  ' +
      f.phase +
      ' ' +
      f.wait +
      '  ' +
      (f.independent ? '独立收成' : f.learned ? '已取水' : ''),
    ...s.log.slice(-3).map((f) => f.step + '  ' + f.detail),
  ].join('\n')
}
async function startApp() {
  const scene = new T.Scene()
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: manual,
  })
  const gl = renderer.getContext()
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  env.renderer = gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)
  const low =
    options.has('low') ||
    (/SwiftShader|llvmpipe/i.test(env.renderer) && !(manual && options.has('shadows')))
  renderer.shadowMap.enabled = !low
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.NeutralToneMapping
  renderer.toneMappingExposure = 0.92
  const backdrop = document.createElement('canvas')
  backdrop.width = 2
  backdrop.height = 512
  const ctx = backdrop.getContext('2d')!
  const wash = ctx.createLinearGradient(0, 0, 0, 512)
  wash.addColorStop(0, '#314952')
  wash.addColorStop(0.26, '#9a7360')
  wash.addColorStop(1, '#583626')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, 2, 512)
  scene.background = new T.CanvasTexture(backdrop)
  scene.background.colorSpace = T.SRGBColorSpace
  const ambient = new T.HemisphereLight(0xffecd2, 0xdfc0a2, 1.78)
  const sun = new T.DirectionalLight(0xfff3db, 1.95)
  sun.position.set(6, 18, -8)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.00025
  sun.shadow.normalBias = 0.022
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 19, bottom: -19, near: 1, far: 56 })
  sun.shadow.camera.updateProjectionMatrix()
  scene.add(ambient, sun)
  desk = new DeskView(scene, lab && options.has('compare32'))
  const review = makeReview(scene)
  const world = createWorld(scene)
  const actors = createActors(scene, world.paint)
  const stack = await new GLTFLoader().loadAsync(import.meta.env.BASE_URL + 'assets/offcuts.glb')
  stack.scene.position.set(-0.8, 0, -1.6)
  stack.scene.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.receiveShadow = true
      o.castShadow = true
    }
  })
  scene.add(stack.scene)
  env.glb = true
  let paused = false,
    panel = '',
    last = performance.now(),
    lastDraw = last
  const controls = new Controls(
    canvas,
    desk,
    ui,
    () => s,
    command,
    () => paused,
    () => pause('blur'),
    record,
  )
  const signal = rescueButton(
    desk,
    () => s,
    controls,
    () => paused,
  )
  saveNow = () => session.save(s, desk, controls, generation)
  function resize() {
    renderer.setPixelRatio(Math.min(low ? 1 : 1.65, devicePixelRatio))
    renderer.setSize(innerWidth, innerHeight)
    desk.resize()
  }
  function one() {
    const len = s.log.length,
      wasReview = s.night.review >= 0
    step(s)
    const milestone =
      s.log.length > len &&
      s.log
        .slice(len)
        .some(
          (e) =>
            [
              'learned',
              'waterLearned',
              'invite',
              'giftReady',
              'feast',
              'reviewEnd',
              'evacuated',
              'cancel',
              'landed',
            ].includes(e.kind) ||
            (e.kind === 'tray' && e.target === 6),
        )
    if (wasReview && s.night.review < 0) desk.update(s, 0, false)
    if (milestone || (session.action && s.tick % 100 === 0)) saveNow()
  }
  function draw(t: number, dt: number) {
    controls.tick(t)
    ui.follow = desk.follow
    ui.time = (s.tick + clock.rest / 50) / 20
    desk.update(s, dt, controls.frozen)
    ambient.color.setHex(s.on ? 0xfff6e8 : 0xb3cde9)
    ambient.groundColor.setHex(s.on ? 0xdfc0a2 : 0x967283)
    ambient.intensity = s.on ? 1.68 : 1.1
    sun.color.setHex(s.on ? 0xfff0dc : 0xb5c9ff)
    sun.intensity = s.on ? 1.88 : 0.92
    ui.eye = { x: desk.camera.position.x, z: -desk.camera.position.z }
    world.update(s, ui)
    actors.update(s, ui)
    review(s)
    signal()
    renderer.render(scene, desk.camera)
    report.hidden = !ui.debug
    if (ui.debug) report.textContent = debugText()
  }
  function frame(t: number) {
    requestAnimationFrame(frame)
    if (!paused) {
      const dt = Math.min(0.12, (t - lastDraw) / 1000)
      if (!manual) clock.advance(t - last, one)
      draw(t, Math.max(dt, 0))
      lastDraw = t
    }
    last = t
  }
  const section = (name: string) => {
    panel = name
    get('sunGuide').hidden = !s.learned
    get('storageHint').hidden = !session.unavailable
    for (const id of ['menu', 'manual', 'confirm', 'lost']) get(id).hidden = name !== id
    get(name).querySelector('button')?.focus()
    note.scrollTop = 0
  }
  function pause(reason = 'menu') {
    if (paused) {
      if (reason === 'blur' && (panel === 'confirm' || panel === 'lost')) section('menu')
      return
    }
    controls.cancel()
    paused = true
    saveNow()
    get('pausedTitle').textContent = reason === 'blur' ? '等你回来' : '稍歇片刻'
    get('pausedCopy').textContent = s.pending
      ? '等人和车离开再挪动。继续后按 Esc 可以撤销。'
      : reason === 'blur'
        ? '离开窗口时已暂停。准备好再继续。'
        : '村庄停在你离开的那一刻。'
    note.showModal()
    section('menu')
    record('pause', { reason })
  }
  function resume() {
    if (!paused) return
    paused = false
    note.close()
    last = lastDraw = performance.now()
    record('resume')
    canvas.focus({ preventScroll: true })
  }
  function reset() {
    controls.reset()
    desk.reset(true)
    session.newRun()
    s = create(seed)
    generation++
    trace = []
    inputs = []
    clock = new Clock()
    saveNow()
    resume()
    draw(performance.now(), 0)
  }
  get('build').textContent = build
  get('guide').onclick = () => section('manual')
  get('find').onclick = () => {
    listLost(s, command, saveNow)
    section('lost')
  }
  get('restart').onclick = () => section('confirm')
  get('pause').onclick = () => pause()
  get('resume').onclick = resume
  get('reset').onclick = reset
  for (const el of document.querySelectorAll<HTMLButtonElement>('[data-return]'))
    el.onclick = () => section('menu')
  note.oncancel = (e) => e.preventDefault()
  window.addEventListener('keydown', (e) => {
    if (e.repeat && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault()
      return
    }
    if (e.code === 'F8' && paused && observe && !e.repeat) {
      e.preventDefault()
      const data = {
        build,
        source: 'local observation',
        viewport: [innerWidth, innerHeight],
        generation,
        tick: s.tick,
        skipped: clock.skipped,
        trace,
        inputs,
        events: s.log,
      }
      const a = document.createElement('a')
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
      )
      a.download = 'DeskboundGods-R4b-' + generation + '-' + s.tick + '.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 5000)
      return
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      if (e.repeat) return
      if (paused) {
        if (panel === 'menu') resume()
        else section('menu')
      } else controls.escape()
    } else if (!paused && lab && e.key.toLowerCase() === 'd' && !e.repeat) ui.debug = !ui.debug
  })
  window.addEventListener('resize', resize)
  window.addEventListener('blur', () => pause('blur'))
  window.addEventListener('pagehide', () => {
    if (!paused) pause('blur')
    else saveNow()
  })
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      session.checkOwner()
      pause('blur')
    }
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause('blur')
  })
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    pause('blur')
  })
  resize()
  const loaded = restore(session, s, desk, controls)
  if (loaded) {
    s = loaded.snapshot
    generation = loaded.generation
    paused = true
    note.showModal()
    section('menu')
    record('restore', { serial: loaded.serial })
  } else if (fixture === 'tucked') {
    s.water.paper = { x: 11.7, z: -5.9, angle: 0 }
    s.water.paperLeft = 2 * U
  } else if (fixture) {
    s = scenario(fixture) ?? s
  }
  draw(last, 0)
  await renderer.compileAsync(scene, desk.camera)
  last = lastDraw = performance.now()
  draw(last, 0)
  boot.hidden = true
  if (document.hidden) pause('blur')
  if (lab)
    Object.assign(window, {
      __desk: {
        info: () => ({ ...env, low, manual, draw: { ...renderer.info.render } }),
        prayer: () => ritual(s, ui),
        study: (lens: string, fraction = 0) => {
          if (!manual || paused || !(fraction >= 0 && fraction < 1)) return null
          const saved = clock.rest
          try {
            clock.rest = 50 * fraction
            draw(performance.now(), 0)
            return study(scene, renderer, desk.camera, s, ui, lens)
          } finally {
            clock.rest = saved
          }
        },
        saveInfo: () => ({
          ...session.stats,
          unavailable: session.unavailable,
          unreadable: session.unreadable,
          action: session.action,
        }),
        snapshot: () =>
          structuredClone({
            build,
            generation,
            phase: panel,
            paused,
            skipped: clock.skipped,
            s,
            ui,
            camera: desk.inspect(),
            trace,
            inputs,
          }),
        pick: (x: number, y: number) => desk.hit(x, y),
        screen: (point: Point, y = 0) => desk.project(point, y),
        anchors: () => desk.anchors(),
        debug: (visible: boolean) => {
          ui.debug = visible
        },
        handover: () => {
          if (!paused) command({ type: 'handover' })
        },
        advance: (n: number) => {
          if (!manual || paused || !Number.isInteger(n) || n < 0 || n > 36000) return false
          for (let i = 0; i < n; i++) one()
          draw(performance.now(), Math.min(0.1, n / 20))
          return true
        },
      },
    })
  requestAnimationFrame(frame)
}
startApp().catch((e) => {
  console.error(e)
  boot.textContent = '桌面未能打开。请使用支持 WebGL 2 的浏览器，从本地服务器访问游戏。' + String(e)
})
