/* The teaching calculations are independent of the renderer and the source library. */
const Physics = (() => {
  const TAU = Math.PI * 2
  // A short periodic teaching waveform, not a patient recording.
  const terms = [
    [1, 17, -1.12],
    [2, 9, -1.7],
    [3, 4, -2.25],
    [4, 3, -2.5],
    [5, 2, -3.4],
    [7, 1.4, -3.6],
    [9, 1, -3.9]
  ]
  const wave = (t, fn = Infinity, d = 0) => {
    return terms.reduce((sum, [n, a, phase]) => {
      const r = (n * 1.2) / fn
      const real = 1 - r * r,
        imag = 2 * d * r
      return sum + (a * Math.sin(TAU * n * 1.2 * t + phase - Math.atan2(imag, real))) / Math.hypot(real, imag)
    }, 0)
  }
  function step(method, a, b, ms) {
    if (![a, b, ms].every((n) => Number.isFinite(n) && n > 0)) return { error: '幅值和时间必须为正数。' }
    const ratio = method === 0 ? a / b - 1 : a / b
    if (ratio <= 0 || (method === 0 && ratio >= 1))
      return { error: '此示例要求 0 < Mo < 1。请复核同一基线上的首峰与终值。' }
    const log = Math.log(ratio)
    const d = -log / Math.hypot(Math.PI, log)
    const fd = 1000 / ms
    const fn = fd / Math.sqrt(1 - d * d)
    const q = 529 * d ** 4 - 529 * d * d + 100
    const rad = q < 0 ? -1 : 2 * Math.sqrt(q) - 46 * d * d + 23
    const f15 = rad < 0 ? null : 0.208514 * fn * Math.sqrt(rad)
    let error = ''
    if (method === 1 && d <= 0)
      error = '按图 5 的标号代入原式得到非正阻尼。保留读数，复核原图、比值方向和适用解释。'
    else if (method === 1)
      error = '当前 A₁ 小于 A₂，与图 5 所示衰减方向不一致。请核对选点，不能交换幅值索引来消除符号疑点。'
    else if (f15 === null)
      error = '原式的根号内出现负数。此输入不能用该式给出实数带宽，请复核取值与适用范围。'
    return { ratio, d, fd, fn, f15, error }
  }
  function response(t, d, ms) {
    const w = TAU / ms
    const c = d / Math.sqrt(1 - d * d)
    return 1 - Math.exp(-w * c * t) * (Math.cos(w * t) + c * Math.sin(w * t))
  }
  function sensorPoints(p) {
    return [0, 25, 50, 100, 200, p.hi, 200, 100, 50, 25, 0, -10, p.lo, -10, 0]
  }
  function sensorRows(p) {
    const deviations = [0, 0.2, 0.3, 0.7, 1, 1.6, 1.4, 1.3, 0.8, 0.5, 0.3, 0.15, -0.35, 0.2, 0.25]
    const nominal = sensorPoints(p)
    const scale = p.sn * p.exc
    const data = nominal.map((pressure, i) => {
      const applied = p.rows?.[i]?.[0] ?? pressure
      const delta = deviations[i] + (i === 8 ? p.back : 0)
      const raw = p.rows?.[i]?.[1] ?? Math.round((300 + (pressure + delta) * scale) * 100) / 100
      return { applied, raw, pressure }
    })
    return data.map(({ applied, raw, pressure }, i) => {
      const error = (raw - data[0].raw) / scale - applied
      const limit = i >= 3 && i <= 7 ? 0.03 * Math.abs(applied) : 1 + 0.01 * Math.abs(applied)
      const margin = limit - Math.abs(error)
      const previous = data[i - 1]?.applied
      const direction = i === 0 || (i <= 5 || i >= 13 ? applied > previous : applied < previous)
      const issue = Math.abs(applied - pressure) > Math.abs(pressure) * 0.1 + 1e-8 || !direction
      const status = issue ? '复核压力' : Math.abs(margin) < 1e-8 ? '边界复核' : margin < 0 ? '带外' : '带内'
      return { applied, raw, pressure, error, limit, status }
    })
  }
  const pressures = [0, 10, 20, 50, 80, 100, 80, 50, 20, 10, 0, -10, 0]
  const staticLimit = (reading) => Math.max(4, 0.04 * Math.abs(reading))
  const attenuation = (a, b) => (a > 0 && b > 0 ? 20 * Math.log10(a / b) : null)
  const head = (h) => (-1000 * 9.80665 * h) / 100 / 133.322387415
  return { TAU, wave, step, response, sensorRows, sensorPoints, pressures, staticLimit, attenuation, head }
})()
