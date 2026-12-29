/* Enlarged teaching model with a transparent fluid chamber and removable pad.
   The bridge illustrates the principle. Actual sensor construction depends on the device. */
function transducer(kit, parent) {
  const { T, group, bar, block, ball, route, place, contact, ink, white, alloy, gold, paint } = kit
  const whole = group(parent, 'Pressure transducer', [0, 0, 0], 'sensor')
  const lid = group(whole, 'Dome and fluid channel', [0, 0, 0], 'dome')
  const valve = group(lid, 'Stopcock', [-0.199, 0, 0], 'valve')
  const pad = group(whole, 'Sensing pad', [0, 0, -0.052], 'pad')
  const ivory = paint(0xf8fafc, 0.04, 0.34)
  const glass = (color, opacity) =>
    new T.MeshPhysicalMaterial({
      color,
      roughness: 0.16,
      metalness: 0.08,
      transparent: true,
      opacity,
      depthWrite: false,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
      side: T.DoubleSide
    })
  const blue = glass(0x56b8ec, 0.32),
    rim = glass(0x2a94d1, 0.67),
    ice = glass(0xd5f1ff, 0.72)
  function ring(g, x, y, z, r, w, color) {
    return place(g, new T.Mesh(new T.TorusGeometry(r, w, 12, 64), paint(color)), [x, y, z])
  }
  function collar(obj, x0, x1, r, mat, r1 = r) {
    return bar(obj, [x0, 0, 0], [x1, 0, 0], r, mat, r1, 40)
  }
  function axis(obj, z0, z1, r, mat, r1 = r) {
    return bar(obj, [0, 0, z0], [0, 0, z1], r, mat, r1, 56)
  }
  // The two guide wings are open so the mating pad remains visible from behind.
  block(lid, [0, 0, -0.014], [0.148, 0.178, 0.058], blue, 0.012)
  for (const sign of [-1, 1]) {
    block(lid, [0, sign * 0.084, -0.005], [0.142, 0.01, 0.044], rim, 0.003)
    block(lid, [sign * 0.068, 0, -0.01], [0.009, 0.166, 0.054], rim, 0.004)
    block(lid, [0, sign * 0.066, -0.041], [0.132, 0.026, 0.012], ice, 0.004)
  }
  axis(lid, -0.04, 0.019, 0.066, blue)
  ring(lid, 0, 0, 0.021, 0.061, 0.004, rim)
  ring(lid, 0, 0, 0.022, 0.051, 0.003, ice)
  ring(lid, 0, 0, 0.023, 0.033, 0.004, 0x9bcee1)
  axis(lid, 0.009, 0.023, 0.031, ice)
  for (const sign of [-1, 1]) {
    collar(lid, 0.03 * sign, 0.149 * sign, 0.02, blue)
    collar(lid, 0.047 * sign, 0.15 * sign, 0.014, rim)
    collar(lid, 0.024 * sign, 0.148 * sign, 0.007, 0x4ac8ec)
    for (const x of [0.078, 0.087, 0.136]) collar(lid, x * sign, (x + 0.004) * sign, 0.023, rim)
  }
  collar(lid, 0.099, 0.158, 0.029, blue, 0.026)
  collar(lid, 0.155, 0.187, 0.018, ice, 0.013)
  collar(lid, 0.184, 0.209, 0.013, rim, 0.009)
  collar(lid, 0.209, 0.21, 0.006, 0x27668d)
  for (const s of [-1, 1]) block(lid, [0.126, s * 0.033, 0], [0.053, 0.015, 0.026], ice, 0.004)
  const handle = stopcock(kit, valve, ice, ivory)
  // Mating reusable pad, cable relief and circular gold-coloured sensing surface.
  block(pad, [0, 0, -0.024], [0.146, 0.174, 0.045], ivory, 0.012)
  for (const sign of [-1, 1]) {
    for (const edge of [-1, 1])
      block(pad, [edge * 0.062, sign * 0.091, -0.027], [0.022, 0.05, 0.018], ivory, 0.004)
    block(pad, [0, sign * 0.114, -0.027], [0.146, 0.012, 0.018], ivory, 0.004)
    block(pad, [0, sign * 0.077, 0.001], [0.143, 0.01, 0.012], 0xc1cbd7, 0.003)
  }
  axis(pad, -0.004, 0.011, 0.059, ivory)
  axis(pad, 0.011, 0.014, 0.047, 0xa6b7bd)
  const face = group(pad, 'Gold-coloured contact face', [0, 0, 0.014], 'cover')
  // Colour and profile are visible. Neither the material nor the mechanism is inferred.
  const satin = paint(0xe9b842, 0.43, 0.32)
  axis(face, 0, 0.005, 0.041, 0xb37d25)
  const crown = ball(face, [0, 0, 0.005], 0.04, satin)
  crown.scale.z = 0.13
  ring(face, 0, 0, 0.004, 0.0395, 0.0011, satin)
  ring(pad, 0, 0, 0.018, 0.043, 0.002, 0xfaf6e8)
  const relief = group(pad, 'Cable relief', [0.072, -0.055, -0.025], 'cable')
  collar(relief, 0, 0.085, 0.021, ivory, 0.012)
  for (let i = 0; i < 5; i++)
    collar(relief, 0.012 + i * 0.012, 0.017 + i * 0.012, 0.022 - i * 0.0017, 0xc4d0db)
  const shortLead = route(
    pad,
    [
      [0.153, -0.055, -0.025],
      [0.193, -0.066, -0.022],
      [0.242, -0.105, -0.012],
      [0.32, -0.097, -0.009]
    ],
    0.011,
    0x27576e
  )
  shortLead.userData.part = 'cable'
  const bubble = ball(lid, [-0.122, 0.004, 0.009], 0.008, ice)
  bubble.visible = false
  return {
    whole,
    lid,
    valve,
    pad,
    face,
    handle,
    bubble,
    shortLead,
    explode(amount) {
      lid.position.set(0, 0.123 * amount, 0.033 * amount)
      pad.position.set(0, -0.123 * amount, -0.052 - 0.025 * amount)
      handle.rotation.z = amount * 0.27
    }
  }
}
function stopcock(kit, valve, ice, ivory) {
  const { bar, group, block } = kit
  const collar = (obj, x0, x1, r, mat) => bar(obj, [x0, 0, 0], [x1, 0, 0], r, mat, r, 40)
  const axis = (obj, z0, z1, r, mat) => bar(obj, [0, 0, z0], [0, 0, z1], r, mat, r, 56)
  // White three-way valve with a short vertical branch, ribbed locking collar and lever.
  collar(valve, -0.074, 0.055, 0.018, ice)
  collar(valve, -0.078, -0.044, 0.023, ice)
  for (let i = 0; i < 7; i++) collar(valve, -0.079 + i * 0.005, -0.077 + i * 0.005, 0.024, ice)
  bar(valve, [0, 0, 0], [0, 0.074, 0], 0.017, ice, 0.014, 32)
  bar(valve, [0, 0.054, 0], [0, 0.079, 0], 0.02, ice, 0.02, 32)
  bar(valve, [0, 0.079, 0], [0, 0.08, 0], 0.011, 0x58879d)
  axis(valve, -0.028, 0.027, 0.03, ivory)
  axis(valve, 0.026, 0.037, 0.023, 0xb4c9d9)
  const handle = group(valve, 'Valve lever', [0, 0, 0.04])
  block(handle, [0, 0.022, 0], [0.024, 0.082, 0.016], ivory, 0.005)
  axis(handle, -0.004, 0.01, 0.017, ivory)
  block(handle, [0, 0.05, 0.009], [0.005, 0.015, 0.002], 0x246399, 0.001)
  return handle
}
