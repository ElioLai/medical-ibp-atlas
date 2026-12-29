/* Tester enclosure and fittings adapted from ElioLai/medical-defib-atlas,
 * particular/bench.js. See vendor/defib-atlas.LICENSE.txt.
 * The IBP lessons supply their own displays and timing. */
function defibTester(kit, parent, pos) {
  const { group, bar, block, ball, jack, texture, panel, steel, alloy, ink, white } = kit
  const dark = 0x122a3c,
    seam = 0x526d7c,
    aqua = 0x098d88,
    yellow = 0xf6a82a
  function sticker(parent, label, x, y, z, w, h, fg = '#203b52', bg = '#e7eef6') {
    const map = texture(Math.round((128 * w) / h), 128, (ctx) => {
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, ctx.canvas.width, 128)
      ctx.fillStyle = fg
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = 'bold 81px Arial, Microsoft YaHei'
      ctx.fillText(label, ctx.canvas.width / 2, 66, ctx.canvas.width - 12)
    })
    return panel(parent, [x, y, z], [w, h], map, true)
  }
  function bolts(parent, x1, y1, z) {
    for (const x of [-x1, x1])
      for (const y of [-y1, y1]) {
        bar(parent, [x, y, z], [x, y, z + 0.0025], 0.0055, steel, 0.0055, 10)
        block(parent, [x, y, z + 0.0026], [0.006, 0.001, 0.0004], ink)
      }
  }
  function vents(parent, x, y, z, n) {
    for (let i = 0; i < n; i++) block(parent, [x + i * 0.009, y, z], [0.003, 0.026, 0.002], seam, 0.0009)
  }
  function dial(parent, x, y, z, r) {
    bar(parent, [x, y, z], [x, y, z + 0.009], r * 1.22, ink, r * 1.22, 36)
    bar(parent, [x, y, z + 0.009], [x, y, z + 0.028], r, alloy, r, 32)
    bar(parent, [x, y, z + 0.028], [x, y, z + 0.031], r * 0.9, white, r * 0.9, 32)
    block(parent, [x, y + r * 0.59, z + 0.0312], [0.003, r * 0.55, 0.001], aqua)
  }

  const left = group(parent, '除颤防护试验仪', pos, 'defibUnit')
  const front = [0, 0, 1]
  for (const x of [-0.185, 0.185])
    for (const z of [-0.12, 0.12]) block(left, [x, -0.194, z], [0.066, 0.039, 0.062], dark, 0.007)
  block(left, [0, 0, 0], [0.476, 0.354, 0.37], white, 0.026)
  block(left, [0, 0.002, 0.178], [0.453, 0.335, 0.03], seam, 0.014)
  block(left, [0, 0.002, 0.193], [0.438, 0.321, 0.013], 0xe4edf3, 0.006)
  bolts(left, 0.203, 0.141, 0.2)
  block(left, [-0.037, 0.041, 0.202], [0.308, 0.148, 0.018], dark, 0.008)
  const hv = texture(640, 280)
  panel(left, [-0.037, 0.041, 0.212], [0.293, 0.133], hv, true)
  dial(left, 0.159, 0.046, 0.2, 0.031)
  vents(left, 0.128, -0.01, 0.2, 8)
  sticker(left, 'DEFIB   /   SIM', -0.098, 0.135, 0.2004, 0.145, 0.021)
  const light = ball(left, [0.111, 0.13, 0.199], 0.009, 0x14b68b)
  for (const x of [-0.14, -0.021]) {
    bar(left, [x, -0.087, 0.199], [x, -0.087, 0.207], 0.023, x < -0.1 ? yellow : ink)
    sticker(left, x < -0.1 ? 'A' : 'B', x, -0.131, 0.2004, 0.027, 0.022)
  }
  const out1 = jack(left, [-0.14, -0.087, 0.207], front, yellow)
  const out2 = jack(left, [-0.021, -0.087, 0.207], front, ink)
  sticker(left, 'TRAINING', 0.133, -0.093, 0.2004, 0.115, 0.026, '#0b524f', '#cdebe7')
  for (let j = 0; j < 7; j++)
    block(left, [-0.121 + j * 0.04, 0.177, -0.079], [0.016, 0.002, 0.109], 0x859ca9, 0.0009)

  left.scale.setScalar(0.85)
  return { unit: left, map: hv, led: light, ports: [out1, out2] }
}
