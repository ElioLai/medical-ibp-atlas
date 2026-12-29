/* Pure numerical checks, independent of UI, storage, browser and local PDFs. */
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const assert = require('node:assert/strict')
const files = ['math.js', 'experiments.js', 'courses.js', 'rules.js', 'cases.js']
const source = files.map((file) => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8')).join('\n')
const {
  Physics: P,
  experiments: ex,
  lessons,
  investigations,
  comparisons
} = vm.runInNewContext(source + '\n;({Physics,experiments,lessons,investigations,comparisons})', {})
function near(a, b, tolerance = 1e-8) {
  assert(Math.abs(a - b) < tolerance, [a, b].join(' vs '))
}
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
