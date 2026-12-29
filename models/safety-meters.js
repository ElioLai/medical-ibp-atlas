// Generic training faces. The relative display and control positions follow
// conventional bench instruments. They are not replicas or operating panels.
function dielectricTester(s, pos, scale = 1) {
  const {
    desk,
    group,
    mark,
    bar,
    ball,
    block,
    housing,
    texture,
    panel,
    lcd,
    knob,
    tag,
    ink,
    white,
    steel,
    painters
  } = s
  const unit = group(desk, '电介质强度试验仪', pos)
  unit.scale.setScalar(scale)
  const z = housing(unit, 0.475, 0.191, 0.365, 0x984134)
  mark('hipotUnit', unit, '电气耐压仪', [0, 0.213, 0.05], [0, 0.126, 0.029], 0.595 * scale)
  const map = texture(640, 280)
  block(unit, [-0.019, 0.13, z + 0.003], [0.227, 0.111, 0.014], ink, 0.006)
  panel(unit, [-0.019, 0.13, z + 0.011], [0.215, 0.098], map, true)
  const led = ball(unit, [-0.182, 0.134, z + 0.008], 0.008, white)
  const update = lcd(map, led)
  tag(unit, [-0.184, 0.167, z + 0.001], [0.068, 0.025], 'HIPOT', '#821915')
  block(unit, [-0.181, 0.135, z + 0.003], [0.06, 0.024, 0.007], 0x88321e, 0.003)
  tag(unit, [-0.187, 0.099, z + 0.001], [0.06, 0.028], '!  HV', '#6b2700', '#ffbe3b')
  for (const [i, x] of [-0.155, -0.203].entries()) {
    bar(unit, [x, 0.065, z], [x, 0.065, z + 0.018], 0.02, i ? ink : 0xc63c32, 0.019, 32)
    bar(unit, [x, 0.065, z + 0.018], [x, 0.065, z + 0.027], 0.012, ink)
  }
  for (let i = 0; i < 5; i++) {
    block(unit, [-0.107 + i * 0.043, 0.056, z + 0.004], [0.034, 0.014, 0.008], 0x546e8a, 0.002)
    for (let j = 0; j < 3; j++)
      block(
        unit,
        [0.11 + i * 0.022, 0.171 - j * 0.014, z + 0.004],
        [0.017, 0.009, 0.006],
        j === 1 ? 0x7990aa : 0x9aaebe,
        0.002
      )
  }
  knob(unit, 0.134, 0.087, z, 0.026)
  for (const [j, y] of [0.115, 0.069].entries()) {
    bar(unit, [0.187, y, z], [0.187, y, z + 0.006], 0.021, steel, 0.021, 32)
    bar(unit, [0.187, y, z + 0.006], [0.187, y, z + 0.016], 0.016, j ? 0xca3732 : 0x098c6d, 0.014, 32)
  }
  bar(unit, [-0.134, 0.215, -0.022], [-0.134, 0.237, -0.022], 0.039, ink, 0.039, 36)
  const warning = bar(unit, [-0.134, 0.237, -0.022], [-0.134, 0.289, -0.022], 0.033, white, 0.027, 36)
  const alert = s.light(warning)
  painters.push((t, f) => {
    const fault = f.stage >= 2 && t.breakdown
    const testing = f.stage === 2 && !fault
    alert(testing, fault)
    update(
      'HIPOT  /  SIM',
      fault ? '击穿' : testing ? '耐压检查' : f.stage === 1 ? '等待' : f.stage === 3 ? '已结束' : '待机',
      fault ? 'STOP' : testing ? '8.8.3' : '绝缘路径核查',
      f.at,
      testing,
      fault
    )
  })
  return unit
}
function leakageAnalyzer(s, pos, scale = 1) {
  const {
    desk,
    group,
    mark,
    bar,
    ball,
    block,
    housing,
    texture,
    panel,
    tag,
    ink,
    white,
    steel,
    alloy,
    display,
    write,
    light,
    painters
  } = s
  const unit = group(desk, '电气安全分析仪', pos)
  unit.scale.setScalar(scale)
  const z = housing(unit, 0.47, 0.207, 0.337, 0x167970)
  mark('analyzer', unit, '安规分析仪', [0, 0.232, 0.03], [0, 0.13, 0.012], 0.576 * scale)
  const map = texture(640, 458)
  block(unit, [0.088, 0.126, z + 0.003], [0.209, 0.158, 0.015], ink, 0.007)
  panel(unit, [0.088, 0.126, z + 0.012], [0.198, 0.143], map, true)
  const led = light(ball(unit, [0.206, 0.153, z + 0.004], 0.006, white))
  block(unit, [0.206, 0.102, z + 0.004], [0.016, 0.027, 0.007], ink, 0.003)
  tag(unit, [-0.116, 0.19, z + 0.001], [0.17, 0.02], 'SAFETY ANALYZER', '#17635b')
  block(unit, [-0.188, 0.111, z + 0.004], [0.047, 0.116, 0.012], 0x93a9bc, 0.006)
  block(unit, [-0.188, 0.13, z + 0.009], [0.029, 0.055, 0.022], ink, 0.004)
  block(unit, [-0.188, 0.132, z + 0.019], [0.032, 0.021, 0.012], 0x38a48c, 0.004)
  tag(unit, [-0.187, 0.075, z + 0.013], [0.04, 0.017], 'EUT')
  // Generic socket and interchangeable measurement terminals.
  block(unit, [-0.104, 0.085, z + 0.006], [0.099, 0.058, 0.016], 0x8099ab, 0.006)
  block(unit, [-0.104, 0.085, z + 0.013], [0.084, 0.046, 0.011], white, 0.004)
  for (const x of [-0.123, -0.085]) block(unit, [x, 0.084, z + 0.019], [0.007, 0.021, 0.002], ink)
  bar(unit, [-0.104, 0.1, z + 0.019], [-0.104, 0.1, z + 0.02], 0.005, ink)
  for (const [i, x] of [-0.138, -0.096, -0.054].entries()) {
    bar(unit, [x, 0.149, z], [x, 0.149, z + 0.012], 0.016, i === 0 ? 0xbd4232 : i === 1 ? ink : 0x098678)
    bar(unit, [x, 0.149, z + 0.012], [x, 0.149, z + 0.015], 0.008, alloy)
    bar(unit, [x, 0.149, z + 0.015], [x, 0.149, z + 0.016], 0.005, ink)
  }
  const render = display(map, (c, value, text, level) => {
    c.fillStyle = '#0d2636'
    c.fillRect(0, 0, 640, 458)
    c.fillStyle = '#165563'
    c.fillRect(0, 0, 640, 85)
    write(c, 'MD   /   LEAKAGE', 26, 60, 49, '#e0fcff')
    write(c, value, 319, 246, 144, '#70f4d8', 'center', 594)
    write(c, text, 319, 358, 64, '#edf5ff', 'center', 590)
    for (let i = 0; i < 16; i++) {
      c.fillStyle = i < level ? '#6ae4c9' : '#365668'
      c.fillRect(22 + i * 37, 398, 30, 25)
    }
  })
  painters.push((t, f) => {
    const measuring = t.route === 'leakage' && f.stage >= 2
    const after = t.route !== 'leakage' && f.stage === 3
    led(measuring || after)
    render(
      measuring ? t.reading + ' µA' : after ? '复测' : '— µA',
      measuring
        ? '教学读数'
        : after
          ? '漏电流'
          : f.stage === 0
            ? '待测'
            : t.route === 'leakage'
              ? '核对边界'
              : '待复测',
      measuring || after ? Math.round(f.at * 16) : 0
    )
  })
  return unit
}

function recoveryScope(s) {
  const { desk, mark, group, block, bar, route, ink, steel, display, write, painters } = s
  const base = group(desk, '示波器支架', [0.024, 0, -0.193], 'eventScope')
  for (const x of [-0.151, 0.151]) {
    block(base, [x, 0.059, 0], [0.031, 0.118, 0.157], steel, 0.004)
    block(base, [x, 0.01, 0], [0.061, 0.02, 0.202], ink, 0.006)
  }
  block(base, [0, 0.113, 0], [0.428, 0.016, 0.21], ink, 0.005)
  const scope = createInstruments(s).scope(desk, [0.024, 0.121, -0.193])
  scope.unit.scale.setScalar(0.837)
  mark('eventScope', scope.unit, '观察示波器', [0, 0.312, 0], [-0.031, 0.163, 0], 0.559)
  route(
    desk,
    [
      s.point(scope.unit, scope.input),
      [0.077, 0.105, 0.014],
      [-0.003, 0.018, 0.047],
      [-0.046, 0.037, 0.142],
      [-0.121, 0.047, 0.185]
    ],
    0.005,
    0x1b435c
  )
  const render = display(scope.unit.userData.screen, (c, stage, position) => {
    c.fillStyle = '#091d2a'
    c.fillRect(0, 0, 960, 600)
    c.fillStyle = '#213c4c'
    for (let x = 45; x < 947; x += 86) c.fillRect(x, 102, 3, 375)
    for (let y = 104; y < 478; y += 62) c.fillRect(45, y, 860, 3)
    write(c, 'CH 1   /   EVENT', 42, 73, 63, '#e4f4ff')
    write(c, '模拟事件 · 无刻度', 44, 561, 58, '#aacadf')
    c.lineWidth = 13
    c.strokeStyle = '#ffda61'
    c.beginPath()
    for (let i = 0; i < 860; i++) {
      // The pulse marker is deliberately uncalibrated. No test voltage or energy is inferred.
      const pulse = i < 232 || stage === 0 ? 0 : Math.min(1, (i - 232) / 21) * Math.exp(-(i - 251) / 106)
      if (stage === 1 && i > position * 860) break
      if (i === 0) c.moveTo(45, 420)
      else c.lineTo(45 + i, 420 - 262 * pulse)
    }
    c.stroke()
    if (stage > 0) {
      c.fillStyle = '#56e1cf'
      c.fillRect(45 + Math.min(1, position) * 860, 106, 5, 376)
    }
  })
  painters.push((t, f) => render(f.stage, f.stage === 1 ? Math.round(f.fraction * 40) / 40 : 1))
}
