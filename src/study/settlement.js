// Work allocation, emergencies, construction and rescue.
import * as THREE from 'three'
import {
  $r,
  AR,
  Bv,
  ClayBuilder,
  DR,
  Fs,
  Ge,
  IE,
  Is,
  Lt,
  PR,
  Qe,
  RE,
  Sd,
  Tt,
  Xn,
  _R,
  _n,
  c_,
  claimed,
  ct,
  d_,
  fieldCenters,
  h_,
  l3,
  ln,
  locations,
  nn,
  o_,
  oc,
  qn,
  rc,
  reserve,
  sc,
  uf,
  wR,
  waterUnit,
  wo,
  x_,
  yr,
} from './study.js'
import { $o, B5, Gu, Ni, Q5, Xu, act, collectible, id, record, ts, walkTo, xi, yi } from './economy.js'

function n_(n2) {
  let e = n2.hazard,
    t = n2.runtime.emergency
  e.joint ||
    ((e.joint = true),
    (t.jointTrip = n2.cart.trip),
    (t.method = t.drain),
    (t.jointField = n2.water.plots.findIndex((i) => i.planted && i.water < 2 * waterUnit)),
    record(n2, 'joint', '缺水的幼苗与低桥上的车粮共同求助', { field: t.jointField }))
}
function vR(n2, e) {
  let t = n2.runtime.emergency
  t.replay = e
  n2.prayer && !t.prayers.includes(n2.prayer) && t.prayers.push(n2.prayer)
}
function c3(n2) {
  let e = n2.hazard
  vR(n2, e.joint && !e.mural ? (e.fieldResolved ? 'road' : e.roadResolved ? 'field' : 'both') : 'single')
}
function _l(n2, e, t, i, r) {
  let o = n2.runtime.emergency,
    s = n2.hazard
  if (o.thanked.includes(e)) return
  o.thanked.push(e)
  let a = i && s.trust < 3
  a && s.trust++
  n2.night.offer === 0 && (n2.night.wary = s.trust === 0)
  o.salute = t
  o.saluteUntil = n2.tick + 40
  let c = r.filter((l) => o.prayers.includes(l))
  o.prayers = o.prayers.filter((l) => !c.includes(l))
  record(n2, 'thanks', i ? '记住这次帮助' : '同伴完成工作', {
    reason: e,
    who: t,
    answered: c,
    player: i,
    earned: a,
    trust: s.trust,
  })
}
function t_(n2, e) {
  let t = n2.runtime.emergency
  if (!n2.hazard.fear || t.actualLoss) return
  let i = e + '-' + n2.water.plots[e].cycles
  t.fieldCycle !== i &&
    ((t.fieldCycle = i),
    (t.safePending = true),
    record(n2, 'safeWater', '为需要的田畦用水，等待粮车安全通过', { field: e }))
}
function eventProgress(n2) {
  let e = n2.runtime,
    t = n2.hazard,
    i = e.emergency
  for (!i.cursor && n2.prayer === 1 && c3(n2); i.cursor < n2.log.length; ) {
    let o = n2.log[i.cursor++],
      s = Number(o.field)
    switch (o.kind) {
      case 'collect':
        Number(o.served) > 0 && _l(n2, 'meal', 'child', true, [1])
        break
      case 'irrigate':
        Number(o.amount) > 0 &&
          (!t.mural && (!t.joint || s === i.jointField) && (i.fieldMethod = 'cap'),
          i.prayers.includes(4) && _l(n2, 'water-' + o.waterTrip, 'braids', true, [4]),
          t_(n2, s))
        break
      case 'growing': {
        let a = n2.water.plots[s],
          c = a.assisted || e.farm.supplied[s] > 0
        !t.mural &&
          (!t.joint || s === i.jointField) &&
          (i.fieldMethod =
            e.farm.supplied[s] > 0
              ? 'cap'
              : $o(n2, fieldCenters[s]) && !Ni(n2, fieldCenters[s])
                ? 'sun'
                : 'cup')
        t.joint &&
          !t.fieldResolved &&
          i.jointField === s &&
          ((t.fieldResolved = true),
          record(n2, 'fieldResolved', '幼苗恢复，收起空碗', { field: s, method: i.fieldMethod }))
        _l(n2, 'seedling-' + s + '-' + a.cycles, 'farmer', c, [3])
        c && t_(n2, s)
        break
      }
      case 'harvest':
        ;(i.prayers.includes(2) || Number(o.batch) === 1) &&
          _l(n2, 'harvest-' + o.batch, 'farmer', false, [1, 2])
        break
      case 'drainHelp':
        !t.mural && (!t.joint || o.trip === i.jointTrip) && (i.method = i.drain ?? i.method ?? 'light')
        break
      case 'deliver': {
        let a = o.trip === i.faultTrip
        t.joint &&
          !t.roadResolved &&
          o.trip === i.jointTrip &&
          ((t.roadResolved = true),
          (i.method ??= 'bank'),
          record(n2, 'roadResolved', '原粮入篮，收起湿粮袋', { method: i.method }))
        let c = !!o.borrowed || (o.trip === 1 && i.aidPen >= 0)
        ;(o.trip === 1 ||
          i.prayers.some((l) => l === 2 || l === 5 || l === 6) ||
          (t.joint && o.trip === i.jointTrip)) &&
          _l(n2, 'delivery-' + o.trip, n2.cart.driver, c && !a, [1, 2, 5, 6])
        i.actualLoss &&
          !e.closed &&
          ((i.recovered = n2.tick),
          (i.actualLoss = false),
          record(n2, 'restored', '原车恢复劳动，原险情已结束'))
        break
      }
      case 'allSafe':
        t.victims.some((a) => a.rescuedBy === 'player') &&
          _l(n2, 'rescue-' + t.start, 'artisan', i.faultTrip !== n2.cart.trip, [])
        break
      case 'materials':
        i.prayers.includes(7) && _l(n2, 'timber-' + o.site, 'artisan', true, [7])
        break
    }
  }
  t.joint &&
    !t.mural &&
    t.fieldResolved &&
    t.roadResolved &&
    ((t.mural = true),
    (i.prayers = i.prayers.filter((o) => o !== 8)),
    record(n2, 'jointMural', '两边都完成，合画一次', { road: i.method, field: i.fieldMethod }))
  let r =
    (e.phase === 'back' && n2.cart.distance <= e.route.entry - 0.9 + 1e-8) ||
    (e.phase === 'out' && n2.cart.distance >= e.route.exit + 0.9 - 1e-8)
  i.safePending &&
    r &&
    !e.closed &&
    !i.actualLoss &&
    i.safeCrossing !== n2.cart.trip &&
    ((i.safePending = false),
    (i.safeCrossing = n2.cart.trip),
    t.safeTrips++,
    t.safeTrips >= 2 ? (t.fear = 0) : (t.fear = Math.min(1, t.fear)),
    record(n2, 'safeTrip', '需水处已浇好，粮车安全过桥', { safeTrips: t.safeTrips, fear: t.fear }))
}
function gratitude(n2) {
  let e = n2.runtime.emergency
  $r(n2) ||
    n2.night.invited >= 0 ||
    e.saluteUntil <= n2.tick ||
    !e.salute ||
    claimed(n2, e.salute) ||
    n2.tick - n2.runtime.meal < 64 ||
    (e.salute === 'artisan' && n2.runtime.relay > 0 && n2.runtime.relay < 600) ||
    act(n2, e.salute, 'rejoice', Ge(n2.people[e.salute], locations.altar))
}
function s_(n2, e, t) {
  let i = e.x - n2.x,
    r = e.z - n2.z,
    o = i * i + r * r
  if (o < ct) return true
  for (let { center: s, radius: a } of t) {
    let c = Math.min(a, Qe(s, n2), Qe(s, e)),
      l = wo(((s.x - n2.x) * i + (s.z - n2.z) * r) / o, 0, 1)
    if (Qe(s, Xn(n2, e, l)) < c - ct) return false
  }
  return true
}
function a_(n2, e) {
  let t = n2.people.braids,
    i = Qe(n2.people[n2.cart.driver], sc.driver) < ct ? _R : c_
  if (e.length === 1 && s_(t, e[0], i)) return e[0]
  let r = [...e, ...wR, t],
    o = r.map((c, l) => (l < e.length ? 0 : 1 / 0)),
    s = [],
    a = /* @__PURE__ */ new Set()
  for (;;) {
    let c = -1
    for (let l = 0; l < r.length; l++) !a.has(l) && o[l] < (c < 0 ? 1 / 0 : o[c]) && (c = l)
    if (c < 0) return e[0]
    if (r[c] === t) return s[c]
    a.add(c)
    for (let l = 0; l < r.length; l++) {
      if (a.has(l)) continue
      let u = o[c] + Qe(r[c], r[l])
      u < o[l] && s_(r[c], r[l], i) && ((o[l] = u), (s[l] = r[c]))
    }
  }
}
function SR(i) {
  const n2 = i.runtime,
    e = 'braids',
    o = i.people[e],
    g = i.tick
  if (claimed(i, e) && n2.town.working.braids !== 'aid') return
  const f = n2.offering
  if (n2.giftInHand) {
    if (f?.piece === n2.giftInHand && f.pick >= 0 && g - f.pick <= Bv + IE) {
      act(i, e, 'carry', f.yaw)
      return
    }
    delete n2.offering
    const r = a_(i, o_)
    walkTo(i, e, r, 'carry', 0.06) &&
      o_.includes(r) &&
      (id(i, 6, 'gift', n2.giftInHand),
      (n2.giftInHand = 0),
      act(i, e, i.aid ? 'point' : 'eat', -Math.PI / 2))
    return
  }
  const p = i.gifts.findIndex((r) => collectible(i, r)),
    c = i.gifts[p],
    a = n2.giftIds[p],
    d = c && Is(c)
  if (
    (f &&
      (!d || a !== f.piece || c.x !== f.at.x || c.z !== f.at.z || Qe(o, d.stop) > ct || f.pick >= 0) &&
      delete n2.offering,
    !!c)
  ) {
    if (d) {
      if (Qe(o, d.stop) > ct) {
        walkTo(i, e, a_(i, [d.stop]))
        return
      }
      const r = Ge(o, c),
        l = (n2.offering ??= {
          piece: a,
          begin: g,
          pick: -1,
          at: { ...c },
          face: o.angle,
          yaw: r,
          leave: r,
        })
      if ((act(i, e, 'walk', r), g - l.begin < RE)) return
      const I = a_(i, o_)
      l.pick = g
      l.leave = Qe(I, o) < ct ? r : Ge(o, I)
    } else if (Qe(o, c) > 0.44) {
      walkTo(i, e, a_(i, [c]))
      return
    }
    n2.giftInHand = n2.giftIds.splice(p, 1)[0]
    i.gifts.splice(p, 1)
    act(i, e, 'carry', n2.offering?.yaw ?? Ge(o, sc.braids))
    record(i, 'pickup', '双辫子接过饼干', { piece: n2.giftInHand })
  }
}
function TR(n2) {
  let e = n2.runtime,
    t = n2.prayer,
    i = (!e.unlit && !e.obstructed) || !!n2.pending || (e.relay > 0 && e.relay < 600 && n2.bridge.foot)
  i || e.meal === n2.tick ? (e.blocked = 0) : e.blocked++
  let r = 0,
    o = e.farm,
    s = n2.hazard
  $r(n2)
    ? (r = 0)
    : n2.eaten < 6
      ? (r = 1)
      : n2.night.served >= 0 || (n2.night.invited >= 0 && !n2.on)
        ? (r = 0)
        : s.joint && !s.mural
          ? (r = s.fieldResolved ? 5 : s.roadResolved ? 3 : 8)
          : e.town.builder && e.town.sites[e.town.builder].stopped >= 80
            ? (r = 7)
            : o.active && o.stuck >= 80
              ? n2.water.flooded && e.blocked >= 80 && n2.cart.food > 0 && o.wait === '缺水' && !s.joint
                ? (n_(n2), (r = 8))
                : o.wait === '取水路断了' || o.wait === '瓶盖未放稳'
                  ? (r = 4)
                  : (o.wait === '缺光' || o.wait === '缺水') && (r = 3)
              : o.active && !n2.bridge.stable && !n2.cart.trip
                ? (r = 0)
                : !i &&
                  e.blocked >= 80 &&
                  (r = e.unlit
                    ? 6
                    : !n2.cart.trip && (t === 0 || (t === 2 && n2.tick < e.prompt))
                      ? 2
                      : 5)
  r !== t &&
    ((n2.prayer = r),
    c3(n2),
    (n2.replay = -100),
    (e.lastPrayer = n2.tick),
    (e.prompt = n2.tick + (r === 8 ? 360 : 320)),
    (e.guide = 0),
    r &&
      record(
        n2,
        'prayer',
        r === 3
          ? '举碗示干土与光'
          : r === 4
            ? '满瓶盖，空水碗'
            : r === 8
              ? '田畦与粮路一同求助'
              : r === 7
                ? '试门受阻'
                : r === 6
                  ? '举起熄灯'
                  : '比照车轮',
        { prayer: r },
      ))
  n2.prayer && n2.tick >= e.prompt && e.guide < 2 && !i && ((e.prompt = n2.tick + 540), e.guide++)
}
function ER(n2) {
  let e = n2.runtime,
    t = n2.tick,
    i = n2.people.child,
    r = e.ritual,
    o = claimed(n2, 'child'),
    s = $r(n2)
  if (t < 100 && !r.stopped) {
    let a = { x: sc.child.x, z: sc.child.z - 0.04 * Math.min(t - 1, 60) }
    ;(o || s || n2.eaten >= 6 || Qe(i, a) > ct) && (r.stopped = true)
  }
  if (!o) {
    if (n2.eaten >= 6) {
      let a = t - e.meal < 64
      act(n2, 'child', a ? 'eat' : 'idle', a ? -Math.PI / 2 : Ge(i, n2.cart))
      return
    }
    if (s || n2.prayer !== 1) {
      act(n2, 'child', 'idle')
      return
    }
    if (t < 100 && !r.stopped) {
      t <= 60 && walkTo(n2, 'child', AR, 'dish', 0.04)
      t >= 60 && act(n2, 'child', 'tap', -Math.PI / 2)
      t === 93 && !r.placed && ((r.placed = true), record(n2, 'emptyDish', '把空碟轻轻放在祭坛上'))
      return
    }
    r.placed && (t < 224 || (n2.replay >= 183 && t - n2.replay < 100))
      ? act(n2, 'child', 'dish', -Math.PI / 2)
      : e.guessed + 48 > t
        ? act(n2, 'child', 'hungry', -Math.PI / 2)
        : (t >= 400 && t < 470) || (e.guide === 2 && t > e.prompt - 500)
          ? act(n2, 'child', 'point', Ge(i, locations.box))
          : act(n2, 'child', r.stopped && !r.placed ? 'hungry' : 'dish', -Math.PI / 2)
  }
}
function village(n2) {
  let e = n2.runtime
  SR(n2)
  n2.tick - e.lastResult === 20 &&
    n2.tick - e.guessed >= 160 &&
    (e.obstructed || e.unlit) &&
    (e.guessed = n2.tick)
  TR(n2)
  Q5(n2, ER)
}
function inspectRoad(n2, e, t) {
  let i = n2.runtime,
    r = n2.water,
    o = i.closed
  ;(r.danger || t) &&
    (i.closed ||
      ((i.drained = false),
      (i.floodTrip = n2.cart.trip + (i.phase === 'idle' ? 1 : 0)),
      record(n2, 'closeRoad', '低桥水线在涨，暂停通行', { level: r.flood })),
    e - r.flood > 32 && (r.heat > 40 || r.flood > 0 || e > 32) && (i.drained = true),
    (t || r.flooded) && (i.inspection = 80),
    (i.closed = true))
  !r.danger &&
    !r.flooded &&
    (i.inspection > 0 &&
      (!t && !r.rising && n2.bridge.stable && !$r(n2) && i.inspection--,
      i.inspection === 0 &&
        record(n2, 'rechecked', '检查支点并试走，重新开放低桥', { drained: i.drained })),
    (i.closed = i.inspection > 0))
  o && !i.closed && !i.inspection && !CR(n2) && record(n2, 'clearRoad', '水线不再上涨，通路恢复')
}
function CR(n2) {
  return n2.log.at(-1)?.kind === 'rechecked'
}
function waitAtFlood(n2) {
  let e = n2.runtime,
    t = n2.cart
  if (
    !e.closed ||
    e.hand ||
    e.phase === 'load' ||
    e.phase === 'unload' ||
    (e.phase === 'idle' && !n2.bridge.stable)
  )
    return false
  let i = xi(n2, t.distance, yr(n2)),
    r =
      (e.phase === 'out' && t.distance >= e.route.exit + yr(n2) - ct) ||
      (e.phase === 'back' && t.distance <= e.route.entry - yr(n2) + ct)
  if (!i && r) return false
  if (((e.obstructed = true), i)) {
    let o = Xu(n2, t.distance, yr(n2), e.phase === 'back'),
      s = Math.min(rc(n2), Math.abs(t.distance - o))
    t.distance += Math.sign(o - t.distance) * s
    t.moved += s
    ts(n2, oc(n2))
    n2.wait = '带原粮车撤到安全岸'
  } else
    ((n2.wait = n2.water.danger ? '桥头水涨，停稳护粮' : '工匠检查并试走'),
      act(n2, t.driver, 'point', Ge(n2.people[t.driver], _n)))
  return true
}
function RR(n2) {
  for (let e of h_) {
    let t = n2.night[e]
    t.start >= 0 ||
      !(e === 'granary' ? n2.runtime.farm.independent : n2.runtime.cartIndependent) ||
      ((t.start = n2.tick),
      record(n2, 'plan', e === 'granary' ? '独立收成，议定粮仓' : '独立送达，议定驿站', { site: e }))
  }
}
function IR(n2) {
  let e = n2.night,
    t = n2.runtime,
    i = e.granary,
    r = i.progress,
    o = t.town.sites.granary,
    s = n2.cart.driver === 'farmer' ? 'driver' : 'farmer'
  if (claimed(n2, s)) return
  reserve(n2, s, 'granaryTrial')
  let a = d_(n2, 'granary'),
    c = { x: i.pose.x + 0.95, z: i.pose.z }
  if ((walkTo(n2, 'artisan', a) && act(n2, 'artisan', 'inspect', Ge(a, i.pose)), r < 160)) {
    walkTo(n2, s, Lt) && act(n2, s, 'inspect', Ge(Lt, c))
    ++i.progress === 160 && record(n2, 'granaryTrial', '宽檐帽背粮袋试门', { site: 'granary' })
    return
  }
  let l = r - 160
  if (!o.sack) {
    if (!t.town.food.length) return
    o.sack = t.town.food.shift()
    n2.stock = t.town.food.length
    record(n2, 'sackOut', '取出试门用的粮袋', { meal: o.sack })
  }
  let u = l < 20 ? Lt : l < 80 ? Xn(Lt, c, (l - 19) / 60) : l < 140 ? c : Xn(c, Lt, (l - 139) / 60)
  if (Gu(n2, { ...u, angle: Ge(Lt, c) })) {
    i.blocked = true
    act(n2, s, 'point', Ge(n2.people[s], i.pose))
    return
  }
  Object.assign(n2.people[s], nn(u))
  act(n2, s, 'carry', l < 110 ? Ge(Lt, c) : Ge(c, Lt))
  i.blocked = false
  ++i.progress === 360 &&
    (t.town.food.unshift(o.sack),
    (n2.stock = t.town.food.length),
    record(n2, 'sackBack', '试门通过，原袋归还', { meal: o.sack }),
    (o.sack = null),
    act(n2, s, 'thanks', Ge(Lt, a)))
}
function LR(n2, e) {
  let t = n2.night[e],
    i = n2.runtime.town.sites[e]
  if (t.materials >= 4) return
  let r = PR(e)
  if (!i.porter) {
    let a = ['braids', 'bun', 'farmer', 'driver']
    i.porter =
      a.find(
        (c) =>
          !claimed(n2, c) &&
          c !== n2.cart.driver &&
          (c !== 'braids' || (!n2.runtime.giftInHand && !n2.gifts.length)) &&
          !(e === 'granary' && c === 'farmer' && t.progress < 360),
      ) ?? null
  }
  let o = i.porter
  if (!o || claimed(n2, o)) return
  if ((reserve(n2, o, 'materials'), !i.journey && Qe(n2.people[o], r) > 1e-3)) {
    walkTo(n2, o, r)
    return
  }
  if (t.progress < 360) {
    act(n2, o, 'idle', Ge(r, t.pose))
    return
  }
  let s = i.journey
  s < 80
    ? walkTo(n2, o, Sd)
    : s < 110
      ? act(n2, o, 'timber', Ge(Sd, r))
      : s < 210
        ? walkTo(n2, o, r, 'timber', 0.06)
        : act(n2, o, 'timber', Ge(r, t.pose))
  ++i.journey === 240 &&
    (t.materials++,
    (i.journey = 0),
    record(n2, 'materials', '送到一捆木料', { site: e, bundle: t.materials, porter: o }),
    t.materials === 4 && (act(n2, o, 'idle', Ge(r, t.pose)), (i.porter = null)))
}
function zR(n2, e) {
  let t = n2.night,
    i = t[e],
    r = n2.runtime.town.sites[e],
    o = i.progress,
    s = d_(n2, e)
  if (!walkTo(n2, 'artisan', s)) return
  if (Gu(n2, { ...i.pose, angle: i.pose.angle })) {
    i.blocked = true
    r.inspect = 40
    act(n2, 'artisan', 'point', Ge(s, i.pose))
    return
  }
  if (r.inspect > 0) {
    r.inspect--
    act(n2, 'artisan', 'inspect', Ge(s, i.pose))
    return
  }
  if (((i.blocked = false), [600, 900, 1200, 1500].filter((l) => o >= l).length > i.materials)) {
    act(n2, 'artisan', 'point', Ge(s, Sd))
    return
  }
  act(n2, 'artisan', o < 600 || o >= 1700 ? 'inspect' : 'hammer', Ge(s, i.pose))
  ++i.progress === 1800 &&
    ((i.done = n2.tick),
    (n2.runtime.illuminated = null),
    record(n2, 'built', e === 'granary' ? '粮仓完工' : '驿站完工', { site: e, materials: i.materials }),
    t.invited < 0 &&
      ((t.invited = n2.tick),
      act(n2, 'artisan', 'invite', Ge(s, locations.lamp)),
      record(n2, 'invite', '第一座设施完工，挂起月亮信', { site: e })))
}
function construct(n2) {
  RR(n2)
  let e = n2.night,
    t = n2.runtime,
    i = t.town,
    r = h_
      .filter((c) => e[c].start >= 0 && e[c].start < n2.tick && e[c].done < 0)
      .sort((c, l) => Number(e[c].blocked) - Number(e[l].blocked) || e[c].start - e[l].start)
  if (!r.length) {
    i.builder = null
    e.invited >= 0 &&
      n2.on &&
      n2.tick - e.invited < 60 &&
      !claimed(n2, 'artisan') &&
      (reserve(n2, 'artisan', 'invite'),
      act(n2, 'artisan', 'invite', Ge(n2.people.artisan, locations.lamp)))
    return
  }
  let o = (i.builder = r[0]),
    s = e[o],
    a = i.sites[o]
  claimed(n2, 'artisan') ||
    (reserve(n2, 'artisan', 'construct'),
    LR(n2, o),
    s.progress < 360
      ? o === 'granary'
        ? IR(n2)
        : (reserve(n2, n2.cart.driver, 'stationTrial'),
          B5(n2),
          (s.progress = t.stationSteps),
          (s.blocked = n2.station === 'blocked'))
      : zR(n2, o),
    (a.stopped = s.blocked ? a.stopped + 1 : 0),
    a.stopped === 1 &&
      record(n2, 'siteBlocked', '门口受阻，保留原工程', { site: o, progress: s.progress }),
    s.done >= 0 && (i.builder = null))
}
function returnHelper(n2) {
  let e = n2.runtime,
    t = e.town,
    i = n2.cart.driver === 'bun' ? 'driver' : 'bun'
  if (
    e.relay !== 600 ||
    !e.cartIndependent ||
    claimed(n2, i) ||
    (t.bunReturn < 0 && (t.bunReturn = i === 'driver' ? Math.max(0, qn(n2.people[i]).x) : 16.8),
    t.bunReturn === 0)
  )
    return
  if ((reserve(n2, i, 'return'), t.bunBank !== null)) {
    let o = t.bunBank - t.bunReturn
    t.bunReturn += Math.sign(o) * Math.min(0.075, Math.abs(o))
    walkTo(n2, i, yi(e.route, t.bunReturn)) &&
      Math.abs(t.bunBank - t.bunReturn) < 1e-8 &&
      (t.bunBank = null)
    return
  }
  if ((!n2.bridge.foot || e.closed || n2.pending) && t.bunReturn >= e.route.entry) {
    act(n2, i, 'point', Tt + Math.PI)
    return
  }
  let r = 1.05
  if (walkTo(n2, i, yi(e.route, Math.max(r, t.bunReturn)))) {
    if (t.bunReturn <= r) {
      t.bunReturn = 0
      act(n2, i, 'idle', Ge(n2.people[i], locations.village))
      return
    }
    t.bunReturn = Math.max(0, t.bunReturn - 0.075)
    t.bunReturn === 0 && act(n2, i, 'idle', -Math.PI / 2)
  }
}
function g_(n2, e) {
  let { cart: t, runtime: i } = n2
  if (
    i.mode !== 'cart' ||
    i.hand ||
    !['out', 'load', 'back'].includes(i.phase) ||
    i.route.length - t.distance > 3.5
  )
    return false
  let r = n2.people[t.driver].motion
  if (r !== 'push' && r !== 'load' && r !== 'shade') return false
  let o = e.angle - (i.phase === 'back' ? Math.PI : 0),
    s = Math.cos(o),
    a = Math.sin(o),
    c = Math.max(0, (13.5 - e.x) * s + (7.9 - e.z) * a),
    l = 0.23 * (1 - l3(0, 1.5, c)),
    u = i.phase === 'back' ? l3(0.59, 2.91, c) : 0,
    f = (0.275 - 0.34 * l3(0.35, 0.585, u)) * Math.sin(u * Math.PI)
  e.x -= l * s + f * a
  e.z += f * s - l * a
  e.angle = o - Math.PI * u
  return true
}
function y_(n2) {
  let e = new ClayBuilder(),
    t = new ClayBuilder(),
    i = new ClayBuilder(),
    r = n2 === 'artisan' ? 14602427 : n2 === 'bun' ? 4534572 : DR
  e.ball(r, -0.048, 0.025, 0, 0.238, 0.241, 0.282)
  e.ball(uf, 0.039, -0.01, 0, 0.223, 0.226, 0.259)
  for (let c of Fs) {
    e.ball(uf, 5e-3, -0.025, c * 0.247, 0.055, 0.061, 0.042)
    t.ball(3219232, 0.245, 8e-3, c * 0.098, 0.024, 0.048, 0.026)
    n2 === 'child' && t.ball(16774872, 0.267, 0.025, c * 0.098 - 5e-3, 8e-3, 0.012, 0.01)
    let l = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0.257, 6e-3, c * 0.064),
      new THREE.Vector3(0.249, -0.014, c * 0.098),
      new THREE.Vector3(0.233, 6e-3, c * 0.132),
    )
    i.add(new THREE.TubeGeometry(l, 7, 9e-3, 7), 4531229)
    for (let u of [l.v0, l.v2]) i.ball(4531229, u.x, u.y, u.z, 9e-3)
    e.ball(15897969, 0.204, -0.053, c * 0.158, 0.018, 0.021, 0.036)
    e.ball(r, 0.092, 0.11, c * 0.194, 0.088, 0.113, 0.055)
  }
  switch ((e.ball(10307124, 0.252, -0.074, 0, 0.012, 0.015, 0.031), n2)) {
    case 'child':
      for (let c = -1; c <= 1; c++) e.ball(r, 0.194, 0.144, 0.106 * c, 0.052, 0.062, 0.078)
      ;(e.ball(x_, -0.04, 0.212, -0.018, 0.293, 0.167, 0.302),
        e.ball(16760632, -6e-3, 0.152, 0, 0.318, 0.075, 0.334),
        e.ball(x_, -0.092, 0.25, -0.211, 0.159, 0.113, 0.162),
        e.ball(16761925, -0.102, 0.146, -0.337, 0.09))
      break
    case 'farmer':
      ;(e.ball(14857835, -0.055, 0.229, 0, 0.259, 0.155, 0.285),
        e.cylinder(7241788, -0.055, 0.21, 0, 0.294, 0.295, 0.072),
        e.ball(16174720, -0.044, 0.158, 0, 0.375, 0.05, 0.43))
      break
    case 'driver':
      ;(e.ball(12862770, -0.028, 0.144, 0, 0.289, 0.177, 0.304),
        e.ball(15290678, -5e-3, 0.117, 0, 0.308, 0.067, 0.326),
        e.ball(14958894, 0.018, 0.17, 0.286, 0.094),
        e.ball(14236456, -0.066, 0.207, 0.344, 0.146, 0.05, 0.072),
        e.ball(16274994, 0.05, 0.248, 0.338, 0.052, 0.09, 0.063))
      break
    case 'artisan':
      for (let c = -1; c <= 1; c++)
        (e.ball(15981232, 0.209, -0.161 + Math.abs(c) * 0.038, c * 0.12, 0.098, 0.123, 0.107),
          e.ball(r, 0.067, 0.198, c * 0.151, 0.137, 0.102, 0.107))
      e.ball(uf, 0.266, -0.053, 0, 0.047, 0.041, 0.05)
      break
    case 'braids':
      for (let c of Fs) {
        e.ball(r, 0.125, 0.162, c * 0.104, 0.126, 0.087, 0.116)
        for (let l = 0; l < 3; l++)
          e.ball(r, -0.077 + 0.015 * l, -0.048 * l, c * (0.247 + 0.043 * l), 0.079 - l * 7e-3)
        e.ball(15574090, -0.036, -0.099, c * 0.385, 0.044)
        e.ball(r, -0.027, -0.064, c * 0.431, 0.047, 0.056, 0.049)
      }
      break
    case 'bun':
      ;(e.ball(r, -0.018, 0.149, 0, 0.24, 0.122, 0.254),
        e.ball(9354949, -0.087, 0.247, 0, 0.145, 0.049, 0.146),
        e.ball(r, -0.085, 0.363, 0, 0.153, 0.145, 0.16))
  }
  let o = e.mesh('Head', ln),
    s = t.mesh('Eyes', ln, false),
    a = i.mesh('Closed eyes', ln, false)
  o.add(s, a)
  a.visible = false
  return Object.assign(o, {
    close(c) {
      ;((s.visible = c < 0.83), (s.scale.y = 1 - 0.92 * c), (a.visible = !s.visible))
    },
  })
}
export { construct, eventProgress, g_, gratitude, inspectRoad, returnHelper, village, waitAtFlood, y_ }
