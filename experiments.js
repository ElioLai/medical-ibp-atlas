const num = (v, d = 1) =>
  Number.isFinite(v) ? v.toFixed(d).replace(/^-0(?:\.0+)?$/, (s) => s.slice(1)) : '—'
const signed = (v, d = 1) => (v > 0 ? '+' : '') + num(v, d)
const range = (key, title, min, max, step, unit = '') => ({ key, title, min, max, step, unit })
const select = (key, title, ...options) => ({ key, title, options })
const series = (name, fn, color = '#1262d5', dashed = false) => ({ name, fn, color, dashed })
const refLine = (name, fn) => series(name, fn, '#0a988e', true)
const plot = (title, unit, span, lines, extra = {}) => ({ title, unit, span, lines, ...extra })
const makeWave =
  (p, scale = 1) =>
  (t) =>
    p + scale * Physics.wave(t)
const scaleWave = (name, fn, unit = 'mmHg') => plot(name, unit, 2.5, [series('压力', fn)], { xUnit: 's' })
const measured = (values, hint, graph, extra = {}) => ({ values, hint, graph, ...extra })
const pathCurve = (list) => (t) => {
  const i = Math.max(0, Math.min(Math.floor(t), list.length - 1))
  return list[i] + ((list[i + 1] ?? list[i]) - list[i]) * (t - i)
}
const lineGraph = (title, unit, values, labels) =>
  plot(title, unit, values.length - 1, [series('示例', pathCurve(values))], { ticks: labels, points: true })
const presets = [
  [18, 0.65],
  [8, 0.16],
  [4, 1.2]
]
const snSelect = select('snIndex', '标称灵敏度 · μV/V/mmHg', '5', '40')
const experiments = {
  chain: {
    init: { pressure: 100, exc: 6, snIndex: 0, steady: 0 },
    controls: (p) => [
      select('steady', '压力输入', '模拟脉动', '静态台架'),
      p.steady
        ? range('pressure', '静态压力', -30, 300, 1, 'mmHg')
        : range('pressure', '平均压力', 30, 260, 1, 'mmHg'),
      range('exc', '激励电压', 4, 8, 0.5, 'V'),
      snSelect
    ],
    calc(p) {
      const sn = [5, 40][p.snIndex],
        gain = sn * p.exc
      const source = makeWave(p.pressure, p.steady ? 0 : 1)
      const graph = scaleWave(p.steady ? '静态压力 · 稳态输入' : '模拟动脉压波形', source)
      graph.lines[0].name = '传感器输入'
      return measured(
        [
          [p.steady ? '静态压力' : '平均压力', p.pressure + ' mmHg'],
          [p.steady ? '差分输出' : '平均桥路输出', num((gain * p.pressure) / 1000, 3) + ' mV'],
          ['换算系数', num(gain, 1) + ' μV/mmHg']
        ],
        p.steady
          ? '零压时理想全桥平衡。把压力降到零以下，观察两组电阻的变化方向互换，输出变为负值。'
          : '调节激励，观察桥路输出如何变化。理想换算使用实际激励，压力示值保持不变。',
        graph,
        { pressure: p.pressure, trace: source }
      )
    }
  },
  level: {
    init: { height: 10, offset: 3, vent: 0, zero: 0, done: false },
    controls: () => [
      select('vent', '三通通路', '接压力源', '通大气'),
      range('height', '相对高度', -20, 20, 1, 'cm'),
      range('offset', '电气零偏', -10, 10, 0.5, 'mmHg'),
      { action: 'zero', title: '采集大气零点' }
    ],
    calc(p) {
      const head = p.vent ? 0 : Physics.head(p.height)
      const bias = p.offset - p.zero,
        base = p.vent ? 0 : 100
      const source = makeWave(base, p.vent ? 0 : 1)
      const output = (t) => source(t) + head + bias
      const graph = plot(
        '参考压力与监护示值',
        'mmHg',
        2.5,
        [refLine('参考', source), series('示值', output)],
        { xUnit: 's' }
      )
      return measured(
        [
          ['液柱贡献', signed(head, 2) + ' mmHg'],
          ['剩余零偏', signed(bias) + ' mmHg'],
          ['平均示值', num(base + head + bias, 2) + ' mmHg']
        ],
        p.vent
          ? p.done && bias === 0
            ? '已采集大气零位。切回压力源，观察剩余压差。'
            : '当前通大气，可以采集零点。'
          : '参考口平均 100 mmHg。' +
              (p.done ? '已保存零位，调平后核对示值。' : '先试着调平，再通大气校零。'),
        graph,
        { pressure: base + head + bias, trace: output, vent: p.vent, height: p.height }
      )
    }
  },
  damping: {
    init: { preset: 1, fn: 8, d: 0.16 },
    controls: () => [
      select('preset', '示例管路', '平稳', '振铃', '钝化'),
      range('fn', '固有频率 Fn', 3, 35, 0.5, 'Hz'),
      range('d', '阻尼系数 D', 0.08, 1.4, 0.01)
    ],
    calc(p) {
      const output = (t) => 100 + Physics.wave(t, p.fn, p.d)
      const samples = Array.from({ length: 500 }, (_, i) => output(i / 500))
      const peak = Math.max(...samples),
        trough = Math.min(...samples)
      return measured(
        [
          ['输出峰值', num(peak) + ' mmHg'],
          ['输出谷值', num(trough) + ' mmHg'],
          ['输出峰峰值', num(peak - trough) + ' mmHg']
        ],
        '教学用二阶系统。' +
          (p.d < 0.4
            ? '阻尼偏小，留意高频分量放大。'
            : p.d > 1
              ? '阻尼偏大，注意波峰变钝和延迟。'
              : '比较参考峰值和输出峰值出现的时刻。'),
        plot(
          '同一输入下的波形失真',
          'mmHg',
          2.5,
          [refLine('参考', makeWave(100)), series('液路输出', output)],
          { xUnit: 's' }
        ),
        { pressure: 100, trace: output }
      )
    }
  },
  bridge: {
    init: { task: 0, zin: 2000, zout: 300, ratio: 1.02 },
    controls: (p) => [
      select('task', '测量任务', '激励阻抗', '输出阻抗', '对称性'),
      [
        range('zin', '模拟 Zin', 100, 3500, 10, 'Ω'),
        range('zout', '模拟 Zout', 100, 4000, 50, 'Ω'),
        range('ratio', 'Vx / Vy', 0.85, 1.15, 0.01)
      ][p.task],
      { action: 'bridge', title: '查看电路与开关' }
    ],
    calc(p) {
      if (p.task === 0) {
        const v1 = 6 + 6000 / p.zin
        return measured(
          [
            ['V1', num(v1, 3) + ' V'],
            ['V2', '6.000 V'],
            ['Zin', p.zin + ' Ω']
          ],
          'S1 断开，S2 断开。Zin = 1000 × V2 / (V1 − V2)。' +
            (p.zin > 200 ? '示例大于 200 Ω。' : '示例未超过 200 Ω，复核阻抗。'),
          lineGraph('激励支路电位 · 相对负激励', 'V', [v1, 6, 0], ['V1', 'V2', '负激励']),
          { switches: [0, 0, 0], meter: num(v1, 3) + ' V' }
        )
      }
      if (p.task === 1) {
        const vc = (3 * 1000) / (p.zout + 1000)
        return measured(
          [
            ['Vo', '3.000 mV'],
            ['Vc', num(vc, 4) + ' mV'],
            ['Zout', p.zout + ' Ω']
          ],
          'S1 闭合。比较 S2 断开与闭合的 V3。Zout = 1000 × (Vo / Vc − 1)。' +
            (p.zout < 3000 ? '示例低于 3000 Ω。' : '复核严格小于 3000 Ω 的要求。'),
          lineGraph('信号端负载前后', 'mV', [3, vc], ['断开 · Vo', '闭合 · Vc']),
          { switches: [1, 1, 0], meter: num(vc, 3) + ' mV' }
        )
      }
      const vy = 6 / (1 + p.ratio),
        vx = 6 - vy
      return measured(
        [
          ['Vx', num(vx, 3) + ' V'],
          ['Vy', num(vy, 3) + ' V'],
          ['Vx / Vy', num(p.ratio, 2)]
        ],
        '电阻桥信号端并接，Vx + Vy = 6 V。' +
          (p.ratio >= 0.95 && p.ratio <= 1.05
            ? '比值在 1.00 ± 0.05 内。'
            : '比值超出 1.00 ± 0.05，检查桥臂及补偿。'),
        lineGraph('共模分压', 'V', [0, vx, 6], ['负激励', '并接点', '正激励']),
        { switches: [1, 0, 1], meter: num(vx, 3) + ' V' }
      )
    }
  },
  offset: {
    init: { snIndex: 0, uv: 300, gain: 0 },
    controls: () => [
      snSelect,
      range('uv', '零压力 V3', -3000, 3000, 30, 'μV'),
      range('gain', '斜率偏差', -10, 10, 0.1, '%')
    ],
    calc(p) {
      const sn = [5, 40][p.snIndex],
        offset = p.uv / (sn * 6),
        meas = sn * (1 + p.gain / 100)
      const v = (t) => p.uv + t * meas * 6
      return measured(
        [
          ['等效失调', signed(offset, 2) + ' mmHg'],
          ['100 mmHg 输出', num(v(100) / 1000, 3) + ' mV'],
          ['估算灵敏度', num(meas, 3) + ' μV/V/mmHg']
        ],
        '直流 6 V。' +
          (Math.abs(offset) > 75
            ? '目前等效值超过 ±75 mmHg，需复核可调整范围。'
            : '切换标称灵敏度，比较同一零点电压代表的压力。'),
        plot('输入压力与差分输出', 'μV', 100, [refLine('理想', (t) => sn * 6 * t), series('含偏差', v)], {
          xUnit: 'mmHg',
          cursor: 0
        }),
        { switches: [1, 0, 0], meter: num(p.uv / 1000, 3) + ' mV' }
      )
    }
  },
  accuracy: {
    init: { sn: 5, exc: 6, hi: 300, lo: -30, point: 9, back: 0, rows: {} },
    controls: () => [
      range('point', '查看序号', 1, 15, 1),
      range('back', '第 9 点附加偏差', 0, 3, 0.1, 'mmHg'),
      { action: 'table', title: '逐点练习 · 15 点' }
    ],
    calc(p) {
      const rows = Physics.sensorRows(p),
        r = rows[p.point - 1]
      const bad = rows.filter((x) => x.status !== '带内').length
      const line = (k, a = 1) => pathCurve(rows.map((x) => a * x[k]))
      return measured(
        [
          ['参考 px', num(r.applied, 2) + ' mmHg'],
          ['误差 Ex', signed(r.error, 2) + ' mmHg'],
          ['允许带', '±' + num(r.limit, 2) + ' mmHg']
        ],
        '第 ' +
          p.point +
          ' 点 · ' +
          r.status +
          '。' +
          (bad ? '共 ' + bad + ' 点需复核。' : '试调回程偏差，使第 9 点越出误差带。') +
          ' 练习按实际激励 ' +
          p.exc +
          ' V 换算。',
        plot(
          '15 点误差与允许带',
          'mmHg',
          14,
          [refLine('允许带', line('limit')), refLine('', line('limit', -1)), series('误差', line('error'))],
          { points: true, cursor: p.point - 1, ticks: rows.map((_, i) => String(i + 1)) }
        ),
        { meter: num(r.raw / 1000, 4) + ' mV', switches: [1, 0, 0], warn: !!bad, rows }
      )
    }
  },
  step: {
    init: { method: 0, mp: 11000, mf: 9000, tp: 3.4, a1: 8, a2: 3 },
    controls: (p) => [
      select('method', '阶跃方法', 'A · 压力发生器', 'B · 快速释压'),
      ...(p.method
        ? [range('a1', '峰谷差 A₁', 0.5, 15, 0.1), range('a2', '峰谷差 A₂', 0.5, 15, 0.1)]
        : [range('mp', '首峰 Mp', 5000, 17000, 50), range('mf', '终值 Mf', 4500, 12000, 50)]),
      range('tp', '同相间隔 tp', 1, 10, 0.1, 'ms'),
      { action: 'formula', title: '查看公式与游标读法' }
    ],
    calc(p) {
      const b = p.method === 1,
        a = b ? p.a1 : p.mp,
        end = b ? p.a2 : p.mf
      const calc = Physics.step(p.method, a, end, p.tp)
      const { d, fn, f15, error } = calc
      let graph
      if (!b && d !== undefined) {
        const response = (t) => end * Physics.response(t, d, p.tp)
        graph = plot(
          '阶跃 A · 上升沿后',
          '相对幅值',
          p.tp * 3.35,
          [refLine('终值', () => end), series('响应', response)],
          {
            xUnit: 'ms',
            marks: [
              [0.5 * p.tp, a, 'Mp'],
              [1.5 * p.tp, response(1.5 * p.tp), '下个峰']
            ],
            interval: [0.5 * p.tp, 1.5 * p.tp, 'tp']
          }
        )
      } else if (b) {
        // This sketch uses adjacent geometric peak-to-trough distances only.
        // It does not change the sign or swap the arguments of the printed equation.
        const r = end / a,
          amp = a / (1 + r)
        const shape = (t) =>
          -amp * Math.pow(Math.min(r, 1), (2 * t) / p.tp) * Math.cos((Physics.TAU * t) / p.tp)
        graph = plot('阶跃 B · 释压后的谷与峰', '相对幅值', p.tp * 2.9, [series('示意', shape)], {
          xUnit: 'ms',
          marks: [
            [0, shape(0), '谷 1'],
            [0.5 * p.tp, shape(0.5 * p.tp), '峰'],
            [p.tp, shape(p.tp), '谷 2']
          ],
          interval: [0, p.tp, 'tp'],
          brackets:
            r < 1
              ? [
                  [0.25 * p.tp, shape(0), shape(0.5 * p.tp), 'A₁'],
                  [0.75 * p.tp, shape(p.tp), shape(0.5 * p.tp), 'A₂']
                ]
              : []
        })
        if (r >= 1) graph = { empty: 'A₁ 必须大于 A₂ 才能绘出图 5 所示的衰减趋势。' }
      } else graph = { empty: error }
      return measured(
        [
          ['阻尼 D', num(d, 4)],
          ['固有频率 Fn', fn ? num(fn, 2) + ' Hz' : '—'],
          ['15% 通频带', Number.isFinite(f15) && !b ? num(f15, 2) + ' Hz' : '待复核']
        ],
        error ||
          'Mo = ' +
            num(calc.ratio, 4) +
            '，Fd = ' +
            num(calc.fd, 2) +
            ' Hz。' +
            (f15 >= 200 ? '示例达到 200 Hz 参考线。' : '示例低于 200 Hz 参考线。') +
            ' 幅值取同单位，初值为教学算例。',
        graph,
        { warn: !!error || f15 < 200, detail: calc }
      )
    }
  },
  thermal: {
    init: { mode: 0, drift: 0.8, low: -1.4, high: 2.1, orientation: 0 },
    controls: (p) => [
      select('mode', '训练项目', '零点温漂', '机械应力'),
      ...(p.mode
        ? [select('orientation', '复核对象', '过压后', '三个方向')]
        : [
            range('drift', '4 h 末零偏', -3, 3, 0.1, 'mmHg'),
            range('low', '15 ℃ 相对 Z2', -4, 4, 0.1, 'mmHg'),
            range('high', '40 ℃ 相对 Z2', -4, 4, 0.1, 'mmHg')
          ])
    ],
    calc(p) {
      if (p.mode) {
        const tasks = p.orientation ? ['灵敏度', '失调', '准确性'] : ['失调', '准确性', '安全']
        return measured(
          tasks.map((x, i) => ['复核 ' + (i + 1), x]),
          p.orientation
            ? '对每个方向都要重复三项。'
            : '单体正压和负压应力后，逐项复测。仅作顺序演示，非压力源控制。',
          {
            steps: p.orientation
              ? ['隔膜朝上', '隔膜朝下', '隔膜垂直']
              : ['正向过压', '负向过压', '试后复测'],
            title: '机械应力后的证据'
          }
        )
      }
      const z = [0, p.drift, p.drift + p.low, p.drift + 0.1, p.drift + p.high, p.drift - 0.1]
      return measured(
        [
          ['Z2 − Z1', signed(p.drift) + ' mmHg'],
          ['最大绝对温差偏移', num(Math.max(Math.abs(p.low), Math.abs(p.high), 0.1)) + ' mmHg'],
          ['回温 Z6 − Z2', '−0.1 mmHg']
        ],
        '按读数顺序示意，横轴不等时。仅有两个端点不能替代连续 4 h 内的最大偏离记录。',
        lineGraph('零点读数 · 各温度阶段', 'mmHg', z, [
          'Z1 · 25°',
          'Z2 · 25°',
          'Z3 · 15°',
          'Z4 · 25°',
          'Z5 · 40°',
          'Z6 · 25°'
        ])
      )
    }
  },
  system: {
    init: { fs: 300, point: 4, bias: 3, type: 0 },
    controls: () => [
      select('type', '传感器位置', '体外', '导管顶端'),
      range('fs', '最大满量程', 250, 300, 10, 'mmHg'),
      range('point', '序号', 1, 13, 1),
      range('bias', '修正后偏差', -15, 15, 0.5, 'mmHg')
    ],
    calc(p) {
      const points = Physics.pressures.map((v) => (v * p.fs) / 100)
      const val = points[p.point - 1],
        reading = val + p.bias,
        lim = Physics.staticLimit(reading)
      const warn = Math.abs(p.bias) > lim
      return measured(
        [
          ['参考压力', num(val) + ' mmHg'],
          ['修正后示值', num(reading) + ' mmHg'],
          ['示例限值', '±' + num(lim, 2) + ' mmHg']
        ],
        (warn ? '偏差超出示例带。' : '偏差在示例带内。') +
          (p.type
            ? '导管顶端型 · 25 ℃、35 ℃、35 ℃ 保持 4 h、回 25 ℃，按图核时间。'
            : '体外型 · 25→15→25→35→25 ℃，每阶段 2 h。'),
        plot(
          '满量程百分比序列',
          'mmHg',
          12,
          [refLine('参考', pathCurve(points)), series('示值', pathCurve(points.map((v) => v + p.bias)))],
          { points: true, cursor: p.point - 1, ticks: Physics.pressures.map((v) => v + '%') }
        ),
        { pressure: reading, trace: () => reading, warn, tip: p.type }
      )
    }
  },
  pulse: {
    init: { sys: 120, dia: 60 },
    controls: () => [
      range('sys', '收缩压示值', 110, 130, 1, 'mmHg'),
      range('dia', '舒张压示值', 50, 70, 1, 'mmHg')
    ],
    calc(p) {
      const wave = (t) => (p.sys + p.dia) / 2 + ((p.sys - p.dia) / 2) * Math.sin(Physics.TAU * t)
      const a = p.sys - 120,
        b = p.dia - 60,
        warn = Math.max(Math.abs(a), Math.abs(b)) > 4
      return measured(
        [
          ['收缩压误差', signed(a, 0) + ' mmHg'],
          ['舒张压误差', signed(b, 0) + ' mmHg'],
          ['被测峰峰值', p.sys - p.dia + ' mmHg']
        ],
        warn
          ? '至少一项超出 ±4 mmHg，分别检查峰与谷。'
          : '两项均在本例 ±4 mmHg 范围内。试把收缩压调高 5 mmHg。',
        plot(
          '1 Hz 正弦 · 参考 120 / 60',
          'mmHg',
          2,
          [refLine('参考', (t) => 90 + 30 * Math.sin(Physics.TAU * t)), series('被测', wave)],
          { xUnit: 's' }
        ),
        { pressure: (p.sys + p.dia) / 2, trace: wave, warn }
      )
    }
  },
  band: {
    init: { a: 100, b: 80, freq: 1, ref: 0 },
    controls: () => [
      select('freq', '观察频率', '1 Hz', '10 Hz'),
      range('a', '被测 1 Hz 峰峰值', 80, 120, 0.1, 'mmHg'),
      range('b', '被测 10 Hz 峰峰值', 35, 125, 0.1, 'mmHg'),
      select('ref', '参考支路幅度', '前后相同', '发生变化')
    ],
    calc(p) {
      const db = Physics.attenuation(p.a, p.b),
        f = p.freq ? 10 : 1
      const sine = (t) => Math.sin(Physics.TAU * f * t)
      const wave = (t) => 100 + (p.freq ? p.b : p.a) * 0.5 * sine(t)
      const graph = plot(
        '同幅输入 · ' + f + ' Hz',
        'mmHg',
        1,
        [refLine('参考', (t) => 100 + (p.freq && p.ref ? 40 : 50) * sine(t)), series('被测', wave)],
        { xUnit: 's' }
      )
      return measured(
        [
          ['幅度比', p.ref ? '—' : num(p.b / p.a, 4)],
          ['衰减', p.ref ? '不可比' : num(db, 3) + ' dB'],
          ['3 dB 对应幅度', num(p.a * Math.pow(10, -3 / 20), 2) + ' mmHg']
        ],
        p.ref
          ? '参考输入已经变化，需恢复同幅条件，不能直接判断。'
          : (db > 3
              ? '示例衰减超过 3 dB。'
              : db < 0
                ? '10 Hz 输出出现增益，需检查共振和其余要求。'
                : '示例衰减不超过 3 dB。') + ' 比较被测两次的峰峰值。',
        graph,
        { pressure: 100, trace: wave, warn: !!p.ref || db > 3 }
      )
    }
  },
  safety: {
    init: { target: 2, delay: 8, delta: 12, hold: 32, warning: 0 },
    controls: (p) => [
      select('target', '证据对象', '传感器', '电缆', '整机'),
      ...(p.target === 2
        ? [
            range('delay', '恢复时间', 0, 15, 0.5, 's'),
            range('delta', '恢复后相对偏差', 0, 35, 1, '%'),
            range('hold', '保持时间', 10, 40, 1, 's')
          ]
        : p.target === 0
          ? [select('warning', '符合规定的显著警示', '无', '有')]
          : [])
    ],
    calc(p) {
      if (p.target < 2) {
        const cable = p.target === 1,
          skip = !cable && p.warning
        const items = cable
          ? ['检查击穿', '测漏电流', '核对限值']
          : skip
            ? ['核对标签', '核实接口', '保留依据']
            : ['复核失调', '复核准确性', '复测漏电流']
        return measured(
          [
            ['对象', cable ? '电缆' : '传感器'],
            ['耐受要求', skip ? '核查例外' : '5 min 内 5 次'],
            ['条文', cable ? '4.3 / 5.4' : '4.2.4.3']
          ],
          skip
            ? '仅在警示满足 4.2.4.3 全部条件时，才考虑该项例外。'
            : '耐受试验标称 360 J、50 Ω。这里仅列试后证据，安全操作另按批准程序。',
          { title: '试后证据检查', steps: items }
        )
      }
      const warn = p.delay > 10 || p.delta > 20 || p.hold < 30
      return measured(
        [
          ['恢复', num(p.delay) + ' s'],
          ['与初值之差', p.delta + '%'],
          ['持续保持', p.hold + ' s']
        ],
        (warn ? '当前有恢复指标需复核。' : '当前三个恢复指标在示例范围内。') +
          ' 另查初始输出占满量程的比例、能量限制和膜片完整性。',
        {
          title: '整机恢复判读 · 仅示意',
          steps: ['≤ 10 s 恢复', '偏差 ≤ 20%', '至少保持 30 s'],
          checks: [p.delay <= 10, p.delta <= 20, p.hold >= 30]
        },
        { warn }
      )
    }
  },
  emc: {
    init: { event: 0, delay: 8, mode: 0, data: 0 },
    controls: (p) => [
      select('event', '项目', '静电放电', '电外科', '辐射射频'),
      ...(p.event !== 2 ? [range('delay', '恢复时间', 0, 16, 0.5, 's')] : []),
      select('mode', '工作状态', p.event === 2 ? '保持' : '已恢复', '已改变'),
      select('data', '设置与数据', '保留', '丢失')
    ],
    calc(p) {
      const rf = p.event === 2,
        ok = rf || p.delay <= 10
      const warn = !ok || p.mode || p.data
      return measured(
        [
          ['时间窗口', rf ? '无通用宽限' : '≤ 10 s'],
          ['运行模式', p.mode ? '改变' : rf ? '保持' : '恢复'],
          ['设置与数据', p.data ? '丢失' : '保留']
        ],
        (warn ? '存在待复核项目。' : '仅完成当前观察项。') +
          [
            '允许特定暂时降级，另核设置和存储数据。',
            '还需能记录或显示压力，区分切割和凝血的试验记录。',
            '持续核对示值与制造商声明、意外输出及工作状态。'
          ][p.event],
        {
          title: 'YY 9706.234 · 干扰观察',
          steps: [rf ? '持续观察' : num(p.delay) + ' s', '运行模式', '设置与数据'],
          checks: [rf ? null : ok, !p.mode, !p.data]
        },
        { warn: !!warn }
      )
    }
  },
  alarm: {
    init: { event: 2, condition: 6, signal: 2, priority: 2 },
    controls: () => [
      select('event', '模拟事件', '生理越限', '插头拔出', '动脉断管'),
      range('condition', '报警状态延迟', 0, 22, 0.5, 's'),
      range('signal', '信号产生延迟', 0, 10, 0.5, 's'),
      select('priority', '观察到的优先级', '低', '中', '高')
    ],
    calc(p) {
      const total = p.condition + p.signal,
        limit = p.event ? 10 : 20,
        ok = [p.priority >= 1, p.priority === 1, p.priority === 2][p.event]
      const warning = total > limit || !ok
      return measured(
        [
          ['延迟合计', num(total) + ' s'],
          ['时间上限', limit + ' s'],
          ['要求优先级', ['至少中', '中', '高'][p.event]]
        ],
        (total > limit ? '合计超时。' : '示例时间在限值内。') +
          (ok ? '优先级与本例一致。' : '优先级不符。') +
          ['另核上下限与 AMR。', '技术故障应能识别测量值有效性。', '低于 10 mmHg 且无心脏活动。'][p.event],
        { title: '从事件发生到报警信号', timeline: [p.condition, p.signal, limit] },
        {
          pressure: p.event === 2 ? 5 : 120,
          trace: (t) => (p.event === 2 ? 5 : p.event === 1 ? 0 : 135 + Physics.wave(t)),
          alarm: p.priority,
          disconnected: p.event === 1,
          warn: warning
        }
      )
    }
  }
}
