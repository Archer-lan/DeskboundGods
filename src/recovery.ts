import { type State, type Intent } from './contract'
import type { DeskView } from './view'
import { missing, destination, retrieve, locationHint } from './lost'
import { Session, progressNote } from './session'
import type { Controls } from './controls'

const el = (id: string) => document.getElementById(id)!
export function rescueButton(
  view: DeskView,
  read: () => State,
  controls: Controls,
  paused: () => boolean,
) {
  const button = el('rescue')
  function alarm() {
    const s = read()
    return s.hazard.victims
      .filter((v) => v.stage === 'water' || v.stage === 'climb')
      .find((v) => {
        const a = view.project(s.people[v.id], 0.48)
        return a.x < 10 || a.x > innerWidth - 10 || a.y < 10 || a.y > innerHeight - 10
      })
  }
  button.onclick = () => {
    if (paused() || controls.active) return
    const v = alarm()
    if (!v) return
    const at = read().people[v.id]
    view.attend({
      x: at.x * 0.5 + v.bank.x * 0.23 + 5.15 * 0.27,
      z: at.z * 0.5 + v.bank.z * 0.23 + 0.35 * 0.27,
    })
    button.hidden = true
  }
  return () => {
    const v = alarm()
    button.hidden = !v
    if (!v) return
    const at = view.project(read().people[v.id], 0.48)
    const dx = at.x - innerWidth / 2,
      dy = at.y - innerHeight / 2
    const r = Math.min((innerWidth / 2 - 38) / Math.abs(dx), (innerHeight / 2 - 38) / Math.abs(dy))
    button.style.left = Math.max(9, innerWidth / 2 - 29 + dx * r) + 'px'
    button.style.top = Math.max(9, innerHeight / 2 - 29 + dy * r) + 'px'
    if (parseFloat(button.style.left) < 72 && parseFloat(button.style.top) < 72)
      button.style.top = '80px'
    el('scarf').style.display = v.id === 'driver' ? '' : 'none'
    el('bun').style.display = v.id === 'driver' ? 'none' : ''
  }
}
export function listLost(s: State, cmd: (i: Intent) => void, save: () => void) {
  const options = el('options'),
    copy = el('findText'),
    items = missing(s)
  options.replaceChildren()
  copy.textContent = items.length
    ? '选中物件，看看可以放在哪里。'
    : '物件都还在桌上。继续后双击空白处看全桌，或转动视角找找被挡住的部分。'
  for (const m of items) {
    const b = document.createElement('button')
    b.textContent = m.title
    options.append(b)
    b.onclick = () => {
      const p = destination(s, m)
      if (!p) {
        copy.textContent = s.hazard.victims.some((v) => v.stage === 'water' || v.stage === 'climb')
          ? '等岸边的人安全了再挪动。'
          : '附近没有空位，先挪开一点东西。'
        return
      }
      const location = locationHint(p)
      copy.textContent = '将原来的' + m.title + '放到' + location + '。'
      const yes = document.createElement('button')
      yes.textContent = '确认找回'
      options.replaceChildren(yes)
      yes.onclick = () => {
        if (!options.contains(yes)) return
        yes.disabled = true
        retrieve(m, p, cmd)
        save()
        listLost(s, cmd, save)
        copy.textContent =
          s.pending || s.water.rulerPending
            ? '等桥上人车离开后放回。'
            : m.title + '已放在' + location + '。'
      }
    }
  }
}
export function restore(session: Session, s: State, desk: DeskView, controls: Controls) {
  const r = session.read(s, desk)
  if (r) {
    const n = r.snapshot.night
    desk.restore(r.camera)
    controls.restore(r.taught)
    if (n.review >= 0 && !r.camera.roll) n.review = -1
    el('pausedTitle').textContent = '已找回进度'
    el('pausedCopy').textContent = progressNote(r.snapshot)
  } else if (session.unreadable) {
    const status = el('status')
    status.textContent = '上次进度无法读取，已重新开局。'
    status.hidden = false
    setTimeout(() => (status.hidden = true), 3800)
  }
  return r
}
