/* Names are shared by 3D annotations, the parts guide and search results. */
const stationParts = {
  defibUnit: [
    '除颤试验仪',
    '观察试验状态和次数。整机恢复、单体耐受和电缆外被各有独立的证据。整机还要查能量限制及放电后膜片是否完好。',
    'safety/defib/monitor',
    'defibrillation 除颤器'
  ],
  eventScope: [
    '观察示波器',
    '图 201.101 的动态试验还需观察规定测量点的输出。模型只标明放电事件与恢复观察的先后关系，屏幕曲线无刻度，不能据此读取实际电压或能量。',
    'safety/defib/monitor',
    '脉冲 示波器 图 201.101'
  ],
  analyzer: [
    '安规分析仪',
    'MD 是漏电流测量装置。核对应用部分、具体条件和实测单位。切换单体与整机可观察液路以及传压隔膜的处理差异。',
    'safety/leakage',
    'leakage current 液体隔离 患者漏电流'
  ],
  hipotUnit: [
    '电气耐压仪',
    '用于观察适用绝缘路径的电介质强度。进液可能影响防电击保护。试验电压须依据通用标准和受试绝缘确定，画面不提供实际接线。',
    'safety/dielectric',
    'hipot 耐电压 绝缘击穿'
  ],
  rainHead: [
    '人工降雨装置',
    '此处展示意外受潮的示例。先取得半量程基线，设备关机后受潮，再查进液风险、电介质强度和偏置变化。与需要浸没的部件另行评价。',
    'safety/dielectric',
    '人工降雨 防水 IPX7'
  ],
  hydraulicSource: [
    '压力源',
    '核对试验介质和压力方向。液路过压用充液系统，膜片完整性用空气加压观察水中气泡。指针只表示变化方向与相对幅度。',
    'safety/overpressure',
    '过压 液压 正压 负压'
  ],
  saline: [
    '生理盐水容器',
    '盐水用于表示患者液路的导电边界。根据试验对象核对容器、隔膜和测量边界。电刀试验的传感器隔离配置另有外部静态压力。',
    'safety/leakage',
    '生理盐水 液柱'
  ],
  bath: [
    '隔膜观察水槽',
    '放电后在水中检查隔膜，留意保持期内是否有气泡。切换“有气泡”并跳到观察阶段，可看见隔膜附近的气泡。',
    'safety/membrane',
    '隔膜泄漏 气泡'
  ],
  foilLead: [
    '电缆外被与金属箔',
    '金属箔在完整外被外侧。试后需检查击穿迹象，复测漏电流。低压电桥的四线测点教学与此处的耐受试验分开。',
    'safety/defib/cable',
    '外被 15 cm 金属箔'
  ],
  ibpTest: [
    '受试传感器',
    '区分可拆式隔膜与一体式受试边界。传感器的液路、隔离位置及配套部件决定适用的试验装置。',
    'safety/defib/sensor',
    '换能器 受试品'
  ],
  esuUnit: [
    '高频电刀',
    '高频手术设备提供切割与电凝两组干扰条件。比较 300 W 切割和 100 W 电凝。工作频率 400 kHz ±10%，喷射电凝不在本项内。',
    'emc/esu',
    'ESU HF surgery 高频手术设备 电外科'
  ],
  pencil: [
    '电刀笔与金属板',
    '黄色和蓝色按键对应示例机的切割和电凝。播放后可观察手术电极与金属板间的电弧示意。每种模式分别重复 5 次，动画时间经压缩。',
    'emc/esu',
    '手术电极 电弧'
  ],
  neutralPlate: [
    '中性电极 N',
    '高频手术设备的中性电极，又称回路电极。图 202.104 中用 N 标记。它与保护接地的功能不同。',
    'emc/esu',
    '负极板 回路电极 中性极'
  ],
  signalBox: [
    '电气模拟盒',
    '监护仪内隔离配置采用金属盒与电气网络产生等效 100 mmHg 的压力信号。切到传感器内隔离，改看外部静压与盐水路径。',
    'emc/esu/box',
    '模拟压力信号 202.102 CF'
  ],
  burstGen: [
    '脉冲群发生器',
    '选择电源端口或适用的长电缆，比较持续运行和允许短时降级的区别。源面板与流动光点是模拟状态。',
    'emc/eft/power',
    '电快速瞬变脉冲群 EFT burst'
  ],
  burstClamp: [
    '电容耦合夹',
    '用于演示长电缆的脉冲群施扰路径。此处单独核查长度超过 3 m 的传感器、信号和互联电缆。',
    'emc/eft/long',
    'EFT 脉冲群 长电缆'
  ],
  rfGenerator: [
    '射频信号源',
    '经电源软电线施加射频传导骚扰的场景。选传感器电缆可核查本版的专门豁免。',
    'emc/cs/power',
    '传导射频 射频场感应的传导骚扰'
  ],
  cdn: [
    '耦合去耦网络',
    '在电源端口的传导射频示例中，CDN 用来耦合试验信号、抑制它向辅助设备一侧传播。',
    'emc/cs/power',
    'CDN 传导抗扰'
  ],
  esdGun: [
    '静电放电枪',
    '静电放电可有暂时降级。观察恢复时间、原运行模式、设置、已存数据与预期功能。示意图不表示实际放电点、极性或次数。',
    'emc/esd',
    'ESD 静电枪'
  ],
  antenna: [
    '射频天线',
    '用天线和场标记表示射频辐射，观察监护仪在暴露期间是否持续工作。图中省略场地、校准及距离，实际要求核对 202 和并列标准。',
    'emc/rf',
    '辐射抗扰度 RF'
  ],
  testMonitor: [
    '受试监护仪',
    '显示当前阶段的模拟读数。断续曲线只提示可能的暂时干扰。恢复时需区分压力值、运行模式、设置与存储数据。',
    'safety/defib/monitor',
    'IBP ME 设备'
  ]
}
const stationDetails = {
  defib: { monitor: { target: 2 }, sensor: { target: 0, warning: 0 }, cable: { target: 1 } },
  eft: { power: { port: 0 }, long: { port: 1 } },
  cs: { power: { port: 0 }, sensor: { port: 1 } },
  esu: { box: { isolation: 0 }, saline: { isolation: 1 } },
  leakage: { single: { boundary: 0 }, dome: { boundary: 1 }, whole: { boundary: 2 } }
}
function openStation(id, route, detail) {
  const entry = stationRoute(id, route)
  if (!entry) return
  Object.assign(
    settings[id],
    entry,
    Object.hasOwn(stationDetails, route) ? stationDetails[route][detail] : {}
  )
}
function stationPermalink(t, p) {
  const suffix = {
    eft: ['power', 'long'][p.port],
    cs: ['power', 'sensor'][p.port],
    defib: ['sensor', 'cable', 'monitor'][p.target],
    esu: ['box', 'saline'][p.isolation],
    leakage: ['single', 'dome', 'whole'][p.boundary]
  }
  return '#lab/' + lesson.id + '/' + t.route + (suffix[t.route] ? '/' + suffix[t.route] : '')
}
function stationRefs(t) {
  const list = {
    recovery: [
      ['m', 9, '试验顺序'],
      ['m', 11, '整机恢复'],
      ['m', 12, '图 201.101'],
      ['m', 13, '图 201.102']
    ],
    sensorTest: [
      ['s', 12, '4.2.4.3'],
      ['s', 19, '5.3.4.3 · 图 7']
    ],
    exception: [['s', 12, '4.2.4.3 · 例外']],
    leadTest: [
      ['s', 12, '4.3'],
      ['s', 19, '5.4 · 图 7']
    ],
    liquid: [
      ['s', 11, '4.2.4.1'],
      ['s', 12, '4.2.4.2'],
      ['s', 18, '5.3.4'],
      ['s', 19, '图 6']
    ],
    leakage: [
      ['m', 13, '201.8.7.4.7'],
      ['m', 14, '图 201.103'],
      ['m', 15, '图 201.104'],
      ['m', 16, '图 201.105'],
      ['m', 17, '图 201.106']
    ],
    hipot: [
      ['m', 9, '试验顺序'],
      ['m', 18, '201.11.6.5'],
      ['m', 19, '耐压与偏置']
    ],
    hydraulic: [
      ['m', 17, '适用范围'],
      ['m', 18, '图 201.107']
    ],
    bubble: [
      ['m', 11, '膜片完整性'],
      ['m', 13, '图 201.102']
    ],
    esu: [
      ['m', 29, '202.6.2.101'],
      ['m', 30, '图 202.102'],
      ['m', 31, '图 202.103'],
      ['m', 32, '图 202.104']
    ],
    eft: [
      ['m', 27, '202.6.2.1.10'],
      ['m', 28, '202.6.2.4']
    ],
    cs: [
      ['m', 28, '202.6.2.6'],
      ['m', 29, '传感器电缆']
    ],
    esd: [
      ['m', 27, '通用观察项'],
      ['m', 28, '202.6.2.2']
    ],
    rf: [
      ['m', 27, '图 202.101'],
      ['m', 28, '202.6.2.3']
    ]
  }
  return list[t.key] || list[t.route] || []
}

function buildStationBar(t) {
  el('trialBar').hidden = !t
  el('sensorBar').hidden = !!t
  el('trialLive').hidden = !t
  el('worktop').classList.toggle('trial', !!t)
  for (const b of $$('#viewSwitch button'))
    b.hidden = b.dataset.view === 'chip' ? !!t || design !== 'gel' : !!t && b.dataset.view !== 'bench'
  if (!t) return
  el('trialBar').innerHTML =
    stationRoutes[lesson.id]
      .map(
        ([route, title]) =>
          `<button data-station="${route}" aria-pressed="${route === t.route}">${title}</button>`
      )
      .join('') + '<button class="trialRecords" data-study="survey">记录清单</button>'
}
function stationGraph(host, t) {
  host.labels = null
  host.locate = null
  el('legend').textContent = t.reference
  host.innerHTML = `<div class="stationGraph">
    <div class="stationSteps" aria-label="选择演示阶段">${t.phases.map(([title], i) => `<button data-phase="${i}"><b>${i + 1}</b>${esc(title)}</button>`).join('')}</div>
    <div class="stationProgress">
      <div class="stationTrack">
        <svg viewBox="0 0 800 25" preserveAspectRatio="none" role="img" aria-label="演示进度，非仪器波形">${stationTrack(t)}</svg>
        <input id="stationScrub" type="range" min="0" max="1000" value="0" step="1" aria-label="拖动查看演示">
      </div>
      <output id="stationTime" for="stationScrub"></output>
    </div>
    <div id="stationDetail"></div>
  </div>`
  syncStation(t, playProgress)
}
function stationTrack(t) {
  const e = stationBreaks(t)
  const x = (n) => 10 + n * 780
  const width = ((e[2] - e[1]) * 780) / t.repetitions
  let markup = ''
  for (let i = 0; i < 4; i++) {
    markup += `<rect x="${x(e[i])}" y="9" rx="3" width="${x(e[i + 1]) - x(e[i]) - 3}" height="7" fill="${['#b7cfec', '#ffe4b3', '#b9d9f9', '#a2e1d7'][i]}"/>`
  }
  for (let i = 0; i < t.repetitions; i++) {
    markup += `<rect x="${x(e[1]) + width * (i + 0.5) - 3}" y="4" width="6" height="17" rx="2" fill="#cf8e2a"/>`
  }
  return (
    markup +
    '<path id="stationPlayed" d="M 10 12.5 H 10" stroke="#176bc7" stroke-width="5" stroke-linecap="round"/>'
  )
}
function syncStation(t, progress) {
  const f = stationFrame(t, progress)
  const track = el('stationScrub')
  if (!track) return
  track.value = Math.round(f.at * 1000)
  track.setAttribute('aria-valuetext', t.phases[f.stage][0] + ' ' + f.status)
  el('stationPlayed').setAttribute('d', 'M 10 12.5 H ' + (10 + f.at * 780))
  el('stationTime').textContent = f.status
  el('trialState').textContent = f.status
  const panel = el('stationDetail')
  if (panel.dataset.step !== String(f.stage)) {
    panel.textContent = t.phases[f.stage][1]
    panel.dataset.step = f.stage
    $$('#graph [data-phase]').forEach((b, i) => b.setAttribute('aria-pressed', i === f.stage))
  }
  el('trialLive').classList.toggle('flag', t.warn && f.stage === 3)
  el('trialLive').classList.toggle('active', f.stage === 1)
  el('trialToggle').textContent = playing ? 'Ⅱ' : f.at >= 1 ? '↻' : '▶'
  el('trialToggle').setAttribute('aria-label', playing ? '暂停演示' : f.at >= 1 ? '重新演示' : '播放演示')
  const title = t.phases[f.stage][0]
  el('summary').textContent = (title === f.status ? t.title : title) + ' · ' + f.status + '　|　时间压缩示意'
}
function seekStation(at) {
  if (!result?.trial) return
  if (playing) stopPlay(true)
  playProgress = at
  scene.sample(at)
  syncStation(result.trial, at)
  el('play').textContent = at >= 1 ? '↻ 重播' : at > 0 ? '▶ 继续' : '▶ 演示'
}
