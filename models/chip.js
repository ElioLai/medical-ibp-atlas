/* Magnified functional overlay. The trace positions and deflection scale are
 * explanatory only. The labels match the four-arm schematic in BenchDraw. */
function bridgeMicroscope(kit, parent) {
  const { T, group, block, route, gold, paint, texture, panel, place } = kit
  const whole = group(parent, 'Gauge overlay on diaphragm', [0, -0.065, 0], 'die')
  const rim = paint(0x274b69, 0.25, 0.36)
  const ceramic = paint(0xdce8eb, 0.01, 0.53)
  // A square aperture below the clamped membrane leaves the reference side open.
  for (const side of [-1, 1]) {
    block(whole, [side * 0.048, -0.006, 0], [0.021, 0.012, 0.117], rim, 0.0015)
    block(whole, [0, -0.006, side * 0.048], [0.075, 0.012, 0.021], rim, 0.001)
    block(whole, [side * 0.042, -0.0155, 0], [0.053, 0.007, 0.133], ceramic, 0.001)
    block(whole, [0, -0.0155, side * 0.041], [0.031, 0.007, 0.051], ceramic, 0.001)
  }
  const nodes = [
    ['EXC+', 0, -1],
    ['EXC−', 0, 1],
    ['SIG+', -1, 0],
    ['SIG−', 1, 0]
  ]
  for (const [name, x, z] of nodes) {
    block(whole, [0.041 * x, 0.0003, 0.041 * z], [x ? 0.007 : 0.011, 0.001, x ? 0.011 : 0.007], gold, 0.0008)
    block(whole, [0.062 * x, -0.011, 0.062 * z], [0.007, 0.0015, 0.007], gold, 0.0008)
    route(
      whole,
      [
        [0.041 * x, 0.001, 0.041 * z],
        [0.052 * x, 0.008, 0.052 * z],
        [0.062 * x, -0.011, 0.062 * z]
      ],
      0.00057,
      gold
    )
    const label = texture(300, 98, (ctx) => {
      ctx.fillStyle = '#102e48'
      ctx.fillRect(0, 0, 300, 98)
      ctx.fillStyle = '#e2f6ff'
      ctx.font = 'bold 76px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(name, 150, 75)
    })
    const plate = panel(
      whole,
      [x ? 0.048 * x : 0.024, 0.0014, z ? z * 0.049 : 0.021],
      [0.026, 0.0085],
      label,
      true
    )
    plate.rotation.x = -Math.PI / 2
  }
  // Three maps let the gauges change sign without redrawing a texture on every frame.
  function traceMap(sign) {
    return texture(1024, 1024, (ctx) => {
      const base = ctx.createRadialGradient(512, 512, 10, 512, 512, 680)
      base.addColorStop(0, '#4986ac')
      base.addColorStop(0.76, '#285376')
      base.addColorStop(1, '#1b3b60')
      ctx.fillStyle = base
      ctx.fillRect(0, 0, 1024, 1024)
      ctx.strokeStyle = '#76b6d33d'
      ctx.lineWidth = 2
      for (let k = 0; k <= 1024; k += 64) {
        ctx.beginPath()
        ctx.moveTo(0, k)
        ctx.lineTo(1024, k)
        ctx.moveTo(k, 0)
        ctx.lineTo(k, 1024)
        ctx.stroke()
      }
      for (const [i, dx, dz, dir] of [
        [1, -1, -1, -1],
        [2, -1, 1, 1],
        [3, 1, -1, 1],
        [4, 1, 1, -1]
      ]) {
        const x = 512 + dx * 229,
          z = 512 + dz * 229
        const tone = dir * sign
        ctx.save()
        ctx.translate(x, z)
        ctx.rotate((-dx * dz * Math.PI) / 4)
        ctx.strokeStyle = '#eac465'
        ctx.lineWidth = 17
        ctx.lineJoin = 'round'
        ctx.beginPath()
        ctx.moveTo(-330, 0)
        ctx.lineTo(-141, 0)
        ctx.moveTo(141, 0)
        ctx.lineTo(330, 0)
        ctx.stroke()
        ctx.beginPath()
        ctx.roundRect(-151, -81, 302, 162, 18)
        ctx.fillStyle = '#192f49'
        ctx.fill()
        ctx.strokeStyle = tone > 0 ? '#ff7669' : tone < 0 ? '#7cd6ff' : '#e8e3ce'
        ctx.lineWidth = 13
        ctx.beginPath()
        ctx.moveTo(-148, 0)
        ctx.lineTo(-120, 0)
        for (let j = 0; j < 7; j++) {
          const dy = j % 2 ? 51 : -51
          ctx.lineTo(-120 + 40 * j, dy)
          if (j < 6) ctx.lineTo(-80 + 40 * j, dy)
        }
        ctx.lineTo(120, 0)
        ctx.lineTo(148, 0)
        ctx.stroke()
        ctx.restore()
        ctx.font = 'bold 87px Arial'
        ctx.fillStyle = '#ffffff'
        ctx.textAlign = 'center'
        ctx.fillText('R' + i + (tone > 0 ? ' ↑' : tone < 0 ? ' ↓' : ''), 512 + dx * 351, 512 + dz * 340 + 29)
      }
      for (const [, x, z] of nodes) {
        ctx.fillStyle = '#faca63'
        ctx.fillRect(x ? (x < 0 ? 0 : 964) : 483, z ? (z < 0 ? 0 : 964) : 483, 60, 60)
      }
    })
  }
  const maps = [traceMap(-1), traceMap(0), traceMap(1)]
  const geometry = new T.PlaneGeometry(0.076, 0.076, 48, 48)
  geometry.rotateX(-Math.PI / 2)
  const material = new T.MeshStandardMaterial({
    map: maps[1],
    roughness: 0.69,
    metalness: 0.09,
    side: T.DoubleSide
  })
  place(whole, new T.Mesh(geometry, material), [0, 0.0003, 0])
  const positions = geometry.attributes.position
  const profile = Float32Array.from({ length: positions.count }, (_, n) => {
    const factor = (u) => Math.max(0, 1 - (u / 0.038) ** 2) ** 2
    return factor(positions.getX(n)) * factor(positions.getZ(n))
  })
  function update(pressure) {
    material.map = maps[Math.sign(pressure) + 1]
    const amplitude = T.MathUtils.clamp(pressure / 300, -1, 1) * 0.011
    for (let i = 0; i < profile.length; i++) positions.setY(i, -profile[i] * amplitude)
    positions.needsUpdate = true
    geometry.computeVertexNormals()
  }
  // Non-current maps must follow the lifetime of this rig as well.
  material.addEventListener('dispose', () => {
    for (const map of maps) if (map !== material.map) map.dispose()
  })
  return { whole, update }
}
