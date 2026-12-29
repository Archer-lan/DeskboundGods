;(() => {
  const $ = (id) => document.getElementById(id)
  const folio = $('folio'),
    canvas = $('folioPage'),
    tray = $('tray'),
    button = $('readCard'),
    card = $('card'),
    message = $('cardMessage')
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
  let autoView = true,
    letter = false
  const typed = $('typed')
  function showText(show) {
    drag = null
    typed.hidden = !show
    canvas.hidden = show
    $('readInk').setAttribute('aria-pressed', String(show))
    $('readInk').textContent = show ? '看图' : '读字'
    if (show) {
      typed.scrollTop = 0
      typed.focus({ preventScroll: true })
    } else if (folio.open) {
      layout()
      $('readInk').focus({ preventScroll: true })
    }
  }
  $('readInk').onclick = () => showText(typed.hidden)
  let z = 1,
    x = 0,
    y = 0,
    fit = 1,
    top = 3,
    W = 1,
    H = 1,
    drag = null,
    timer
  const room = () => Math.max(0, (canvas.width * z - W) / 2)
  const depth = () => Math.max(0, (canvas.height * z - H) / 2)
  const paint = () => {
    x = clamp(x, -room(), room())
    y = clamp(y, -depth(), depth())
    const px = (W - canvas.width * z) / 2 + x,
      py = (H - canvas.height * z) / 2 + y
    canvas.style.transform = 'translate(' + px + 'px,' + py + 'px) scale(' + z + ')'
    const label = Math.round(100 * z) + '%'
    if ($('inkSize').value !== label) $('inkSize').value = label
    $('lessInk').setAttribute('aria-disabled', z <= fit + 0.00001)
    $('moreInk').setAttribute('aria-disabled', z >= top - 0.00001)
    tray.style.cursor = drag ? 'grabbing' : room() + depth() > 1 ? 'grab' : 'zoom-in'
  }
  const zoom = (target, a = 0, b = 0) => {
    autoView = false
    const next = clamp(target, fit, top)
    x = a + ((x - a) * next) / z
    y = b + ((y - b) * next) / z
    z = next
    paint()
  }
  function layout(first = false) {
    const whole = z <= fit + 0.00001
    W = tray.clientWidth
    H = tray.clientHeight
    if (!W || !H) return
    fit = Math.min(1, (W - 18) / canvas.width, Math.max(1, H - 18) / canvas.height)
    top = Math.max(2, fit * 3)
    if (first || autoView) {
      autoView = true
      z = letter ? fit : Math.min(1, (W - 14) / canvas.width, fit * 1.55)
      x = 0
      y = depth()
      paint()
    } else zoom(whole ? fit : z)
  }
  function end() {
    drag = null
    paint()
  }
  function close() {
    if (!folio.open) return
    drag = null
    folio.close()
    canvas.width = canvas.height = 1
    canvas.removeAttribute('aria-label')
    for (const key of ['greeting', 'words', 'signed']) $(key).textContent = ''
    showText(false)
    if ($('note').open && !card.hidden) button.focus({ preventScroll: true })
  }
  function open() {
    if (folio.open || card.hidden || !$('note').open) return
    const page = $('reply').hidden ? $('print') : $('reply')
    if (page.hidden) return
    try {
      canvas.width = page.width
      canvas.height = page.height
      canvas.getContext('2d', { alpha: false }).drawImage(page, 0, 0)
      letter = page === $('reply')
      const title = page.getAttribute('aria-label')
      canvas.setAttribute('aria-label', title)
      const lines = title.match(/[^。！？]+[。！？]?/gu) || [title]
      $('greeting').textContent = lines
        .shift()
        .replace(/^明信片正面 · /, '')
        .replace(/。$/, '')
      $('signed').textContent = letter ? lines.pop().trim().replace(/。$/, '') : ''
      $('words').textContent = lines.join('\n')
      $('folioTitle').textContent = card.querySelector('h1').textContent
      folio.showModal()
      $('putAway').focus({ preventScroll: true })
      layout(true)
    } catch {
      close()
      message.textContent = '暂时无法放大，可以返回手记再试。'
    }
  }
  button.onclick = open
  $('print').onclick = $('reply').onclick = open
  $('fitInk').onclick = () => zoom(fit)
  $('trueInk').onclick = () => zoom(1)
  $('lessInk').onclick = () => zoom(z / 1.38)
  $('moreInk').onclick = () => zoom(z * 1.38)
  $('putAway').onclick = close
  folio.addEventListener('cancel', (e) => {
    e.preventDefault()
    close()
  })
  new ResizeObserver(() => {
    if (folio.open) layout()
  }).observe(tray)
  const guard = new MutationObserver(() => {
    if (card.hidden || !$('note').open || document.body.classList.contains('lostContext')) close()
  })
  for (const [el, attr] of [
    [card, 'hidden'],
    [$('note'), 'open'],
    [document.body, 'class'],
  ])
    guard.observe(el, { attributes: true, attributeFilter: [attr] })
  tray.addEventListener(
    'wheel',
    (e) => {
      if (!typed.hidden || e.ctrlKey || e.metaKey) return
      e.preventDefault()
      e.stopPropagation()
      const d = e.deltaY * (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? H : 1)
      zoom(z * Math.exp(-clamp(d, -300, 300) * 0.0025), e.clientX - W / 2, e.clientY - H / 2)
    },
    { passive: false },
  )
  tray.onpointerdown = (e) => {
    if (!typed.hidden || !e.isPrimary || e.button !== 0 || drag) return
    tray.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, baseX: x, baseY: y, moved: false }
    paint()
  }
  tray.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 3) return
    autoView = false
    drag.moved = true
    x = drag.baseX + dx
    y = drag.baseY + dy
    paint()
  }
  tray.onpointerup = (e) => {
    if (drag?.id !== e.pointerId) return
    if (!drag.moved) zoom(z >= 0.99 ? fit : 1, e.clientX - W / 2, e.clientY - H / 2)
    end()
  }
  tray.onlostpointercapture = tray.onpointercancel = (e) => {
    if (drag?.id === e.pointerId) end()
  }
  window.addEventListener('blur', () => {
    if (folio.open) end()
  })
  window.addEventListener(
    'keydown',
    (e) => {
      if (!folio.open || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.code === 'KeyF') return
      e.stopImmediatePropagation()
      const k = e.key
      if (k === 'Escape') {
        if (!e.repeat) close()
      } else if (e.code === 'KeyT') {
        if (!e.repeat) showText(typed.hidden)
      } else if (!typed.hidden) return
      else if (k === '0') zoom(fit)
      else if (k === '1') zoom(1)
      else if (k === '+' || k === '=') zoom(z * 1.38)
      else if (k === '-' || k === '_') zoom(z / 1.38)
      else if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowRight' || k === 'ArrowLeft') {
        autoView = false
        x += k === 'ArrowLeft' ? 60 : k === 'ArrowRight' ? -60 : 0
        y += k === 'ArrowUp' ? 60 : k === 'ArrowDown' ? -60 : 0
        paint()
      } else return
      e.preventDefault()
    },
    true,
  )
  function clear() {
    clearTimeout(timer)
    if (message.hasAttribute('data-ack')) message.textContent = message.dataset.ack
    delete message.dataset.ack
  }
  $('snap').addEventListener('click', clear, true)
  $('turnCard').addEventListener('click', clear, true)
  window.saveFolioPNG = (link, page) => {
    clear()
    message.dataset.ack = message.textContent
    try {
      link.href = page.toDataURL('image/png')
      if (!link.href.startsWith('data:image/png;')) throw Error()
      link.click()
      message.textContent = '已请求保存。若下载受限，仍可点「细看」。'
    } catch {
      message.textContent = '图片暂时无法保存，仍可点「细看」。'
    }
    timer = setTimeout(clear, 6500)
  }
})()
