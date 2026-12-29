// Common stage geometry. Local y = 0 is the top of the insulating table.
function stationKit(kit) {
  const { T, root, group, block, bar, ball, texture, panel, ink, steel, alloy, white, contact, paint } = kit
  const desk = group(root, '安全与抗扰度教学台', [0, 0.78, 0])
  worktop(kit)
  const parts = {},
    painters = []
  const cover = (color, opacity) =>
    new T.MeshStandardMaterial({
      color,
      transparent: true,
      opacity,
      roughness: 0.25,
      depthWrite: false,
      side: T.DoubleSide
    })
  function mark(id, object, label, point, center, width, below = false) {
    object.userData.part = id
    const focus = new T.Vector3(...center)
    object.localToWorld(focus)
    parts[id] = { object, label, point, focus: focus.toArray(), width, below }
  }
  function tag(group, at, size, text, fg = '#24405a', bg = '#eaf1f7', top = false) {
    const map = texture(544, Math.round((544 * size[1]) / size[0]), (c) => {
      const h = c.canvas.height
      c.fillStyle = bg
      c.fillRect(0, 0, 544, h)
      c.fillStyle = fg
      c.font = `bold ${Math.floor(h * 0.74)}px "Segoe UI","Microsoft YaHei"`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(text, 272, h / 2, 518)
    })
    const face = panel(group, at, size, map, true)
    if (top) face.rotation.x = -Math.PI / 2
    return face
  }
  // Canvas panels are re-used across frames. Do not allocate textures in the animation loop.
  function display(map, draw) {
    const c = map.image.getContext('2d')
    let last = ''
    return (...args) => {
      const key = args.join('|')
      if (key === last) return
      last = key
      c.save()
      draw(c, ...args)
      c.restore()
      map.needsUpdate = true
    }
  }
  function write(c, text, x, y, size, color, align = 'left', width = 2000) {
    c.fillStyle = color
    c.font = `bold ${size}px "Segoe UI","Microsoft YaHei",sans-serif`
    c.textAlign = align
    c.fillText(text, x, y, width)
  }
  function light(mesh) {
    mesh.material = new T.MeshBasicMaterial({ color: 0x22c8b8, toneMapped: false })
    return (on, problem = false) => mesh.material.color.setHex(problem ? 0xff5e34 : on ? 0xffbf23 : 0x26c9aa)
  }
  function lcd(map, led) {
    const set = light(led)
    const render = display(map, (c, title, main, note, color, bars) => {
      c.fillStyle = '#0a2035'
      c.fillRect(0, 0, 640, 280)
      c.fillStyle = '#143953'
      c.fillRect(0, 0, 640, 60)
      write(c, title, 21, 44, 37, '#d4ecfb', 'left', 590)
      write(c, main, 19, 168, 100, color, 'left', 594)
      write(c, note, 19, 235, 39, '#f3fbff', 'left', 600)
      for (let j = 0; j < 24; j++) {
        c.fillStyle = j < bars ? color : '#345064'
        c.fillRect(20 + j * 25, 252, 21, 13)
      }
    })
    return (title, main, note, at, on = false, problem = false) => {
      set(on, problem)
      render(title, main, note, problem ? '#ff8867' : on ? '#ffd460' : '#5ce4d3', Math.round(at * 24))
    }
  }
  function housing(unit, width, height, depth, trim) {
    const half = width / 2,
      h = height / 2 + 0.024,
      z = depth / 2
    for (const x of [-half + 0.053, half - 0.053]) {
      for (const at of [-z + 0.046, z - 0.046]) block(unit, [x, 0.012, at], [0.052, 0.024, 0.055], ink, 0.005)
    }
    block(unit, [0, h, 0], [width, height, depth], trim, 0.025)
    block(unit, [0, h, 0.008], [width - 0.015, height - 0.015, depth + 0.008], white, 0.02)
    block(unit, [0, h, z + 0.009], [width - 0.024, height - 0.024, 0.018], 0xdce6f0, 0.008)
    for (const side of [-1, 1]) {
      for (let j = 0; j < 12; j++)
        block(unit, [side * half, h, -0.104 + j * 0.012], [0.002, 0.073, 0.006], ink, 0.0008)
      for (const y of [0.052, height - 0.004])
        bar(
          unit,
          [side * (half - 0.03), y, z + 0.017],
          [side * (half - 0.03), y, z + 0.02],
          0.004,
          steel,
          0.004,
          8
        )
    }
    contact(unit, [0, 0.001, 0], width * 1.48, depth * 1.55, 0.57)
    return z + 0.0185
  }
  function knob(unit, x, y, z, r) {
    bar(unit, [x, y, z], [x, y, z + 0.012], r * 1.14, ink, r * 1.14, 32)
    bar(unit, [x, y, z + 0.01], [x, y, z + 0.033], r, alloy, r * 0.92, 40)
    bar(unit, [x, y, z + 0.033], [x, y, z + 0.035], r * 0.78, white, r * 0.78, 32)
    block(unit, [x, y + r * 0.67, z + 0.036], [0.0035, 0.013, 0.002], ink)
  }
  function clamp(unit, x, y, z, w) {
    block(unit, [x, 0.014, z], [w, 0.028, 0.093], 0x456581, 0.008)
    bar(unit, [x, 0.028, z], [x, y, z], 0.01, alloy)
    block(unit, [x, y, z + 0.014], [0.068, 0.046, 0.029], 0x8dacc5, 0.006)
  }
  function point(unit, xyz) {
    return desk.worldToLocal(unit.localToWorld(new T.Vector3(...xyz))).toArray()
  }
  function sample(t, f) {
    for (const paintFrame of painters) paintFrame(t, f)
  }
  return {
    ...kit,
    desk,
    parts,
    painters,
    cover,
    mark,
    tag,
    display,
    write,
    light,
    lcd,
    housing,
    knob,
    clamp,
    point,
    sample
  }
}

function stationMonitor(s, x = 0.488, z = -0.116, scale = 1) {
  const { desk, mark, display, write, painters } = s
  const m = createInstruments(s).monitor(desk, [x, 0.185 * scale, z])
  m.scale.setScalar(scale)
  mark('testMonitor', m, '受试监护仪', [0, 0.168, 0.058], [0, 0.014, 0], 0.56 * scale)
  const draw = display(
    m.userData.screen,
    (c, value, caption, info, warning, offline, trace, blank, shift) => {
      c.fillStyle = offline ? '#142431' : '#071a29'
      c.fillRect(0, 0, 960, 660)
      if (info === 'MD') {
        c.fillStyle = '#143950'
        c.fillRect(0, 0, 960, 100)
        write(c, 'IBP  /  CF', 48, 74, 65, '#ccecfb')
        write(c, '患者漏电流', 480, 297, 105, '#5ce6ca', 'center')
        write(c, '读数见 MD', 480, 464, 88, '#e9f4ff', 'center')
        write(c, caption, 480, 596, 49, '#93bdd0', 'center')
        return
      }
      if (offline) {
        write(c, 'OFF', 480, 302, 94, '#6e8694', 'center')
        write(c, caption, 480, 414, 52, '#a9becb', 'center')
        return
      }
      const fg = warning ? '#ffae59' : '#53ebc6'
      c.fillStyle = '#183650'
      c.fillRect(0, 0, 960, 99)
      write(c, 'IBP', 46, 75, 66, '#f6fbff')
      write(c, caption, 914, 72, 55, warning ? '#ffbd64' : '#c3e1f5', 'right', 670)
      for (let y = 149; y < 427; y += 54) {
        c.fillStyle = '#1c3846'
        c.fillRect(48, y, 866, 2)
      }
      for (let x = 48; x < 930; x += 54) c.fillRect(x, 130, 2, 293)
      c.fillStyle = '#48636f'
      c.fillRect(48, 399, 865, 4)
      write(c, '0', 13, 412, 32, '#b3cfdd')
      c.strokeStyle = fg
      c.lineWidth = 9
      c.beginPath()
      for (let j = 0; j < 400 && (blank || value !== '—'); j++) {
        const x = 49 + j * 2.15
        let y = 399 - 1.84 * trace
        if (blank && j > 115) {
          if (j > 286) break
          y += Math.sin(j * 0.92 + shift) * 42 * Math.sin(((j - 115) * Math.PI) / 172)
        }
        if (j === 0) c.moveTo(x, y)
        else c.lineTo(x, y)
      }
      c.stroke()
      write(c, value, 36, 597, 182, fg, 'left', 404)
      write(c, 'mmHg', 463, 585, 50, '#b5d3e5')
      write(c, info, 914, 569, 57, '#fff', 'right', 271)
    }
  )
  painters.push((t, f) => {
    const offline = t.key === 'hipot' && f.stage !== 0 && (f.stage !== 3 || t.breakdown)
    const affected = f.stage === 1 && f.display === null && ['esu', 'esd', 'defib', 'eft'].includes(t.route)
    const error = f.stage === 3 && t.warn
    const color = offline ? 0x5d7281 : error ? 0xff7043 : affected ? 0xffbf4d : 0x1fc0a1
    m.userData.lamp.color.setHex(color)
    m.userData.lamp.emissive.setHex(offline ? 0x000000 : color)
    const caption =
      t.key === 'exception'
        ? 'CF · 接口核对'
        : offline
          ? '受试设备关机'
          : f.stage === 3 && t.mode
            ? '模式改变'
            : f.status
    let note = '模拟'
    if (t.route === 'leakage') note = 'MD'
    else if (f.stage === 3 && t.data) note = '数据丢失'
    else if (affected) note = '扰动'
    else if (t.key === 'hydraulic' && f.stage === 1) note = '过压'
    else if (f.stage === 3 && t.drift) note = '偏置超差'
    else if (f.display === null) note = t.error ? '输出异常' : '无读数'
    draw(
      offline || f.display === null ? '—' : String(f.display),
      caption,
      note,
      error || affected,
      offline,
      f.display ?? (['esd', 'eft', 'cs', 'rf'].includes(t.route) ? 0 : 100),
      affected,
      affected ? Math.round(f.fraction * 40) : 0
    )
  })
  return m
}

function stationSensor(s, pos, { split = false, scale = 0.51, stand = true, label = '传感器' } = {}) {
  const { desk, group, mark, clamp, point } = s
  const standGroup = group(desk, '传感器固定座', [pos[0], 0, pos[2]], 'ibpTest')
  const sensor = split ? transducer(s, standGroup) : gelTransducer(s, standGroup)
  const unit = sensor.whole
  unit.position.set(0, pos[1], 0)
  unit.scale.setScalar(scale)
  unit.traverse((o) => {
    if (o.userData.part) o.userData.part = 'ibpTest'
  })
  sensor.explode(0)
  if (stand) clamp(standGroup, 0, pos[1] - 0.028, -0.065, 0.144)
  mark('ibpTest', unit, label, [0, 0.043, 0], [0, -0.025, 0], 0.77 * scale, true)
  return {
    unit,
    sensor,
    inlet: point(unit, [-0.245, 0, 0]),
    outlet: split ? point(sensor.pad, [0.32, -0.097, -0.009]) : point(unit, [0.32, -0.098, -0.061])
  }
}
