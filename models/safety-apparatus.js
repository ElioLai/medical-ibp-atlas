// Special fixtures for the IBP safety exercises. No live instrument interfaces.
function stationReservoir(s, pos, pressure = false, water = false) {
  const { desk, group, bar, block, cover, tag, mark, steel, alloy, white, ink } = s
  const vessel = group(desk, water ? '隔膜观察水槽' : '生理盐水容器', pos)
  const r = water ? 0.145 : 0.081
  const h = water ? 0.27 : 0.239
  bar(vessel, [0, 0.001, 0], [0, 0.019, 0], r + 0.009, ink, r + 0.009, 48)
  const wall = bar(vessel, [0, 0.02, 0], [0, h, 0], r, cover(0xd1efff, 0.21), r, 56)
  wall.castShadow = false
  const liquid = bar(
    vessel,
    [0, 0.021, 0],
    [0, h * 0.78, 0],
    r - 0.006,
    cover(0x35bcee, water ? 0.29 : 0.55),
    r - 0.006,
    56
  )
  liquid.castShadow = false
  const lip = s.solid(vessel, new s.T.TorusGeometry(r, 0.004, 10, 56), alloy, [0, h, 0])
  lip.rotation.x = Math.PI / 2
  for (let j = 0; j < 7; j++) {
    const len = j % 3 === 0 ? 0.028 : 0.015
    block(vessel, [-r * 0.37, 0.067 + j * 0.022, r * 0.936], [len, 0.002, 0.003], 0xd9fbff)
  }
  tag(vessel, [0, 0.043, r + 0.002], [r * 1.44, 0.027], water ? 'WATER' : 'NaCl', '#f8fdff', '#17527a')
  if (pressure) {
    bar(vessel, [0, h + 0.005, 0], [0, h + 0.025, 0], r, 0x287c93, r, 48)
    bar(vessel, [0, h + 0.025, 0], [0, h + 0.048, 0], 0.012, alloy)
    bar(vessel, [0, h + 0.068, -0.008], [0, h + 0.068, 0.008], 0.054, ink, 0.054, 48)
    bar(vessel, [0, h + 0.068, 0.008], [0, h + 0.068, 0.01], 0.047, white, 0.047, 48)
    tag(vessel, [0, h + 0.068, 0.011], [0.072, 0.034], '100')
    tag(vessel, [0, h + 0.042, 0.011], [0.063, 0.015], 'mmHg')
  }
  mark(
    water ? 'bath' : 'saline',
    vessel,
    water ? '观察水槽' : pressure ? '盐水与静压源' : '盐水容器',
    [0, h + (pressure ? 0.115 : 0), 0],
    [0, h * 0.57, 0],
    water ? 0.432 : 0.478
  )
  return vessel
}

function pressureController(s, pos, scale) {
  const {
    desk,
    group,
    mark,
    block,
    bar,
    ball,
    texture,
    panel,
    tag,
    knob,
    housing,
    ink,
    white,
    steel,
    alloy,
    lcd,
    painters
  } = s
  const unit = group(desk, '压力控制器', pos)
  unit.scale.setScalar(scale)
  const z = housing(unit, 0.431, 0.284, 0.342, 0x1a5d98)
  mark('hydraulicSource', unit, '压力源', [-0.13, 0.3, 0.054], [0, 0.214, 0], 0.653 * scale)
  tag(unit, [-0.065, 0.275, z + 0.001], [0.226, 0.024], 'PRESSURE   /   SIM', '#145991')
  block(unit, [0, 0.25, z + 0.001], [0.378, 0.005, 0.002], 0x1a5d98)
  block(unit, [-0.053, 0.183, z + 0.004], [0.268, 0.122, 0.016], ink, 0.007)
  const map = texture(640, 280)
  panel(unit, [-0.053, 0.183, z + 0.013], [0.254, 0.11], map, true)
  const led = ball(unit, [0.171, 0.276, z], 0.009, white)
  const update = lcd(map, led)
  knob(unit, 0.134, 0.183, z, 0.038)
  for (let i = 0; i < 4; i++)
    block(
      unit,
      [-0.159 + i * 0.052, 0.096, z + 0.003],
      [0.042, 0.022, 0.007],
      i === 3 ? 0x1a5d98 : 0x54718b,
      0.003
    )
  const dial = group(unit, '压力表', [0, 0.394, -0.083])
  bar(unit, [0, 0.302, -0.089], [0, 0.379, -0.089], 0.012, alloy)
  bar(dial, [0, 0, -0.021], [0, 0, 0.017], 0.091, ink, 0.091, 64)
  bar(dial, [0, 0, 0.017], [0, 0, 0.025], 0.083, white, 0.083, 64)
  for (let i = 0; i < 25; i++) {
    const a = (i / 24 - 0.5) * 4.4
    const tick = block(
      dial,
      [Math.sin(a) * 0.07, Math.cos(a) * 0.07, 0.026],
      [0.0028, i % 4 ? 0.006 : 0.014, 0.002],
      ink
    )
    tick.rotation.z = -a
  }
  const needle = group(dial, '压力指针', [0, 0, 0.031])
  block(needle, [0, 0.026, 0], [0.005, 0.072, 0.003], 0xd13436, 0.001)
  ball(dial, [0, 0, 0.033], 0.009, ink)
  tag(dial, [0, -0.034, 0.027], [0.064, 0.02], 'kPa')
  for (let j = 0; j < 2; j++)
    bar(
      unit,
      [0.08 + 0.068 * j, 0.078, z],
      [0.08 + 0.068 * j, 0.078, z + 0.022],
      0.021,
      j ? steel : alloy,
      0.015,
      8
    )
  painters.push((t, f) => {
    needle.rotation.z = -(f.load / Math.abs(t.pressure)) * 2.06
    update(
      t.key === 'bubble' ? 'AIR  /  SIM' : 'HYDRAULIC  /  SIM',
      Math.round(f.load) + ' kPa',
      f.status,
      Math.abs(f.load / t.pressure),
      Math.abs(f.load) > 1
    )
  })
  return unit
}
function enclosedFixture(s, pos, width = 0.318) {
  const { desk, group, block, ink, cover, tag } = s
  const guard = group(desk, '封闭试验工装', pos)
  block(guard, [0, 0.019, 0], [width, 0.038, 0.134], ink, 0.006)
  const coverBox = block(guard, [0, 0.074, 0], [width - 0.012, 0.103, 0.124], cover(0x81d8ea, 0.25), 0.008)
  coverBox.castShadow = false
  tag(guard, [0, 0.019, 0.0675], [width * 0.72, 0.02], 'TEST FIXTURE', '#c5eaf0', '#22394d')
  return guard
}
function defibrillationRig(s, t) {
  const { desk, point, route, contact, painters, group, block, bar, tag, ink, steel, alloy, white, mark } = s
  const whole = t.key === 'recovery',
    lead = t.key === 'leadTest',
    skip = t.key === 'exception'
  if (skip) {
    stationMonitor(s, 0.374, -0.083)
    const test = stationSensor(s, [-0.235, 0.183, 0.063], { scale: 0.91, label: '传感器与标贴' })
    tag(test.unit, [0.196, -0.14, 0.016], [0.163, 0.068], '!   警示标贴', '#673900', '#ffce5e')
    route(
      desk,
      [test.outlet, [0.076, 0.038, 0.059], [0.09, 0.016, -0.003], [0.167, 0.09, -0.067]],
      0.007,
      ink
    )
    return
  }
  const source = defibTester(s, desk, [-0.519, 0.182, -0.055])
  mark('defibUnit', source.unit, '除颤试验仪', [0, 0.184, 0.05], [0, 0, 0], 0.526)
  contact(desk, [-0.519, 0.001, -0.055], 0.66, 0.54, 0.62)
  const render = s.lcd(source.map, source.led)
  painters.push((t, f) => {
    const cue = whole
      ? ['初始输出', '放电模拟', '恢复观察', '保持检查'][f.stage]
      : f.stage === 1
        ? f.count + ' / 5'
        : f.stage > 1
          ? '5 / 5'
          : '360 J'
    const note = whole
      ? f.status
      : f.stage === 1
        ? '360 J  ·  50 Ω'
        : f.stage === 0
          ? '50 Ω  /  SIM'
          : '试后复测'
    render('DEFIB   /   ' + (whole ? 'IBP' : lead ? 'CABLE' : 'SENSOR'), cue, note, f.at, f.active)
  })
  const guard = enclosedFixture(s, [-0.164, 0, 0.246], 0.315)
  guard.userData.part = lead ? 'foilLead' : 'defibUnit'
  if (!whole) tag(guard, [0, 0.089, 0.063], [0.105, 0.037], '50 Ω', '#f3fbff', '#2c516a')
  for (const [i, port] of source.ports.entries()) {
    const start = point(source.unit, port)
    route(
      desk,
      [
        start,
        [start[0] - 0.014, 0.039, 0.257 + i * 0.056],
        [-0.421, 0.01, 0.268 + i * 0.052],
        [-0.368, 0.037, 0.226 + i * 0.039],
        [-0.314, 0.061, 0.224 + i * 0.039]
      ],
      0.0068,
      i ? 0x213446 : 0xe6a631
    )
  }
  if (whole) {
    stationMonitor(s)
    recoveryScope(s)
  } else leakageAnalyzer(s, [0.514, 0, -0.094], 0.91)
  if (lead) {
    const leadUnit = group(desk, '完整电缆外被与金属箔', [0.021, 0.154, -0.072])
    mark('foilLead', leadUnit, '外被金属箔', [0, 0.033, 0], [0, 0, 0], 0.614)
    for (const x of [-0.173, 0.173]) {
      bar(leadUnit, [x, -0.154, 0], [x, -0.007, 0], 0.011, steel)
      block(leadUnit, [x, -0.141, 0], [0.071, 0.026, 0.089], ink, 0.007)
      block(leadUnit, [x, 0, 0], [0.027, 0.046, 0.048], 0x286684, 0.006)
    }
    bar(leadUnit, [-0.207, 0, 0], [0.205, 0, 0], 0.015, 0x347894)
    bar(leadUnit, [-0.129, 0, 0], [0.129, 0, 0], 0.024, alloy, 0.024, 48)
    for (let j = 0; j < 15; j++)
      bar(leadUnit, [-0.124 + j * 0.017, 0, 0], [-0.122 + j * 0.017, 0, 0], 0.0245, 0x8098a8)
    tag(leadUnit, [0, 0.053, 0], [0.209, 0.034], '←   15 cm   →')
    for (const x of [-0.228, 0.228])
      bar(leadUnit, [x - 0.021, 0, 0], [x + 0.021, 0, 0], 0.024, white, 0.024, 12)
    route(
      desk,
      [
        [-0.005, 0.073, 0.236],
        [0.008, 0.034, 0.147],
        [-0.236, 0.071, 0.064],
        [-0.227, 0.154, -0.072]
      ],
      0.006,
      ink
    )
    return
  }
  stationReservoir(s, [-0.196, 0, whole ? 0.046 : -0.119])
  const dut = stationSensor(s, [0.103, whole ? 0.12 : 0.149, whole ? 0.136 : 0.044], { scale: 0.536 })
  route(
    desk,
    [
      [-0.132, 0.135, whole ? 0.083 : -0.078],
      [-0.12, 0.093, whole ? 0.11 : -0.025],
      [-0.08, whole ? 0.123 : 0.147, whole ? 0.127 : 0.04],
      dut.inlet
    ],
    0.008,
    0x48a6ce
  )
  route(
    desk,
    [
      dut.outlet,
      [0.311, 0.063, 0.057],
      [0.333, 0.014, 0.104],
      [0.268, 0.028, 0.168],
      [0.261, 0.098, -0.076],
      [0.317, 0.086, -0.095]
    ],
    0.006,
    0x274565
  )
  route(
    desk,
    [
      [-0.174, 0.056, 0.189],
      [-0.254, 0.032, 0.102],
      [-0.213, 0.036, whole ? 0.109 : -0.038]
    ],
    0.005,
    0x3a526e
  )
  if (whole) {
    block(desk, [0.486, 0.001, -0.111], [0.475, 0.002, 0.234], alloy, 0.0009)
  }
}
function leakageRig(s, t) {
  const solo = t.key === 'liquid'
  const source = leakageAnalyzer(s, [solo ? -0.439 : -0.506, 0, -0.049])
  if (!solo) stationMonitor(s, 0.503, -0.086)
  const removed = t.key === 'domeLeak'
  const x = solo ? -0.033 : removed ? -0.095 : -0.153
  const vessel = stationReservoir(s, [x, 0, removed ? 0.018 : -0.112])
  let end
  if (removed) {
    // The removable dome sits apart from the reusable sensing pad. No fluid line runs to the detached dome.
    const padSet = transducer(s, vessel)
    padSet.whole.traverse((o) => {
      if (o.userData.part) o.userData.part = 'ibpTest'
    })
    padSet.whole.scale.setScalar(0.505)
    padSet.pad.position.set(0, 0.378, 0)
    padSet.pad.rotation.x = Math.PI / 2
    padSet.lid.position.set(0.434, 0.175, 0.203)
    const cradle = s.group(s.desk, '已移开的隔膜座', [0.123, 0, 0.121], 'ibpTest')
    s.clamp(cradle, 0, 0.074, -0.047, 0.138)
    s.tag(cradle, [0.004, 0.025, 0.017], [0.148, 0.029], '已移开', '#29546a', '#dceefa')
    s.mark('ibpTest', padSet.whole, '隔膜与感压组件', [0.435, 0.212, 0.206], [0.157, 0.253, 0], 0.632, true)
    const neck = s.bar(vessel, [0, 0.225, 0], [0, 0.304, 0], 0.012, s.alloy)
    neck.userData.part = 'ibpTest'
    s.bar(vessel, [0, 0.301, 0], [-0.111, 0.301, 0], 0.009, s.steel)
    s.bar(vessel, [-0.111, 0, 0], [-0.111, 0.304, 0], 0.009, s.steel)
    end = s.point(padSet.pad, [0.32, -0.097, -0.009])
  } else {
    const dut = stationSensor(s, [solo ? 0.343 : 0.099, 0.155, 0.094], {
      scale: solo ? 0.81 : 0.545,
      label: solo ? '受试传感器' : '完整传感器'
    })
    s.route(
      s.desk,
      [[x, 0.109, -0.115], [x, 0.26, -0.114], [x + 0.02, 0.282, -0.036], [x + 0.032, 0.177, 0.07], dut.inlet],
      0.009,
      0x58bfdb
    )
    end = dut.outlet
  }
  const cover = enclosedFixture(s, [-0.178, 0, 0.242], 0.263)
  cover.userData.part = 'analyzer'
  s.route(
    s.desk,
    [
      s.point(source, [-0.054, 0.149, 0.204]),
      [-0.524, 0.068, 0.19],
      [-0.38, 0.039, 0.256],
      [-0.28, 0.071, 0.235]
    ],
    0.006,
    0x2c5463
  )
  s.route(
    s.desk,
    solo
      ? [end, [0.651, 0.056, 0.095], [0.541, 0.014, 0.308], [0.175, 0.01, 0.274], [-0.054, 0.065, 0.247]]
      : removed
        ? [end, [0.174, 0.197, -0.006], [0.209, 0.064, 0.046], [0.281, 0.031, 0.024], [0.292, 0.088, -0.091]]
        : [end, [0.309, 0.04, 0.163], [0.374, 0.015, 0.109], [0.304, 0.088, -0.091]],
    0.006,
    0x284265
  )
}

function wettingRig(s) {
  const { desk, group, bar, block, alloy, steel, ink, cover, mark, painters, route, point, tag } = s
  const tester = dielectricTester(s, [-0.501, 0, -0.064])
  const monitor = stationMonitor(s, 0.423, -0.083, 0.884)
  const dut = stationSensor(s, [0.045, 0.127, 0.125], { scale: 0.563 })
  const spray = group(desk, '人工降雨装置', [0.412, 0, -0.069])
  // Tray and shower are a compressed teaching view. The two instruments run in separate phases.
  block(spray, [0, 0.003, 0], [0.502, 0.006, 0.344], alloy, 0.002)
  for (const x of [-0.225, 0.225]) {
    block(spray, [x, 0.259, -0.148], [0.017, 0.517, 0.017], steel, 0.003)
    block(spray, [x, 0.5, -0.027], [0.019, 0.019, 0.267], steel, 0.004)
  }
  block(spray, [0, 0.478, 0], [0.476, 0.032, 0.24], 0x5888a1, 0.012)
  block(spray, [0, 0.459, 0], [0.449, 0.008, 0.226], alloy, 0.003)
  tag(spray, [0, 0.48, 0.121], [0.218, 0.024], 'RAIN   /   SIM', '#eefbff', '#24536c')
  const droplets = group(spray, '雨滴', [0, 0, 0])
  for (let j = 0; j < 11; j++)
    for (let k = 0; k < 4; k++) {
      const x = (j - 5) * 0.04,
        z = (k - 1.5) * 0.063
      bar(spray, [x, 0.446, z], [x, 0.455, z], 0.005, ink)
      for (let i = 0; i < 3; i++) {
        const drop = bar(droplets, [x, 0, z], [x, 0.024, z], 0.0021, 0x148aca, 0.001)
        drop.castShadow = false
        drop.userData.phase = (i + ((j * 0.379 + k * 0.751) % 1)) / 3
      }
    }
  mark('rainHead', spray, '人工降雨装置', [0, 0.485, 0.12], [0, 0.29, 0], 0.792)
  const guard = enclosedFixture(s, [-0.149, 0, 0.262], 0.296)
  guard.userData.part = 'hipotUnit'
  const barrier = block(guard, [0, 0.084, 0.02], [0.232, 0.053, 0.019], 0xc64432, 0.006)
  tag(barrier, [0, 0, 0.011], [0.186, 0.039], '!    TEST', '#fff', '#a42d20')
  for (const [j, x] of [-0.155, -0.203].entries()) {
    const start = point(tester, [x, 0.065, 0.228])
    route(
      desk,
      [
        start,
        [-0.645 - 0.042 * j, 0.029, 0.257 + j * 0.061],
        [-0.476 + 0.04 * j, 0.011, 0.289 + j * 0.063],
        [-0.28 + 0.081 * j, 0.058, 0.288]
      ],
      0.006,
      j ? 0x23384e : 0xc73e3e
    )
  }
  route(desk, [dut.outlet, [0.275, 0.038, 0.178], [0.311, 0.023, 0.133], [0.231, 0.072, -0.049]], 0.006, ink)
  painters.push((t, f) => {
    droplets.visible = f.stage === 1
    if (droplets.visible) {
      for (const drop of droplets.children) {
        drop.position.y = 0.418 - ((drop.userData.phase + f.fraction * 4.7) % 1) * 0.392
        drop.visible = drop.position.y > 0.32 || drop.position.z > 0.078
      }
    }
    barrier.visible = f.stage === 2
  })
}
function fluidPressureRig(s, t) {
  const { desk, mark, block, bar, ball, route, steel, white, group, ink, painters } = s
  const air = t.key === 'bubble'
  const source = pressureController(s, [air ? -0.392 : -0.513, 0, -0.056], 0.94)
  const start = s.point(source, [0.148, 0.078, 0.216])
  if (!air) {
    const test = stationSensor(s, [0.024, 0.165, 0.054], { scale: 0.813, split: true, label: '带隔膜传感器' })
    stationMonitor(s, 0.517, -0.09, 0.952)
    route(
      desk,
      [start, [-0.358, 0.037, 0.213], [-0.251, 0.065, 0.183], [-0.231, 0.158, 0.071], test.inlet],
      0.011,
      0x479dc7
    )
    route(
      desk,
      [
        test.outlet,
        [0.321, 0.014, 0.079],
        [0.343, 0.014, 0.116],
        [0.316, 0.076, -0.009],
        [0.324, 0.102, -0.068]
      ],
      0.006,
      ink
    )
    return
  }
  const bath = stationReservoir(s, [0.277, 0, 0], false, true)
  const membrane = group(bath, '传压隔膜', [0, 0.104, 0.009])
  bar(membrane, [0, -0.045, 0], [0, 0.011, 0], 0.068, 0x286581, 0.058, 48)
  bar(membrane, [0, 0.011, 0], [0, 0.016, 0], 0.054, white, 0.054, 48)
  bar(membrane, [-0.107, -0.019, 0], [-0.046, -0.019, 0], 0.012, s.alloy)
  route(
    desk,
    [start, [-0.144, 0.053, 0.206], [0.022, 0.274, 0.076], [0.15, 0.341, 0.012], [0.169, 0.09, 0.01]],
    0.008,
    0x599ebe
  )
  mark('ibpTest', membrane, '受试隔膜', [0.034, 0.016, 0], [0, 0.024, 0], 0.415, true)
  const bubbles = group(membrane, '泄漏气泡', [0, 0.017, 0])
  for (let i = 0; i < 8; i++)
    ball(bubbles, [((i % 3) - 1) * 0.013, 0, 0.017 + 0.008 * (i % 2)], 0.005 + (i % 3) * 0.002, 0xd9f9ff)
  painters.push((t, f) => {
    bubbles.visible = t.bubbles && (f.stage === 2 || f.stage === 3)
    bubbles.children.forEach((b, i) => (b.position.y = ((i * 0.125 + f.fraction * 2) % 1) * 0.09))
  })
}
