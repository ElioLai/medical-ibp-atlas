/* Instrument cases and controls adapted from Medical Alarm Atlas.
 * See vendor/alarm-atlas.LICENSE.txt and vendor/emc-atlas.LICENSE.txt. */
function createInstruments(kit) {
  const {
    T,
    assets,
    group,
    block,
    roundEdges,
    bar,
    jack,
    panel,
    texture,
    contact,
    rubber,
    alloy,
    ink,
    white,
    teal,
    black,
    steel
  } = kit
  const keyColors = [0xf3b52c, 0x169daf, 0xc34889, 0x506dbe]

  function knob(unit, x, y, z, r, length, color, mark = true) {
    const shaft = (a, b, radius, mat) => bar(unit, [x, y, z + a], [x, y, z + b], radius, mat, radius, 24)
    shaft(0, 0.003, r * 1.15, ink)
    shaft(0.003, length * 0.58, r, color)
    shaft(length * 0.58, length, r * 0.91, white)
    if (mark) block(unit, [x, y + r * 0.51, z + length], [r * 0.15, r * 0.62, 0.0015], ink)
  }

  function feet(parent, x, z, floor, h, r) {
    for (const a of [-x, x])
      for (const b of [-z, z]) {
        bar(parent, [a, floor, b], [a, floor + h, b], r, rubber, r * 1.08)
        contact(parent, [a, floor + 0.001, b], r * 5, r * 5)
      }
  }

  function monitor(parent, xyz, { remote = false, desk = true } = {}) {
    const unit = group(parent, remote ? 'remote-monitor' : 'patient-monitor', xyz, 'monitor')
    const body = assets.housing('display', [0.44, 0.33, 0.17], [0, 0, 0])
    body.name = 'EMC Atlas · display'
    // Keep the original EMC casing artwork under the new physical controls.
    body.material.map.anisotropy = 4
    body.material.bumpScale = 0.002
    unit.add(roundEdges(body, 0.022, 4))
    if (desk) {
      feet(unit, 0.16, 0.053, -0.185, 0.022, 0.019)
      contact(unit, [0, -0.184, 0], 0.65, 0.33, 0.38)
    }
    const rim = block(unit, [-0.01, 0.018, 0.085], [0.357, 0.251, 0.012], 0x132636, 0.005)
    rim.receiveShadow = false

    const map = texture(960, 660)
    panel(unit, [-0.01, 0.018, 0.0915], [0.338, 0.234], map, true)
    unit.userData.screen = map
    block(unit, [0.183, 0.043, 0.085], [0.03, 0.143, 0.005], 0x14293c, 0.002)
    for (let i = 0; i < 4; i++) {
      const y = 0.094 - i * 0.033
      block(unit, [0.183, y, 0.087], [0.021, 0.022, 0.009], i ? 0x688397 : teal, 0.004)
    }
    knob(unit, 0.171, -0.133, 0.085, 0.017, 0.016, teal)
    for (let i = 0; i < 4; i++)
      block(
        unit,
        [-0.104 + i * 0.044, -0.132, 0.087],
        [0.034, 0.015, 0.009],
        i === 0 ? teal : 0x8198ad,
        0.004
      )
    // The centre of the visible sound outlet is also the origin for the
    // separate acoustic capture illustration. Surface tests use the EUT centre.
    const sx = 0.188,
      sy = -0.062
    unit.userData.speaker = [sx, sy, 0.09]
    bar(unit, [sx, sy, 0.084], [sx, sy, 0.088], 0.019, steel, 0.018, 36)
    bar(unit, [sx, sy, 0.088], [sx, sy, 0.0894], 0.016, rubber, 0.016, 36)
    const grille = texture(180, 180, (ctx, p) => {
      for (let r = -6; r <= 6; r++)
        for (let c = -6; c <= 6; c++) {
          const x = c * 15 + (r % 2) * 7.5,
            y = r * 13
          if (Math.hypot(x, y) > 82) continue
          p.disc(90 + x, 90 + y, 6.2, '#4e647d')
          p.disc(90 + x, 89 + y, 5, '#09151e')
        }
    })
    const holes = panel(unit, unit.userData.speaker, [0.031, 0.031], grille)
    holes.material.transparent = true
    // Ports are centred on the sockets painted by devicePanels.ts.
    for (let i = 0; i < 4; i++) {
      const z = 0.085 - (0.17 * (59 + 39 * i)) / 256
      bar(unit, [0.218, -0.104, z], [0.224, -0.104, z], 0.01, steel)
      bar(unit, [0.224, -0.104, z], [0.225, -0.104, z], 0.007, black)
    }
    block(unit, [0, 0.164, 0.05], [0.238, 0.015, 0.047], ink, 0.007)
    const diffuser = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.29, emissiveIntensity: 0.62 })
    const lamp = block(unit, [0, 0.179, 0.05], [0.221, 0.024, 0.038], diffuser, 0.011, 'alarm diffuser')
    lamp.castShadow = false

    unit.userData.lamp = diffuser
    return unit
  }

  function scopeSkin(unit) {
    const { coat, tile, rect, round, cover, vent, label, screw, dial, socket, disc, badge } = EMCLab.atlas(
      1536,
      1024
    )
    const front = tile([0, 0, 1024, 576], () => {
      cover(1024, 576)
      round(26, 19, 970, 536, 23, '#fdfefe', '#e3eaf3', '#c2cfdc')
      badge('ATLAS', 54, 32, 99, 29)
      label('DS-04    DIGITAL OSCILLOSCOPE', 166, 55, 19, '#304f6e')
      round(49, 72, 516, 336, 12, '#677f92', '#ffffff')
      round(54, 77, 506, 326, 9, '#0c2637')
      for (let y = 96; y < 408; y += 43) {
        for (const x of [29, 589]) round(x - 14, y - 12, 29, 24, 6, '#688399', '#354a61')
      }
      for (let x = 72; x < 550; x += 64) round(x, 423, 47, 18, 5, '#f5f7f8', '#587593')
      round(44, 477, 277, 51, 7, '#bccad9', '#e1ebf8')
      badge('⏻', 60, 482, 45, 39, '#128e86')
      rect(142, 492, 62, 23, '#253444')
      rect(150, 497, 45, 4, '#f8f8fc')
      badge('USB', 221, 489, 58, 26, '#607386')
      round(623, 68, 343, 165, 8, '#b5c5d7', '#e3ecf6')
      label('TRIGGER', 660, 96, 16, '#345575')
      label('HORIZONTAL', 797, 96, 16, '#345575')
      for (const x of [644, 699, 754, 809, 864, 919]) {
        round(x, 189, 34, 24, 5, 'white', '#a0afbf')
        rect(x + 6, 200, 22, 2, '#4b6174')
      }
      for (let i = 0; i < 4; i++) {
        const x = 644 + 87 * i
        const c = ['#ffc33b', '#18a5bd', '#d64c94', '#5d65c6'][i]
        round(x - 24, 252, 80, 180, 8, '#f5f9fd', '#aebfd0')
        badge('CH' + (i + 1), x - 15, 335, 62, 22, c)
        dial(x + 16, 296, 26, c)
        dial(x + 16, 397, 26, c)
        round(x - 26, 459, 79, 70, 11, c)
        socket(x + 14, 495, 27)
      }
      for (let i = 0; i < 4; i++) disc(804 + 43 * i, 44, 9, i === 0 ? '#239b80' : '#70869f')
      for (const x of [18, 1004]) for (const y of [18, 555]) screw(x, y, 6)
    })
    const side = tile([1024, 0, 512, 576], () => {
      cover(512, 576)
      rect(40, 42, 27, 493, '#7891ad')
      for (let x = 113; x < 455; x += 17) {
        vent(x, 122, 9, 122)
        vent(x, 280, 9, 127)
      }
      badge('DS-04', 340, 458, 115, 42)
    })
    const top = tile([0, 576, 1024, 448], () => {
      cover(1024, 448)
      for (let x = 56; x < 978; x += 17) vent(x, 44, 9, 110)
      rect(28, 393, 970, 4, '#8597a8')
      round(248, 182, 528, 138, 16, '#9eafc0', '#d2dce9')
    })
    const rear = tile([1024, 576, 512, 448], () => {
      cover(512, 448)
      for (let i = 0; i < 17; i++) vent(53, 62 + i * 13, 152, 7)
      round(252, 72, 188, 211, 8, '#314960')
      socket(292, 141, 25)
      socket(393, 141, 25)
      badge('SYNC', 285, 209, 117, 37)
      rect(58, 335, 59, 46, '#102331')
      badge('OSCILLOSCOPE', 267, 353, 169, 26)
    })
    const shell = block(unit, [0, 0.153, 0], [0.49, 0.276, 0.211], new T.MeshStandardMaterial())
    coat(shell, [side, side, top, top, front, rear], 'case')
    roundEdges(shell, 0.019, 4)
  }

  function scope(parent, xyz) {
    const unit = group(parent, 'digital-oscilloscope', xyz, 'scope')
    scopeSkin(unit)
    feet(unit, 0.178, 0.071, 0, 0.017, 0.019)
    contact(unit, [0, 0.001, 0], 0.68, 0.37)
    for (const x of [-0.117, 0.117]) block(unit, [x, 0.298, 0.003], [0.026, 0.025, 0.048], steel, 0.006)
    block(unit, [0, 0.316, 0.004], [0.259, 0.026, 0.041], ink, 0.01)
    for (const x of [0.087, 0.159]) knob(unit, x, 0.224, 0.105, 0.02, 0.027, steel)
    const channels = []
    for (let i = 0; i < 4; i++) {
      const x = 0.49 * ((658 + 87 * i) / 1024 - 0.5)
      knob(unit, x, 0.149, 0.105, 0.012, 0.021, keyColors[i])
      knob(unit, x, 0.101, 0.105, 0.012, 0.019, keyColors[i])
      channels.push(jack(unit, [x, 0.054, 0.105], [0, 0, 1], keyColors[i], i === 0))
    }
    const map = texture(960, 600)
    panel(unit, [-0.098, 0.176, 0.107], [0.231, 0.149], map, true)

    unit.userData.screen = map
    return { unit, input: channels[0] }
  }
  return { monitor, scope, feet, knob }
}

// Retain the Alarm Atlas worktop, without the acoustic test equipment.
function worktop(kit) {
  const { root, assets, bar, block, contact, ink, steel } = kit
  const tableY = 0.78
  const table = assets.table({
    center: [0, tableY - 0.023, 0],
    size: [1.55, 0.046, 0.8],
    legSize: [0.066, tableY - 0.046, 0.066],
    legY: (tableY - 0.046) / 2,
    legX: [-0.689, 0.689],
    legZ: [-0.325, 0.325],
    wood: 'wood'
  })
  root.add(table)
  table.name = 'EMC Atlas · beech workbench'
  for (const side of [-1, 1]) {
    block(table, [0, tableY - 0.079, side * 0.325], [1.33, 0.062, 0.03], 0xbe8d5b, 0.004)
    block(table, [side * 0.689, tableY - 0.079, 0], [0.035, 0.062, 0.65], 0xc49767, 0.003)
    for (const leg of [-1, 1]) {
      const px = side * 0.689,
        pz = leg * 0.325
      block(table, [px, 0.023, pz], [0.07, 0.046, 0.07], ink, 0.004)
      contact(table, [px, 0.001, pz], 0.28, 0.25, 0.54)
      bar(table, [px, 0.677, pz + leg * 0.032], [px, 0.677, pz + leg * 0.035], 0.008, steel)
    }
  }

  return table
}
