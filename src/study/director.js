// Opening sequence, journal UI, portraits and cutscenes.
import * as THREE from 'three'
import {
  A1,
  CarvingVisit,
  E1,
  Is,
  Ju,
  Qu,
  Sd,
  T1,
  Vv,
  _1,
  al,
  bindWishLeaf,
  cc,
  cl,
  eo,
  fieldCenters,
  hl,
  ki,
  lP,
  locations,
  returnToVillage,
  sharedGrace,
} from './study.js'
import { S1, ad, jg, m4, p4, qg, sd, y4 } from './room.js'
import { Bu, Pg } from './economy.js'
import { Lv } from './keepsakes.js'
import { keepsakeLens } from './table.js'

function M4(n2) {
  return (
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="' +
    {
      child: '#6b883c',
      braids: '#6aafb9',
      farmer: '#598950',
      driver: '#445b9f',
      bun: '#974661',
      artisan: '#925331',
    }[n2] +
    '" d="M9 50Q10 34 24 34Q38 34 39 50"/><circle fill="' +
    (n2 === 'artisan' ? '#c5a58a' : '#542319') +
    '" cx="24" cy="24" r="16"/><g fill="#ffc284"><ellipse cx="24" cy="27" rx="14" ry="12"/><circle cx="10" cy="28" r="3.3"/><circle cx="38" cy="28" r="3.3"/></g><g fill="#402019"><ellipse cx="18" cy="27" rx="1.6" ry="2.5"/><ellipse cx="30" cy="27" rx="1.6" ry="2.5"/></g><path d="M22 32Q24 34 26 32" fill="none" stroke="#87391a" stroke-width="1.5" stroke-linecap="round"/>' +
    lP[n2] +
    '</svg>'
  )
}
function Kg(n2) {
  if (S1(n2) && n2.prayer === 1) return ['第一块饼干', '她会把这一块分给谁呢？']
  let e = n2.runtime.closed || (n2.hazard.joint && !n2.hazard.roadResolved)
  return [
    null,
    n2.runtime.ritual.placed
      ? ['第一只空碟', '蓝边小碟空空的。孩子盼着大家能分到一口吃的。']
      : ['小小的脚步', '孩子两手捧着一只空碟。'],
    ['一颗种子', '祭坛上放着嫩芽。运粮的小车还没能走完第一趟。'],
    ['垂头的嫩芽', '土块和水滴摆在一起。田里的小苗还在等。'],
    ['空着的碗', '碗口朝向你，村里取水的路出了岔子。'],
    e
      ? ['湿漉漉的粮袋', '袋底留了一道水印。运粮的车还过不去。']
      : ['停下的车轮', '车轮摆上了祭坛。车夫在等一条能走稳的路。'],
    ['看不清的路', '车轮停了下来，祭坛上多了一盏没点亮的灯。'],
    ['门前的难处', '村民们试了好一会儿，还是没能顺利通过新门。'],
    ['同一场雨', '一边是蔫了的苗，一边是湿了的粮。两样东西摆在一起。'],
  ][n2.prayer]
}
function uP(n2) {
  let e = [...n2.night.plates, n2.night.gift].filter(Boolean),
    t = e.some((r) => r.source === 'plot'),
    i = e.some((r) => r.source === 'trip')
  return [
    '给你的那一份',
    t && i
      ? '麦穗从田里来，饼干从桥那头来。最靠近你的一份，盛在最初那只小碟里。'
      : t
        ? '这一次，小碟里盛着他们亲手种出来的收成。'
        : '小车来来回回，终于运够了这一桌。那只空碟盛着留给你的第七份。',
  ]
}
function fP(n2) {
  if (A1(n2)) return ['岸边的呼声', '有人还在水边，正等着伙伴接应。']
  if (n2.night.taken >= 0) return uP(n2)
  if (n2.night.served >= 0) return Qu.feast
  if (n2.night.setup > 0) return ['长桌摆开了', '村民把攒下来的粮食，一份一份端往桌边。']
  if (n2.night.invited >= 0) return Qu.invite
  if (n2.prayer) return Kg(n2)
  for (let e = n2.log.length - 1; e >= 0; e--) {
    let t = n2.log[e]
    if (t.kind === 'collect' && t.served === 6)
      return ['六个人的第一餐', '分完这一餐，他们又开始忙自己的事情了。']
    if (Qu[t.kind] && t.kind !== 'emptyDish') return Qu[t.kind]
  }
  return ['村里的日常', '从这里，可以挨个儿跟着他们走一走。']
}
function carvingPrint(n2) {
  const i = '#f9bd4e',
    r = '#fff1cb'
  let c =
    '<svg viewBox="0 0 352 168" aria-hidden="true"><rect x="9" y="8" width="334" height="152" rx="21" fill="#813e28"/><rect x="17" y="16" width="318" height="136" rx="15" fill="' +
    (n2 ? '#21565e' : '#172c4a') +
    '" stroke="#ffbc59" stroke-width="4"/>'
  function o(e, t, f) {
    c +=
      '<path d="' +
      e +
      '" fill="none" stroke="' +
      t +
      '" stroke-width="' +
      f +
      '" stroke-linecap="round"/>'
  }
  function M(e, t) {
    c += '<path d="' + e + '" fill="' + t + '"/>'
  }
  function l(e, t, f, a, d) {
    c += '<ellipse cx="' + e + '" cy="' + t + '" rx="' + f + '" ry="' + a + '" fill="' + d + '"/>'
  }
  M('M19 115Q70 92 126 113T238 110T333 101V134Q333 150 317 150H34Q19 150 19 134Z', '#33756a')
  for (let e of [30, 322]) for (let t of [30, 137]) l(e, t, 4, 4, i)
  for (let [e, t] of [
    [56, 51],
    [134, 55],
    [212, 45],
    [275, 33],
    [150, 118],
  ])
    M('M' + e + ' ' + t + 'l-2 -7 -2 7 -7 2 7 2 2 8 2 -8 7 -2Z', r)
  if (
    (l(92, 51, 13, 13, i),
    o('M68 58H116M78 64H107', r, 3),
    l(91, 76, 38, 9, r),
    l(91, 76, 31, 6, '#297aa0'),
    l(91, 76, 23, 3, r),
    l(91, 113, 20, 16, '#ffb966'),
    o('M75 110L70 99M85 110L82 94M95 110V93M105 110L109 98M104 117L119 110', '#ffb966', 8),
    o('M79 130H103', i, 7),
    n2)
  ) {
    M('M143 48L181 63L194 76L181 100L145 86Z', r)
    o('M147 60L180 74M145 75L176 87', '#2076a5', 7)
    M('M201 80Q178 110 202 110Q219 110 201 80Z', '#71e1e5')
    for (let e of [235, 261, 287]) {
      let t = e === 261 ? 53 : 69
      o('M' + e + ' 128V' + t + 'M' + e + ' 118l-10 -13M' + e + ' 118l10 -12', '#b9da74', 5)
      for (let f = 0; f < 3; f++) l(e + (f % 2 ? 5 : -4), t + 10 * f, 6, 9, f === 0 ? r : i)
    }
  } else {
    o('M165 33V54', i, 6)
    l(165, 76, 10, 12, i)
    M('M134 73L153 46H177L197 73Z', '#b1dacc')
    o('M128 137Q251 122 272 96', i, 5)
    for (let e = 0; e < 3; e++) {
      const t = 221 + 33 * e,
        f = 97 - e * 12
      o('M' + t + ' ' + f + 'v24', '#db8c3f', 4)
      l(t, f, 10, 12, r)
      M('M' + (t - 15) + ' ' + (f - 6) + 'l15 -18 15 18Z', '#ee7544')
    }
  }
  return c + '</svg>'
}
function villageWoodcut(l) {
  if (l === 'dropCarving' || l === 'lightCarving') return carvingPrint(l === 'dropCarving')
  const Q = ['inn', 'night', 'lamp', 'gift', 'loaf'].includes(l),
    p = ['night', 'lamp', 'bridge'].includes(l),
    H = '#d75730',
    L = '#9c4029',
    M = '#fff0be',
    d = '#ffbf44',
    u = '#78b08b',
    c = '#27675a',
    x = Q ? '#173947' : '#234e44',
    Z = (e, f) => '<' + e + ' ' + f + '/>',
    a = (e, f, o = '') => Z('path', 'd="' + e + '" fill="' + f + '" ' + o),
    r = (e, f, o, h, b) =>
      Z('ellipse', 'cx="' + e + '" cy="' + f + '" rx="' + o + '" ry="' + h + '" fill="' + b + '"'),
    i = (e, f, o, h) => r(e, f, o, o, h),
    n2 = (e, f, o = 2) =>
      a(e, 'none', 'stroke="' + f + '" stroke-width="' + o + '" stroke-linecap="round"'),
    g = (e, f, o, h = 0, b = 1) =>
      '<g transform="translate(' + e + ' ' + f + ') rotate(' + h + ') scale(' + b + ')">' + o + '</g>',
    s = (e, f, o, h = M) => g(e, f, a('M0 -9Q0 0 7 0Q0 0 0 9Q0 0 -7 0Q0 0 0 -9', h), 0, o / 9)
  let t =
    '<defs><clipPath id="hillplate"><path d="M7 135C11 68 73 7 176 7S339 67 345 135Q176 184 7 135"/></clipPath><linearGradient id="wash" x2="0" y2="1"><stop stop-color="' +
    (Q ? '#173955' : '#55afa8') +
    '"/><stop offset="1" stop-color="' +
    (Q ? '#6fa59b' : '#ffe5aa') +
    '"/></linearGradient></defs><g clip-path="url(#hillplate)">' +
    a('M0 0H355V171H0Z', 'url(#wash)') +
    i(241, 49, 21, M)
  t += Q
    ? i(250, 42, 18, '#27516a') +
      s(106, 54, 6) +
      s(142, 29, 4) +
      s(180, 46, 7) +
      s(270, 57, 6) +
      s(123, 64, 3)
    : n2('M53 60h57m-39 -7h26m157 12h44m-32 -7h11', M, 4)
  t +=
    a('M0 103Q61 64 127 85T235 78T360 94V180H0', Q ? '#306068' : '#9fb365') +
    a('M0 128Q87 65 217 112Q278 88 360 109V175H0', Q ? '#265559' : '#78a05a')
  function V(e, f, o) {
    t += g(
      e,
      f,
      n2('M0 3v-29', '#794731', 5) +
        a('M-21 -19Q-15 -70 0 -65Q15 -64 21 -19Q0 -8 -21 -19', Q ? '#193e43' : c) +
        a('M-16 -36Q0 -96 16 -36Q-2 -29 -16 -36', Q ? '#2a5755' : '#749953'),
      0,
      o,
    )
  }
  V(59, 122, 0.83)
  V(85, 109, 0.57)
  V(302, 118, 0.79)
  V(282, 125, 0.44)
  function m(e, f, o) {
    t += g(
      e,
      f,
      n2('M0 0v-45', '#673825', 5) +
        i(0, -44, 25, '#ffce531a') +
        i(0, -44, 17, '#ffce5333') +
        a('M-9 -55H9L7 -35H-7Z', d) +
        a('M-12 -54L0 -66L12 -54ZM-9 -37H9V-33H-9', H) +
        r(0, -46, 4, 6, M),
      0,
      o,
    )
  }
  const k = (e, f, o, h, b) => {
    let w = n2('M0 0V-52', '#d67d2c', 3)
    for (let v = 0; v < 4; v++)
      for (let j of [-1, 1]) w += g(j * 4, -32 - v * 9, r(0, 0, 4, 8, b), 32 * j)
    t += g(e, f, w + r(0, -69, 4, 9, b), o, h)
  }
  if (p) {
    t += a('M71 159L158 108H217L298 161', Q ? '#2d8589' : '#4aaea9')
    for (let e = 0; e < 5; e++)
      t += n2('M' + (138 + ((e * 43) % 88)) + ' ' + (118 + 8 * e) + 'h' + (9 + e * 2), u)
    t +=
      a('M53 109Q179 64 299 109V134Q243 115 224 114Q174 79 129 114L53 134Z', L) +
      a('M55 109Q176 61 297 109V120Q178 76 55 120', d)
    for (let e = 0; e < 9; e++)
      t += n2('M' + (83 + 23 * e) + ' ' + (84 - 16 * Math.sin(e * 0.3927)) + 'v30', '#814629', 5)
    if (
      ((t += n2('M76 85Q173 47 275 85', '#9b5233', 6) + n2('M76 83Q173 45 275 83', '#ffc371', 2)),
      l === 'bridge'
        ? (t += a('M239 18L268 45L180 101L83 98Z', '#fff8b765'))
        : (m(120, 90, 0.77), m(238, 92, 0.77), l === 'night' && m(280, 107, 0.49)),
      l !== 'lamp')
    ) {
      t +=
        r(170, 61, 13, 14, '#df9d5f') +
        r(191, 61, 12, 14, M) +
        a('M147 58H209L205 77H154Z', H) +
        n2('M151 62h53', d, 3)
      for (let e of [162, 195]) t += i(e, 78, 10, '#583333') + i(e, 78, 5, d)
    } else t += s(172, 81, 7)
  } else if (['home', 'inn', 'barn'].includes(l))
    if (
      ((t += a('M181 109Q241 115 178 132L120 163H201Q283 112 181 107', Q ? '#90b697' : '#f6cf7e')),
      (t +=
        a('M127 70H235V110H127Z', Q ? '#bb6642' : '#e7a960') +
        a('M127 70L160 35L193 70V110H127Z', M) +
        a('M159 35H213L246 72H189Z', L) +
        n2('M122 72L160 33L194 72', H, 10) +
        i(160, 68, 8, '#7e452f') +
        i(160, 68, 5, d) +
        a('M148 110V90A12 12 0 0 1 172 90V110Z', '#794329') +
        i(166, 96, 1.9, d) +
        a('M206 93V84A7 7 0 0 1 220 84V93Z', M)),
      l === 'inn')
    )
      m(115, 118, 1.06)
    else if (l === 'barn') for (const e of [-1, 0, 1]) k(109 + e * 5, 128, 22 * e, 0.85, d)
    else t += n2('M188 35V15', '#915124', 2) + a('M188 16L215 22L188 28Z', H)
  else if (['water', 'meal', 'plate', 'gift', 'loaf'].includes(l))
    if (
      ((t +=
        r(176, 132, 90, 8, c) +
        a('M100 94Q116 147 223 129L252 94', M) +
        r(176, 95, 76, 19, '#27818b') +
        r(176, 95, 68, 14, l === 'water' ? '#76d1d1' : M) +
        n2('M132 120Q174 136 220 120', '#428487', 3)),
      l === 'water' &&
        (t +=
          a('M176 27Q140 77 176 81Q212 78 176 27', '#2d98a7') +
          r(170, 64, 4, 8, M) +
          n2('M139 91h22m15 8h19', M)),
      l === 'meal' || l === 'gift')
    )
      ((t += g(
        176,
        78,
        a('M-28 -25H28Q34 -25 34 -16V19Q32 26 25 26H-28Q-36 25 -36 15V-19Q-36 -25 -28 -25', '#bd6231') +
          a(
            'M-26 -27H27Q35 -27 35 -20V13Q35 19 27 19H-27Q-34 19 -34 11V-20Q-34 -27 -26 -27',
            '#ffbc53',
          ) +
          [...Array(8)]
            .map((e, f) => i(-19 + (f % 4) * 13, -12 + Math.floor(f / 4) * 16, 2.7, '#cb7130'))
            .join(''),
        -14,
      )),
        l === 'gift' && (t += s(119, 70, 13) + s(225, 49, 8)))
    else if (l === 'loaf') {
      t += r(176, 82, 41, 20, L) + r(176, 78, 40, 20, d)
      for (let e = -1; e < 2; e++) t += n2('M' + (171 + 15 * e) + ' 64q0 9 9 13', M, 5)
      t += s(119, 70, 13) + s(225, 49, 8)
    } else l === 'plate' && (t += s(172, 69, 10) + s(198, 57, 6))
  else if (((t += a('M45 152Q177 55 312 151', l === 'sprout' ? '#865333' : '#d2883a')), l === 'sprout'))
    t +=
      n2('M175 124L178 71', c, 7) +
      a('M177 89Q120 98 120 50Q169 44 177 89M175 78Q176 31 232 35Q229 76 175 78', c) +
      a('M177 86L128 58Q172 52 177 86M179 73Q186 38 224 40', u) +
      r(176, 126, 33, 7, '#683624')
  else {
    for (let e = -2; e <= 2; e++)
      k(176 + e * 5, 129, e * 14, 1.32 - 0.13 * Math.abs(e), e % 2 ? d : '#ffe68b')
    t += n2('M161 113h31', H, 8) + i(176, 114, 6, L)
    l === 'grain' && (t += s(118, 66, 13) + s(235, 71, 8))
  }
  for (let e of [-1, 1]) {
    t += r(176 + 141 * e, 159, 86, 39, x)
    for (let f = 0; f < 3; f++) {
      const o = 176 + e * (98 + f * 20)
      t +=
        n2('M' + o + ' 150l' + e * 5 + ' -15', u, 3) +
        i(o + e * 5, 133 - f * 3, f === 1 ? 5 : 3, f === 1 ? d : M)
    }
  }
  return '<svg aria-hidden="true" viewBox="0 0 352 168">' + t + '</g></svg>'
}
function smallHistory(r) {
  const t = [],
    i = /* @__PURE__ */ new Set()
  function e(a, n2, o, s, d, g) {
    i.has(a) || (i.add(a), t.push({ key: a, title: n2, story: o, picture: s, lens: d, label: g }))
  }
  e(
    'book',
    '一本小小的书',
    '蓝皮书上住着一个纸做的村庄。风一吹，连书里的风车也转了起来。',
    'home',
    'book',
    '去看立体书',
  )
  for (const a of r.log)
    switch (a.kind) {
      case 'emptyDish':
        e(
          'dish',
          '蓝边小碟',
          '黄帽子把碟子放到了祭坛上。这一回，他把六个人的愿望都带来了。',
          'plate',
          'dish',
          '去看小碟',
        )
        break
      case 'collect':
        a.served === 6 &&
          e(
            'meal',
            '六个人的第一餐',
            '双辫子把食物带回来了。这一块，正好够六个人分。',
            'meal',
            'dish',
            '去看小碟',
          )
        break
      case 'growing':
        e(
          'growing',
          '第一抹绿',
          '有一块地先醒了。沿着田埂望过去，土里冒出了绿油油的小脑袋。',
          'sprout',
          'plot',
          '去看麦田',
        )
        break
      case 'waterLearned':
        e(
          'water',
          '一碗水的路',
          '有人端着水碗，从水边一路走回田里。以后，这段路他们认得了。',
          'water',
          'plot',
          '去看麦田',
        )
        break
      case 'harvest':
        a.independent ||
          e(
            'harvest',
            '一起种的麦子',
            '这一茬麦子是你们一起种出来的。宽檐帽低头数了数，足足七份。',
            'wheat',
            'plot',
            '去看麦田',
          )
        break
      case 'deliver':
        a.borrowed &&
          e(
            'borrowed',
            '借来的一束光',
            '粮食运回来了。路上有一段太暗，他们借了你的光，才看清脚下的路。',
            'bridge',
            'road',
            '去看运粮路',
          )
        break
      case 'learned':
        e(
          'learned',
          '村灯亮了',
          '曾经看不清的那一段路，村民靠自己的灯走过去了。',
          'lamp',
          'road',
          '去看村灯',
        )
        break
      case 'farmIndependent':
        e(
          'farm',
          '自己种的七份麦子',
          '从取水到收割，这一回都是他们自己做的。麦子堆在一起，金灿灿的。',
          'grain',
          'plot',
          '去看麦田',
        )
        break
      case 'independent':
        e(
          'road',
          '这趟没借光',
          '从村口到对岸，再从对岸回家。来回一整趟，他们都没借你的光。',
          'night',
          'road',
          '去看运粮路',
        )
        break
      case 'built':
        a.site === 'granary'
          ? e(
              'granary',
              '粮仓有了屋顶',
              '木料一趟趟运了过来。最后一块铺上屋顶，麦子也有了自己的家。',
              'barn',
              'granary',
              '去看粮仓',
            )
          : a.site === 'station' &&
            e(
              'station',
              '路边的新驿站',
              '村民把驿站盖好了。以后从对岸回来，赶路的人也有了落脚的地方。',
              'inn',
              'station',
              '去看驿站',
            )
        break
      case 'feast':
        ;(r.night.story === 'water' &&
          e(
            'carving',
            '掌心里的麦田',
            '碟子下的掌心，刻的是你。沿着条纹杯洒出的水珠，找找麦穗在哪里亮起来。',
            'dropCarving',
            'carving',
            '去看木雕',
          ),
          r.night.story === 'lamp' &&
            e(
              'carving',
              '掌心里的灯路',
              '碟子下的掌心，刻的是你。一开始要借台灯的光。后来，村里的小灯一盏接一盏亮了。',
              'lightCarving',
              'carving',
              '去看木雕',
            ))
        break
      case 'take':
        e(
          'gift',
          '留给你的那一份',
          uP(r)[1],
          r.night.gift?.source === 'plot' ? 'loaf' : 'gift',
          'feast',
          '去看长桌',
        )
        break
    }
  return t.reverse()
}
function browseHistory(l, p, y, b) {
  const n2 = (t) => document.getElementById(t),
    i = smallHistory(l),
    o = n2('historyList'),
    h = n2('historyLive')
  if (((n2('turnTitle').textContent = i[0].title), (n2('turnCount').textContent = i.length + ' 页'), !p))
    return
  let s = 0
  function u(t, r = false) {
    s = t
    const e = i[t]
    n2('historyPicture').innerHTML = villageWoodcut(e.picture)
    n2('historyTitle').textContent = e.title
    n2('historyText').textContent = e.story
    n2('historyNo').textContent = '第 ' + (i.length - t) + ' 页'
    const f = e.key === 'book' && !b
    h.disabled = l.night.review >= 0 || A1(l) || f
    h.textContent = f
      ? '立体书被盖住了'
      : A1(l)
        ? '岸边有人等着帮忙'
        : l.night.review >= 0
          ? '稍后再来看'
          : e.label + '  ›'
    h.onclick = () => y('leaf:' + e.lens)
    for (const [d, g] of [...o.children].entries())
      (g.setAttribute('aria-pressed', String(d === t)), (g.tabIndex = d === t ? 0 : -1))
    const c = o.children[t]
    r && c.focus({ preventScroll: true })
    const a = c.offsetTop - o.scrollTop
    a < 0
      ? (o.scrollTop += a)
      : a + c.offsetHeight > o.clientHeight && (o.scrollTop += a + c.offsetHeight - o.clientHeight)
  }
  o.replaceChildren()
  i.forEach((t, r) => {
    const e = document.createElement('button')
    ;((e.className = 'quiet'),
      (e.dataset.leaf = t.key),
      (e.innerHTML =
        '<i>' +
        String(i.length - r).padStart(2, '0') +
        '</i><span>' +
        t.title +
        '</span><b aria-hidden="true">◆</b>'),
      (e.onclick = () => u(r)),
      o.append(e))
  })
  n2('memories').onkeydown = (t) => {
    if (t.altKey || t.metaKey || t.ctrlKey) return
    const r = {
      ArrowLeft: s - 1,
      ArrowUp: s - 1,
      ArrowRight: s + 1,
      ArrowDown: s + 1,
      Home: 0,
      End: i.length - 1,
    }[t.key]
    Number.isInteger(r) &&
      (t.preventDefault(), t.stopPropagation(), u(Math.max(0, Math.min(i.length - 1, r)), true))
  }
  u(0)
}
function pictureAtWork(P, l, x) {
  const T = x ? '#183d46' : '#225a4c',
    S = x ? '#365e53' : '#698846',
    u = '#ffba35',
    M = '#ffe28e',
    y = '#c04327',
    W = '#26877d',
    A = '#a4e0d9',
    d = '#863b21',
    p = '#fff1cb',
    L = '#592b21',
    g = (e, r) => '<' + e + ' ' + r + '/>',
    i = (e, r) => g('path', 'd="' + e + '" fill="' + r + '"'),
    f = (e, r, n2 = 3) =>
      g(
        'path',
        'd="' +
          e +
          '" fill="none" stroke="' +
          r +
          '" stroke-width="' +
          n2 +
          '" stroke-linecap="round" stroke-linejoin="round"',
      ),
    t = (e, r, n2, c) => g('circle', 'cx="' + e + '" cy="' + r + '" r="' + n2 + '" fill="' + c + '"'),
    o = (e, r, n2, c, h) =>
      g('ellipse', 'cx="' + e + '" cy="' + r + '" rx="' + n2 + '" ry="' + c + '" fill="' + h + '"'),
    s = (e, r, n2, c, h, H) =>
      g(
        'rect',
        'x="' +
          e +
          '" y="' +
          r +
          '" width="' +
          n2 +
          '" height="' +
          c +
          '" rx="' +
          h +
          '" fill="' +
          H +
          '"',
      ),
    Q = (e, r, n2, c = 1, h = 0) =>
      '<g transform="translate(' + e + ' ' + r + ') rotate(' + h + ') scale(' + c + ')">' + n2 + '</g>',
    V = (e, r, n2, c = p) => Q(e, r, i('M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8', c), n2 / 8)
  function w(e, r, n2) {
    let c = ''
    for (let h = 0; h < 5; h++) c += Q(0, 0, o(0, -5, 3.1, 5, p), 1, 72 * h)
    return Q(e, r, c + t(0, 0, 3.9, u), n2)
  }
  function C(e, r, n2, c) {
    let h = f('M0 0V-69', '#a46b21', 2.4)
    for (const H of [-1, 1])
      for (let G = 0; G < 4; G++)
        h += Q(H * 4, -31 - 8 * G, o(0, 0, 3.1, 7.6, H === 1 ? M : u), 1, 36 * H)
    return Q(
      e,
      r,
      h + o(0, -65, 3.2, 8, u) + i('M0-3Q-24-11-22-27Q-9-21 0-3M0-11Q7-33 19-34Q17-14 0-11', S),
      n2,
      c,
    )
  }
  function Z(e, r, n2) {
    return Q(
      e,
      r,
      s(-2, -60, 5, 60, 2, d) +
        i('M0-82Q-18-75-24-20Q3-7 23-20Q18-71 0-82', T) +
        i('M0-82Q-17-76-24-20Q-6-16 0-82', S),
      n2,
    )
  }
  const B =
    '<defs><clipPath id="windowHills"><path d="M7 121Q35 27 122 9C214-12 303 28 329 121Q167 173 7 121"/></clipPath><linearGradient id="almanacSky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--sky-top)"/><stop offset="1" stop-color="var(--sky-base)"/></linearGradient></defs>'
  let m = s(0, 0, 336, 150, 0, 'url(#almanacSky)')
  m += x
    ? t(94, 51, 16, M) +
      t(100, 45, 15, '#334e5f') +
      V(76, 67, 5) +
      V(123, 29, 6) +
      V(260, 44, 5) +
      V(232, 27, 4)
    : t(99, 52, 18, '#fff0ac') + f('M54 65h46m-23-6h31m117-16h37m-14-6h18', p, 4)
  m +=
    i('M0 76Q57 57 112 75T220 73T343 82V160H0', 'var(--hill)') +
    i('M0 111Q70 92 155 99T336 87V160H0', 'var(--meadow)')
  m += Z(68, 111, 0.55) + Z(89, 116, 0.37) + Z(274, 105, 0.57) + Z(295, 110, 0.4)
  ;['wheel', 'cart', 'emptyCart', 'water', 'bowl', 'rescue'].includes(l)
    ? ((m +=
        i('M-1 103Q73 89 167 102T341 107V158H0', x ? '#296069' : '#48a6a2') +
        f('M20 109h35m11 9h28m161-8h36m-31 9h19', A, 3)),
      l !== 'bowl' &&
        l !== 'water' &&
        (m += Q(
          13,
          96,
          s(0, 0, 106, 10, 3, u) + s(12, 0, 91, 3, 1, M) + i('M0 0l-12 5 12 5', p),
          1,
          0.7,
        )))
    : ['grain', 'flowers', 'seed'].includes(l)
      ? (m += C(68, 126, 0.71, -18) + C(86, 118, 0.65, 8) + C(276, 123, 0.78, 11))
      : (m +=
          i('M46 108V86L69 69 93 86V108', p) +
          f('M42 88L69 66 96 88', y, 7) +
          s(61, 86, 14, 22, 7, d) +
          t(70, 96, 2, M))
  m +=
    i('M-5 116Q53 102 126 130L220 136Q280 98 342 119V160H-5', T) +
    w(50, 119, 0.6) +
    w(68, 125, 0.37) +
    w(273, 128, 0.59) +
    w(291, 116, 0.37)
  let b = {
      artisan: '#aa542f',
      bun: '#904766',
      farmer: '#5d8542',
      braids: '#428798',
      child: '#6b883c',
      driver: '#355278',
    }[P],
    q = M4(P)
      .replace(/^<svg[^>]*>/, '')
      .replace('</svg>', ''),
    k = Q(110, 14, q, 2.14)
  k += i('M119 154Q111 117 136 100Q159 90 180 99Q204 106 213 151Z', b)
  k += i('M141 99L149 97Q160 103 171 97L181 100L178 108Q164 124 145 109Z', p)
  k +=
    o(134, 80, 6, 3, '#f29970') + o(189, 80, 6, 3, '#f29970') + t(162, 122, 2.6, M) + t(162, 132, 2.6, M)
  let a = ''
  if (l === 'wind') {
    a = f('M0 20V-39', d, 5)
    for (let e = 0; e < 4; e++)
      a += Q(
        0,
        -35,
        i('M0 0L-4-27L18-20Q18-5 0 0', [y, u, W, p][e]) + i('M0 0L-4-27L8-13', e % 2 ? M : '#f68446'),
        1,
        e * 90,
      )
    a += t(0, -35, 6, d) + t(0, -35, 3, M)
  } else if (l === 'hammer')
    a =
      f('M0 19V-40', d, 10) +
      f('M-2 16V-29', '#cd7946', 4) +
      s(-25, -53, 53, 23, 5, L) +
      s(-25, -54, 53, 19, 4, '#c77941') +
      s(-25, -54, 9, 20, 3, M) +
      s(20, -54, 8, 20, 3, M)
  else if (l === 'timber') {
    for (let e = 0; e < 3; e++)
      a +=
        s(-32, -30 + 13 * e, 65, 12, 3, e === 1 ? '#b66236' : '#e89a59') +
        f('M-25 ' + (-26 + e * 13) + 'h28', M, 2)
    a += f('M-15-30V9M15-30V9', L, 6)
  } else if (l === 'lamp')
    a =
      f('M-15-44Q-16-81 0-70Q15-72 15-44', d, 4) +
      s(-20, -43, 40, 40, 10, y) +
      s(-13, -42, 26, 34, 5, u) +
      o(0, -23, 8, 11, '#fff5ad') +
      s(-25, -50, 50, 9, 4, d) +
      s(-23, -7, 46, 8, 4, d) +
      s(-6, 0, 12, 22, 4, d) +
      V(33, -44, 9) +
      V(-26, -54, 5)
  else if (l === 'cart' || l === 'emptyCart') {
    if (
      ((a =
        f('M-34-6H48', d, 6) +
        s(-33, -33, 67, 29, 4, L) +
        s(-30, -29, 61, 22, 3, '#b85327') +
        s(-36, -36, 72, 7, 3, '#f39648')),
      l === 'cart')
    )
      for (let e of [-1, 0, 1])
        a += Q(19 * e, -34, i('M-10 0Q-10-15-4-16L-7-23H7L4-16Q11-15 10 0', u) + f('M-5-16H5', d, 3))
    a += t(0, -2, 13, L) + t(0, -2, 9, '#cf8849') + t(0, -2, 4, p)
  } else if (l === 'wheel' || l === 'rescue')
    if (
      ((a = t(0, -18, 30, L) + t(0, -18, 25, l === 'rescue' ? y : '#e9a452') + t(0, -18, 18, T)),
      l === 'rescue')
    )
      for (let e = 0; e < 4; e++) a += Q(0, -18, s(-4, -26, 9, 9, 1, p), 1, e * 90)
    else a += f('M-18-18h36M0-36V0M-13-31l26 26m0-26-26 26', d, 4) + t(0, -18, 7, M) + t(0, -18, 3, L)
  else if (l === 'flowers')
    a =
      i('M0 18L-26-25 22-18', M) +
      f('M-16-44L0 2 16-36M0-48V1', T, 3) +
      w(0, -48, 1.44) +
      w(-16, -33, 1.29) +
      w(14, -31, 1.22) +
      f('M-8-2L6-4', y, 6)
  else if (l === 'grain' || l === 'seed') {
    for (const e of [-1, 1, 0]) a += C(e * 2, 14, 1.06, e * 18)
    a += f('M-8 0L6-2', y, 6)
  } else {
    const e = l === 'water' || l === 'bowl'
    a =
      i('M-33-22Q-29 18 0 12Q27 15 33-22Z', e ? '#b8572d' : '#438e98') +
      o(0, -22, 34, 12, e ? '#efa670' : W) +
      o(0, -22, 30, 9, p)
    l === 'water' && (a += o(0, -21, 27, 7, '#42b9be') + o(-10, -23, 9, 2, '#c1f6ed'))
    l === 'meal' && (a += o(0, -27, 20, 14, '#e89c36') + f('M-9-36l5 8M2-37l5 8', p, 4))
  }
  const v = ['wind', 'hammer', 'lamp', 'flowers', 'seed', 'grain'].includes(l)
  k += f(
    v ? 'M132 115l-11 13 19 7M187 112l14 10 11-12' : 'M131 111l12 17 32 2M190 112l21 16 17-2',
    b,
    18,
  )
  k += Q(v ? 213 : 207, v ? 113 : 119, a, 0.9, v && l !== 'lamp' ? 14 : 0)
  k += v
    ? o(212, 117, 9, 8, '#ffc284') + o(140, 133, 8, 7, '#ffc284')
    : o(182, 124, 9, 8, '#ffc284') + o(230, 124, 9, 8, '#ffc284')
  return (
    '<svg viewBox="0 0 336 149" aria-hidden="true">' +
    B +
    '<g clip-path="url(#windowHills)">' +
    m +
    k +
    '</g></svg>'
  )
}
function createJournal({
  desk: A,
  controls: g,
  resume: q,
  state: X,
  paused: j,
  visit: _,
  see: R,
  lab: I,
  observe: ee,
}) {
  let E = eo('chapterNote'),
    y = eo('watching'),
    W = eo('journal'),
    F = 'DeskboundGods-observations',
    w = true
  try {
    w = localStorage.getItem(F) !== 'off'
  } catch {}
  function G() {
    W.setAttribute('aria-pressed', String(w))
    W.lastElementChild.textContent = w ? '开' : '关'
    E.hidden = true
  }
  W.onclick = () => {
    ;((w = !w), G())
    try {
      localStorage.setItem(F, w ? 'on' : 'off')
    } catch {}
  }
  G()
  let C = Object.keys(T1)
  for (let e of C) {
    let t = document.createElement('button')
    t.dataset.villager = e
    t.title = '跟随' + T1[e]
    t.setAttribute('aria-label', t.title)
    t.innerHTML = M4(e)
    t.onclick = () => {
      ;(q(), _(e))
    }
    eo('people').append(t)
  }
  let U = p4(),
    B = eo('inspect')
  function te(e, t) {
    if (
      ((e === 'menu' || e === 'memories') &&
        browseHistory(
          t,
          e === 'memories',
          (o) => {
            q()
            R(o, true)
          },
          A.chronicle?.visible(),
        ),
      e !== 'menu')
    )
      return
    eo('leaf').classList.toggle('dark', !t.on)
    let r = t.prayer > 1 ? null : U(t),
      [i, n2] = r ? [r.heading, r.body] : fP(t)
    eo('moment').textContent = i
    eo('diary').textContent = n2
    let s = A1(t)
      ? 'rescue'
      : t.night.served >= 0 || t.night.setup > 0
        ? 'feast'
        : t.night.invited >= 0
          ? 'invite'
          : r?.lens || (t.prayer ? 'wish' : null)
    B.hidden = !s || t.night.review >= 0
    B.textContent =
      r?.title ||
      { rescue: '看向岸边', feast: '看看长桌', invite: '看看月亮信', wish: '走近祭坛' }[s] ||
      ''
    B.onclick = () => {
      ;(q(), R(s))
    }
    eo('people')
      .querySelectorAll('button')
      .forEach((o) => (o.disabled = t.night.review >= 0))
    oe(t)
  }
  const V = {
    sow: '播下麦种',
    bowl: '端碗去取水',
    scoop: '舀一碗水',
    water: '送水去麦田',
    pour: '给麦苗浇水',
    reap: '收割麦穗',
    thresh: '打麦子',
    dry: '等水',
    blocked: '等路畅通',
    push: '推车运粮',
    load: '装车',
    unload: '卸车',
    hammer: '敲钉子',
    timber: '搬木料',
    lit: '提灯照路',
    lamp: '照看提灯',
    wheel: '修整车轮',
    dish: '捧起空碟',
    tap: '轻敲空碟',
    hungry: '等开饭',
    eat: '吃饭',
    toast: '举杯',
    publicBasket: '照看粮筐',
    serve: '分餐',
    set: '摆放餐点',
    offer: '送上礼物',
    thanks: '道谢',
    sit: '入席',
    shade: '遮着眼张望',
    drift: '落水了',
    cling: '抓紧岸边',
    climb: '爬上岸',
    pull: '拉人上岸',
    rest: '歇一歇',
    recover: '缓口气',
  }
  function D(e, t) {
    const r = e.runtime.farm
    if (t.job) return _1(t)
    if (t.id === r.carrier) {
      if (t.motion === 'blocked' && r.wait)
        return (
          {
            缺光: '在暗处等灯',
            缺水: '等水',
            取水路断了: '等路畅通',
            瓶盖未放稳: '等瓶盖放稳',
            等人车先过桥: '等着过桥',
          }[r.wait] || '在路边等候'
        )
      if (t.motion === 'walk' && e.water.bowl > 0) return V.water
    }
    return t.motion === 'load' && e.night.couriers.some((i) => i.id === t.id)
      ? '端起餐点'
      : t.motion === 'push' && !e.cart.food
        ? '推着小车'
        : V[t.motion] || ''
  }
  function re(e) {
    if (
      !A.follow ||
      j() ||
      g.active ||
      e.defaultPrevented ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.target?.closest?.('input,select,textarea,[contenteditable],dialog') ||
      y.hidden
    )
      return
    const t = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    t && (e.preventDefault(), e.repeat || H(t))
  }
  window.addEventListener('keydown', re)
  y.setAttribute('role', 'group')
  y.setAttribute('aria-label', '跟随村民')
  y.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight')
  function ie2(e, t) {
    const r = e.people[t],
      i = e.night,
      n2 = (s, o) => s && Math.hypot(r.x - s.x, r.z - s.z) <= o
    if (e.bridge.stable && Bu(ki(Pg(e.pencil), 3.25, 0.55), r)) return '铅笔桥上'
    if (e.runtime.farm.path?.lane === 'ruler' && Bu(ki(e.water.ruler, 2, 0.625), r)) return '短尺上'
    if (['drift', 'cling', 'climb', 'pull'].includes(r.motion)) return '水边'
    if (i.setup > 0 && ['sit', 'eat', 'toast', 'offer', 'serve', 'set', 'pat'].includes(r.motion))
      return '长桌旁'
    if (n2(locations.altar, 1.38)) return '祭坛旁'
    if (n2(e.water.cap, 1.85) && e.water.held !== 'cap') return '瓶盖边'
    if (fieldCenters.some((s) => n2(s, 2.14))) return '麦田边'
    if (n2(Sd, 1.56)) return '木料堆旁'
    if (i.homes.some((s) => n2(s, 1.76))) return '小屋旁'
    for (const [s, o] of [
      ['granary', '粮仓'],
      ['station', '驿站'],
    ]) {
      const u = i[s]
      if (u.start >= 0 && n2(u.pose, 2.05)) return u.done >= 0 ? o + '旁' : '建造场地'
    }
    return r.x > 9
      ? '河对岸'
      : r.x > 2.4
        ? '河畔'
        : r.x < -7.8
          ? '村西'
          : r.z < -4
            ? '村前空地'
            : '村子里'
  }
  function ne(e, t) {
    const r = e.people[t],
      i = r.motion,
      n2 = e.runtime.farm,
      [s, o, u] = {
        child: ['wind', '跑起来，风车就追着我转。', '蝴蝶停在哪儿，我就往哪儿跑。'],
        braids: ['flowers', '长的放中间，矮的围一圈。', '这朵也能扎进花束里。'],
        farmer: ['grain', '这排麦苗又长高了一点。', '我沿着田埂，再看一圈。'],
        driver: ['wheel', '拧紧了，车轮就不晃了。', '我去看看粮路那头。'],
        bun: ['lamp', '擦掉烟灰，光能透得更远。', '灯芯要留这么长才好。'],
        artisan: ['hammer', '把木头边上的小刺磨掉。', '挑一块纹路直的木头。'],
      }[t],
      l = (c, x, a = '') => ({ art: c, words: x, title: a || D(e, r) || '歇一歇' })
    if (r.job) return l(!r.doing && t === 'artisan' ? 'timber' : s, r.doing ? o : u)
    if (t === n2.carrier && ['water', 'bowl', 'pour', 'scoop', 'dry', 'blocked', 'walk'].includes(i)) {
      const c = e.water.bowl > 0
      if (i === 'blocked' || i === 'dry')
        return l(
          c ? 'water' : 'bowl',
          {
            缺光: '前面太暗了，我看不清路。',
            缺水: '碗里还空着呢。',
            瓶盖未放稳: '我等瓶盖放稳。',
            等人车先过桥: '让他们先过，我不急。',
          }[n2.wait] || '从这里暂时走不过去。',
        )
      if (i === 'scoop') return l(c ? 'water' : 'bowl', '碗沿压低一点，慢慢舀。')
      if (i === 'pour') return l(c ? 'water' : 'bowl', '往根边倒，一滴也别浪费。')
      if (c) return l('water', '慢慢走，别让水洒出来。', '送水去麦田')
      if (i === 'bowl') return l('bowl', '空碗轻，去时能走快一点。')
    }
    if (i === 'load' && e.night.couriers.some((c) => c.id === t)) return l('meal', '两只手端着，稳当。')
    if (i === 'push')
      return e.cart.food ? l('cart', '回去的车比来时重多了。') : l('emptyCart', '空车上路，车轮转得欢。')
    if (i === 'walk' && e.night.couriers.some((c) => c.id === t && c.food))
      return l('meal', '这份还热着，赶快送过去。', '端着餐点')
    if (i === 'eat')
      return l(
        'meal',
        {
          child: '我吃完这口，就去追风。',
          braids: '明天摘一朵花，放在桌子中间。',
          farmer: '闻见了吗？有太阳的味道。',
          driver: '车轮歇了，我也坐下啦。',
          artisan: '这桌子稳得很，胳膊放上来吧。',
          bun: '这点光，刚好照见每个人。',
        }[t],
      )
    const d = {
      sow: ['seed', '种子一粒一粒，排成一行。'],
      reap: ['grain', '麦穗低下了头，该收了。'],
      thresh: ['grain', '听，麦粒都跳出来了。'],
      load: ['cart', '一袋一袋码稳了再走。'],
      unload: ['cart', '搭把手，把粮食搬下来。'],
      wheel: ['wheel', '推两步，听听轮子响不响。'],
      shade: ['lamp', '让我看清前面那一段路。'],
      hammer: ['hammer', '我正把木料钉在一起。'],
      timber: ['timber', '这捆木头我来搬。'],
      lamp: ['lamp', '试试这盏灯。'],
      lit: ['lamp', '沿着亮的地方走。'],
      place: ['lamp', '把这盏灯安稳地立好。', '安放提灯'],
      drift: ['rescue', '水带着我往前漂。'],
      cling: ['rescue', '我还抓得住！'],
      climb: ['rescue', '再往岸边挪一点。'],
      pull: ['rescue', '抓紧，我拉你上来。'],
      recover: ['rescue', '好在有人伸了把手。'],
      dish: ['dish', '我把小碟子捧来了。'],
      tap: ['dish', '听，空碟子在响。'],
      hungry: ['dish', '肚子比小碟子响得还厉害。'],
      serve: ['meal', '大家都有份。'],
      set: ['meal', '我把这份摆在这里。'],
      offer: ['meal', '这一份，特意给你留的。'],
      toast: ['meal', '来，一起吃！'],
      invite: ['meal', '给你留了一个位子。', '招手相邀'],
      sit: ['meal', '坐在一起，正好。'],
      rejoice: ['meal', '太好啦！', '欢呼'],
    }
    if (d[i]) return l(...d[i])
    const h =
        D(e, r) ||
        {
          walk: '赶路',
          inspect: '仔细查看',
          point: '指向远处',
          carry: '搬东西',
          pat: '轻轻拍一拍',
          trial: '试一试',
        }[i] ||
        '稍歇片刻',
      m = {
        walk: '我正赶过去。',
        inspect: '让我再仔细看看。',
        point: '你也看见那边了吗？',
        rest: '让我在这里歇一会儿。',
        carry: '东西在这儿，我来拿。',
      }[i]
    return l(s, m || '我就在这儿。', h)
  }
  function ae() {
    const e = eo('people'),
      t = eo('leaf'),
      r = [...e.querySelectorAll('button')],
      i = eo('miniScene'),
      n2 = eo('whoNow'),
      s = eo('voiceNow'),
      o = eo('menu'),
      u = eo('note')
    let l = null,
      d = null,
      h = /* @__PURE__ */ new Map(),
      m = false
    function c(a) {
      if (((!u.open || a?.disabled || (a && !h.has(a.dataset.villager))) && (a = null), l === a)) return
      if ((l?.removeAttribute('data-open'), (l = a), t.classList.toggle('previewPerson', !!l), !l)) {
        n2.textContent = s.textContent = eo('whereNow').textContent = ''
        return
      }
      const f = a.dataset.villager,
        p = h.get(f)
      eo('whereNow').textContent = p.place
      l.dataset.open = ''
      n2.textContent = T1[f] + ' · ' + p.title
      s.textContent = p.words
      i.innerHTML = p.plate ??= pictureAtWork(f, p.art, !X().on)
    }
    function x(a) {
      d = null
      m = false
      c(null)
      h.clear()
      for (const f of r) {
        const p = f.dataset.villager,
          b = ne(a, p)
        b.place = ie2(a, p)
        h.set(p, b)
        f.setAttribute('aria-label', '跟随' + T1[p] + '，' + b.place + '，' + b.title)
        f.removeAttribute('title')
      }
    }
    for (const a of r)
      (a.addEventListener('pointerenter', (f) => {
        f.pointerType !== 'touch' && ((d = a), (m = false), c(a))
      }),
        a.addEventListener('pointerleave', () => {
          d === a && (d = null)
          !m && l === a && c(null)
        }),
        a.addEventListener('focus', () => {
          m = a.matches(':focus-visible')
          c(a)
        }),
        a.addEventListener('blur', () => {
          m = false
          c(d)
        }))
    u.addEventListener('keydown', (a) => {
      if (o.hidden || a.altKey || a.metaKey || a.ctrlKey || a.shiftKey || a.defaultPrevented) return
      const f = a.key === 'ArrowRight' ? 1 : a.key === 'ArrowLeft' ? -1 : 0
      if (!f || !r.length || r[0].disabled) return
      const p = r.indexOf(a.target)
      if (p < 0 && a.target !== eo('resume')) return
      ;(a.preventDefault(), a.stopPropagation())
      const b = r[p < 0 ? (f > 0 ? 0 : r.length - 1) : (p + f + r.length) % r.length]
      ;((d = null), b.focus(), (m = true), c(b))
    })
    u.addEventListener('close', () => {
      u.open || ((d = null), c(null))
    })
    return x
  }
  const oe = ae()
  let L = null
  function H(e) {
    !j() && !g.active && _(C[(C.indexOf(A.follow) + e + C.length) % C.length])
  }
  function le(e) {
    L = e
    e &&
      ((y.innerHTML =
        '<button title="上一位（←）" aria-label="上一位" aria-keyshortcuts="ArrowLeft"><svg viewBox="0 0 24 24"><path d="M15 5 8 12 15 19"/></svg></button><i>' +
        M4(e) +
        '</i><b>' +
        T1[e] +
        '</b><button title="下一位（→）" aria-label="下一位" aria-keyshortcuts="ArrowRight"><svg viewBox="0 0 24 24"><path d="M9 5 16 12 9 19"/></svg></button>'),
      (y.firstElementChild.onclick = () => H(-1)),
      (y.lastElementChild.onclick = () => H(1)))
  }
  let K = (!I || new URLSearchParams(location.search).has('intro')) && !ee,
    v = eo('attention'),
    N = '',
    Q = '',
    z = false,
    J = false,
    O2 = -1
  const leaf = bindWishLeaf(v, A)
  function se(e, t, r) {
    let i = t.time,
      n2 = e.night,
      s = '',
      o = '',
      u = '',
      l = S1(e),
      d = U(e),
      h = (f, p, b) => {
        s = f
        o = p
        u = f + b
      },
      m = eo('epilogue'),
      c = e.tick - n2.taken - n2.reviewLength,
      x =
        K &&
        w &&
        n2.taken >= 0 &&
        n2.review < 0 &&
        c >= 87 &&
        c < 310 &&
        !g.active &&
        A.seated &&
        !r &&
        !t.debug
    if (x && m.hidden) {
      let f = [...n2.plates, n2.gift].filter((p) => p?.source === 'plot').length
      m.querySelector('strong').textContent = f === 7 ? '一穗麦，七份饭' : f === 0 ? '灯火过桥' : '同桌'
    }
    m.hidden = !x
    x && (m.style.opacity = String(Math.min(1, (c - 87) / 18, (310 - c) / 23)))
    n2.taken >= 0
      ? n2.review < 0 &&
        e.tick - n2.taken >= n2.reviewLength + 90 &&
        e.tick - n2.taken < n2.reviewLength + 400 &&
        h('snap', '留张明信片', n2.taken)
      : n2.served >= 0
        ? h('feast', '看看你的座位', n2.served)
        : n2.setup > 0 && e.tick - n2.invited > 90
          ? h('feast', '去看夜宴', n2.invited)
          : n2.invited >= 0 && e.on
            ? h('invite', '月亮信', n2.invited)
            : l
              ? h('serving', '走近看看', l.piece)
              : e.prayer > 1 &&
                  e.tick - e.runtime.lastPrayer >= 30 &&
                  e.tick - e.runtime.lastPrayer < 245
                ? h('wish', Kg(e)[0], e.runtime.lastPrayer)
                : d?.show
                  ? h(d.lens, d.title, d.id)
                  : e.prayer === 1 &&
                    !e.runtime.giftInHand &&
                    !e.gifts.length &&
                    !d &&
                    i > 19 &&
                    i < 32 &&
                    e.runtime.ritual.placed &&
                    e.replay < 0 &&
                    h('wish', '听听黄帽子', e.runtime.lastPrayer)
    let a =
      !K ||
      !w ||
      !!r ||
      !!g.active ||
      !!t.follow ||
      A1(e) ||
      e.pending ||
      e.water.rulerPending ||
      e.night.review >= 0 ||
      t.debug
    !z &&
      (e.replay < 0 || e.tick - e.replay >= 80) &&
      i >= 10.8 &&
      !a &&
      i < 14 &&
      e.prayer === 1 &&
      e.eaten === 0 &&
      e.pieces === 0 &&
      ((z = true), k('拖动桌上的物件，轻点小人跟随。', i, 'new'))
    !J &&
      i > 16.1 &&
      i < 19.5 &&
      !a &&
      e.life.last < 0 &&
      e.eaten === 0 &&
      e.prayer === 1 &&
      e.pieces === 0 &&
      i - P > 4 &&
      ((J = true), k('风车、花铃和蘑菇绘本，轻点就会醒来。', i, 'secret'))
    const brief = leaf(e, a || j(), s, u === Q, i)
    if (brief) h('wish', '心愿', e.runtime.lastPrayer + 'again')
    v.hidden = !!(a || !s || (u === Q && !brief))
    !v.hidden &&
      u !== N &&
      (y4(v, s, e),
      (N = u),
      (v.querySelector('span').textContent = o),
      (v.onclick = () => {
        g.active ||
          j() ||
          v.hidden ||
          ((Q = u),
          (v.hidden = true),
          s === 'snap' ? (eo('pause').click(), eo('snap').click()) : R(s, true))
      }))
  }
  let $ = null,
    T = 0,
    P = -10,
    Z = '',
    S = '',
    M = /* @__PURE__ */ new Set(),
    Y = false
  function k(e, t, r = '') {
    !K || !w || !e || g.active || ((Z = e), (S = r), (P = t), (E.textContent = e))
  }
  let saidAt = -1,
    untilLine = -1
  function ce(e, t, r) {
    if ((A.follow !== L && le(A.follow), L)) {
      let o = y.querySelector('b'),
        u = e.people[L],
        l = D(e, u)
      if (o.dataset.atWork !== l) {
        if (((o.textContent = T1[L]), l)) {
          let d = document.createElement('small')
          d.textContent = l
          o.append(d)
        }
        o.dataset.atWork = l
      }
    }
    y.hidden = !L || !!g.active || e.night.review >= 0
    e !== $ &&
      (($ = e),
      (T = e.log.length),
      (P = -10),
      M.clear(),
      (Y = e.runtime.meal >= 0),
      (N = Q = ''),
      (z = false),
      (J = false),
      (O2 = -1),
      (saidAt = untilLine = -1))
    se(e, t, r)
    let i = t.time
    for (; T < e.log.length; T++) {
      let o = e.log[T]
      if (!(i - o.step / 20 > 0.4)) {
        if ((o.kind === 'pray' || (o.kind === 'prayer' && o.prayer > 1)) && e.prayer === o.prayer) {
          let u = Kg(e)
          u && (r !== 'listen' || o.prayer !== 1) && k(u[1], i, 'prayer' + o.prayer)
        } else if (
          o.kind === 'deliver' &&
          o.borrowed &&
          e.runtime.cartLearned &&
          !e.runtime.cartIndependent &&
          !e.prayer &&
          e.night.invited < 0 &&
          !M.has('partly')
        )
          (M.add('partly'), k('这一车出发时，还借过你的光。', i, 'partly'))
        else if (Qu[o.kind] && !M.has(o.kind)) {
          if (
            (o.kind === 'growing' && e.prayer > 1) ||
            (M.add(o.kind), o.kind === 'emptyDish' && r === 'intro')
          )
            continue
          k(Qu[o.kind][1], i, o.kind)
        }
      }
    }
    !Y && e.runtime.meal >= 0 && e.tick >= e.runtime.meal + 22 && ((Y = true), k('正好够六个人分。', i))
    ;((S.startsWith('prayer') && S !== 'prayer' + e.prayer) ||
      (S === 'emptyDish' && e.runtime.meal >= 0) ||
      (g.active && !S.startsWith('prayer')) ||
      A1(e) ||
      r === 'title' ||
      r === 'look') &&
      (P = -10)
    O2 !== e.life.last &&
      e.life.last >= 0 &&
      e.tick - e.life.last < 14 &&
      !g.active &&
      ((O2 = e.life.last), k(e.life.remark, i, 'desk'))
    if (r === 'listen' && saidAt !== e.replay && sharedGrace.age(e, i) >= 0.085 && !g.active) {
      saidAt = e.replay
      k('「要是有一口能分给大家就好了。」', i, 'prayer1')
      untilLine = P
    }
    let duration = P === untilLine ? Math.min(3.9, 6.32 - (P - saidAt / 20)) : 3.9
    let n2 = i - P,
      s = K && w && !g.active && !!Z && n2 >= 0 && n2 < duration && !t.debug && e.night.review < 0
    E.hidden = !s
    s && (E.style.opacity = String(Math.min(1, n2 / 0.24, (duration - n2) / 0.65)))
  }
  return { page: te, tick: ce, note: k }
}
function hP(n2) {
  let e = n2.night
  if (e.taken < 0 || !e.gift || e.plates.length !== 6 || !e.plates.every(Boolean)) return null
  let t = [...e.plates, e.gift],
    i = t.filter((f) => f.source === 'plot').length,
    r = i === 7 ? 'farm' : i === 0 ? 'road' : 'mixed',
    o = n2.log || [],
    s = t.some(
      (f) =>
        f.source === 'trip' &&
        o.some((h) => h.kind === 'unload' && h.batch === f.batch && h.mode === 'cart'),
    ),
    a = o.find((f) => f.kind === 'feast')?.carrier || n2.runtime?.town?.offerer,
    c =
      {
        child: '黄帽子',
        braids: '双辫子',
        farmer: '宽檐帽',
        driver: '红头巾',
        artisan: '大胡子',
        bun: '高发髻',
      }[a] || '大家',
    u = [
      '还记得我捧来的那只空碟吗？',
      ...{
        farm: ['麦子熟了，我踮着脚也看不见田那头。', '现在，那片金黄都摆上桌了。'],
        road: [
          s ? '车轮声从河那头传来，越来越近。' : '背着粮食的人，一趟趟走过了桥。',
          '我知道，大家的晚饭回来了。',
        ],
        mixed: [
          s ? '田里传来割麦声，桥上传来车轮声。' : '田里忙着割麦，桥上忙着背粮。',
          '两边的人，刚好赶上同一顿晚饭。',
        ],
      }[r],
      e.wary ? '那只碟子，又放回了祭坛。' : c + '把那只碟子推到了你面前。',
      e.gift.source === 'plot' ? '这一份，是我们自己种的。' : '这一份，是我们从桥那头带来的。',
    ]
  return {
    route: r,
    lines: u,
    giver: a,
    carried: s,
    origin: e.gift.source,
    place: e.wary ? 'altar' : 'table',
    seal: { farm: '麦 田', road: '桥 头', mixed: '同 桌' }[r],
  }
}
function dP(n2, e) {
  let t = '#9e4830',
    i = '#254d4c',
    r = '#fff2c9',
    o = '#ffa542',
    s = '#654332',
    a = 212
  function c() {
    a = (Math.imul(1664525, a) + 1013904223) >>> 0
    return a / 4294967296
  }
  function l(M, w) {
    n2.fillStyle = w
    n2.fill(new Path2D(M))
  }
  function u(M, w, v = 3) {
    n2.lineWidth = v
    n2.strokeStyle = w
    n2.stroke(new Path2D(M))
  }
  function f(M, w, v, S, _) {
    n2.fillStyle = _
    n2.fillRect(M, w, v, S)
  }
  function h(M, w, v, S, _ = v) {
    n2.beginPath()
    n2.ellipse(M, w, v, _, 0, 0, 2 * Math.PI)
    n2.fillStyle = S
    n2.fill()
  }
  function d(M, w, v, S, _ = 3) {
    n2.beginPath()
    n2.arc(M, w, v, 0, 2 * Math.PI)
    n2.strokeStyle = S
    n2.lineWidth = _
    n2.stroke()
  }
  function p(M, w, v, S, _, T = 500, A = 'left', E = 852) {
    n2.textAlign = A
    n2.fillStyle = _
    n2.font = T + ' ' + S + 'px KaiTi, STKaiti, "Kaiti SC", SimSun, serif'
    n2.fillText(M, w, v, E)
  }
  function x(M, w, v, S, _) {
    n2.save()
    n2.translate(M, w)
    n2.rotate(v)
    n2.scale(S, S)
    _()
    n2.restore()
  }
  function m(M, w, v, S) {
    x(M, w, v, S, () => {
      u('M0 12Q-2 -24 0 -110', '#aa7034', 4)
      for (let _ = 0; _ < 4; _++) {
        let T = -88 + _ * 18
        l('M0 ' + T + 'q-26 -4 -20 -25q18 3 20 25', '#d99331')
        l('M2 ' + T + 'q26 -4 20 -25q-18 3 -20 25', '#f4b540')
      }
      l('M0 -109Q-14 -126 0 -140Q14 -126 0 -109', '#ecad37')
    })
  }
  function g(M, w, v) {
    x(M, w, 0, v, () => {
      f(-40, -48, 80, 49, '#efbf72')
      f(18, -77, 10, 23, t)
      l('M-50 -47L-28 -76H26L50 -47L44 -43H-45Z', '#c75930')
      f(-21, -28, 15, 16, '#fff2ac')
      f(10, -28, 15, 28, s)
    })
  }
  function b() {
    n2.save()
    n2.beginPath()
    n2.rect(-10, -10, 318, 304)
    for (let S = 0; S <= 12; S++)
      for (let _ of [-10, 294]) (n2.moveTo(4 + 24 * S + 7, _), n2.arc(4 + 24 * S, _, 7, 0, Math.PI * 2))
    for (let S = 0; S <= 11; S++)
      for (let _ of [-10, 308])
        (n2.moveTo(_ + 7, 10 + 24 * S), n2.arc(_, 10 + 24 * S, 7, 0, Math.PI * 2))
    n2.clip('evenodd')
    f(-10, -10, 318, 304, '#be975e')
    f(-9, -9, 315, 301, '#fffcde')
    f(6, 6, 286, 272, i)
    n2.save()
    n2.beginPath()
    n2.rect(14, 14, 270, 205)
    n2.clip()
    let M = e.route !== 'road',
      w = e.route !== 'farm',
      v = n2.createLinearGradient(0, 10, 0, 205)
    if (
      (v.addColorStop(0, w ? '#244561' : '#61aaab'),
      v.addColorStop(1, w ? '#fba063' : '#ffe5a0'),
      f(10, 10, 280, 210, v),
      h(203, 72, 33, '#fff2ad'),
      w)
    ) {
      h(193, 61, 30, '#435975')
      for (let S = 0; S < 18; S++) h(20 + c() * 250, 20 + c() * 74, c() * 2 + 1, r)
    } else l('M36 65Q31 53 49 53Q60 32 84 48Q98 43 110 65Z', '#ffefce')
    if (
      (l('M10 122Q90 52 188 112Q240 75 300 100L300 220H0Z', '#518665'),
      l('M0 115Q105 133 180 114Q266 96 310 144V230H0Z', '#276159'),
      g(74, 131, 0.72),
      g(146, 117, 0.49),
      w)
    ) {
      l('M225 128Q66 154 85 235H230Q140 159 225 128', '#5aa1a4')
      u('M115 191l23 -2M144 202l17 -1M173 210l21 -1', '#ffe398')
      l('M42 170L239 135L249 147L56 186Z', '#a95930')
      l('M36 163L232 130L244 137L45 174Z', '#f6bc43')
      for (let [S, _] of [
        [58, 163],
        [144, 148],
        [233, 133],
      ])
        (f(S, _ - 34, 5, 34, s), h(S + 2, _ - 35, 14, '#ffc35a66'), h(S + 2, _ - 35, 7, '#ffe798'))
    }
    if (M) {
      w || l('M0 164Q150 105 300 153V225H0Z', '#cc8534')
      for (let S = 0; S < (w ? 5 : 14); S++) m(18 + S * 21, 224, -0.21 + c() * 0.53, 0.35 + c() * 0.32)
    }
    n2.restore()
    p(e.seal + '　·　空 碟', 149, 260, 28, '#fff3c0', 700, 'center', 258)
    n2.restore()
  }
  n2.lineCap = 'round'
  n2.lineJoin = 'round'
  let y = n2.createLinearGradient(0, 0, 1480, 850)
  y.addColorStop(0, '#fff6df')
  y.addColorStop(0.55, '#ffefd1')
  y.addColorStop(1, '#f1d5a9')
  f(0, 0, 1480, 850, y)
  for (let M = 0; M < 8200; M++)
    f(c() * 1480, c() * 850, 1 + c() * 3, 1, c() > 0.5 ? '#8f6d3810' : '#fffcda69')
  u('M31 33H1449V817H31ZM39 42H1440V808H39Z', '#b7804966', 2)
  u('M946 89V760', '#af784b99', 2)
  for (let M = 0; M < 5; M++) u('M96 ' + (280 + 83 * M) + 'h790', '#c1946970', 2)
  p('给桌边的你', 95, 151, 64, i, 700)
  u('M467 132H820', '#ae7841', 2)
  l('M829 132L843 124L857 132L843 140Z', '#b3773d')
  for (let [M, w] of e.lines.entries()) p(w, 99, 261 + M * 83, 43, '#583d2c', 500, 'left', 785)
  x(220, 727, -0.08, 1, () => {
    ;(h(0, 0, 96, '#d6ae76', 20),
      l('M-90 -40Q-79 11 0 11T90 -40', '#dfb581'),
      h(0, -39, 91, '#fffbea', 31),
      h(0, -39, 78, '#386d96', 23),
      h(0, -35, 69, '#ffefc8', 19),
      l('M25 -60l12 -5l13 9l-10 7Z', '#fff9dc'),
      u('M83 -68l14 -21M99 -57l24 -10', t, 6))
  })
  x(525, 715, -0.1, 0.8, () => {
    ;(l('M-55 0Q-58 -68 -9 -70Q41 -71 50 -11L11 3Z', '#c67a24'),
      l('M-58 -3Q-56 -71 -3 -68Q21 -56 22 -7Z', '#f6ad27'),
      h(0, -69, 9, t),
      h(12, -2, 73, '#f5bb39', 14),
      u('M-27 -12Q15 -21 54 -9', '#aa6123', 6))
  })
  p('黄帽子和大家', 876, 731, 43, i, 700, 'right')
  x(1088, 96, 0.068, 1, b)
  x(1054, 259, -0.16, 1, () => {
    ;(d(0, 0, 83, '#984128ed', 5),
      d(0, 0, 74, '#984128cf', 2),
      p('村 口', 0, -23, 29, t, 700, 'center'),
      u('M-56 -12H56M-56 26H56', t, 2),
      p('✦  来信  ✦', 0, 16, 21, t, 700, 'center'),
      p('夜 宴', 0, 57, 26, t, 700, 'center'))
    for (let M = 0; M < 3; M++) u('M86 ' + (M * 18 + 8) + 'q42 -20 90 0t96 0', '#994a30a6', 3)
  })
  p('第七个座位', 1192, 542, 44, i, 700, 'center')
  u('M1018 572h353M1018 665h353', '#ab7547', 2)
  p('神明的桌面', 1192, 635, 35, s, 600, 'center')
  p('第一章　·　空碟', 1192, 736, 28, t, 600, 'center')
}
function w4(n2, e, t, i) {
  let r = document.getElementById('turnCard'),
    o = document.getElementById('saveCard'),
    s = n2.querySelector('h1'),
    a = document.getElementById('cardMessage'),
    c = hP(t),
    l = document.getElementById('reply'),
    u = o.onclick
  if (
    ((r.hidden = !c),
    (l.hidden = true),
    (r.onclick = null),
    (s.textContent = '桌边留念'),
    e.setAttribute('aria-label', '明信片正面 · ' + i),
    (n2.dataset.side = 'front'),
    !c)
  )
    return
  let f = c
  l.setAttribute('aria-label', '给桌边的你。' + f.lines.join('') + ' 黄帽子和大家。')
  l.dataset.route = f.route
  let h = false
  function d(p) {
    if (p && !h)
      try {
        l.width = 2220
        l.height = 1275
        let x = l.getContext('2d', { alpha: false })
        x.scale(1.5, 1.5)
        dP(x, f)
        h = true
      } catch {
        a.textContent = '信纸没能展开，请再试一次。'
        return
      }
    if (
      ((n2.dataset.side = p ? 'letter' : 'front'),
      (e.hidden = p),
      (l.hidden = !p),
      (s.textContent = p ? '村里的回信' : '桌边留念'),
      (a.textContent = p ? '黄帽子在背面画了你的那只碟子。' : '翻开背面，有一封写给你的信。'),
      (r.querySelector('span').textContent = p ? '翻回正面' : '读回信'),
      r.setAttribute('aria-pressed', String(p)),
      (o.textContent = p ? '保存回信' : '保存明信片'),
      (o.onclick = p
        ? () => {
            let x = document.createElement('a')
            x.download = '神明的桌面-' + i + '-村里的回信.png'
            window.saveFolioPNG(x, l)
          }
        : u),
      document.getElementById('calm')?.getAttribute('aria-pressed') !== 'true' &&
        typeof l.animate == 'function' &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        document.getElementById('turnCard') === document.activeElement)
    ) {
      let x = p ? l : e
      x.getAnimations().forEach((m) => m.cancel())
      x.animate(
        [
          { opacity: 0.25, translate: '0 4px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 155, easing: 'ease-out' },
      )
    }
  }
  r.onclick = () => d(l.hidden)
  d(false)
}
function pP(n2) {
  let e = n2.night
  if (e.taken >= 0) {
    let i = [e.gift, ...e.plates].filter((r) => r?.source === 'plot').length
    return i === 7
      ? ['一穗麦，七份饭', '从田垄到餐桌，最后一份盛进了你的碟子。']
      : i === 0
        ? ['灯火过桥', '车轮滚过的地方，亮起了一盏又一盏小灯。']
        : ['同桌', '过了桥的，田里长的，都在这一桌了。']
  }
  return e.served >= 0
    ? ['第七个座位', '那只小碟又到了你面前。这次，它装得满满的。']
    : e.setup > 0
      ? ['灯下的长桌', '餐盘碰着餐盘，村口热闹起来。']
      : e.invited >= 0
        ? ['月亮信', '台灯的拉绳上，多了一弯小小的月亮。']
        : n2.hazard.mural
          ? ['雨后', '村民把那一场雨，画在了木板上。']
          : n2.runtime.farm.independent
            ? ['新的麦穗', '田间的脚印，从瓶盖一直走到了垄边。']
            : n2.learned && n2.lamps.length
              ? ['借来的光', '村口的小灯也能照亮来时的路了。']
              : n2.eaten === 6
                ? ['第一餐', '从今天起，六个人有了同一张饭桌。']
                : ['第一只空碟', '黄帽子捧着一只碟，来到了我的桌上。']
}
function S4({ canvas: n2, state: e, render: t, show: i }) {
  let r = cc('card'),
    o = cc('print'),
    s = cc('saveCard')
  cc('snap').onclick = () => {
    let a = e(),
      [c, l] = pP(a)
    cc('reply').hidden = true
    cc('turnCard').hidden = true
    cc('turnCard').onclick = null
    s.onclick = null
    s.textContent = '保存明信片'
    r.querySelector('h1').textContent = '桌边留念'
    i()
    let u = cc('cardMessage')
    u.textContent = '这一刻，留在桌边。'
    s.hidden = o.hidden = true
    try {
      t()
      let f = n2.width,
        h = n2.height,
        d = Math.min(2560 / (f + 1), 2e3 / (h + 1), Math.max(1, 1350 / (f + 1))),
        p = Math.round(f * d),
        x = Math.round(h * d),
        m = p / 1300,
        g = Math.ceil(40 * m),
        b = x + 2 * g
      o.width = p + g * 2
      o.height = b + Math.floor(154 * m)
      let y = o.getContext('2d', { alpha: false }),
        M = y.createLinearGradient(0, 0, o.width, o.height)
      M.addColorStop(0, '#fffcf0')
      M.addColorStop(0.65, '#fff1d4')
      M.addColorStop(1, '#f3dcb6')
      y.fillStyle = M
      y.fillRect(0, 0, o.width, o.height)
      y.drawImage(n2, g, g, p, x)
      y.translate(g, b)
      y.scale(m, m)
      y.strokeStyle = '#bf854c'
      y.lineWidth = 2
      y.strokeRect(0, -x / m - g / m, 1300, x / m)
      y.fillStyle = '#613b26'
      y.font = 'bold 54px KaiTi, STKaiti, SimSun, serif'
      y.fillText(c, 8, 42, 875)
      y.fillStyle = '#735743'
      y.font = '28px KaiTi, STKaiti, SimSun, serif'
      y.fillText(l, 9, 108, 935)
      y.strokeStyle = '#307474'
      y.fillStyle = '#275f5e'
      y.lineWidth = 3
      y.beginPath()
      y.moveTo(940, 2)
      y.lineTo(940, 106)
      y.stroke()
      y.textAlign = 'center'
      y.font = 'bold 35px KaiTi, STKaiti, SimSun, serif'
      y.fillText('神明的桌面', 1086, 49)
      y.font = '25px KaiTi, STKaiti, SimSun, serif'
      y.fillText('第一章  ·  空碟', 1086, 93)
      y.translate(1245, 58)
      y.rotate(0.15)
      y.strokeStyle = y.fillStyle = '#b74e32'
      y.lineWidth = 4
      y.strokeRect(-41, -47, 82, 94)
      y.font = 'bold 33px KaiTi, STKaiti, SimSun, serif'
      y.fillText('桌边', 0, -5)
      y.fillText('留念', 0, 32)
      o.hidden = s.hidden = false
      s.onclick = () => {
        let w = document.createElement('a')
        ;((w.download = '神明的桌面-' + c + '.png'), window.saveFolioPNG(w, o))
      }
      w4(r, o, a, c)
      o.setAttribute('aria-label', o.getAttribute('aria-label') + '。' + l)
    } catch {
      u.textContent = '暂时无法绘制明信片，请返回游戏再试。'
    }
  }
}
function T4(n2, e) {
  let t = Math.min(1, Math.max(0, 1.25 - Math.abs((n2 % 4.9) - 2.71) * 12)),
    i = Math.max(0, 1 - Math.abs((n2 % 7.45) - 3.03) / 1.23),
    r = i * i * (3 - 2 * i)
  al.turn = e * (1.042 + 0.043 * Math.sin(n2 * 1.26) - 0.29 * r)
  al.tilt = e * (-0.271 + 0.027 * Math.cos(n2 * 1.75) + 0.262 * r)
  al.blink = e * t
}
function wr(n2, e, t, i, r, o, s = 30) {
  return { focus: { x: n2, z: e }, y: t, zoom: i, yaw: r, pitch: o, fov: s }
}
function Zg(n2, e, t) {
  let i = (r, o) => r + (o - r) * t
  return wr(
    i(n2.focus.x, e.focus.x),
    i(n2.focus.z, e.focus.z),
    i(n2.y, e.y),
    i(n2.zoom, e.zoom),
    i(n2.yaw, e.yaw),
    i(n2.pitch, e.pitch),
    i(n2.fov, e.fov),
  )
}
function createDirector({
  desk: t,
  controls: E,
  canvas: S,
  lab: I,
  observe: ee,
  paused: Z,
  state: J,
  command: te,
  resume: ne,
  low: le,
  resize: ue2,
}) {
  let M = E1('cover'),
    O2 = E1('home'),
    A = false,
    a = '',
    D = 0,
    ae,
    n2,
    y = 0,
    m = null,
    _ = createJournal({
      desk: t,
      controls: E,
      resume: ne,
      state: J,
      paused: Z,
      visit: G,
      see: ge,
      lab: I,
      observe: ee,
    })
  for (let e = 0; e < 27; e++) {
    let c = document.createElement('i'),
      i = 1 + ((e * 139) % 5) * 0.81
    c.className = 'mote'
    c.style.cssText =
      'left:' +
      ((e * 67.14) % 100) +
      '%;top:' +
      ((e * 43.61) % 115) +
      '%;--d:' +
      i +
      'px;--t:' +
      (9 + (e % 9)) +
      's;--delay:-' +
      ((e * 10.91) % 17) +
      's'
    M.prepend(c)
  }
  Lv({
    desk: t,
    controls: E,
    low: le,
    resize: ue2,
    onCalm() {
      ;(a === 'intro' || a === 'back' || a === 'listen' || a === 'passage') && t.reset(true)
      a === 'look' && t.settle(m)
      a !== 'title' && (a = '')
    },
  })
  let v = () => !t.calm,
    N = () => Math.max(1, 1.45 / t.camera.aspect)
  function de(e, c, i, o) {
    let l = Math.PI / 180
    function r(w, $) {
      let j = w.yaw * l,
        u = w.pitch * l,
        d = Math.cos(j),
        k = Math.sin(j),
        L = -1.2 - w.focus.x,
        x = 0.155 - 0.04 * $ - w.focus.z,
        Y =
          (w.zoom - (L * k - x * d) * Math.cos(u) - (0.682 - w.y) * Math.sin(u)) *
          Math.tan(0.5 * w.fov * l) *
          2
      return { c: d, s: k, width: Y, u: (L * d + x * k) / Y }
    }
    let s = Math.max(0, Math.min(60, o * 20 - 1)),
      f = r(c, 0),
      g = r(i, 60),
      h = r(e, s),
      p = f.u + (g.u - f.u) * cl(o, 0, 3.12),
      b = (h.u - p) * h.width
    e.focus.x += h.c * b
    e.focus.z += h.s * b
  }
  let re = () => {
      let e = t.camera.aspect
      if (e <= 1) {
        let f = (90 * Math.PI) / 180
        return wr(
          -1.2 - 0.34 * Math.cos(f),
          0.155 - 0.34 * Math.sin(f),
          0.416 + 0.434 / e,
          5.18 / e,
          90,
          11,
          20,
        )
      }
      let c = cl(e, 1.78, 2.32),
        i = 89 + 10 * c,
        o = (i * Math.PI) / 180,
        l = Math.max(e, 1.71),
        r = Math.min(1.48, l * 0.465 + 0.085 * c),
        s = (4.17 * l) / e
      return wr(-1.2 - r * Math.cos(o), 0.155 - r * Math.sin(o), 0.434, s, i, 10.6, 20)
    },
    ie2
  function V() {
    clearTimeout(ie2)
    M.classList.contains('leaving') &&
      ((M.hidden = true),
      M.classList.remove('leaving'),
      (M.inert = false),
      M.removeAttribute('aria-hidden'))
  }
  M.addEventListener('animationend', (e) => {
    e.target === M && e.animationName === 'morningClear' && V()
  })
  function fe(e) {
    if ((S.focus({ preventScroll: true }), !e || !v() || document.hidden)) {
      M.hidden = true
      return
    }
    M.inert = true
    M.setAttribute('aria-hidden', 'true')
    M.classList.add('leaving')
    ie2 = setTimeout(V, 560)
  }
  S.addEventListener('pointerdown', V, true)
  S.addEventListener('wheel', V, { passive: true, capture: true })
  window.addEventListener(
    'keydown',
    (e) => {
      ;(e.key === 'Escape' || e.key === 'Home' || e.key === 'Tab') && V()
    },
    true,
  )
  document.addEventListener('visibilitychange', () => {
    document.hidden && V()
  })
  function F(e) {
    a === 'title' &&
      (ae(),
      fe(e),
      (K = D),
      (a = ''),
      (D = 0),
      e && v() ? ((a = 'intro'), (n2 = t.frame())) : t.reset(true),
      S.focus({ preventScroll: true }))
  }
  let K = 0
  function G(e) {
    E.active ||
      Z() ||
      J().night.review >= 0 ||
      ((a = ''), t.interrupt(), t.toggle(e, true), S.focus({ preventScroll: true }))
  }
  function he(e, c, i) {
    const o = e.people.child,
      l = c.time - e.replay / 20
    if (e.prayer !== 1 || e.eaten >= 6 || l > 5.55) {
      if (!v()) {
        a = ''
        t.reset(true)
        return
      }
      n2 = t.frame()
      y = 0
      a = 'back'
      return
    }
    const s = wr(-1.66, -3.6, 0.51, 9.1 * N(), 5, 34),
      p = sharedGrace.portrait(o, t.camera.aspect, !v(), sharedGrace.age(e, c.time), l)
    if (!v()) {
      t.take(p)
      return
    }
    y || (m = p)
    const b = Math.min(0.1, i)
    m = Zg(m, p, 1 - Math.exp(-b * 5))
    const w = cl((y += i), 0, sd(n2, s, 1.12))
    t.take(ad(n2, m, w))
  }
  let B = null
  function me(e, c) {
    if (e.startsWith('leaf:')) B = { album: e.slice(5) }
    else if (e === 'serving') {
      const i = S1(c)
      if (!i) return false
      B = { piece: i.piece, at: { ...i.at }, meal: true }
    } else if (e === 'wish' && c.prayer > 1)
      B = {
        id: c.prayer,
        asked: c.runtime.lastPrayer,
        sack: c.runtime.closed || (c.hazard.joint && !c.hazard.roadResolved),
      }
    else return false
    E.stamp = null
    a = 'passage'
    return true
  }
  function pe2(e, c, i) {
    const o = wr(-5.87, 0.11, 0.3, 10.85 * i, 14, 33),
      l = wr(4.45, -0.46, 0.36, 17.36 * i, -9, 35)
    switch (c) {
      case 2:
        return [o, '宽檐帽在田埂上，等着第一茬麦子。']
      case 3:
        return [
          o,
          e.runtime.farm.wait === '缺光' ? '浇过水的地，还在等一束光。' : '这点水，还没能把土浇透。',
        ]
      case 4: {
        const r = e.water.cap,
          s = r.x + 5.4,
          f = r.z - 0.5,
          g = '碗还空着。再看看取水的路。'
        if (Math.abs(s) > 7.4 || Math.abs(f) > 3.7) {
          const h = wr(r.x - 0.065 * s, r.z - 0.065 * f, 0.35, 11.6 * i, -9, 45)
          return [o, g, h]
        }
        return [wr(r.x - 0.48 * s, r.z - 0.5 * f, 0.36, 14.7 * i, 4, 38), g]
      }
      case 5:
        return [l, B.sack ? '粮袋底下，还在往外滴水。' : '水这边的车辙，在对岸又出现了。']
      case 6: {
        const r = e.runtime.route,
          s = Ju(r.a, r.b, 0.53),
          f = e.cart.trip ? e.people[e.cart.driver] : locations.village,
          g = Ju(f, s, 0.76),
          h = Math.hypot(s.x - f.x, s.z - f.z)
        return [
          wr(g.x, g.z, 0.51, Math.max(17.9, h * 2.98) * i, -29, 30),
          '路已经接上了。可那头的车辙还藏在暗处。',
        ]
      }
      case 7:
        return [
          m4(e, 'gate', t.camera.aspect, wr) || wr(-0.45, 2, 0.8, 14 * i, 1, 36),
          '门前这么窄，搬东西的人怎么过去呢？',
        ]
      default:
        return [o, '这场雨，落在田里，也落在了车辙上。', l]
    }
  }
  function we(e, c, i) {
    const o = B,
      l = () => {
        if (!v()) {
          a = ''
          t.reset(true)
          return
        }
        n2 = t.frame()
        y = 0
        a = 'back'
      }
    if (!o || e.night.review >= 0 || A1(e)) return l()
    if (o.approach != null) {
      if (
        o.approach !== e.runtime.lastPrayer ||
        o.id !== e.prayer ||
        e.gifts.length ||
        e.runtime.giftInHand ||
        e.night.invited >= 0
      )
        return l()
      const result = returnToVillage(n2, t.overview(), (y += i))
      t.take(result.frame)
      if (result.done) {
        a = ''
        ge('wish', true, true)
      }
      return
    }
    const r = Math.max(1, 1.61 / t.camera.aspect),
      s = (y += i)
    if (o.album) {
      const u = o.album
      let d
      if (u === 'carving') {
        if (!e.night.story) return l()
        d = keepsakeLens(t.camera.aspect)
        d.yaw = 6
        d.zoom *= 1.09
      } else if (u === 'book') d = wr(13.467, -5.864, 1.541, 4.87 * r, 8, 25)
      else if (u === 'plot') d = wr(-5.4, 0.27, 0.47, 8.76 * r, -12, 29)
      else if (u === 'road')
        d = m4(e, 'lanterns', t.camera.aspect, wr) || wr(4.45, -0.46, 0.46, 17.36 * r, -9, 35)
      else if (u === 'granary' || u === 'station') {
        const C = e.night[u].pose
        d = wr(C.x, C.z, 1.005, 9.85 * r, u === 'station' ? -132 : 58, 30)
      } else
        u === 'feast'
          ? (d = wr(-2.8, -6.9, 0.56, 9.4 * r, 7, 37))
          : (d = wr(-1.7, -3.08, 0.56, 6.12 * r, 7, 26))
      const k = u === 'carving' && n2.pitch < 24 && n2.zoom < 7,
        L = sd(n2, d, k ? 2.68 : 1.69),
        x = s - L
      if (x > 7.3) return l()
      if (!v()) {
        t.take(d)
        return
      }
      const Y = Math.hypot(n2.focus.x - d.focus.x, n2.focus.z - d.focus.z) > 8 && n2.zoom < 23,
        H = Y
          ? wr(
              (n2.focus.x + d.focus.x) * 0.5,
              (n2.focus.z + d.focus.z) * 0.5,
              1,
              32 * r,
              qg(n2.yaw + 0.5 * qg(d.yaw - n2.yaw)),
              54,
            )
          : null,
        z = cl(s, 0, L + (Y ? 0.88 : 0)),
        q = H ? (z <= 0.5 ? ad(n2, H, cl(z, 0, 0.5)) : ad(H, d, cl(z, 0.5, 1))) : ad(n2, d, z)
      if (k && !H) {
        const C = 16 * z * z * (1 - z) * (1 - z)
        q.pitch += 22 * C
        q.y += 0.46 * C
        q.zoom *= 1 + 0.98 * C
      }
      u === 'carving' && x >= 0.43 && x < 4.35 && (CarvingVisit.step = (x - 0.43) / 3.92)
      const Q = cl(x, 1, 5.6),
        X = { ...q, yaw: qg(q.yaw - 11 * Q), zoom: q.zoom * (1 - 0.049 * Q) }
      t.take(ad(X, t.overview(), cl(x, 5.6, 7.3)))
      return
    }
    if (o.meal) {
      const u = o.at,
        d = e.people.braids,
        k = e.runtime,
        L = e.eaten >= 6,
        x = L ? c.time - k.meal / 20 : 0,
        Y = k.giftInHand === o.piece,
        H = k.giftIds.indexOf(o.piece),
        z = e.gifts[H]
      if (x > 2.75 || s > 17 || (!L && !Y && (!z || z.x !== u.x || z.z !== u.z))) return l()
      const q = Is(u) === Vv,
        Q = wr(-2.97, -3.11, 0.62, 8.32 * r, 5, 30)
      if (!v()) {
        t.take(Q)
        return
      }
      const X = Math.hypot(d.x - u.x, d.z - u.z),
        C = q ? wr(-2.32, -3.13, 0.64, 4.68 * r, -11, 24) : wr(-1.61, -3.13, 0.72, 4.8 * r, 20, 23),
        Me = 1 - cl(X, 0.89, 3.8),
        ke2 = wr(-1.8, -3.18, 0.57, 7.78 * r, 7, 27),
        ce = Zg(Zg(Q, C, Me), ke2, cl(x, 0.23, 2.48))
      m = s === i ? ce : Zg(m, ce, 1 - Math.exp(-5.7 * Math.min(0.12, i)))
      t.take(ad(n2, m, cl(s, 0, sd(n2, Q, 1.24))))
      return
    }
    if (e.prayer !== o.id || e.runtime.lastPrayer !== o.asked) return l()
    const f = wr(-1.23, -3, 0.65, 4.21 * r, 6, 25),
      [g, h, p] = pe2(e, o.id, r),
      b = sd(n2, f, 1.16),
      w = b + 1.26,
      $ = w + (p ? 8.25 : 4.65)
    if (s > $) return l()
    if ((!o.spoken && s > w + 0.52 && ((o.spoken = true), _.note(h, c.time, 'prayer' + o.id)), !v())) {
      t.take(s < w ? f : p && s > w + 3.8 ? p : g)
      return
    }
    let j = ad(n2, f, cl(s, 0, b))
    if (s > w) {
      const u = p && s > w + 3.8 ? p : g,
        d = u === p ? g : f,
        k = cl(s - w - (u === p ? 3.8 : 0), 0, u === p ? 2.64 : 2.25)
      j = ad(d, u, k)
      const L = Math.sin(k * Math.PI) ** 2
      j.pitch += L * (u === p ? 10 : 6)
      j.zoom += L * (u === p ? 3.5 : 1.12)
    }
    t.take(j)
  }
  function ge(e, c = false, landed = false) {
    if (E.active || Z() || !e || J().night.review >= 0) return
    let i = J(),
      o = i.hazard.victims.find((s) => s.stage === 'water' || s.stage === 'climb')
    if (e === 'rescue' && o) {
      G(o.id)
      return
    }
    if (!landed && c && e === 'wish' && i.prayer && v() && returnToVillage.far(t.frame())) {
      n2 = t.frame()
      t.interrupt(false)
      y = 0
      A = false
      B = { approach: i.runtime.lastPrayer, id: i.prayer }
      a = 'passage'
      return
    }
    e === 'wish' && i.prayer === 1 && i.runtime.ritual.placed && i.tick >= 211 && te({ type: 'pray' })
    let l = {
      serving: wr(-2.41, -3.08, 0.72, 4.64 * Math.max(1, 1.72 / t.camera.aspect), 2, 25),
      wish: wr(-1.69, -2.59, 0.57, 6.25 * N(), -5, 28),
      feast: wr(-2.8, -6.9, 0.56, 9.4 * N(), 7, 37),
      invite: wr(8.25, 7.8, 2.15, 13, 0, 36),
    }
    if (e === 'carrier' || e === 'water') {
      let s = e === 'water' ? i.runtime.farm.carrier : i.cart.driver
      t.follow !== s && G(s)
      return
    }
    m = e.startsWith('leaf:') ? t.frame() : m4(i, e, t.camera.aspect, wr) || l[e]
    let r = e === 'lanterns' && v() && jg(i, t.camera.aspect, wr)
    A = !!r
    r && (m = r)
    m &&
      ((n2 = t.frame()),
      (y = 0),
      t.interrupt(false),
      (c && me(e, i)) ||
        (c && e === 'wish' && i.prayer === 1 && i.tick === i.replay
          ? (a = 'listen')
          : v()
            ? (a = 'look')
            : (t.settle(m), (a = ''))))
  }
  function R() {
    E.active ||
      Z() ||
      (J().night.review >= 0 && te({ type: 'interrupt' }),
      (n2 = t.frame()),
      (y = 0),
      v() ? (t.interrupt(false), (a = 'back')) : ((a = ''), t.reset(true)),
      S.focus({ preventScroll: true }))
  }
  function oe() {
    if (a === 'title') {
      F(false)
      return
    }
    if (a) {
      let e = A && a === 'look'
      t.interrupt(false)
      e && t.settle(t.frame())
      a = ''
    }
  }
  S.addEventListener('pointerdown', oe, true)
  S.addEventListener('wheel', oe, { capture: true, passive: true })
  E1('begin').onclick = () => F(true)
  E1('whole').onclick = () => F(false)
  let P = document.createElement('button')
  P.id = 'atlas'
  P.type = 'button'
  P.hidden = true
  P.innerHTML =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="m2 6 6-2.5L16 6l6-2v14l-6 2.5-8-2.4L2 20zM8 3.5V18m8-12v14"/><path d="m10 10 4 4m0-4-4 4"/></svg><span>俯瞰</span>'
  P.title = '俯瞰整张书桌  V'
  P.setAttribute('aria-label', P.title)
  O2.insertAdjacentElement('afterend', P)
  let W = (r = 0, n3 = 60) => {
      const h = (n3 * Math.PI) / 180,
        M2 = Math.hypot(19, 13),
        a2 = Math.cos(h),
        c = Math.sin(h),
        o = (4.094 * c + a2) * M2 + 2.31 * Math.max(0, 4.094 * a2 - c),
        s = M2 * Math.hypot(4.02 / Math.max(0.36, t.camera.aspect), a2)
      return Math.min(280, (s + o + Math.hypot(s - o, 3)) * 0.5)
    },
    ye = (t.surveyFit = W),
    U = () =>
      t.framed &&
      !t.lensDetail &&
      !t.follow &&
      t.pitch >= 27 &&
      Math.abs(t.focus.x) < 0.05 &&
      Math.abs(t.focus.z) < 0.05 &&
      t.zoom >= 52.5 &&
      Math.abs(t.wanted - t.zoom) < 1e-3,
    se = () => {
      if (!(E.active || Z() || a === 'title' || J().night.review >= 0)) {
        if (U() || (a === 'look' && m?.zoom >= 52.5)) {
          R()
          return
        }
        A = false
        n2 = t.frame()
        y = 0
        t.interrupt(false)
        m = wr(0, 0, 0.48, W(), 0, 60)
        v() ? (a = 'look') : (t.settle(m), (a = ''))
        S.focus({ preventScroll: true })
      }
    }
  P.onclick = se
  O2.onclick = R
  window.addEventListener('keydown', (e) => {
    e.repeat ||
      Z() ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      E.active ||
      (a === 'title' &&
        ['Space', 'Enter'].includes(e.code) &&
        !e.target.closest?.('button') &&
        (e.preventDefault(), F(true)),
      a !== 'title' && e.code === 'KeyV' && (e.preventDefault(), se()),
      a !== 'title' && e.code === 'Home' && (e.preventDefault(), R()))
  })
  function T(e, c, i) {
    let o =
      !t.follow &&
      Math.abs(t.yaw) < 0.01 &&
      Math.abs(t.pitch - 38) < 0.01 &&
      Math.abs(t.zoom - t.maxZoom()) < 0.02 &&
      Math.hypot(t.focus.x - 0.45, t.focus.z - 0.45) < 0.01
    O2.hidden =
      a === 'title' || a === 'back' || !!E.active || t.home || o || !!t.returning || e.night.review >= 0
    P.hidden = !!(
      a ||
      Z() ||
      E.active ||
      e.night.review >= 0 ||
      t.seated ||
      t.returning ||
      U() ||
      t.follow ||
      t.zoom < 22
    )
    !a &&
      U() &&
      Math.abs(t.zoom - W(t.yaw, t.pitch)) > 0.015 &&
      t.settle(wr(0, 0, 0.48, W(t.yaw, t.pitch), t.yaw, t.pitch))
    _.tick(e, c, a)
  }
  T.stop = () => {
    ;(V(), (a = ''), (M.hidden = true))
  }
  T.page = _.page
  T.photo = (e, c) => S4({ canvas: S, state: J, render: e, show: c })
  T.filming = () => !!a
  T.title = () => a === 'title'
  T.showStudy = () => !U() && !a
  T.escape = () =>
    a === 'title'
      ? (F(false), true)
      : a === 'intro' || a === 'look' || a === 'listen' || a === 'passage'
        ? (R(), true)
        : false
  t.flight = () =>
    a === 'listen' || a === 'passage'
      ? { mode: 'back', origin: t.frame(), dest: null, ride: false, age: 0, timeAtStart: K }
      : ['intro', 'look', 'back'].includes(a)
        ? {
            mode: a,
            origin: n2,
            dest: a === 'look' ? m : null,
            ride: a === 'look' && A,
            age: y,
            timeAtStart: K,
          }
        : null
  T.open = (e, c, i) => {
    ae = c
    let o = i?.flight
    ;(o &&
      !t.roll &&
      !t.follow &&
      (v()
        ? ((a = o.mode),
          (A = o.ride === true),
          (n2 = o.origin),
          (m = o.dest),
          (y = o.age),
          (K = o.timeAtStart))
        : o.mode === 'look'
          ? t.settle(o.dest)
          : t.reset(true)),
      e &&
        ((!I && !ee) || new URLSearchParams(location.search).has('intro')) &&
        (t.stop(), (a = 'title'), (M.hidden = false), t.take(re())))
  }
  T.camera = (e, c, i) => {
    if (
      ((CarvingVisit.step = -1),
      T4(
        a === 'title' ? (v() ? D : 0) : K,
        a === 'title' ? 1 : a === 'intro' ? 1 - cl(c.time, 0.04, 1.53) : 0,
      ),
      !a)
    )
      return
    if (a === 'title') {
      D += i
      let r = re()
      ;(v() && ((r.yaw += Math.sin(D * 0.39) * 1.65), (r.y += Math.cos(D * 0.72) * 7e-3)), t.take(r))
      return
    }
    if (a === 'passage') {
      we(e, c, i)
      return
    }
    if (a === 'listen') {
      he(e, c, i)
      return
    }
    if (a === 'look') {
      if (A) {
        let s = v() && jg(e, t.camera.aspect, wr)
        s ? Z() || (m = Zg(m, s, 1 - Math.exp(-Math.min(0.08, i) * 9))) : (A = false)
      }
      let r = cl((y += i), 0, sd(n2, m, A ? 0.96 : 0.8))
      if (A && r >= 1) {
        t.settle(m)
        return
      }
      r < 1 ? t.take(ad(n2, m, r)) : (t.settle(m), (a = ''))
      return
    }
    let o, l
    if (a === 'intro') {
      let r = c.time,
        s = N(),
        f = wr(-1.87, -2.56, 0.495, 3.83 * s, 8, 23, 34),
        g = wr(-1.88, -2.65, 0.486, 5.9 * s, 6, 20),
        h = Math.min(1, Math.max(0, r / 3.12)),
        p = h * h * h * (10 + h * (-15 + 6 * h)),
        b = Zg(n2, f, p),
        w = Math.sin(Math.PI * h) ** 2
      ;((b.pitch += w * 2.85),
        (b.zoom += w * 0.165),
        r < 3.12 && de(b, n2, f, r),
        (o = Zg(b, g, cl(r, 3.76, 6.3))),
        (l = cl(r, 7.55, 10.3)))
    } else ((o = n2), (l = cl((y += i), 0, sd(n2, t.overview(), 0.74))))
    l >= 1 ? ((a = ''), t.reset(true)) : t.take(ad(o, t.overview(), l))
  }
  return T
}
function EP() {
  let n2 = new Uint8Array(65536)
  for (let t = 0; t < n2.length; t++) n2[t] = hl() * 256
  let e = new THREE.DataTexture(n2, 256, 256, THREE.RedFormat)
  e.wrapS = e.wrapT = THREE.RepeatWrapping
  e.magFilter = THREE.LinearFilter
  e.minFilter = THREE.LinearMipmapLinearFilter
  e.generateMipmaps = true
  e.needsUpdate = true
  return { value: e }
}
export { EP, Kg, Zg, createDirector, pictureAtWork, wr }
