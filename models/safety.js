function immunityRig(s, t) {
  const { T, desk, painters, group, block, bar, ball, ink, white, alloy, steel, mark, route, tag, light } = s
  stationMonitor(s, 0.446, -0.121)
  const dut = stationSensor(s, [0.021, 0.121, 0.149], { scale: 0.595 })
  route(
    desk,
    [dut.outlet, [0.297, 0.027, 0.134], [0.346, 0.013, 0.066], [0.282, 0.024, 0.017], [0.229, 0.084, -0.127]],
    0.007,
    ink
  )
  if (t.key === 'static') {
    const gun = group(desk, '静电放电模拟器', [-0.323, 0.253, -0.062])
    block(gun, [0, 0, 0], [0.322, 0.119, 0.107], 0x264368, 0.031)
    block(gun, [0.007, 0.003, 0], [0.298, 0.101, 0.113], 0xe6ecf3, 0.026)
    block(gun, [-0.12, 0.001, 0], [0.102, 0.127, 0.126], 0x246888, 0.017)
    const handle = block(gun, [-0.076, -0.114, 0], [0.073, 0.209, 0.084], ink, 0.018)
    handle.rotation.z = -0.241
    for (let i = 0; i < 6; i++)
      block(gun, [-0.073 - 0.005 * i, -0.09 - i * 0.019, 0.039], [0.054, 0.006, 0.007], 0x56728a, 0.002)
    block(gun, [-0.02, -0.078, 0], [0.03, 0.049, 0.053], 0xeb8a28, 0.008)
    bar(gun, [0.136, 0, 0], [0.201, 0, 0], 0.057, ink, 0.028, 32)
    bar(gun, [0.2, 0, 0], [0.234, 0, 0], 0.028, 0x157f9d, 0.016, 32)
    bar(gun, [0.232, 0, 0], [0.286, 0, 0], 0.01, alloy, 0.004, 24)
    tag(gun, [0.049, 0.006, 0.057], [0.164, 0.043], 'ESD   /   SIM', '#125674')
    const led = light(ball(gun, [-0.127, 0.011, 0.064], 0.013, white))
    route(
      gun,
      [
        [-0.098, -0.202, 0],
        [-0.142, -0.241, 0.017],
        [-0.283, -0.205, 0.026],
        [-0.286, -0.093, -0.038],
        [-0.163, -0.02, -0.013]
      ],
      0.008,
      ink
    )
    mark('esdGun', gun, '静电放电枪', [0, 0.052, 0], [0.052, -0.042, 0], 0.632)
    const contact = group(desk, '放电标记', [0.22, 0.253, -0.062])
    for (let i = 0; i < 7; i++) {
      const a = (i * 2 * Math.PI) / 7
      const ray = bar(
        contact,
        [Math.cos(a) * 0.013, Math.sin(a) * 0.013, 0.004],
        [Math.cos(a) * 0.048, Math.sin(a) * 0.048, 0.008],
        0.003,
        new T.MeshBasicMaterial({ color: 0xffa733 })
      )
      ray.castShadow = false
    }
    painters.push((t, f) => {
      const move = f.stage === 1 ? Math.min(1, f.pulse * 6, (1 - f.pulse) * 5) : 0
      gun.position.x = -0.323 + move * 0.256
      contact.visible = f.active && move > 0.96
      led(contact.visible)
    })
    return
  }
  const mast = group(desk, '对数周期天线', [-0.457, 0, -0.029])
  block(mast, [0, 0.021, 0], [0.275, 0.042, 0.218], ink, 0.011)
  bar(mast, [0, 0.042, 0], [0, 0.245, 0], 0.017, steel)
  block(mast, [0, 0.245, 0], [0.059, 0.054, 0.052], 0x32698d, 0.01)
  const array = group(mast, '天线振子', [0, 0.257, 0])
  for (const z of [-0.009, 0.009]) bar(array, [-0.231, 0, z], [0.224, 0, z], 0.008, alloy)
  for (let i = 0; i < 11; i++) {
    const x = -0.202 + i * 0.04,
      len = 0.189 * Math.pow(0.875, i)
    bar(array, [x, -len, -0.009], [x, len, 0.009], 0.004, alloy)
    for (const d of [-1, 1]) ball(array, [x, d * len, d * 0.009], 0.005, 0x224865)
  }
  tag(mast, [0, 0.028, 0.11], [0.204, 0.027], 'RF   /   3 V/m', '#f2f8fc', '#25394e')
  mark('antenna', mast, '射频天线', [-0.168, 0.415, 0], [0, 0.219, 0], 0.704)
  route(
    mast,
    [
      [-0.226, 0.255, 0.01],
      [-0.253, 0.116, 0.036],
      [-0.231, 0.015, 0.141],
      [-0.072, 0.012, 0.107]
    ],
    0.006,
    ink
  )
  const field = group(desk, '场暴露示意', [0, 0.247, -0.038])
  for (let i = 0; i < 4; i++) {
    const points = []
    for (let n = 0; n <= 30; n++) {
      const a = 1.87 * (n / 30 - 0.5)
      points.push([0.132 * Math.cos(a), 0.19 * Math.sin(a), 0])
    }
    const arc = route(
      field,
      points,
      0.004,
      new T.MeshBasicMaterial({ color: 0x1987cf, transparent: true, opacity: 0.7 })
    )
    arc.castShadow = false
  }
  painters.push((t, f) => {
    field.visible = f.stage === 1
    field.children.forEach((arc, i) => {
      const u = (i * 0.25 + f.fraction * 1.25) % 1
      arc.position.x = -0.303 + 0.383 * u
      arc.material.opacity = Math.sin(u * Math.PI) * 0.85
    })
  })
}
function makeSafetyRig(kit, t) {
  const s = stationKit(kit)
  switch (t.route) {
    case 'defib':
      defibrillationRig(s, t)
      break
    case 'leakage':
      leakageRig(s, t)
      break
    case 'dielectric':
      wettingRig(s)
      break
    case 'overpressure':
    case 'membrane':
      fluidPressureRig(s, t)
      break
    case 'esu':
      surgicalTrialRig(s, t)
      break
    case 'eft':
    case 'cs':
      portImmunityRig(s, t)
      break
    case 'rf':
    case 'esd':
      immunityRig(s, t)
      break
  }
  const parts = {}
  for (const id of t.parts) {
    if (!s.parts[id]) throw new Error('Missing apparatus ' + id + ' @ ' + t.key)
    parts[id] = s.parts[id]
  }
  kit.prepareShadows()
  return {
    parts,
    layout() {},
    update(_, out) {
      s.sample(out.trial, stationFrame(out.trial, 0))
    },
    sample(_, out, fraction) {
      s.sample(out.trial, stationFrame(out.trial, fraction))
    }
  }
}
