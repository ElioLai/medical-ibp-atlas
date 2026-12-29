// The station, instructor text, playback and instrument displays share one trial.
// Fractions are storyboard positions, never equipment settings or real-time commands.
const stationRoutes = {
  safety: [
    ['defib', '除颤防护', { test: 0 }],
    ['leakage', '漏电流', { test: 1 }],
    ['dielectric', '电气耐压', { test: 2 }],
    ['overpressure', '液路过压', { test: 3 }],
    ['membrane', '隔膜泄漏', { test: 4 }]
  ],
  emc: [
    ['esu', '高频电刀', { event: 1 }],
    ['esd', '静电放电', { event: 0 }],
    ['rf', '射频辐射', { event: 2 }],
    ['eft', '脉冲群', { event: 3, port: 0 }],
    ['cs', '传导射频', { event: 4, port: 0 }]
  ]
}
function stationRoute(id, route) {
  const item = stationRoutes[id]?.find(([key]) => route === key)
  return item?.[2]
}
function stationResult(station, values, hint, warn = false) {
  const trial = { repetitions: 1, ...station, warn: !!warn }
  return measured(values, hint, { title: trial.title, trial }, { trial, warn: trial.warn })
}
function defibRecovery(p) {
  const late = p.delay > 10,
    outside = p.delta > 20,
    short = p.hold < 30
  const issues = [late && '恢复超时', outside && '偏差过大', short && '保持不足'].filter(Boolean)
  return stationResult(
    {
      key: 'recovery',
      route: 'defib',
      title: '整机 · 放电后恢复',
      reference: '201.8.5.5.1 · 图 201.101',
      parts: ['defibUnit', 'eventScope', 'saline', 'ibpTest', 'testMonitor'],
      delay: p.delay,
      delta: p.delta,
      hold: p.hold,
      phases: [
        ['记录初值', '示例满量程 200 mmHg，初值 100 mmHg，占 50%。要求为满量程的 30%～70%。'],
        ['模拟放电', '观察试验仪、示波器事件标记与监护仪变化。计时起点是放电结束，空白表示暂时无有效读数。'],
        [
          '观察恢复',
          `${num(p.delay)} s 时示值 ${100 + p.delta} mmHg。初值的 ±20% 对应 80～120 mmHg，恢复时限 10 s。`
        ],
        [
          '检查保持',
          `随后观察 ${p.hold} s。${outside ? '示值已在允许范围外，不能计作有效保持。' : short ? '尚未观察满 30 s。' : '本例示值在允许范围内保持至少 30 s。'}`
        ]
      ]
    },
    [
      ['恢复用时', num(p.delay) + ' s'],
      ['与初值之差', p.delta + '%'],
      ['观察时长', p.hold + ' s']
    ],
    (issues.length ? issues.join('、') + '。' : '本例的三项恢复指标满足要求。') +
      '另查能量限制、膜片完整性及试后基本安全和基本性能。',
    issues.length > 0
  )
}
function componentDefib(p) {
  const cable = p.target === 1,
    skip = !cable && p.warning === 1
  if (skip)
    return stationResult(
      {
        key: 'exception',
        route: 'defib',
        title: '传感器 · 警示标贴核查',
        reference: '4.2.4.3',
        parts: ['ibpTest', 'testMonitor'],
        phases: [
          ['识别对象', '仅核查传感器组件。'],
          ['核对警示', '检查警示是否显著并完整说明组件不具备防除颤功能。'],
          ['核对接口', '检查配用的监护设备患者接口是否有相应防除颤标记。'],
          ['记录依据', '保存标签、型号及适用依据。电缆与整机仍需单独评价。']
        ]
      },
      [
        ['对象', '传感器'],
        ['标贴', '核对原文'],
        ['处置', '核查例外']
      ],
      '这里不演示放电。只有满足 4.2.4.3 的完整条件才可考虑例外。'
    )
  return stationResult(
    {
      key: cable ? 'leadTest' : 'sensorTest',
      route: 'defib',
      repetitions: 5,
      title: (cable ? '电缆' : '传感器') + ' · 耐受与复测',
      reference: cable ? '4.3 c) / 5.4' : '4.2.4.3 / 5.3.4.3 · 图 7',
      parts: ['defibUnit', ...(cable ? ['foilLead'] : ['saline', 'ibpTest']), 'analyzer'],
      phases: [
        [
          '识别对象',
          cable
            ? '金属箔覆盖 15 cm 完整外被。电缆长度、参考通气与外被耐受分别检查。'
            : '识别盐水液柱、传感器和制造商配套的中间级放大器。'
        ],
        ['重复耐受', '50 Ω 负载、360 J，5 min 内每分钟一次，共 5 次。动画仅示次数。'],
        [
          '检查试后',
          cable
            ? '检查外被有无击穿迹象。出现异常须按实验室程序处置。'
            : '复核失调和准确性，分别记录耐受前后的结果。'
        ],
        ['复测漏电流', '观察安规分析仪的测量状态。复测结果按 GB 9706.1—2020 的适用要求核查。']
      ]
    },
    [
      ['对象', cable ? '电缆' : '传感器'],
      ['标称条件', '360 J / 50 Ω'],
      ['重复', '5 次 / 5 min']
    ],
    cable ? '金属箔位于外被上。传感器警示例外不能扩展到电缆。' : '需分别保留失调、准确性和漏电流的试后证据。'
  )
}
function leakageTrial(p) {
  const single = p.boundary === 0,
    intact = p.boundary === 2
  return stationResult(
    {
      key: single ? 'liquid' : intact ? 'wholeLeak' : 'domeLeak',
      route: 'leakage',
      title: single ? '单体 · 液体隔离' : '整机 · 患者漏电流',
      reference: single ? '5.3.4.1～2 · 图 6' : '201.8.7.4.7 · 图 201.103～106',
      parts: ['analyzer', 'saline', 'ibpTest', ...(single ? [] : ['testMonitor'])],
      reading: p.current,
      phases: [
        [
          '划定边界',
          single
            ? '确认传感器、液柱及配套中间级放大器，测量边界到监护仪连接头。'
            : intact
              ? '完整一次性传感器及导管顶端传感器按整体试验。'
              : '按条款移除可分离传压隔膜。观察盐水容器处的感压组件，旁边支架上是移开的隔膜。'
        ],
        [
          '辨认液路',
          single
            ? '图 6 的生理盐水柱内径 1 mm、长度 30 cm。核查液压系统内有无气泡。'
            : '按应用部分和结构选图，区分液路、患者连接与其他可触及部分。'
        ],
        [
          '模拟测量',
          single
            ? '对应额定网电源电压的 110% 条件，关注患者漏电流。'
            : '按适用图核对供电、正常状态或单一故障状态，以及应用部分加网电源电压等条件。'
        ],
        ['记录条件', `示例表读数 ${p.current} µA。记录对象、条件和测量装置 MD，查适用限值后才能判定。`]
      ]
    },
    [
      ['测量对象', single ? '液柱隔离' : intact ? '整体' : '去隔膜'],
      ['模拟表读数', p.current + ' µA'],
      ['限值来源', 'GB 9706.1']
    ],
    '滑块只改变教学表读数。按应用部分、测量路径和试验状态分别选取限值。'
  )
}
function dielectricTrial(p) {
  const issues = [p.breakdown && '出现击穿', p.drift && '偏置超差'].filter(Boolean)
  return stationResult(
    {
      key: 'hipot',
      route: 'dielectric',
      title: '意外受潮 · 电介质强度',
      reference: '201.11.6.5 · 通用标准 8.8.3',
      parts: ['hipotUnit', 'rainHead', 'ibpTest', 'testMonitor'],
      breakdown: p.breakdown,
      drift: p.drift,
      phases: [
        ['记录基线', '可携带或可移动设备示例。记录 50% 满量程输出及对应压力，随后设备关机。'],
        ['模拟受潮', '人工降雨示意，持续 30 s。雨滴停止后核对外壳可见湿气处理及进液影响。'],
        [
          '电气耐压',
          p.breakdown
            ? '示例出现击穿，试验停止，按程序处置样品。'
            : '检查进液危险及适用的电介质强度。具体试验电压依绝缘路径与通用标准 8.8.3 确定。'
        ],
        [
          p.breakdown ? '停止复测' : '偏置复核',
          p.breakdown
            ? '本例不再给设备上电。记录异常和受影响的绝缘路径。'
            : p.drift
              ? '相同压力下示值从 100 变成 105 mmHg。假设本例随机文件允许偏置变化 ±2 mmHg，则超差。'
              : '本例同压力下示值仍为 100 mmHg，偏置无变化。按受试设备随机文件规定的容差核对。'
        ]
      ]
    },
    [
      ['条件', '受潮后'],
      ['绝缘', p.breakdown ? '有击穿' : '未见击穿'],
      ['偏置', p.breakdown ? '未复测' : p.drift ? '超差' : '容差内']
    ],
    (p.breakdown
      ? '出现击穿，停止后续复测。'
      : p.drift
        ? '偏置超差，需复核。'
        : '本例未见击穿，偏置在声明容差内。') +
      ' 另查进液是否导致危险。正常使用需浸没的部件另查 IPX7 适用性。',
    issues.length > 0
  )
}
function hydraulicTrial(p) {
  const membrane = p.test === 4,
    pressure = membrane ? 50 : p.negative ? -50 : 500
  const load = (pressure > 0 ? '+' : '') + pressure + ' kPa'
  return stationResult(
    {
      key: membrane ? 'bubble' : 'hydraulic',
      route: membrane ? 'membrane' : 'overpressure',
      title: membrane ? '放电后 · 隔膜泄漏' : '液压回路 · 正负过压',
      reference: membrane ? '201.8.5.5.1 · 图 201.102' : '201.9.7.5 · 图 201.107',
      parts: membrane
        ? ['hydraulicSource', 'bath', 'ibpTest']
        : ['hydraulicSource', 'ibpTest', 'testMonitor'],
      pressure,
      bubbles: membrane && p.bubbles,
      repetitions: membrane ? 1 : 2,
      phases: membrane
        ? [
            ['识别隔膜', '放电后核查传压隔膜完整性。区分隔膜内的空气和外部观察用水。'],
            ['模拟加载', '图 201.102 示意约 0.5 s 渐加空气压力，观察压力源上的指示变化。'],
            ['观察气泡', '保持约 10 s，在水中观察是否有气泡逸出。'],
            [
              '记录结果',
              p.bubbles ? '本例可见气泡，需复核隔膜泄漏及样品状态。' : '本例未见气泡。另查其他放电后证据。'
            ]
          ]
        : [
            ['确认液路', '本项针对带可重复使用或一次性传压隔膜的传感器，不适用于导管顶端传感器。'],
            ['过压循环', `相对标准大气压 ${load}，渐变时间超过 0.5 s，保持约 1 s，10 s 内重复一次。`],
            ['卸压观察', '检查液体回路、隔膜及连接部位，并区分试验压力和传感器测量范围。'],
            ['复核性能', '正、负压力分别记录，试后复核专用标准的适用要求。']
          ]
    },
    [
      ['介质', membrane ? '空气' : '液体'],
      ['相对压力', load],
      membrane ? ['观察', p.bubbles ? '有气泡' : '未见气泡'] : ['本方向', '共 2 次']
    ],
    membrane
      ? '观察气泡用于核查隔膜完整性，漏电流另由安规分析仪测量。'
      : '这是液路机械耐受。与意外受潮后的电介质强度分项记录。',
    membrane && p.bubbles
  )
}
const safetyModules = {
  safety: {
    init: {
      test: 0,
      target: 2,
      delay: 8,
      delta: 12,
      hold: 32,
      warning: 0,
      boundary: 0,
      current: 7,
      breakdown: 0,
      drift: 0,
      negative: 0,
      bubbles: 0
    },
    controls(p) {
      if (p.test === 1)
        return [
          select('boundary', '测量对象', '单体', '整机可拆式', '整机一体式'),
          range('current', '模拟表读数', 0, 80, 1, 'µA')
        ]
      if (p.test === 2)
        return [
          select('breakdown', '耐压观察', '未见击穿', '出现击穿'),
          ...(!p.breakdown ? [select('drift', '同压力下偏置变化', '容差内', '超差')] : [])
        ]
      if (p.test === 3) return [select('negative', '相对标准大气压', '正压', '负压')]
      if (p.test === 4) return [select('bubbles', '水中观察', '无气泡', '有气泡')]
      return [
        select('target', '防除颤对象', '传感器', '电缆', '整机'),
        ...(p.target === 2
          ? [
              range('delay', '再现示值时间', 0, 15, 0.5, 's'),
              range('delta', '相对初值偏差', 0, 35, 1, '%'),
              range('hold', '随后观察时长', 10, 40, 1, 's')
            ]
          : p.target === 0
            ? [select('warning', '符合规定的显著警示', '无', '有')]
            : [])
      ]
    },
    calc(p) {
      if (p.test === 1) return leakageTrial(p)
      if (p.test === 2) return dielectricTrial(p)
      if (p.test >= 3) return hydraulicTrial(p)
      return p.target === 2 ? defibRecovery(p) : componentDefib(p)
    }
  },
  emc: {
    init: { event: 1, port: 0, delay: 8, mode: 0, data: 0, operation: 0, isolation: 0, missing: 0, error: 0 },
    controls: (p) =>
      p.event > 2
        ? portChecks(p)
        : [
            ...(p.event === 1
              ? [
                  select('operation', '电刀模式', '切割 300 W', '电凝 100 W'),
                  select('isolation', 'CF 型应用部分的隔离位置', '监护仪内', '传感器内'),
                  select('missing', '压力记录或显示', '可用', '均缺失')
                ]
              : []),
            ...(p.event !== 2
              ? [range('delay', '恢复时间', 0, 16, 0.5, 's')]
              : [select('error', '示值或意外输出', '无异常', '异常')]),
            select('mode', '运行模式', p.event === 2 ? '保持' : '已恢复', '改变'),
            select('data', p.event === 1 ? '已存数据' : '设置与数据', '保留', '丢失')
          ],
    calc: (p) => (p.event > 2 ? portTrial(p) : emcTrial(p))
  }
}
function emcTrial(p) {
  const rf = p.event === 2,
    esu = p.event === 1,
    saline = !!p.isolation
  const mode = p.operation ? '电凝 100 W' : '切割 300 W'
  const issues = [
    !rf && p.delay > 10 && '超过 10 s',
    p.mode && '模式改变',
    p.data && '数据丢失',
    esu && p.missing && '压力缺失',
    rf && p.error && '输出异常'
  ].filter(Boolean)
  const reading = esu ? (p.missing ? '压力无记录或显示' : '可记录或显示 100 mmHg') : '检查预期功能'
  const apparatus = esu
    ? saline
      ? '隔离在传感器内，盐水容器与外部静压源施加 100 mmHg。'
      : '隔离在监护仪内，金属盒内的电气网络模拟 100 mmHg。'
    : '按说明书核对监护仪、传感器和电缆组合，零压输入时校零。'
  return stationResult(
    {
      key: esu ? (saline ? 'esuLiquid' : 'esuBox') : rf ? 'field' : 'static',
      route: esu ? 'esu' : rf ? 'rf' : 'esd',
      title: esu
        ? mode + ' · ' + (saline ? '外加静压' : '电气模拟')
        : rf
          ? '辐射射频 · 持续观察'
          : '静电放电 · 恢复核查',
      reference: esu
        ? '202.6.2.101 · 图 202.' + (saline ? '103' : '102') + ' / 104'
        : rf
          ? '202.6.2.3 · 图 202.101'
          : '202.6.2.2',
      parts: esu
        ? [
            'esuUnit',
            'pencil',
            'neutralPlate',
            ...(saline ? ['saline', 'ibpTest'] : ['signalBox']),
            'testMonitor'
          ]
        : [rf ? 'antenna' : 'esdGun', 'ibpTest', 'testMonitor'],
      delay: rf ? 0 : p.delay,
      operation: p.operation,
      mode: p.mode,
      data: p.data,
      error: rf && p.error,
      missing: esu && p.missing,
      repetitions: esu ? 5 : 1,
      phases: [
        ['核对配置', apparatus],
        [
          esu ? '电刀干扰' : rf ? '场暴露' : '模拟放电',
          esu
            ? mode + '，400 kHz ±10%。两种模式分别重复 5 次，不包括喷射电凝。'
            : rf
              ? '本版 202.6.2.3 规定 3 V/m。暴露期间持续观察运行状态、示值和意外输出。'
              : '允许特定暂时降级，观察干扰前后模式及存储内容。'
        ],
        [
          rf ? '核对示值' : '恢复观察',
          rf
            ? p.error
              ? '检测到示值或输出异常。'
              : '核对制造商规定与适用的准确性要求。'
            : `干扰结束后 ${num(p.delay)} s，${reading}，${p.mode ? '运行模式已改变' : '回到原模式'}。`
        ],
        [
          '核对数据',
          issues.length
            ? issues.join('、') + '。分别记录并复核。'
            : esu
              ? '本例所选模式的压力、运行模式和数据均已核对。还需核查另一种电刀模式。'
              : '保存工作模式、设置、数据及预期功能记录。'
        ]
      ]
    },
    [
      rf ? ['观察', '持续'] : ['恢复', num(p.delay) + ' s'],
      [
        esu ? '压力与模式' : '运行模式',
        esu && p.missing ? '压力缺失' : p.mode ? '改变' : rf ? '保持' : '恢复'
      ],
      ['存储数据', p.data ? '丢失' : '保留']
    ],
    (issues.length ? issues.join('、') + '。' : '所选观察项未见异常。') +
      (esu
        ? '每种模式独立观察。结束后 10 s 内应能记录或显示压力，恢复原模式且存储数据无丢失。'
        : rf
          ? '持续核查示值、意外输出与运行状态。此处无通用 10 s 宽限。'
          : '10 s 内恢复原模式，另查设置、存储数据和预期功能。'),
    issues.length > 0
  )
}

function stationBreaks(trial) {
  return trial.repetitions > 1 ? [0, 0.15, 0.59, 0.8, 1] : [0, 0.18, 0.45, 0.72, 1]
}
function stationStep(trial, index) {
  const edges = stationBreaks(trial)
  return index === 0
    ? 0
    : index === 3
      ? 1
      : edges[index] +
        (edges[index + 1] - edges[index]) *
          (index === 1 ? (Math.floor((trial.repetitions - 1) / 2) + 0.5) / trial.repetitions : 0.72)
}
function stationFrame(t, progress) {
  const edges = stationBreaks(t)
  const at = Math.min(1, Math.max(0, progress))
  const stage = at < edges[1] ? 0 : at < edges[2] ? 1 : at < edges[3] ? 2 : 3
  const fraction = (at - edges[stage]) / (edges[stage + 1] - edges[stage])
  const cycles = stage === 1 ? fraction * t.repetitions : stage > 1 ? t.repetitions : 0
  const pulse = cycles % 1
  const count = Math.min(t.repetitions, stage === 1 ? Math.floor(cycles) + 1 : cycles)
  const active = stage === 1 && !['exception', 'csExempt'].includes(t.key) && pulse >= 0.1 && pulse < 0.76
  const interference = t.route === 'esu' || t.route === 'esd' || t.key === 'eftClamp' || t.key === 'recovery'
  const waiting = stage === 2 && fraction < 0.66 && t.delay > 0
  const recovered = stage === 3 || (stage === 2 && !waiting)
  const end = stage === 3
  let status = t.phases[stage][0],
    display = 100,
    load = 0
  if (interference) {
    const onPulse =
      stage === 1 && (t.route !== 'esu' || active || (pulse > 0.76 && (count === t.repetitions || t.missing)))
    if (onPulse || waiting || (recovered && t.missing)) display = null
    else if (recovered && t.key === 'recovery') display += t.delta
    if (stage === 2) status = `放电后 ${num(t.delay * Math.min(1, fraction / 0.66))} s`
    if (stage === 2 && (t.route === 'esu' || t.key === 'eftClamp')) status = status.replace('放电', '干扰')
    if (end && t.key === 'recovery') status = `观察 ${num(t.hold * fraction)} s`
  }
  if (['rf', 'esd', 'eft', 'cs'].includes(t.route)) display = display === null ? null : 0
  if (stage > 0 && t.error) display = null
  if (t.repetitions > 1 && stage === 1) status = `第 ${count} / ${t.repetitions} 次`
  if (t.key === 'hipot') {
    if (stage === 1) status = `受潮 ${Math.floor(fraction * 30)} / 30 s`
    if (stage === 2 && t.breakdown) status = '击穿 · 中止'
    if (stage === 1 || stage === 2 || (stage === 3 && t.breakdown)) display = null
    if (stage === 3 && !t.breakdown && t.drift) display = 105
  }
  if (t.key === 'hydraulic') {
    load = t.pressure * Math.max(0, Math.min(1, pulse / 0.35, (1 - pulse) / 0.2))
    if (stage === 1) display = null
  }
  if (t.key === 'bubble') {
    load = stage === 1 ? t.pressure * fraction : stage === 2 ? t.pressure : 0
    if (stage === 2) status = `观察 ${num(fraction * 10)} s`
  }
  if (t.route === 'leakage' && stage >= 2) status = `示例 ${t.reading} µA`
  if (end && t.key !== 'recovery') status = t.warn ? '复核异常' : t.phases[stage][0]
  return { at, stage, fraction, pulse, count, active, display, status, load, recovered }
}

// The recovery allowance for long cables is not a relaxation for the power port.
function portChecks(p) {
  const eft = p.event === 3,
    cable = eft && p.port === 1
  const pick = select('port', '核查端口', '电源软电线', eft ? '长电缆 > 3 m' : '传感器电缆')
  if (!eft && p.port) return [pick]
  return [
    pick,
    cable ? range('delay', '恢复时间', 0, 16, 0.5, 's') : select('error', '示值或意外输出', '无异常', '异常'),
    select('mode', '运行模式', cable ? '已恢复' : '保持', '改变'),
    select('data', '设置与数据', '保留', '丢失')
  ]
}
function portTrial(p) {
  const eft = p.event === 3
  if (!eft && p.port)
    return stationResult(
      {
        key: 'csExempt',
        route: 'cs',
        title: '传感器电缆 · 适用性',
        reference: '202.6.2.6.1 bb)',
        parts: ['rfGenerator', 'ibpTest', 'testMonitor'],
        phases: [
          ['识别端口', '先确认是传感器电缆，还是电源软电线。'],
          ['核对条款', '本版 202.6.2.6.1 对传感器电缆给出豁免。信号源不输出，未布置耦合网络。'],
          ['限定范围', '仅限本项传导射频要求。其他抗扰度项目另查适用性。'],
          ['记录依据', '记录电缆用途和条款依据，再切换到电源端口观察。']
        ]
      },
      [
        ['端口', '传感器电缆'],
        ['本项', '豁免'],
        ['施扰', '无']
      ],
      '传感器电缆的豁免不能扩展到电源软电线。'
    )
  const cable = eft && p.port === 1
  const issues = [
    p.mode && '模式改变',
    p.data && '数据丢失',
    cable ? p.delay > 10 && '恢复超时' : p.error && '示值或输出异常'
  ].filter(Boolean)
  return stationResult(
    {
      key: cable ? 'eftClamp' : eft ? 'eftPower' : 'csPower',
      route: eft ? 'eft' : 'cs',
      title: (eft ? '脉冲群' : '传导射频') + (cable ? ' · 长电缆' : ' · 电源端口'),
      reference: eft ? '202.6.2.4' : '202.6.2.6',
      parts: [
        ...(eft ? (cable ? ['burstGen', 'burstClamp'] : ['burstGen']) : ['rfGenerator', 'cdn']),
        'ibpTest',
        'testMonitor'
      ],
      mode: p.mode,
      data: p.data,
      delay: cable ? p.delay : 0,
      error: !cable && p.error,
      phases: [
        [
          '识别端口',
          cable
            ? '选择超过 3 m 的传感器、信号或互联电缆，核实电缆用途及声明长度。'
            : '本例核查监护设备的电源软电线，观察暴露期间的预期功能。'
        ],
        [
          eft ? '脉冲群' : '射频施扰',
          cable
            ? '演示电容耦合夹，光点仅表示施扰方向。允许特定暂时降级。'
            : eft
              ? '辨认脉冲群发生器与电源路径。持续观察示值、意外输出和运行状态。'
              : '射频信号源和电源耦合去耦网络是本例的试验设备。光点为施扰示意。'
        ],
        [
          cable ? '恢复观察' : '持续观察',
          cable
            ? `干扰结束后 ${num(p.delay)} s 核查原模式及预期功能，恢复时限 10 s。`
            : '电源端口要求持续执行预期功能。核对制造商规格及适用的准确性要求。'
        ],
        [
          '核对数据',
          issues.length
            ? issues.join('、') + '。请分别复核。'
            : '保留电缆、端口、工作状态、设置和数据的观察记录。'
        ]
      ]
    },
    [
      cable ? ['恢复', num(p.delay) + ' s'] : ['观察', '持续'],
      ['运行模式', p.mode ? '改变' : cable ? '恢复' : '保持'],
      ['存储数据', p.data ? '丢失' : '保留']
    ],
    (issues.length ? issues.join('、') + '。' : '所选观察项未见异常。') +
      (cable ? '恢复要求只用于符合条件的长电缆。' : '电源端口无通用 10 s 恢复宽限。'),
    issues.length > 0
  )
}
