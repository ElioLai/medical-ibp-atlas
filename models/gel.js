/* Inline, non-separable pressure transducer. The cut hides the front half
 * rather than moving the silicon, gel and liquid away from one another. */
function gelTransducer(kit, parent) {
  const { T, group, block, bar, ball, route, paint, solid, gold } = kit
  const whole = group(parent, 'Inline pressure transducer', [0, 0, 0], 'channel')
  const channel = group(whole, 'Fluid channel', [0, 0, 0], 'channel')
  const valve = group(whole, 'Three-way stopcock', [-0.199, 0, 0], 'valve')
  const gel = group(whole, 'Dielectric gel', [0, -0.039, 0], 'gel')
  const die = group(whole, 'Silicon die', [0, -0.065, 0], 'die')
  const vent = group(whole, 'Air reference', [0, -0.109, 0], 'vent')
  const cable = group(whole, 'Ribbon and strain relief', [0.192, -0.098, -0.061], 'cable')
  const front = group(whole, 'Removable viewing plane', [0, 0, 0], 'channel')
  const detail = group(whole, 'Section markings', [0, 0, 0])
  const ivory = paint(0xf0f4fb, 0.02, 0.36)
  function clear(hex, opacity) {
    return new T.MeshPhysicalMaterial({
      color: hex,
      opacity,
      transparent: true,
      depthWrite: false,
      roughness: 0.19,
      clearcoat: 0.9,
      clearcoatRoughness: 0.2,
      side: T.DoubleSide
    })
  }
  const glass = clear(0x7d85cf, 0.28),
    edge = clear(0x6264b4, 0.6),
    crystal = clear(0xb8d7f5, 0.6)
  const liquid = clear(0x138bd8, 0.75),
    fill = clear(0x1bb78c, 0.43),
    silicone = clear(0x46cbaa, 0.56)
  const navy = paint(0x213d5d, 0.26, 0.34)
  const handle = stopcock(kit, valve, crystal, ivory)
  const tube = (from, to, r, mat, r2 = r) => bar(channel, [from, 0, 0], [to, 0, 0], r, mat, r2, 40)
  for (const sign of [-1, 1]) {
    tube(sign * 0.096, sign * 0.163, 0.023, crystal)
    tube(sign * 0.095, sign * 0.165, 0.009, liquid)
    for (const x of [0.113, 0.121, 0.146]) tube(sign * x, sign * (x + 0.004), 0.025, edge)
    // Moulded rails with through slots behind the pressure chamber.
    for (const x of [-0.082, 0.082])
      block(channel, [x, sign * 0.089 - 0.048, -0.07], [0.016, 0.036, 0.013], glass, 0.004)
    block(channel, [0, sign * 0.104 - 0.048, -0.07], [0.18, 0.012, 0.013], edge, 0.004)
  }
  // Flush-port end. The teaching layout places the reference source on the left.
  tube(0.152, 0.213, 0.026, glass, 0.022)
  tube(0.21, 0.237, 0.016, crystal, 0.012)
  tube(0.233, 0.251, 0.018, ivory)
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5
    block(channel, [0.241, 0.018 * Math.sin(a), 0.018 * Math.cos(a)], [0.017, 0.003, 0.003], ivory)
  }
  block(channel, [0.182, 0.025, 0], [0.036, 0.035, 0.024], ivory, 0.005)
  block(channel, [0.182, 0.043, 0], [0.052, 0.012, 0.03], 0xf1b62c, 0.004)
  // Both halves meet at z=0. No solid wall traverses the pressure path or the vent.
  for (const frontHalf of [false, true]) {
    const s = frontHalf ? 1 : -1
    const shell = frontHalf ? front : channel
    const fluid = frontHalf ? front : gel
    const chip = frontHalf ? front : die
    const ceramic = frontHalf ? front : vent
    const offset = (object, y) => y - object.position.y
    block(shell, [0, 0.022, s * 0.03], [0.21, 0.014, 0.06], glass, 0.004)
    block(shell, [0, -0.046, s * 0.06], [0.21, 0.149, 0.01], glass, 0.005)
    block(shell, [0, 0, s * 0.025], [0.211, 0.03, 0.05], liquid, 0.004)
    for (const side of [-1, 1]) {
      block(shell, [side * 0.091, -0.056, s * 0.029], [0.026, 0.082, 0.058], glass, 0.004)
      block(shell, [side * 0.081, -0.052, s * 0.026], [0.007, 0.074, 0.052], edge, 0.002)
      block(chip, [side * 0.041, offset(chip, -0.079), s * 0.023], [0.018, 0.033, 0.046], navy, 0.002)
      block(ceramic, [side * 0.056, offset(ceramic, -0.104), s * 0.029], [0.085, 0.017, 0.058], ivory, 0.002)
      block(
        ceramic,
        [side * 0.058, offset(ceramic, -0.116), s * 0.029],
        [0.089, 0.009, 0.058],
        0x216876,
        0.002
      )
      block(ceramic, [side * 0.017, offset(ceramic, -0.112), s * 0.027], [0.006, 0.033, 0.054], 0xa8c5d7)
    }
    block(fluid, [0, offset(fluid, -0.0385), s * 0.026], [0.155, 0.047, 0.052], fill, 0.002)
    block(chip, [0, offset(chip, -0.079), s * 0.04], [0.067, 0.033, 0.012], navy)
    block(ceramic, [0, offset(ceramic, -0.108), s * 0.037], [0.028, 0.025, 0.044], ivory)
  }
  const membraneMat = paint(0x274867, 0.38, 0.26)
  membraneMat.side = T.DoubleSide
  const sheets = []
  for (const side of [-1, 1]) {
    const g = new T.PlaneGeometry(0.065, 0.034, 32, 12)
    g.rotateX(-Math.PI / 2)
    g.translate(0, 0, side * 0.017)
    solid(side < 0 ? die : front, g, membraneMat, [0, side < 0 ? 0.002 : -0.063, 0])
    sheets.push(g)
  }
  // A clamped plate deflects under the liquid-to-air pressure difference.
  // Amplitude is exaggerated. This is not a calibrated displacement model.
  const strip = new T.PlaneGeometry(0.065, 0.0036, 32, 1)
  solid(die, strip, navy, [0, 0, 0.0003])
  const interfaceMesh = new T.PlaneGeometry(0.065, 0.047, 32, 1)
  solid(gel, interfaceMesh, silicone, [0, 0.0005, 0])
  function deflect(pressure) {
    const amplitude = 0.012 * T.MathUtils.clamp(pressure / 200, -1, 1)
    for (const geom of [...sheets, strip, interfaceMesh]) {
      const pos = geom.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const a = 1 - (pos.getX(i) / 0.0325) ** 2
        const b = 1 - (pos.getZ(i) / 0.034) ** 2
        const dy = amplitude * a * a * b * b
        const y =
          geom === strip
            ? (i < 33 ? 0.0018 : -0.0018) - dy
            : geom === interfaceMesh
              ? i < 33
                ? 0.0235
                : -0.0235 - dy
              : -dy
        pos.setY(i, y)
      }
      pos.needsUpdate = true
      geom.computeVertexNormals()
    }
  }
  // Peripheral contacts and wire bonds. The cable is independent of the air port.
  for (const s of [-1, 1]) {
    for (const z of [-0.01, -0.031]) {
      block(die, [s * 0.041, 0.003, z], [0.013, 0.002, 0.008], gold)
      block(die, [s * 0.069, -0.029, z], [0.012, 0.003, 0.012], gold)
      route(
        die,
        [
          [s * 0.041, 0.004, z],
          [s * 0.054, 0.021, z],
          [s * 0.063, 0.009, z],
          [s * 0.069, -0.029, z]
        ],
        0.00135,
        gold
      )
    }
  }
  function arrow(x, y0, y1, mat, id) {
    const part = group(detail, 'Pressure direction', [x, 0, 0.006], id)
    const shoulder = y1 - 0.008 * Math.sign(y1 - y0)
    bar(part, [0, y0, 0], [0, shoulder, 0], 0.0017, mat)
    bar(part, [0, shoulder, 0], [0, y1, 0], 0.005, mat, 0.0001)
  }
  for (const x of [-0.027, 0, 0.027]) arrow(x, 0.006, -0.041, 0x075598, 'gel')
  arrow(0, -0.147, -0.084, 0xe07a1f, 'vent')
  block(cable, [-0.063, 0, 0], [0.076, 0.031, 0.036], ivory, 0.006)
  for (let i = 0; i < 5; i++)
    block(cable, [-0.047 + i * 0.008, 0, 0], [0.004, 0.032 - i * 0.001, 0.037], 0xb3c3d6, 0.001)
  block(cable, [0.056, 0.001, 0], [0.145, 0.017, 0.029], 0xd5e3ed, 0.006)
  const bubble = ball(channel, [-0.129, 0.005, 0.007], 0.007, crystal)
  bubble.visible = false
  return {
    whole,
    channel,
    valve,
    handle,
    gel,
    die,
    vent,
    cable,
    bubble,
    deflect,
    explode(amount) {
      front.visible = !amount
      detail.visible = !!amount
    }
  }
}
