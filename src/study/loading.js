const loading = document.getElementById('boot')
const messages = ['', '铺开桌布', '搭起村庄', '放好桌上的木片', '点亮书房', '等候第一缕阳光', '准备好了']
const reveal = () => loading.removeAttribute('data-blue')
requestAnimationFrame(() => setTimeout(reveal, 365))
window.firstBell = {
  assets: Promise.resolve(true),
  stopped: false,
  part(step) {
    loading.dataset.step = String(step)
    if (step > 1) reveal()
    loading.querySelectorAll('.ribbon i').forEach((el, i) => el.classList.toggle('lit', i < step))
    document.getElementById('worklight').textContent = messages[step]
  },
  fail(stage) {
    this.stopped = true
    reveal()
    loading.hidden = false
    loading.className = 'bellError'
    loading.setAttribute('role', 'alert')
    const note =
      stage === 'webgl'
        ? '请使用支持 WebGL 2 的浏览器并开启硬件加速。'
        : '请用 npm run dev 或其他静态服务器打开游戏，确认资源已经生成。'
    loading.innerHTML =
      '<section class="daybreak"><h1>书房没有打开</h1><p>' +
      note +
      '</p><button id="retry">重新载入</button></section>'
    document.getElementById('retry').onclick = () => location.reload()
  },
  finish() {
    this.part(6)
    document.getElementById('cover').inert = false
    delete window.firstBell
  },
}
window.firstBell.part(1)
