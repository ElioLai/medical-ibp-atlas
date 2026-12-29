/* Pure numerical checks, independent of UI, storage, browser and local PDFs. */
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const assert = require('node:assert/strict')
const files = [
  'math.js',
  'experiments.js',
  'courses.js',
  'rules.js',
  'cases.js',
  'circuit.js',
  'survey-data.js',
  'wiring.js'
]
const source = files.map((file) => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8')).join('\n')
const {
  Physics: P,
  experiments: ex,
  lessons,
  investigations,
  comparisons,
  BridgeCircuit: B,
  surveyItems,
  formatCapture
} = vm.runInNewContext(
  source +
    '\n;({Physics,experiments,lessons,investigations,comparisons,BridgeCircuit,surveyItems,formatCapture})',
  {}
)
function near(a, b, tolerance = 1e-8) {
  assert(Math.abs(a - b) < tolerance, [a, b].join(' vs '))
}
for (const pressure of [-30, 0, 1, 100, 300]) {
  for (const exc of [4, 6, 8]) {
    for (const sensitivity of [5, 40]) {
      const j = B.full({ pressure, exc, sensitivity })
      near(j.cm, exc / 2)
      near(j.diff, (pressure * exc * sensitivity) / 1e6)
      near(B.measure(j.nodes, 'ep', 'en'), exc)
      near(B.measure(j.nodes, 'sp', 'sn'), j.diff)
      near(B.measure(j.nodes, 'sn', 'sp'), -j.diff)
      near(B.measure(j.nodes, 'sn', 'sn'), 0)
      assert.equal(B.measure(j.nodes, 'm', 'sn'), null)
    }
  }
}
const ideal = B.full({ pressure: 100, exc: 6, sensitivity: 5 })
near(ideal.nodes.sp, 3.0015)
near(ideal.nodes.sn, 2.9985)
near(ideal.arms[0], 999.5)
near(ideal.arms[2], 1000.5)
const biased = B.full({ pressure: 0, exc: 6, sensitivity: 5, drift: 1 })
near(biased.diff, 6000 / 2001 - 3)
for (const zin of [100, 200, 210, 2000, 3500]) {
  for (const zout of [100, 300, 2950, 3000, 4000]) {
    for (const ratio of [0.85, 0.95, 1, 1.05, 1.15]) {
      const parameters = { zin, zout, ratio, uv: 300, sensitivity: 5 }
      const input = B.fixture({ ...parameters, ...B.preset(0) })
      near(input.inputResult, zin)
      near(input.nodes.ep, 6)
      near(input.supply, 6 + 6000 / zin)
      const off = B.fixture({ ...parameters, ...B.preset(1) })
      const on = B.fixture({ ...parameters, ...B.preset(1), s2: true })
      near(off.vo, 0.003)
      near(on.vc, 3 / (1000 + zout))
      near(on.outputResult, zout)
      near(B.measure(on.nodes, 'sp', 'sn'), on.vc)
      assert.equal(formatCapture({ task: 1, readings: { Vo: off.vo, Vc: on.vc } }), zout + ' Ω')
      const j = B.fixture({ ...parameters, ...B.preset(2) })
      near(j.vx + j.vy, 6)
      near(j.vx / j.vy, ratio)
      assert.equal(B.measure(j.nodes, 'sp', 'sn'), null)
      near(B.measure(j.nodes, 'ep', 'm'), j.vy)
      const zero = B.fixture({ ...parameters, ...B.preset(3) })
      near(zero.offset, 10)
      near(B.measure(zero.nodes, 'sp', 'sn'), 300e-6)
    }
  }
}
assert.equal(surveyItems.length, 25)
assert.equal(new Set(surveyItems.map((v) => v.key)).size, 25)
assert.equal(new Set(surveyItems.map((v) => v.sheet).filter(Boolean)).size, 12)
assert.equal(surveyItems.filter((v) => !v.now).length, 2)
assert.equal(surveyItems.filter((v) => !v.old).length, 1)
for (const item of surveyItems) {
  assert(lessons.some((l) => l.id === item.lab))
  assert(item.fields.split('|').length >= 4)
  assert(item.requirement >= 5 && item.procedure <= 19)
}
console.log('Verified four-arm balance, signed probes, four fixture modes and all 25 record cards.')
const a = P.step(0, 11000, 9000, 3.4)
near(a.d, 0.431824, 0.000001)
near(a.fn, 326.088, 0.001)
near(a.f15, 328.282, 0.001)
near(P.response(1.7, a.d, 3.4) * 9000, 11000)
near(P.step(0, 11, 9, 3.4).f15, a.f15)
near(P.step(0, 11, 9, 6.8).f15, a.f15 / 2)
assert(P.step(0, 9, 9, 3.4).error)
assert(P.step(0, 10, 0, 1).error)
assert(P.step(0, 1.05, 1, 2).error)
assert(P.step(1, 8, 3, 3).d < 0)
assert(P.step(1, 3, 8, 3).error)
near(P.attenuation(100, 80), 1.93820026)
near(P.attenuation(100, 100 * 10 ** (-3 / 20)), 3)
assert.equal(P.attenuation(0, 1), null)
assert.equal(P.staticLimit(-30), 4)
assert.equal(P.staticLimit(200), 8)
near(P.head(10), -7.35559135, 1e-6)
near(P.head(10) + P.head(-10), 0)
let p = structuredClone(ex.accuracy.init)
assert.equal(P.sensorRows(p).length, 15)
for (const r of P.sensorRows(p)) assert.equal(r.status, '带内')
p.rows[8] = { 1: 1845 }
assert.equal(P.sensorRows(p)[8].status, '边界复核')
p.rows[8] = { 1: 1860 }
assert.equal(P.sensorRows(p)[8].status, '带外')
p.rows[0] = { 1: 330 }
near(P.sensorRows(p)[8].error, 1)
p.rows[12] = { 0: -20 }
assert.equal(P.sensorRows(p)[12].status, '复核压力')
p = { ...p, rows: {}, hi: 400, lo: -60, exc: 8 }
near(P.sensorRows(p)[5].limit, 12)
near(P.sensorRows(p)[12].limit, 1.6)
assert.equal(P.pressures.length, 13)
const check = (id, override) => ex[id].calc({ ...ex[id].init, ...override })
assert.equal(check('chain', {}).values[1][1], '3.000 mV')
for (const p of [-30, 0, 100, 300]) {
  const j = check('chain', { steady: 1, pressure: p })
  near(j.trace(0), p)
  near(j.trace(0.721), p)
  near(parseFloat(j.values[1][1]), p * 0.03)
}
assert.equal(check('offset', {}).values[0][1], '+10.00 mmHg')
assert.equal(check('level', { vent: 1, zero: 3 }).pressure, 0)
assert.equal(check('band', { a: 100, b: 70.7 }).warn, true)
assert.equal(check('band', { a: 100, b: 70.8 }).warn, false)
assert.equal(check('band', { ref: 1 }).warn, true)
assert.equal(check('pulse', { sys: 124, dia: 56 }).warn, false)
assert.equal(check('pulse', { sys: 125, dia: 56 }).warn, true)
assert.equal(check('safety', { delay: 10, delta: 20, hold: 30 }).warn, false)
assert.equal(check('safety', { delay: 10, delta: 20, hold: 29 }).warn, true)
assert.equal(check('emc', { delay: 8, data: 1 }).warn, true)
assert.equal(check('alarm', { event: 1, priority: 1, condition: 8, signal: 2 }).warn, false)
assert.equal(check('alarm', { event: 2, priority: 1, condition: 8, signal: 2 }).warn, true)
assert.equal(check('alarm', { event: 0, priority: 1, condition: 18, signal: 2 }).warn, false)
assert.equal(check('alarm', { event: 0, priority: 1, condition: 18.5, signal: 2 }).warn, true)
const finite = (id, p) => {
  const r = ex[id].calc(p)
  assert(!/NaN|Infinity/.test(JSON.stringify(r.values) + r.hint), id)
  for (const line of r.graph.lines || [])
    for (let i = 0; i <= 200; i++) {
      assert(Number.isFinite(line.fn((r.graph.span * i) / 200)), id + ' ' + line.name)
    }
}
for (const lesson of lessons) {
  const id = lesson.id
  assert(investigations.some((c) => c.labs.includes(id)))
  assert(comparisons.some((c) => c.lab === id))
  const p = structuredClone(ex[id].init)
  finite(id, p)
  for (const c of ex[id].controls(p)) {
    if (!c.key) continue
    const vals = c.options ? c.options.map((_, i) => i) : [c.min, c.max]
    for (const v of vals) finite(id, { ...p, [c.key]: v })
  }
}
console.log(
  'Verified ' +
    lessons.length +
    ' labs, ' +
    comparisons.length +
    ' comparisons, ' +
    investigations.length +
    ' cases and numerical boundaries.'
)
