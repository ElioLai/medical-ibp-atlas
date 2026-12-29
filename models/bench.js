/* Arrange the reusable instruments around the selected measurement path. */
function makeRig(kit, type, design) {
  const {
    T,
    root,
    group,
    block,
    bar,
    ball,
    route,
    contact,
    texture,
    panel,
    white,
    ink,
    steel,
    alloy,
    black,
    teal,
    gold,
    rubber
  } = kit
  const instruments = createInstruments(kit)
  const top = 0.78
  const bench = group(root, 'Test chain', [0, 0, 0])
  const table = worktop(kit)
  const source = group(bench, 'Pressure reference', [-0.535, top, -0.048], 'source')
  const parts = {}
  function mark(id, object, point, label, focus, width = 0.5) {
    parts[id] = { object, point, label, focus, width }
    object.userData.part = id
  }
  function label(parent, at, size, txt, fg = '#183c57', bg = '#e7eff6') {
    const map = texture(580, 116, (c) => {
      c.fillStyle = bg
      c.fillRect(0, 0, 580, 116)
      c.fillStyle = fg
      c.font = 'bold 70px Arial'
      c.textAlign = 'center'
      c.fillText(txt, 290, 82, 546)
    })
    return panel(parent, at, size, map, true)
  }
  const ref = type === 'reference'
  const isJig = type === 'jig',
    isScope = type === 'scope'
  const monitor = isScope || isJig ? null : instruments.monitor(bench, [0.421, top + 0.185, -0.112])
  const scope = isScope ? instruments.scope(bench, [0.422, top, -0.132]) : null
  let fixture,
    screen,
    lever = []
  if (monitor) mark('monitor', monitor, [0, 0.181, 0.045], '监护仪', [0.42, 0.97, -0.105], 0.63)
  if (scope) mark('scope', scope.unit, [0, 0.31, 0], '示波器', [0.42, 0.942, -0.12], 0.68)
  if (isJig) {
    fixture = group(bench, 'Bridge measurement box', [0.408, top, 0.014], 'jig')
    block(fixture, [0, 0.114, 0], [0.37, 0.219, 0.223], 0x242e38, 0.012)
    block(fixture, [0, 0.114, 0.111], [0.351, 0.203, 0.008], 0x384451, 0.003)
    contact(fixture, [0, 0.001, 0], 0.53, 0.345)
    for (let row = 0; row < 3; row++) {
      const y = 0.187 - 0.073 * row
      for (let col = 0; col < 4; col++) {
        const x = [-0.137, -0.09, -0.024, 0.023][col]
        bar(fixture, [x, y, 0.113], [x, y, 0.132], 0.02, col % 2 ? 0xd5353c : 0x0d1521, 0.02, 12)
        bar(fixture, [x, y, 0.132], [x, y, 0.135], 0.011, gold, 0.011, 20)
        bar(fixture, [x, y, 0.135], [x, y, 0.136], 0.006, black)
      }
      const x = 0.132
      bar(fixture, [x, y, 0.115], [x, y, 0.123], 0.02, alloy, 0.02, 6)
      const pivot = group(fixture, 'Toggle S' + (row + 1), [x, y, 0.123])
      lever.push(pivot)
      bar(pivot, [0, 0, 0], [0, 0, 0.033], 0.005, alloy)
      ball(pivot, [0, 0, 0.034], 0.007, white)
      label(fixture, [x - 0.041, y, 0.117], [0.037, 0.013], 'S' + (row + 1), '#ffffff', '#384451')
      label(
        fixture,
        [-0.111, y + 0.026, 0.117],
        [0.055, 0.011],
        ['−     +', 'V2', 'V1'][row],
        '#ffffff',
        '#384451'
      )
      label(
        fixture,
        [0.002, y + 0.026, 0.117],
        [0.061, 0.011],
        ['V3', 'EXC', 'SIG'][row],
        '#ffffff',
        '#384451'
      )
    }
    block(fixture, [0, 0.285, -0.019], [0.317, 0.119, 0.176], white, 0.012)
    screen = texture(640, 160)
    panel(fixture, [-0.031, 0.284, 0.071], [0.213, 0.071], screen, true)
    instruments.knob(fixture, 0.111, 0.284, 0.07, 0.022, 0.021, steel)
    mark('jig', fixture, [0, 0.345, 0], '电桥工装', [0.414, 0.945, 0.068], 0.54)
  }
  // Pressure source with a separate reference readout and mechanical cylinder.
  block(source, [0, 0.062, 0], [0.325, 0.118, 0.236], 0xe7eef5, 0.013)
  block(source, [0, 0.06, 0.116], [0.312, 0.094, 0.012], ink, 0.005)
  instruments.feet(source, 0.112, 0.074, 0, 0.014, 0.014)
  const refScreen = texture(600, 174)
  panel(source, [-0.041, 0.06, 0.123], [0.184, 0.056], refScreen, true)
  instruments.knob(source, 0.099, 0.06, 0.12, 0.025, 0.027, teal)
  bar(source, [-0.06, 0.12, 0], [-0.06, 0.218, 0], 0.024, alloy)
  bar(source, [-0.06, 0.207, -0.036], [-0.06, 0.207, 0.015], 0.092, ink, 0.092, 52)
  bar(source, [-0.06, 0.207, 0.015], [-0.06, 0.207, 0.024], 0.087, alloy, 0.087, 52)
  const gauge = texture(512, 512)
  const dial = panel(source, [-0.06, 0.207, 0.025], [0.17, 0.17], gauge, true)
  dial.material.transparent = true
  for (const [y, r, mat] of [
    [0.128, 0.048, ink],
    [0.148, 0.04, steel],
    [0.172, 0.034, alloy],
    [0.197, 0.034, alloy],
    [0.219, 0.027, steel],
    [0.24, 0.021, teal]
  ]) {
    bar(source, [0.085, y - 0.013, 0], [0.085, y + 0.013, 0], r, mat)
  }
  bar(source, [0.085, 0.192, 0], [0.18, 0.192, 0], 0.013, alloy)
  mark('source', source, [-0.06, 0.31, 0], ref ? '参考系统' : '压力源', [-0.53, 0.924, -0.025], 0.49)
  const inline = design === 'gel'
  const assembly = inline ? gelTransducer(kit, root) : transducer(kit, root)
  const centre = new T.Vector3(-0.058, 0.972, 0.122)
  const support = group(bench, 'Sliding support', [-0.058, top, 0.023])
  block(support, [0, 0.008, 0], [0.236, 0.016, 0.183], 0x97aebf, 0.007)
  block(support, [0, 0.019, 0], [0.204, 0.01, 0.147], 0xe5edf6, 0.004)
  contact(support, [0, 0.001, 0], 0.32, 0.242)
  bar(support, [0, 0.023, 0], [0, 0.237, 0], 0.014, steel)
  const clamp = block(support, [0, 0.187, 0.019], [0.072, 0.075, 0.048], ink, 0.01)
  mark('valve', assembly.valve, [0, 0.075, 0], '三通', [-0.237, 0.97, 0.122], 0.32)
  if (inline) {
    mark('channel', assembly.channel, [0.018, 0.019, 0], '液路', [-0.058, 0.972, 0.122], 0.51)
    mark('gel', assembly.gel, [-0.051, 0, 0], '绝缘凝胶', [-0.058, 0.933, 0.122], 0.349)
    mark('die', assembly.die, [0.029, 0, 0], '硅膜片', [-0.058, 0.907, 0.122], 0.265)
    mark('vent', assembly.vent, [0, -0.022, 0], '参考气口', [-0.058, 0.863, 0.122], 0.32)
    mark('cable', assembly.cable, [0.045, 0, 0], '四线电缆', [0.134, 0.874, 0.061], 0.39)
  } else {
    mark('dome', assembly.lid, [0.014, 0.097, 0.014], '传压隔膜', [-0.058, 0.97, 0.122], 0.45)
    mark('pad', assembly.pad, [0, -0.112, 0.004], '感压组件', [-0.058, 0.97, 0.086], 0.46)
    mark('cable', assembly.pad, [0.252, -0.105, -0.016], '四线电缆', [0.202, 0.865, 0.15], 0.52)
    assembly.pad.userData.part = 'pad'
  }
  const liquid = group(bench, 'Liquid path', [0, 0, 0], 'liquid')
  const signal = group(bench, 'Signal link', [0, 0, 0], 'cable')
  const reference = group(bench, 'Reference branch', [0, 0, 0], 'source')
  if (ref) {
    route(
      reference,
      [
        [-0.45, 0.965, -0.048],
        [-0.4, 0.915, -0.172],
        [-0.57, 0.845, -0.192],
        [-0.593, 0.962, -0.08]
      ],
      0.007,
      0x1399ae
    )
  }
  let microscope
  let mode = 'bench',
    height = 0
  const heightGuide = group(bench, 'Height relative to reference port', [0, 0, 0])
  function showHeights(delta) {
    clearLeads(heightGuide)
    if (!delta) return
    const referenceY = 0.972
    const actualY = referenceY + delta * 0.0034
    for (const y of [referenceY, actualY]) {
      for (let i = 0; i < 13; i++) {
        const from = -0.425 + i * 0.025
        bar(heightGuide, [from, y, 0.218], [from + 0.014, y, 0.218], 0.0014, 0x19639e)
      }
    }
    bar(heightGuide, [-0.334, referenceY, 0.218], [-0.334, actualY, 0.218], 0.002, 0xd48015)
  }
  function clearLeads(obj) {
    for (const mesh of obj.children) mesh.geometry?.dispose()
    obj.clear()
  }
  function layout(view, delta = 0) {
    mode = view
    height = delta
    const close = view !== 'bench'
    table.visible = bench.visible = !close
    const pos = centre.clone()
    if (!close) pos.y += delta * 0.0034
    const lookingAtChip = inline && view === 'chip'
    if (lookingAtChip && !microscope) microscope = bridgeMicroscope(kit, root)
    if (microscope) {
      microscope.whole.visible = lookingAtChip
      microscope.whole.position.set(pos.x, pos.y - 0.065, pos.z)
    }
    assembly.whole.visible = !lookingAtChip
    assembly.whole.position.copy(pos)
    assembly.whole.scale.setScalar(close ? 1 : 0.9)
    assembly.explode(view === 'explode' ? 1 : 0)
    clamp.position.y = pos.y - top - 0.018
    for (const id in parts) {
      const section = ['die', 'vent', 'gel'].includes(id)
      parts[id].hidden =
        lookingAtChip ||
        (close && ['source', 'scope', 'monitor', 'jig'].includes(id)) ||
        (section && view !== 'explode') ||
        (inline && id === 'cable' && !close)
    }
    if (close) return
    const y = pos.y
    clearLeads(liquid)
    clearLeads(signal)
    route(
      liquid,
      [
        [-0.355, 0.972, -0.048],
        [-0.31, 0.974, -0.025],
        [-0.35, y + 0.008, 0.084],
        [-0.34, y, 0.122],
        [-0.304, y, 0.122]
      ],
      0.009,
      0x218eb9
    )
    const start = [pos.x + 0.32 * 0.9, y - 0.097 * 0.9, pos.z - 0.061 * 0.9]
    if (monitor) {
      bar(signal, [0.647, 0.861, -0.066], [0.682, 0.861, -0.066], 0.012, ink)
      route(
        signal,
        [
          start,
          [0.329, 0.8, 0.24],
          [0.526, 0.79, 0.258],
          [0.691, 0.813, 0.172],
          [0.719, 0.856, -0.042],
          [0.681, 0.861, -0.066]
        ],
        0.008,
        0x28596d
      )
    } else if (scope) {
      const target = scope.input.map((x, i) => x + scope.unit.position.getComponent(i))
      route(signal, [start, [0.34, 0.795, 0.23], [0.502, 0.799, 0.204], target], 0.007, 0x163f51)
    } else {
      for (const [i, x] of [-0.024, 0.023].entries()) {
        for (const [j, dy] of [0.114, 0.041].entries()) {
          const end = [0.408 + x, top + dy, 0.15]
          route(
            signal,
            [start, [0.297, 0.805 + i * 0.016, 0.254 + j * 0.036], [0.395 + x, 0.82, 0.237 + j * 0.023], end],
            0.004,
            i ? 0xc84042 : 0x1b3241
          )
        }
      }
    }
  }
  function setPressure(value) {
    if (mode === 'chip') microscope?.update(value)
    else assembly.deflect?.(value)
  }
  function update(p, out) {
    if ((out.height || 0) !== height) layout(mode, out.height || 0)
    if (heightGuide.userData.delta !== out.height) {
      heightGuide.userData.delta = out.height
      showHeights(out.height)
    }
    assembly.handle.rotation.z = out.vent ? Math.PI / 2 : 0
    for (const [i, h] of lever.entries()) h.rotation.x = out.switches?.[i] ? -0.65 : 0.65
    const pressure = out.pressure ?? 100
    setPressure(out.vent ? 0 : out.height !== undefined ? 100 + Physics.head(out.height) : pressure)
    const refP =
      out.height !== undefined
        ? 100
        : out.rows
          ? out.rows[p.point - 1].applied
          : out.tip !== undefined
            ? pressure - p.bias
            : pressure
    drawGauge(gauge, refP)
    drawMeter(refScreen, num(refP, 1) + ' mmHg')
    if (screen) drawMeter(screen, out.meter || '0.000 mV')
    if (monitor) {
      monitor.userData.alarmOn = out.alarm !== undefined
      drawMonitor(monitor, out)
    }
    if (scope) drawScope(scope.unit.userData.screen, out.graph)
  }
  // Move the trace and gauge together, sampling the same input as the 2D plot.
  function sample(p, out, t) {
    if (t < 0) {
      update(p, out)
      return
    }
    if (out.trace && !out.vent && out.graph.xUnit === 's') setPressure(out.trace(t * out.graph.span))
    if (mode !== 'bench') return
    const graph = out.graph
    if (scope && graph.lines) {
      drawScope(scope.unit.userData.screen, graph, t)
    } else if (monitor && out.trace && graph.xUnit === 's') {
      const now = t * graph.span
      const input = out.vent ? 100 : graph.lines[0].fn(now)
      drawGauge(gauge, input)
      drawMeter(refScreen, num(input, 1) + ' mmHg')
      drawMonitor(monitor, out, now)
    } else if (monitor && graph.timeline) {
      const [a, b, limit] = graph.timeline
      const active = t * (Math.max(a + b, limit) + 1) >= a + b
      if (monitor.userData.alarmOn !== active) {
        drawMonitor(monitor, active ? out : { ...out, alarm: undefined })
        monitor.userData.alarmOn = active
      }
    }
  }
  layout('bench')
  return { parts, layout, update, assembly, sample }
}

function drawMeter(map, txt) {
  const c = map.image.getContext('2d')
  c.fillStyle = '#122d3d'
  c.fillRect(0, 0, 640, 180)
  c.font = 'bold 83px Consolas,monospace'
  c.fillStyle = '#8cfae4'
  c.fillText(txt, 26, 115, 556)
  map.needsUpdate = true
}
function drawGauge(map, pressure) {
  const c = map.image.getContext('2d')
  c.save()
  c.translate(256, 256)
  c.fillStyle = '#fbfcfd'
  c.beginPath()
  c.arc(0, 0, 251, 0, Math.PI * 2)
  c.fill()
  c.textAlign = 'center'
  for (let i = 0; i <= 35; i++) {
    c.save()
    c.rotate(((-125 + (250 * i) / 35) * Math.PI) / 180)
    c.fillStyle = '#173951'
    c.fillRect(-3, -231, i % 5 ? 4 : 8, i % 5 ? 18 : 34)
    c.translate(0, -161)
    c.rotate(((125 - (250 * i) / 35) * Math.PI) / 180)
    c.font = 'bold 32px Arial'
    if (i % 5 === 0) c.fillText(i * 10 - 50, 0, 11)
    c.restore()
  }
  c.fillStyle = '#173951'
  c.font = 'bold 34px Arial'
  c.fillText('mmHg', 0, 109)
  c.rotate(((-125 + (250 * (Math.min(300, Math.max(-50, pressure)) + 50)) / 350) * Math.PI) / 180)
  c.fillStyle = '#d34044'
  c.beginPath()
  c.moveTo(-11, 30)
  c.lineTo(0, -187)
  c.lineTo(11, 30)
  c.fill()
  c.fillStyle = '#223c4a'
  c.beginPath()
  c.arc(0, 0, 20, 0, 7)
  c.fill()
  c.restore()
  map.needsUpdate = true
}
function drawMonitor(unit, out, now = 0) {
  const map = unit.userData.screen,
    c = map.image.getContext('2d')
  const trace = out.trace || makeWave(100)
  const points = Array.from({ length: 520 }, (_, i) => trace(now + (i - 519) / 195))
  const hi = Math.max(...points),
    lo = Math.min(...points)
  const alarm = out.alarm !== undefined
  const tone = alarm ? ['#79dbeb', '#ffd258', '#ff6369'][out.alarm] : '#92d4eb'
  const lamp = unit.userData.lamp
  lamp.color.set(alarm ? tone : '#bdcfdd')
  lamp.emissive.set(alarm ? tone : 0)
  c.fillStyle = '#071e31'
  c.fillRect(0, 0, 960, 660)
  c.fillStyle = alarm ? tone : '#14374c'
  c.fillRect(0, 0, 960, 82)
  c.font = 'bold 40px Arial'
  c.fillStyle = alarm ? '#182131' : '#dff6ff'
  c.fillText(alarm ? ['LOW', 'MEDIUM', 'HIGH'][out.alarm] + ' PRIORITY' : 'IBP     /     ART', 22, 56)
  c.fillText('DEMO', 800, 56)
  c.fillStyle = '#ef6972'
  c.font = 'bold 43px Arial'
  c.fillText('ART', 31, 152)
  c.fillText('mmHg', 791, 152)
  c.lineWidth = 8
  c.strokeStyle = '#ff656e'
  c.beginPath()
  points.forEach((y, i) =>
    c.lineTo(28 + i * 1.12, 315 - (y - (hi + lo) / 2) * Math.min(5, 195 / Math.max(hi - lo, 1)))
  )
  c.stroke()
  c.font = 'bold 80px Arial'
  c.fillText(out.disconnected ? '– / –' : Math.round(hi) + '/' + Math.round(lo), 632, 304, 298)
  c.fillStyle = '#fff'
  c.font = 'bold 61px Arial'
  c.fillText(out.disconnected ? '( – )' : '( ' + Math.round(out.pressure ?? 100) + ' )', 676, 402, 236)
  c.fillStyle = '#14374c'
  c.fillRect(0, 467, 960, 193)
  c.fillStyle = '#67e5d3'
  c.font = 'bold 37px Arial'
  c.fillText(
    out.vent ? 'ZERO  /  AIR' : out.disconnected ? 'SENSOR OFF' : 'IBP  1      •      SIMULATION',
    30,
    542
  )
  c.fillStyle = '#aac7d8'
  c.font = '33px Arial'
  c.fillText('PRESSURE LAB     /     TRAINING ONLY', 30, 608)
  map.needsUpdate = true
}
function drawScope(map, graph, playhead = -1) {
  const c = map.image.getContext('2d')
  c.fillStyle = '#0a2135'
  c.fillRect(0, 0, 960, 600)
  c.strokeStyle = '#255067'
  c.lineWidth = 2
  for (let x = 0; x < 960; x += 80) for (let y = 60; y < 550; y += 70) c.strokeRect(x, y, 80, 70)
  c.font = 'bold 37px Arial'
  c.fillStyle = '#94eada'
  c.fillText('CH 1   /   STEP RESPONSE', 28, 47)
  if (graph.lines) {
    const line = graph.lines.at(-1)
    const values = Array.from({ length: 901 }, (_, i) => line.fn((graph.span * i) / 900))
    const low = Math.min(...values),
      high = Math.max(...values)
    c.beginPath()
    c.strokeStyle = '#ffd154'
    c.lineWidth = 6
    values.forEach((v, i) => c.lineTo(29 + i, 510 - ((v - low) * 380) / Math.max(0.01, high - low)))
    c.stroke()
    if (playhead >= 0) {
      c.fillStyle = '#b8f7ff'
      c.fillRect(29 + 900 * playhead, 65, 3, 487)
    }
  }
  map.needsUpdate = true
}
