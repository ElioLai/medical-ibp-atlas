const partInfo = {
  ...stationParts,
  source: [
    '压力源与参考读数',
    '观察已知输入。压力源的设定值、参考系统实际读数和被测示值是三件事。参考系统也需要量程、带宽与校准证据。'
  ],
  valve: [
    '三通旋塞',
    '选择压力通路或大气参考通路。校零和正常测量的通路不同。转柄动画只表示状态变化，不代表某一型号的开关方向。'
  ],
  channel: [
    '一体式液路',
    '这是一种外置一次性结构。蓝色液柱与下方的凝胶接触，压力经凝胶传给硅膜片。液体无须流过凝胶，流路和芯片也无须在使用现场拼装。左侧三通可改变液路的压力来源，右侧是冲洗端示意。'
  ],
  gel: [
    '绝缘凝胶',
    '浅绿色凝胶封住敏感元件和键合线，把液压传给硅膜片，同时把液体和芯片电路隔开。它随封装保留在原位。蓝箭头表示压力传递，芯片背面的空气另走参考孔。'
  ],
  die: [
    '硅膜片与压敏电阻',
    '硅膜片上下两侧分别感受液路压力和参考大气压。压差使膜片弯曲，表面的压敏电阻随应力改变，电桥两中点出现电位差。调节压力或播放第 01 课观察形变。位移经放大，金色弧线是键合线。'
  ],
  vent: [
    '参考气口',
    '橙色箭头指向膜片背面的气腔。气腔经基底小孔与大气相通，决定压力的参考端。液路侧通过三通通大气校零，两条路径互相隔开。气孔若堵塞，参考压力可能漂移。'
  ],
  dome: [
    '传压隔膜',
    '透明流路把液压传给感压组件。检查接触面、密封和气泡。一次性一体式与可拆卸隔膜结构的试验边界可能不同。'
  ],
  pad: [
    '感压组件',
    '白色组件接收透明流路隔膜传来的压力。正面观察金黄色圆形接触面，侧面看导轨。颜色只描述外观，不能确定材料或型号。CPJ840J6 是可拆式结构的资料示例。'
  ],
  cable: [
    '四线电缆',
    '激励回路向传感器供能，差分信号回到仪器。另核对通气路径、接插件、引线定义与屏蔽，不以颜色推定引脚。'
  ],
  monitor: [
    '监护仪',
    '放大、调零、采样和滤波后才得到波形与示值。压力通道的幅频特性可能与传感器本体明显不同。'
  ],
  scope: [
    '示波器',
    '使用差分测量链观察阶跃后的衰减振荡。记录量程、时基、参考零位、探头衰减与采样率，确认游标取的是同相间隔。'
  ],
  jig: [
    '电桥测试工装',
    '面板按实物排列。左侧为激励与电压测点，右侧为 S1、S2、S3。S3 的实际功能见工装说明。仪表读数随当前任务变化。'
  ]
}

function createScene(onSelect) {
  const host = el('world'),
    pins = el('pins'),
    T = window.THREE
  let renderer
  try {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  } catch {
    return fallbackScene(host, onSelect)
  }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.16
  const canvas = renderer.domElement
  canvas.tabIndex = 0
  canvas.setAttribute('aria-label', '三维实验台。拖动旋转，滚轮缩放，方向键转动，Home 复位。')
  host.append(canvas)
  const scene = new T.Scene(),
    root = new T.Group()
  scene.add(root)
  const camera = new T.PerspectiveCamera(28, 1, 0.01, 80),
    aim = new T.Vector3()
  const ray = new T.Raycaster(),
    clamp = T.MathUtils.clamp
  let release,
    kit,
    rig,
    kind,
    inline,
    params,
    out,
    active = '',
    view = 'bench',
    labels = true,
    zoom = 1,
    yaw,
    pitch,
    fitWidth,
    fitHeight,
    dirty = false
  let btns = {}
  function mount(type, p, result, design) {
    params = p
    out = result
    const key = type + '/' + (result.trial?.key || design)
    inline = design === 'gel'
    if (key !== kind) {
      if (release) release()
      kit?.detach(root)
      kit = createModelKit(root)
      rig = result.trial ? makeSafetyRig(kit, result.trial) : makeRig(kit, type, design)
      kind = key
      release = EMCLab.lightLab(scene, false)
      btns = {}
      pins.replaceChildren()
      for (const [id, part] of Object.entries(rig.parts)) {
        const b = document.createElement('button')
        b.textContent = part.label
        b.addEventListener('click', () => onSelect(id))
        b.className = 'pin'
        b.dataset.id = id
        pins.append(b)
        btns[id] = b
      }
    }
    setView('bench')
  }
  function setView(mode) {
    view = mode
    active = ''
    const bench = view === 'bench'
    rig.layout(view, out?.height || 0)
    rig.update(params, out)
    if (out.trial) {
      yaw = 0.085
      pitch = 0.295
      fitWidth = 1.74
      fitHeight = out.trial.key === 'hipot' ? 0.84 : 0.766
      aim.set(0, out.trial.key === 'hipot' ? 1.014 : out.trial.key === 'recovery' ? 0.985 : 0.949, 0.018)
    } else if (bench) {
      yaw = 0.255
      pitch = 0.322
      fitWidth = 1.88
      fitHeight = 0.86
      aim.set(0, 0.885, 0.028)
    } else {
      yaw = -0.22
      pitch = 0.19
      fitWidth = 0.82
      fitHeight = view === 'explode' ? 0.63 : 0.43
      aim.set(-0.044, 0.968, 0.072)
      if (inline) {
        const cut = view === 'explode'
        fitWidth = cut ? 0.61 : 0.72
        fitHeight = cut ? 0.352 : 0.381
        yaw = cut ? -0.085 : -0.29
        pitch = cut ? 0.075 : 0.36
        aim.set(-0.048, 0.936, 0.12)
        if (view === 'chip') {
          fitWidth = 0.205
          fitHeight = 0.193
          yaw = -0.125
          pitch = 1.2
          aim.set(-0.058, 0.906, 0.122)
        }
      }
    }
    zoom = 1
    document
      .querySelectorAll('[data-view]')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view))
    draw()
  }
  function focus(id) {
    const part = rig.parts[id]
    if (!part) return
    if (view === 'chip' && id === 'valve') setView('sensor')
    if (part.hidden && !['gel', 'die', 'vent', 'cable'].includes(id)) setView('bench')
    if (['pad', 'dome', 'cable', 'channel', 'gel', 'die', 'vent'].includes(id) && view !== 'explode')
      setView('explode')
    if (id === 'valve' && view === 'bench') setView('sensor')
    active = id
    if (view === 'bench') {
      aim.set(...part.focus)
      if (['valve', 'dome'].includes(id)) aim.y += (out.height || 0) * 0.0034
    } else {
      part.object.getWorldPosition(aim)
      if (id === 'cable' && !inline) aim.add(new T.Vector3(0.205, -0.056, 0))
    }
    fitWidth = part.width
    fitHeight = part.width * 0.67
    yaw = id === 'cable' ? 0.4 : -0.145
    pitch = id === 'pad' ? 0.1 : 0.17
    if (inline && ['gel', 'die', 'vent', 'channel'].includes(id)) {
      yaw = 0
      pitch = 0.045
      if (id === 'channel') aim.y -= 0.034
      if (id === 'vent') aim.y += 0.021
    }
    zoom = 1
    draw()
  }
  function update(p, result) {
    params = p
    out = result
    rig.update(params, out)
    draw()
  }
  function draw() {
    if (!rig || dirty) return
    dirty = true
    requestAnimationFrame(() => {
      dirty = false
      const w = host.clientWidth,
        h = host.clientHeight
      if (!w || !h) return
      if (
        canvas.clientWidth !== w ||
        canvas.clientHeight !== h ||
        canvas.width !== Math.floor(w * renderer.getPixelRatio())
      )
        renderer.setSize(w, h)
      camera.aspect = w / h
      const height = Math.max(fitHeight, fitWidth / camera.aspect) / zoom
      const range = height / (2 * Math.tan((camera.fov * Math.PI) / 360))
      camera.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
      camera.position.multiplyScalar(range).add(aim)
      camera.lookAt(aim)
      camera.updateProjectionMatrix()
      renderer.render(scene, camera)
      pins.hidden = !labels
      const visible = []
      const compact = w < 520
      for (const [id, part] of Object.entries(rig.parts)) {
        const pin = btns[id]
        const pos = part.object.localToWorld(new T.Vector3(...part.point)).project(camera)
        let x = ((pos.x + 1) * w) / 2,
          y = ((1 - pos.y) * h) / 2
        pin.hidden =
          !!part.hidden ||
          pos.z > 1 ||
          pos.z < -1 ||
          x < 0 ||
          x > w ||
          y < 0 ||
          y > h ||
          (active !== '' && id !== active)
        if (pin.hidden) continue
        const below = part.below || ['pad', 'cable', 'die', 'vent'].includes(id)
        let dx = 0,
          dy = below ? 31 : -32
        if (id === 'hipotUnit') dx = compact ? 24 : 48
        if (id === 'neutralPlate') {
          dx = compact ? 65 : 100
          dy = -9
        }
        if (id === 'saline' && out.trial?.key === 'recovery') {
          dx = compact ? -21 : -37
          dy = -43
        }
        if (id === 'ibpTest' && out.trial?.key === 'bubble') {
          dx = compact ? 55 : 87
          dy = 0
        }
        if (id === 'rainHead') {
          dx = compact ? -51 : -91
          dy = -28
        }
        if (id === 'ibpTest' && out.trial?.key === 'domeLeak') {
          dx = 0
          dy = 46
        }
        if (id === 'valve') dx = compact ? 0 : -15
        if (id === 'dome') dx = 18
        if (id === 'gel') {
          dx = compact ? -55 : -101
          dy = 11
        }
        if (id === 'die') {
          dx = compact ? 58 : 104
          dy = 10
        }
        if (id === 'vent') dy = 37
        const half = pin.offsetWidth / 2
        const preferred = below ? 1 : -1
        const candidates = []
        if (compact && view === 'bench' && id === 'valve') dy = -59
        for (const shift of [0, -38, 38, -70, 70]) {
          for (const rise of [0, 30 * preferred, -30 * preferred, 60 * preferred]) {
            const a = clamp(x + dx + shift, half + 5, w - half - 5)
            const b = clamp(y + dy + rise, compact ? 57 : 61, h - (compact ? 52 : 43))
            if (visible.some(([vx, vy, hw]) => Math.abs(vx - a) < half + hw + 5 && Math.abs(vy - b) < 29))
              continue
            if (Math.hypot(a - x, b - y) < 17 && !active) continue
            candidates.push([a, b, Math.hypot(a - x - dx, b - y - dy)])
          }
        }
        if (!candidates.length) {
          pin.hidden = true
          continue
        }
        const [px, py] = candidates.sort((a, b) => a[2] - b[2])[0]
        visible.push([px, py, half])
        pin.style.left = px + 'px'
        pin.style.top = py + 'px'
        pin.style.setProperty('--dist', Math.hypot(x - px, y - py) + 'px')
        pin.style.setProperty('--rot', Math.atan2(y - py, x - px) + 'rad')
        pin.classList.toggle('chosen', id === active)
      }
    })
  }
  function scale(factor) {
    zoom = clamp(zoom * factor, 0.58, 4.8)
    draw()
  }
  const points = new Map()
  let prev,
    dragged = false
  function coords() {
    const [a, b] = Array.from(points.values())
    if (!a) return null
    if (!b) return { ...a, d: 0 }
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }
  }
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    points.set(e.pointerId, { x: e.clientX, y: e.clientY })
    prev = coords()
    dragged = points.size > 1
  }
  canvas.onpointermove = (e) => {
    if (!points.has(e.pointerId)) return
    points.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const now = coords(),
      dx = now.x - prev.x,
      dy = now.y - prev.y
    if (Math.abs(dx) + Math.abs(dy) > 1) dragged = true
    if (now.d || e.buttons === 2 || e.shiftKey) {
      if (now.d && prev.d) scale(now.d / prev.d)
      const step = Math.max(fitHeight, fitWidth / camera.aspect) / zoom / Math.max(1, host.clientHeight)
      aim.addScaledVector(new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), -dx * step)
      aim.addScaledVector(new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), dy * step)
    } else {
      yaw -= dx * 0.009
      pitch = clamp(pitch + dy * 0.009, -1.52, 1.565)
    }
    prev = now
    draw()
  }
  canvas.onpointerup = (e) => {
    points.delete(e.pointerId)
    prev = coords()
    if (dragged || e.button !== 0) return
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(((e.clientX - r.left) * 2) / r.width - 1, 1 - ((e.clientY - r.top) * 2) / r.height),
      camera
    )
    for (const hit of ray.intersectObject(root, true)) {
      let o = hit.object,
        part = ''
      while (o && o.visible) {
        if (!part) part = o.userData.part
        o = o.parent
      }
      if (!o && part) {
        if (part === 'sensor' || part === 'liquid') part = inline ? 'channel' : 'dome'
        if (part === 'cover') part = 'pad'
        onSelect(part)
        break
      }
    }
  }
  canvas.onpointercancel = (e) => {
    points.delete(e.pointerId)
    prev = coords()
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      scale(Math.exp(-e.deltaY * 0.001))
    },
    { passive: false }
  )
  canvas.onkeydown = (e) => {
    if (e.key === 'Home') setView(view)
    else if (e.key === 'ArrowRight') yaw += 0.15
    else if (e.key === 'ArrowLeft') yaw -= 0.15
    else if (e.key === 'ArrowUp') pitch = clamp(pitch + 0.15, -1.52, 1.565)
    else if (e.key === 'ArrowDown') pitch = clamp(pitch - 0.15, -1.52, 1.565)
    else if (e.key === '+' || e.key === '=') scale(1.15)
    else if (e.key === '-') scale(0.85)
    else return
    e.preventDefault()
    draw()
  }
  new ResizeObserver(draw).observe(host)
  return {
    mount,
    update,
    setView,
    focus,
    scale,
    draw,
    mode: () => view,
    sample(t) {
      if (rig) {
        rig.sample(params, out, t)
        draw()
      }
    },
    reset() {
      setView(view)
    },
    angle(name) {
      const poses = {
        front: [0, 0],
        side: [1.44, 0.12],
        back: [Math.PI, 0.05],
        angle: [0.64, 0.31],
        top: [0, 1.56]
      }
      if (!poses[name]) return
      ;[yaw, pitch] = poses[name]
      zoom = 1
      draw()
    },
    top() {
      pitch = 1.56
      yaw = 0
      draw()
    },
    labels() {
      labels = !labels
      draw()
      return labels
    },
    parts: () => Object.keys(rig.parts),
    webgl: true
  }
}

function fallbackScene(host, onSelect) {
  let view = 'bench',
    type = 'bench',
    inline = true,
    trial = null
  function parts() {
    if (trial) return [...trial.parts]
    return [
      'source',
      'valve',
      ...(inline ? ['channel', 'gel', 'die', 'vent'] : ['dome', 'pad']),
      'cable',
      type === 'jig' ? 'jig' : type === 'scope' ? 'scope' : 'monitor'
    ]
  }
  function draw() {
    host.innerHTML =
      '<div class="fallback"><b>' +
      (trial ? trial.title : '测量链示意') +
      ' · 当前浏览器未提供 WebGL</b>' +
      parts()
        .map((id) => '<button data-part="' + id + '">' + partInfo[id][0] + '</button>')
        .join(' → ') +
      '</div>'
    // The shared document handler selects fallback buttons as well.
  }
  return {
    mount(t, p, out, design) {
      type = t
      trial = out.trial
      inline = design === 'gel'
      draw()
    },
    mode: () => view,
    parts,
    setView(v) {
      view = v
      draw()
    },
    update(p, out) {
      if (out.trial) {
        trial = out.trial
        draw()
      }
    },
    reset: draw,
    draw,
    focus() {},
    sample() {},
    scale() {},
    top() {},
    labels: () => false,
    webgl: false
  }
}
