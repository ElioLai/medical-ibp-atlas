/* Every node potential in this lesson is expressed in volts, relative to EXC−.
 * That choice of a mathematical origin does not imply an earth connection. */
const BridgeCircuit = (() => {
  const labels = { supply: '源 +', ep: 'EXC+', en: 'EXC−', sp: 'SIG+', sn: 'SIG−', m: '并点 M' }
  const pairs = {
    V1: ['supply', 'en'],
    V2: ['ep', 'en'],
    V3: ['sp', 'sn'],
    Vp: ['sp', 'en'],
    Vn: ['sn', 'en'],
    Vx: ['m', 'en'],
    Vy: ['ep', 'm']
  }
  // Opposing fractional changes in the four active gauges. Drift adds ohms to R1 only.
  function full({ pressure, exc, sensitivity, drift = 0 }) {
    const k = pressure * sensitivity * 1e-6
    const r1 = 1000 * (1 - k) + drift,
      r2 = 1000 * (1 + k),
      r3 = 1000 * (1 + k),
      r4 = 1000 * (1 - k)
    const sp = (exc * r2) / (r1 + r2),
      sn = (exc * r4) / (r3 + r4)
    return { arms: [r1, r2, r3, r4], nodes: { ep: exc, en: 0, sp, sn }, diff: sp - sn, cm: (sp + sn) / 2 }
  }
  // Independent port model including calibration/compensation. Do not derive
  // Zin/Zout from the four illustrative 1 kΩ arms above.
  function fixture({ task, zin, zout, ratio, uv, sensitivity, s1, s2 }) {
    const symmetry = task === 2
    const exc = 6
    const supply = exc * (1 + (s1 ? 0 : 1000 / zin))
    const vo = task === 3 ? uv * 1e-6 : task === 1 ? 0.003 : 0
    const vc = (vo * 1000) / (1000 + zout)
    const diff = s2 ? vc : vo
    const vy = exc / (1 + ratio),
      vx = exc - vy
    const nodes = symmetry
      ? { ep: exc, en: 0, m: vx }
      : { ep: exc, en: 0, supply, sp: exc / 2 + diff / 2, sn: exc / 2 - diff / 2 }
    const inputResult = !s1 && !s2 ? (1000 * exc) / (supply - exc) : null
    const outputResult = s1 && vc !== 0 ? 1000 * (vo / vc - 1) : null
    return { nodes, exc, supply, vo, vc, vx, vy, inputResult, outputResult, offset: uv / (sensitivity * exc) }
  }
  function measure(nodes, red, black) {
    if (!Object.hasOwn(nodes, red) || !Object.hasOwn(nodes, black)) return null
    return nodes[red] - nodes[black]
  }
  function preset(task) {
    return {
      task,
      s1: task !== 0,
      s2: false,
      red: task === 0 ? 'supply' : task === 2 ? 'm' : 'sp',
      black: task === 0 || task === 2 ? 'en' : 'sn'
    }
  }
  return { labels, pairs, full, fixture, measure, preset }
})()
