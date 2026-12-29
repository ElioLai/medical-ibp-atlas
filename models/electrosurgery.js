// Functional arrangement for figures 202.102–104. Clearances are compressed.
// The illustrated handpiece, return electrode and generator are training models.
function surgicalGenerator(s) {
  const {
    desk,
    group,
    block,
    bar,
    ball,
    tag,
    texture,
    panel,
    ink,
    white,
    steel,
    alloy,
    mark,
    housing,
    display,
    write,
    light,
    painters,
    jack,
    point
  } = s
  const unit = group(desk, '高频手术设备', [-0.538, 0, -0.055])
  const z = housing(unit, 0.423, 0.258, 0.345, 0x296884)
  mark('esuUnit', unit, '高频电刀', [0, 0.27, z - 0.05], [0, 0.147, 0], 0.54)
  tag(unit, [-0.086, 0.254, z + 0.001], [0.178, 0.021], 'HF SURGERY    /    SIM')
  tag(unit, [0.117, 0.254, z + 0.001], [0.105, 0.019], '400 kHz', '#fff', '#27445e')
  block(unit, [0, 0.184, z + 0.004], [0.359, 0.104, 0.014], 0x182f47, 0.006)
  const map = texture(940, 250)
  panel(unit, [0, 0.184, z + 0.012], [0.346, 0.094], map, true)
  const draw = display(map, (c, mode, active, count) => {
    c.fillStyle = '#0b2034'
    c.fillRect(0, 0, 940, 250)
    for (const i of [0, 1]) {
      const accent = i ? '#7dc4ff' : '#ffcf43'
      c.fillStyle = mode === i ? (i ? '#204c7c' : '#514229') : '#152c40'
      c.fillRect(4 + i * 470, 4, 460, 242)
      c.fillStyle = mode === i ? accent : '#5d7488'
      c.fillRect(i * 470 + 5, 5, 454, 14)
      const base = i * 470
      write(c, i ? 'COAG' : 'CUT', base + 27, 79, 52, mode === i ? accent : '#7e95aa')
      write(c, mode === i ? (i ? '100' : '300') : '—', base + 24, 211, 144, mode === i ? accent : '#5f798f')
      write(c, 'W', base + 386, 204, 55, '#e9f4ff')
      if (mode === i)
        write(c, active ? 'ON' : count ? count + ' / 5' : 'SIM', base + 428, 75, 38, '#fff', 'right')
    }
  })
  const lights = []
  for (const i of [0, 1]) {
    const x = i ? 0.09 : -0.09
    const shade = i ? 0x3287d4 : 0xffc536
    block(unit, [x, 0.111, z + 0.003], [0.169, 0.027, 0.007], shade, 0.003)
    for (const dir of [-1, 1]) {
      block(unit, [x + dir * 0.043, 0.111, z + 0.008], [0.044, 0.022, 0.006], 0xeaf2f5, 0.002)
      tag(unit, [x + dir * 0.043, 0.111, z + 0.012], [0.034, 0.016], dir < 0 ? '−' : '+')
    }
    const lamp = ball(unit, [x, 0.111, z + 0.009], 0.008, white)
    lights.push(light(lamp))
  }
  const plugs = []
  for (const i of [0, 1]) {
    const x = i ? 0.056 : -0.137
    block(unit, [x, 0.064, z + 0.004], [0.065, 0.044, 0.01], i ? 0x3a937e : 0xc6ae50, 0.004)
    plugs.push(point(unit, jack(unit, [x, 0.064, z + 0.009], [0, 0, 1], i ? 0x33b499 : 0xf3be35)))
    tag(unit, [x + 0.069, 0.062, z + 0.001], [0.064, 0.019], i ? 'NEUTRAL' : 'ACTIVE')
  }
  for (let i = 0; i < 7; i++)
    block(unit, [-0.038 + i * 0.006, 0.064, z + 0.001], [0.002, 0.025, 0.002], steel)
  for (const x of [-0.145, 0.145]) block(unit, [x, 0.304, -0.04], [0.035, 0.055, 0.043], alloy, 0.007)
  block(unit, [0, 0.332, -0.04], [0.316, 0.031, 0.043], ink, 0.012)
  painters.push((t, f) => {
    draw(t.operation, f.active, f.count)
    lights.forEach((led, i) => led(i === t.operation && f.active))
  })
  return plugs
}

function surgicalElectrodes(s, ports) {
  const {
    desk,
    group,
    block,
    bar,
    tag,
    ink,
    alloy,
    white,
    steel,
    paint,
    route,
    mark,
    T,
    light,
    point,
    painters
  } = s
  const head = group(desk, '手术电极与金属板', [-0.318, 0.305, 0.131])
  const slide = group(head, '电极夹持滑座', [0, 0, 0])
  const handle = group(slide, '电刀笔', [0, 0, 0])
  // Rear pivot for the moving pencil keeps the cable end anchored to the jig.
  const support = group(desk, '电刀笔托架', [-0.264, 0, 0.054], 'pencil')
  block(support, [0, 0.011, 0], [0.078, 0.022, 0.093], ink, 0.005)
  bar(support, [0, 0.02, 0], [0, 0.305, 0], 0.007, alloy)
  bar(support, [0, 0.305, 0], [-0.054, 0.305, 0], 0.008, steel)
  bar(support, [-0.054, 0.305, 0], [-0.054, 0.305, 0.075], 0.01, alloy)
  s.ball(head, [0, 0, 0], 0.018, ink)
  const axis = (a, b, r, color, end = r) => bar(handle, [a, 0, 0], [b, 0, 0], r, color, end, 32)
  axis(-0.038, 0.028, 0.012, ink, 0.018)
  axis(0.02, 0.055, 0.018, 0x276589, 0.024)
  axis(0.045, 0.187, 0.025, white, 0.022)
  axis(0.184, 0.226, 0.022, 0xe1ebf1, 0.014)
  axis(0.223, 0.25, 0.014, 0x255c79, 0.009)
  axis(0.25, 0.293, 0.005, alloy)
  block(handle, [0.315, 0, 0], [0.047, 0.013, 0.004], alloy, 0.0017)
  for (let j = 0; j < 6; j++) axis(0.052 + j * 0.008, 0.054 + j * 0.008, 0.0255, 0x9eb9ca)
  const buttons = [0xffc72c, 0x2984d9].map((color, i) => {
    const key = block(handle, [0.13 + 0.04 * i, 0.022, 0.008], [0.032, 0.013, 0.026], color, 0.005)
    return key
  })
  mark('pencil', head, '电刀笔与金属板', [0.117, 0.01, 0], [0.185, -0.069, 0], 0.544)
  const plate = group(desk, '试验金属板', [0.005, 0, 0.131], 'pencil')
  block(plate, [0, 0.013, 0], [0.121, 0.026, 0.135], ink, 0.006)
  bar(plate, [0, 0.026, 0], [0, 0.159, 0], 0.009, alloy)
  block(plate, [0, 0.156, 0], [0.011, 0.135, 0.122], paint(0xb6b9b8, 0.68, 0.2), 0.004)
  for (const z of [-0.047, 0.047]) bar(plate, [-0.006, 0.11, z], [-0.009, 0.11, z], 0.004, steel)
  const tip = [-0.006, 0.157, 0]
  const spark = group(plate, '模拟干扰光标', tip)
  for (const dir of [-1, 0, 1]) {
    const wire = route(
      spark,
      [
        [0, 0, 0],
        [-0.25, 0.32, 0.15 * dir],
        [-0.56, 0.41, -0.08 * dir],
        [-0.67, 0.73, 0.1 * dir],
        [-1, 1, 0]
      ],
      dir === 0 ? 0.077 : 0.044,
      new T.MeshBasicMaterial({ color: dir === 0 ? 0xffffe7 : 0x48d9ff })
    )
    wire.castShadow = false
  }
  // A restrained luminous patch marks the affected area, without repeated flashes.
  const glow = new T.PointLight(0x53cfff, 0, 0.19)
  glow.position.set(-0.026, 0.179, 0.016)
  plate.add(glow)
  route(
    desk,
    [
      ports[0],
      [-0.67, 0.047, 0.263],
      [-0.57, 0.009, 0.307],
      [-0.37, 0.032, 0.24],
      [-0.305, 0.089, 0.199],
      [-0.31, 0.25, 0.158],
      [-0.332, 0.311, 0.131]
    ],
    0.007,
    0x385577
  )
  const neutral = group(desk, '中性电极 N', [0.047, 0.009, 0.293])
  block(neutral, [0, 0, 0], [0.212, 0.014, 0.131], 0x5a849b, 0.006)
  block(neutral, [0, 0.009, 0], [0.19, 0.005, 0.112], alloy, 0.002)
  tag(neutral, [0, 0.012, 0], [0.071, 0.064], 'N', '#17304c', '#bdcfdb', true)
  block(neutral, [-0.112, 0, 0], [0.025, 0.018, 0.035], 0x2e9582, 0.005)
  mark('neutralPlate', neutral, '中性电极 N', [0.028, 0.012, 0.02], [0, 0.013, 0], 0.35, true)
  route(
    desk,
    [ports[1], [-0.471, 0.026, 0.247], [-0.32, 0.009, 0.345], [-0.173, 0.009, 0.297], [-0.074, 0.01, 0.293]],
    0.006,
    0x168479
  )
  painters.push((t, f) => {
    const swing =
      f.stage === 1
        ? Math.min(1, Math.max(0, (f.pulse - 0.08) * 2.4), Math.max(0, (0.99 - f.pulse) * 2.6))
        : 1
    slide.rotation.z = f.stage === 1 ? -0.45 + 0.15 * swing : -0.09
    handle.position.x = f.stage === 1 ? 0.013 - 0.049 * swing : -0.034
    buttons.forEach((key, i) => (key.position.y = t.operation === i && f.active ? 0.016 : 0.023))
    const end = point(handle, [0.338, 0, 0])
    spark.visible = f.active
    spark.scale.set(Math.max(0.005, -0.001 - end[0]), Math.max(0.006, end[1] - 0.157), 0.044)
    glow.intensity = f.active ? 0.006 : 0
  })
}
function surgicalTrialRig(s, t) {
  const { desk, group, block, bar, steel, alloy, tag, mark, route, clamp, ball, light, painters, white } = s
  const ports = surgicalGenerator(s)
  surgicalElectrodes(s, ports)
  stationMonitor(s, 0.528, -0.1, 0.97)
  if (t.key === 'esuBox') {
    const box = group(desk, '金属模拟盒', [0.059, 0, -0.158])
    block(box, [0, 0.088, 0], [0.324, 0.176, 0.215], alloy, 0.014)
    block(box, [0, 0.172, 0], [0.326, 0.012, 0.218], steel, 0.005)
    block(box, [0, 0.093, 0.107], [0.298, 0.14, 0.007], 0x294360, 0.003)
    tag(box, [0, 0.133, 0.112], [0.228, 0.037], 'IBP   /   SIMULATOR', '#e1edf5', '#294360')
    tag(box, [0.031, 0.076, 0.112], [0.189, 0.048], '100 mmHg', '#7bf6d8', '#0a2337')
    s.knob(box, -0.097, 0.073, 0.11, 0.023)
    const led = light(ball(box, [0.133, 0.136, 0.114], 0.007, white))
    painters.push((t, f) => led(f.active))
    mark('signalBox', box, '电气模拟盒', [0.007, 0.178, 0], [0, 0.097, 0], 0.438)
    route(
      desk,
      [
        [0.222, 0.071, -0.147],
        [0.265, 0.036, -0.11],
        [0.275, 0.06, -0.051],
        [0.312, 0.098, -0.058]
      ],
      0.007,
      0x2a526a
    )
  } else {
    stationReservoir(s, [-0.072, 0, -0.167], true)
    const sensor = stationSensor(s, [0.205, 0.148, 0.042], { scale: 0.46 })
    route(
      desk,
      [[-0.058, 0.139, -0.098], [-0.032, 0.117, -0.03], [0.04, 0.156, 0.031], sensor.inlet],
      0.009,
      0x59bbcf
    )
    route(
      desk,
      [
        sensor.outlet,
        [0.403, 0.044, 0.078],
        [0.382, 0.014, 0.132],
        [0.308, 0.023, 0.082],
        [0.316, 0.093, -0.075]
      ],
      0.006,
      0x264263
    )
  }
  // Traces stop at the enclosure. A classroom view is not a terminal diagram.
  route(
    desk,
    [
      [0.009, 0.078, 0.126],
      [0.027, 0.029, 0.061],
      [-0.066, 0.012, 0.015],
      [-0.062, 0.048, -0.094]
    ],
    0.004,
    0x6f8291
  )
  route(
    desk,
    [
      [0.151, 0.01, 0.296],
      [0.236, 0.008, 0.262],
      [0.219, 0.008, 0.007],
      [0.032, 0.009, -0.035],
      [-0.028, 0.041, -0.104]
    ],
    0.004,
    0x658a8f
  )
}
