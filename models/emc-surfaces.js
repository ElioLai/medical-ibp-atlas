/* Adapted from Medical EMC Atlas, src/medical-emc-atlas/instrumentAtlas.ts.
 * Original contributors and MIT terms in vendor/emc-atlas.LICENSE.txt. */
function stationSurfaces() {
  const { atlas, equipment } = EMCLab
  function finishNetwork(body, panel, kind) {
    const { tile, coat, rect, round, disc, screw, socket, badge, vent, cover } = atlas(384, 192)
    const face = tile([0, 0, 256, 72], () => {
      const h = 72
      rect(0, 0, 256, h, equipment.steel, '#ffffff', '#96aabd')
      round(3, 3, 250, h - 6, 9, equipment.panel, '#162f45')
      for (const x of [12, 244]) for (const y of [12, h - 12]) screw(x, y)
      badge(kind, 19, 16, 67, 32, equipment.panel)
      round(31, 49, 42, 4, 2, equipment.amber)
      socket(123, 36, 23)
      socket(198, 36, 23)
    })
    const side = tile([256, 0, 128, 88], () => {
      cover(128, 88, equipment.panel)
      // Leave the cable termination clear of the ventilation slots.
      const center = 64
      socket(center, 35, 14)
      for (let i = 0; i < 14; i++) {
        if (Math.abs(17 + 7 * i - center) < 18) continue
        vent(15 + 7 * i, 18, 4, 18)
      }
    })
    const lid = tile([256, 88, 128, 104], () => {
      cover(128, 104)
      for (let i = 0; i < 6; i++) vent(32, 16 + i * 5, 64, 2.2)
      badge(kind, 24, 58, 80, 31, equipment.panel)
      round(30, 64, 4, 19, 2, equipment.amber)
    })
    const rim = tile([0, 160, 256, 32], () => {
      rect(0, 0, 256, 32, '#edf4ff', '#d4e3f1', '#b6cbe1')
      rect(0, 26, 256, 2, equipment.panel)
    })
    coat(body, [side, side, lid, rim, rim, side], 'case')
    panel.castShadow = true
    coat(panel, [rim, rim, rim, rim, face, rim], 'case')
  }

  function finishClamp(trough) {
    const { tile, coat, rect, screw, badge } = atlas(512, 96)
    const lid = tile([0, 0, 432, 56], () => {
      rect(0, 0, 432, 56, '#486c88', '#355873', '#21435b')
      rect(5, 11, 422, 35, '#b77946', '#f8d4a1', '#d5955a')
      for (const x of [30, 386]) rect(x, 0, 15, 56, equipment.amber)
      badge('EFT', 184, 16, 64, 24)
      for (const y of [7, 48]) rect(0, y, 432, 2, '#795237', '#ffe2ba')
      for (let i = 0; i < 7; i++) {
        const x = 16 + i * 65
        rect(x, 1, 28, 9, '#435160', '#f2f6f6', '#667380')
        rect(x + 13, 1, 2, 9, '#364048')
      }
      for (const x of [9, 423]) for (const y of [15, 41]) screw(x, y, 3)
    })
    const side = tile([0, 56, 432, 40], () => {
      rect(0, 0, 432, 40, '#557d96', equipment.panel, '#132e41')
      for (const x of [30, 386]) rect(x, 0, 15, 14, equipment.amber)
      rect(0, 13, 432, 4, '#35291e', '#cb8a4b')
      rect(0, 17, 432, 23, '#b9c6cf', '#718997', '#394a57')
      for (const x of [50, 202, 354]) {
        rect(x, 5, 28, 29, '#253845')
        rect(x + 2, 6, 24, 26, '#f0f4f5', '#738390', '#d8e0e2')
        rect(x + 4, 13, 20, 9, '#314754', '#f2f3ed', '#536471')
        screw(x + 14, 27, 3)
      }
    })
    const end = tile([432, 0, 80, 56], () => {
      rect(0, 0, 80, 56, '#40647f', '#23445b', '#6d8293')
      rect(0, 12, 80, 5, equipment.amber)
      // The HV port is a physical connector on the rear edge of this lid.
      for (const x of [10, 70]) screw(x, 32, 4)
    })
    trough.userData.focusBody = 'wide'
    trough.castShadow = true
    coat(trough, [end, end, lid, lid, side, side], 0.42, 0.32)
  }

  return { finishNetwork, finishClamp }
}
