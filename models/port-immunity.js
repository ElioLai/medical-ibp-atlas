// Port-specific immunity. The source and coupling device are functional models.
function portImmunityRig(s, t) {
  const {
    T,
    desk,
    mark,
    group,
    bar,
    ball,
    block,
    route,
    ink,
    steel,
    alloy,
    white,
    tag,
    point,
    housing,
    texture,
    panel,
    jack,
    lcd,
    painters
  } = s
  const eft = t.route === 'eft',
    clamp = t.key === 'eftClamp',
    exempt = t.key === 'csExempt'
  const unit = group(desk, eft ? '脉冲群发生器' : '射频信号源与功放', [-0.524, 0, -0.097])
  const z = housing(unit, 0.418, 0.264, 0.314, eft ? 0x455889 : 0x205779)
  mark(
    eft ? 'burstGen' : 'rfGenerator',
    unit,
    eft ? '脉冲群发生器' : '射频信号源',
    [0, 0.28, 0],
    [0, 0.149, 0],
    0.552
  )
  const map = texture(640, 280)
  block(unit, [-0.05, 0.158, z + 0.003], [0.261, 0.119, 0.017], ink, 0.006)
  panel(unit, [-0.05, 0.158, z + 0.013], [0.249, 0.112], map, true)
  tag(unit, [-0.048, 0.248, z + 0.002], [0.256, 0.023], eft ? 'EFT   /   BURST' : 'RF   /   GENERATOR')
  s.knob(unit, 0.131, 0.178, z, 0.033)
  for (let j = 0; j < 5; j++)
    block(
      unit,
      [-0.158 + j * 0.044, 0.072, z + 0.004],
      [0.033, 0.018, 0.008],
      j === 0 ? 0x309998 : 0x587692,
      0.003
    )
  for (let j = 0; j < 6; j++)
    block(unit, [0.09 + 0.016 * j, 0.109, z + 0.001], [0.009, 0.015, 0.002], steel, 0.001)
  const led = ball(unit, [0.153, 0.247, z], 0.01, white)
  const render = lcd(map, led)
  const output = point(unit, jack(unit, [0.12, 0.065, z], [0, 0, 1], 0xe5ad3b, !exempt))
  stationMonitor(s, 0.514, -0.135, 0.98)
  const dut = stationSensor(s, [0.048, 0.142, -0.036], { scale: 0.563 })
  const end = [0.297, 0.087, -0.111]
  const { finishNetwork, finishClamp } = stationSurfaces()
  const front = [-0.023, 0, 0.191]
  let delivery
  if (clamp) {
    const strip = group(desk, '电容耦合夹', front)
    const trough = block(strip, [0, 0.055, 0], [0.575, 0.067, 0.116], new T.MeshStandardMaterial())
    finishClamp(trough)
    s.roundEdges(trough, 0.005)
    for (const x of [-0.22, 0.22]) block(strip, [x, 0.012, 0], [0.093, 0.024, 0.147], ink, 0.005)
    const connector = jack(strip, [-0.229, 0.055, 0.058], [0, 0, 1], 0xe9a239)
    mark('burstClamp', strip, '电容耦合夹', [0.094, 0.085, 0], [0, 0.042, 0], 0.73, true)
    route(
      desk,
      [
        dut.outlet,
        [0.254, 0.064, 0.009],
        [0.047, 0.02, 0.081],
        [-0.289, 0.011, 0.067],
        [-0.367, 0.05, 0.14],
        [-0.308, 0.055, 0.191]
      ],
      0.007,
      0x1f667f
    )
    route(desk, [[0.26, 0.055, 0.191], [0.342, 0.03, 0.172], [0.353, 0.021, 0.052], end], 0.007, 0x1f667f)
    delivery = [output, [-0.434, 0.016, 0.262], [-0.347, 0.013, 0.341], point(strip, connector)]
  } else {
    route(desk, [dut.outlet, [0.237, 0.047, 0.062], [0.283, 0.031, 0.058], end], 0.0065, 0x2c506d)
    if (!eft && !exempt) {
      const net = group(desk, '电源耦合去耦网络', front)
      const body = block(net, [0, 0.073, 0], [0.391, 0.134, 0.191], new T.MeshStandardMaterial())
      const face = block(net, [0, 0.074, 0.098], [0.376, 0.109, 0.014], new T.MeshStandardMaterial())
      finishNetwork(body, face, 'CDN')
      s.roundEdges(body, 0.009)
      s.roundEdges(face, 0.004)
      mark('cdn', net, '耦合去耦网络', [0, 0.074, 0.096], [0, 0.073, 0], 0.498, true)
      const input = jack(net, [-0.196, 0.077, 0], [-1, 0, 0], 0xcfa748)
      route(
        desk,
        [
          [0.17, 0.072, 0.192],
          [0.286, 0.023, 0.179],
          [0.48, 0.012, 0.041],
          [0.466, 0.064, -0.23]
        ],
        0.009,
        ink
      )
      delivery = [output, [-0.418, 0.015, 0.23], [-0.31, 0.022, 0.219], point(net, input)]
    } else if (eft) {
      delivery = [
        output,
        [-0.366, 0.017, 0.218],
        [-0.219, 0.012, 0.265],
        [0.072, 0.013, 0.25],
        [0.318, 0.013, 0.214],
        [0.475, 0.025, 0.081],
        [0.439, 0.067, -0.22]
      ]
    }
  }
  if (delivery) {
    route(desk, delivery, 0.008, ink)
    const line = new T.CatmullRomCurve3(delivery.map((a) => new T.Vector3(...a)))
    const pulses = group(desk, '传导方向光标', [0, 0, 0])
    for (let i = 0; i < 5; i++)
      ball(pulses, [0, 0, 0], 0.0096, new T.MeshBasicMaterial({ color: eft ? 0xffbc3a : 0x34cded }))
    painters.push((_, f) => {
      pulses.visible = f.stage === 1
      if (pulses.visible)
        pulses.children.forEach((dot, i) =>
          dot.position.copy(line.getPointAt((f.fraction * 2.2 + i * (eft ? 0.038 : 0.18)) % 1))
        )
    })
  }
  painters.push((t, f) => {
    const active = !exempt && f.stage === 1
    const text = exempt ? '本项豁免' : active ? (eft ? '脉冲群' : '射频注入') : f.stage > 1 ? '观察' : '待机'
    render(
      eft ? 'EFT / SIM' : 'RF / SIM',
      text,
      exempt ? '无施扰' : clamp ? '长电缆' : '电源端口',
      f.at,
      active
    )
  })
}
