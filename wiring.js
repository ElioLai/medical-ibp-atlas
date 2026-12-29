/* Standalone study controls never write over a lesson's readings or records. */
let benchState
function startBenchStudy() {
  const { pressure, exc, snIndex, steady } = settings.chain
  const task = lesson.id === 'offset' ? 3 : settings.bridge.task
  benchState = {
    core: {
      pressure,
      exc,
      sensitivity: [5, 40][snIndex],
      shape: 0,
      drift: 0,
      red: 'sp',
      black: 'sn',
      fault: 0,
      pulse: steady ? 0 : 1,
      connector: 'amp',
      tip: 'red'
    },
    test: {
      ...settings.bridge,
      ...BridgeCircuit.preset(task),
      uv: settings.offset.uv,
      sensitivity: [5, 40][settings.offset.snIndex],
      tip: 'red',
      readings: {}
    }
  }
}
const probeNames = {
  V1: 'V1 · 源端',
  V2: 'V2 · 激励',
  V3: 'V3 · 信号',
  Vp: 'SIG+ 对 EXC−',
  Vn: 'SIG− 对 EXC−',
  Vx: 'Vx · 下半桥',
  Vy: 'Vy · 上半桥'
}
const meterTasks = [
  ['激励阻抗', '5.3.3.1', '保持 S1、S2 断开，调节到桥上 V2 = 6 V，再读源端 V1。串联电阻上的压降为 V1 − V2。'],
  [
    '输出阻抗',
    '5.3.3.2',
    'S1 闭合，直流 6 V，施加约 100 mmHg。V3 的两支表笔不动，先断开 S2 记录 Vo，再闭合 S2 记录 Vc。'
  ],
  [
    '对称性',
    '5.3.3.3',
    '仅在电阻桥对称性试验时，将 SIG+ 和 SIG− 接成一个公共测点 M。跨下半桥测 Vx，跨上半桥测 Vy。此时不能测正常差分输出。'
  ],
  [
    '失调',
    '5.3.3.5',
    'S1 闭合、S2 断开，直流 6 V，压力为零。读取 V3，按标称灵敏度换算为等效压力。记录原始电压的正负号。'
  ]
]
const terminalExamples = {
  amp: [
    'NL108A',
    '四触点 · 压力放大器',
    '正对前面板插座，下方定位标记朝下。上排左、右为正、负输入，下排左、右为负、正激励。放大器的 INPUT 接传感器的 SIG。厂家说明此视图也对应配套插头的焊线面，插头对插面需另核方向。',
    '仅演示研究用放大器的方位。其激励由模块提供，不与外部电源并联。'
  ],
  npc: [
    'NPC-100',
    '封装焊盘 · 非成品插头',
    '按厂图从焊盘面看，四个编号靠下，左至右为 1 正激励、2 正输出、3 负输出、4 负激励。第 2、3 号焊盘各分两半，分别连接同号的两半。',
    '正常工作时，2 号和 3 号是独立输出。不可把同号焊盘的连接误作跨接正、负信号。'
  ],
  pad: [
    '1620',
    '封装焊盘 · 三种布局',
    '按数据表第 5 页的焊盘视图，端子靠下。三种焊盘从左到右均为 +E、+O、−O、−E。E 表示激励，O 表示输出。类型 2、3、4 改变的是焊盘几何布局。',
    '焊盘形式的数字并非针脚号。对照型号后缀与封装图确认方向。不能据此指定现场四芯线的颜色。'
  ],
  mr: [
    'MR400',
    '监护仪适配电缆 · 按针名',
    'Philips MR400 指定 MS-3106A 14S-6P。A、C 是负、正信号，B、D 是正、负激励，E 是屏蔽。表格只给出功能，不能据此推断空间方位。',
    '屏蔽端和负激励端各有定义。核对具体监护仪、适配线与连接器图，勿套用其他型号的编号。'
  ]
}
function mountBenchStudy(body, key) {
  const theory = key === 'principle',
    wiring = key === 'wiring',
    meter = key === 'meters'
  const s = meter ? benchState.test : benchState.core
  const { measure, labels, pairs } = BridgeCircuit
  const root = document.createElement('div')
  root.className = 'benchLab'
  body.appendChild(root)
  function options(id, items, caption) {
    return `<div class="benchButtons" role="group" aria-label="${caption}">${items.map(([value, label]) => `<button data-opt="${id}" data-val="${value}" aria-pressed="${String(s[id]) === String(value)}">${label}</button>`).join('')}</div>`
  }
  const ctl = (k, label, min, max, step, unit) =>
    `<label class="benchSlider"><span>${label}<output data-read="${k}" data-unit="${unit}"></output></span><input type="range" min="${min}" max="${max}" step="${step}" data-change="${k}" value="${s[k]}" aria-label="${label}"></label>`
  function coreKnobs() {
    return (
      ctl('pressure', wiring && s.pulse ? '平均压力' : '压力', -30, 300, 1, 'mmHg') +
      options(
        'pressure',
        [
          [-30, '−30'],
          [0, '零压'],
          [100, '100'],
          [300, '300']
        ],
        '快速设压'
      ) +
      ctl('exc', '激励电压', 4, 8, 0.5, 'V') +
      `<div class="benchRow"><span>Sn · μV/V/mmHg</span>${options(
        'sensitivity',
        [
          [5, '5'],
          [40, '40']
        ],
        '灵敏度'
      )}</div>` +
      ctl('drift', 'R1 附加偏差', -2, 2, 0.1, 'Ω')
    )
  }
  function fixtureKnobs() {
    return [
      ctl('zin', '输入端示例', 100, 3500, 10, 'Ω'),
      ctl('zout', '输出端示例', 100, 4000, 50, 'Ω'),
      ctl('ratio', '共模比值示例', 0.85, 1.15, 0.01, ''),
      ctl('uv', '零压力输出', -3000, 3000, 30, 'μV') +
        `<div class="benchRow"><span>Sn · μV/V/mmHg</span>${options(
          'sensitivity',
          [
            [5, '5'],
            [40, '40']
          ],
          '灵敏度'
        )}</div>`
    ][s.task]
  }
  function probeControls() {
    const ids = theory
      ? ['ep', 'en', 'sp', 'sn']
      : s.task === 2
        ? ['ep', 'en', 'm']
        : ['supply', 'ep', 'en', 'sp', 'sn']
    const names = theory ? ['V2', 'V3', 'Vp', 'Vn'] : s.task === 2 ? ['Vx', 'Vy', 'V2'] : ['V1', 'V2', 'V3']
    const lead = (id, color) =>
      `<label class="${id}Tip">${color}笔<select data-end="${id}" aria-label="${color}表笔">${ids.map((k) => `<option value="${k}">${labels[k]}</option>`).join('')}</select></label>`
    return `<div class="probePad"><div class="probeHeader">${lead('red', '红')}<button data-command="swap" title="交换表笔" aria-label="交换表笔">⇄</button>${lead('black', '黑')}</div>
   <div class="benchButtons probePresets">${names.map((k) => `<button data-pair="${k}">${probeNames[k]}</button>`).join('')}</div>
   <div class="probeHint">${options(
     'tip',
     [
       ['red', '红笔'],
       ['black', '黑笔']
     ],
     '待放置的表笔'
   )}<span>选表笔后点图中圆形测点，自动换笔</span></div></div>`
  }
  const titles = {
    principle: '压力怎样变成毫伏信号？',
    wiring: '稳压源供桥，示波器读差分',
    meters: '台架测量 · YY 0781—2025'
  }
  function drawLayout() {
    const tabs = theory
      ? options(
          'shape',
          [
            [0, '菱形桥'],
            [1, '两组分压器']
          ],
          '电桥画法'
        )
      : wiring
        ? options(
            'pulse',
            [
              [0, '静压'],
              [1, '脉动']
            ],
            '波形'
          )
        : `<b>${meterTasks[s.task][1]}</b>`
    const tasks = meter
      ? `<div class="taskChips">${options(
          'task',
          meterTasks.map(([label], i) => [i, label]),
          '电气测试项目'
        )}</div>`
      : ''
    const toggles =
      meter && s.task !== 2
        ? `<div class="benchButtons switchControls"><button data-contact="s1"></button><button data-contact="s2"></button></div>`
        : ''
    const right = wiring
      ? `<h3>观察四线回路</h3>${options(
          'fault',
          [
            [0, '正常'],
            [1, '信号反接'],
            [2, '激励断线'],
            [3, '信号断线']
          ],
          '接线状态'
        )}`
      : ''
    root.innerHTML =
      tasks +
      `<div class="benchColumns">
   <div class="benchCard drawingCard">
    <div class="benchRow"><h3>${titles[key]}</h3>${tabs}</div>
    <div class="svgWindow"><div id="studyDrawing"></div></div>
    <div class="benchRow underDiagram">${toggles}${wiring ? '<button data-command="pinout">看插座方向和焊盘 ↓</button>' : ''}<button class="expandWire" data-command="enlarge" aria-pressed="false">放大图纸</button></div>
    <div id="diagramFoot"></div>
   </div>
   <div class="benchCard benchControl">
    <div id="probeDisplay" aria-live="polite"></div>
    ${wiring ? right : probeControls()}
    ${meter ? `<div id="probeRecord"></div>${fixtureKnobs()}` : coreKnobs()}
    <div class="benchActions"><button data-command="reset">重置本页</button>
    ${meter ? '<button class="primary" data-command="capture">记录当前读数</button>' : `<button class="primary" data-study="${theory ? 'wiring' : 'meters'}">${theory ? '看四线接法' : '练习表笔测量'} →</button>`}</div>
   </div>
  </div><div id="studyExtra"></div><div class="studySources">${sources()}</div>`
    refreshBench()
  }
  function sources() {
    if (theory)
      return [
        ['app', 5, '图 7'],
        ['bp', 14, '全桥'],
        ['mems', 2, '压敏电阻'],
        ['npc', 3, '补偿网络']
      ]
        .map(cite)
        .join('')
    if (wiring)
      return (
        [
          ['s', 9, '4.1.2 e)'],
          ['s', 16, '方法 B'],
          ['npc', 3, '焊盘'],
          ['sensor', 5, '1620 三种焊盘'],
          ['cpj', 16, '适配'],
          ['m', 37, '导线故障']
        ]
          .map(cite)
          .join('') +
        linkTo(referenceLinks.amp, 'Digitimer P1–2') +
        linkTo(referenceLinks.mr, 'Philips PDF P388') +
        linkTo(referenceLinks.scope, '差分测量说明')
      )
    return [
      ['s', 14, '图 3'],
      ['s', 17, '5.3.3'],
      ['s', 10, '阻抗与对称'],
      ['s', 11, '失调'],
      ['jig', 1, '工装开关']
    ]
      .map(cite)
      .join('')
  }
  function refreshBench() {
    const j = meter ? BridgeCircuit.fixture(s) : BridgeCircuit.full(s)
    const holder = el('studyDrawing')
    holder.innerHTML = theory
      ? BenchDraw.bridge(s, j)
      : wiring
        ? BenchDraw.hookup(s, j)
        : BenchDraw.fixture(s, j)
    for (const b of root.querySelectorAll('[data-opt]'))
      b.setAttribute('aria-pressed', String(s[b.dataset.opt]) === b.dataset.val)
    for (const t of root.querySelectorAll('[data-read]'))
      t.textContent = s[t.dataset.read] + ' ' + t.dataset.unit
    for (const b of root.querySelectorAll('button[data-contact]')) {
      const k = b.dataset.contact
      b.textContent = (k === 's1' ? 'S1 旁路' : 'S2 负载') + ' · ' + (s[k] ? '闭合' : '断开')
      b.setAttribute('aria-pressed', s[k])
    }
    for (const t of root.querySelectorAll('[data-end]')) t.value = s[t.dataset.end]
    for (const t of root.querySelectorAll('[data-pair]')) {
      const [r, b] = pairs[t.dataset.pair]
      t.setAttribute('aria-pressed', s.red === r && s.black === b)
    }
    const v = wiring
      ? s.fault >= 2
        ? null
        : (s.fault === 1 ? -1 : 1) * j.diff
      : measure(j.nodes, s.red, s.black)
    const mv = wiring || [s.red, s.black].every((k) => ['sp', 'sn'].includes(k))
    const readout =
      v === null ? '无有效读数' : mv ? signed(v * 1000, meter ? 4 : 3) + ' mV' : signed(v, 6) + ' V'
    const caption = wiring
      ? s.pulse
        ? '平均差分电压'
        : '静态差分电压'
      : `红笔 ${labels[s.red]}  −  黑笔 ${labels[s.black]}`
    el('probeDisplay').innerHTML = `<span>${caption}</span><strong>${readout}</strong>`
    if (theory) showPrinciple(j)
    if (wiring) showWiring(j)
    if (meter) showTest(j)
  }

  function showPrinciple(j) {
    const pos = j.nodes.sp,
      neg = j.nodes.sn
    const ideal = (s.sensitivity * s.pressure * s.exc) / 1000
    const match =
      s.drift === 0 ? '理想全桥的输出与压力成正比。' : 'R1 有额外偏差。把压力设为零，观察电桥失衡造成的零偏。'
    el('diagramFoot').innerHTML =
      `<div class="benchStats"><div>左中点 V+<b>${num(pos, 6)} V</b></div><div>右中点 V−<b>${num(neg, 6)} V</b></div><div>共模电压<b>${num(j.cm, 6)} V</b></div></div>
    <p>${match} 红色 ↑ 表示阻值高于 1 kΩ，蓝色 ↓ 表示低于 1 kΩ。此例把 EXC− 设为计算参考点。</p>`
    el('studyExtra').innerHTML = `<div class="benchExplain">
     <section><b>1 · 膜片上的电阻</b><p>压差使膜片弯曲。不同位置和方向的压敏电阻所受应力不同。本例正压下 R1、R4 减小，R2、R3 增大。零压且无附加偏差时四臂相等。</p></section>
     <section><b>2 · 从两路分压到差分</b><p>V+ = E × R2 / (R1 + R2)<br>V− = E × R4 / (R3 + R4)<br>R1/R2 = R3/R4 时桥平衡。共模取两中点的平均值，差分取 V+ − V−。</p></section>
     <section><b>3 · 用标称灵敏度复算</b><p>理想差分为 Sn × E × P。<br>${s.sensitivity} × ${s.exc} × (${s.pressure}) = ${num(ideal * 1000, 1)} μV<br>相对理想值的偏移为 ${signed((j.diff * 1e3 - ideal) * 1000, 2)} μV。</p></section>
   </div><div class="benchNote">电桥用四个标称 1 kΩ 电阻说明传感机制。Sn = 40 是标准算例可选值，型号对比中的三种器件均以 5 为标称或典型值。真实芯片可以带有调零、温度补偿和校准网络。后续阻抗练习独立设置输入、输出阻抗。</div>`
  }
  function showWiring(j) {
    const feedback = [
      'EXC 两端形成供电回路。差分正输入接 SIG+，负输入接 SIG−，读取两者之差。',
      '两根信号线接反，波形极性随之反转。先核对传感器到差分输入的正负端。',
      '稳压源有设定电压，桥上却可能没有有效激励。核对转接板和传感器端 EXC+ 对 EXC− 的实测值。',
      '一根信号线开路，差分输入可能悬浮。此时的电压不确定，不能假设为零压力。'
    ]
    el('diagramFoot').innerHTML = `<p class="wireFeedback">${feedback[s.fault]}</p>
    <p>转接工装或专用引出线都能把四个端子引到台架，无须破坏护套。颜色仅用于追线。示波器图为直流耦合示意，纵轴自动缩放。${s.pulse ? '波形随模拟压力脉动，数值按平均压力计算。' : '当前输入为恒定压力。'}</p>`
    const [title, kind, info, note] = terminalExamples[s.connector]
    el('studyExtra').innerHTML =
      `<div class="benchNote"><b>仅限脱离患者的模拟台架。</b> 断电核线，确认激励范围和唯一供电源。选用满足共模范围、分辨率和隔离要求的差分探头或隔离差分输入。不得将普通接地夹当作 SIG− 或 EXC−，不得断开示波器保护地。</div>
  <div class="benchCard connectorExample"><div><h3>从哪一面看接口？</h3>
   ${options(
     'connector',
     Object.entries(terminalExamples).map(([k, v]) => [k, v[0]]),
     '厂家实例'
   )}
    <b>${title} · ${kind}</b><p>${info}</p><p>${note}</p>
    </div><div>${BenchDraw.connector(s.connector)}</div></div>
   <p><b>整机报警要另做验证。</b> YY 9706.234 中 208.6.6.2.102 涉及引起异常状态的导线断路、短路和拔下插头，核对中优先级技术报警及合计延迟不超过 10 s。条文不要求检测两信号输出端之间的短路。上图只模拟桥路，不模拟报警判定。</p>
   <p><b>波形与读数的用途不同。</b> 0781 的 5.3.2.4 方法 B 用示波器观察阶跃，采用规定的直流 8.0 ± 0.5 V 或厂家推荐激励。5.3.3 阻抗、对称与失调按各自的直流 6 V 条件测量。上图自由调压用于理解接线，不能代替条款设置。</p>`
  }
  function showTest(j) {
    const task = s.task
    const wanted = [['V1', 'V2'], ['Vo', 'Vc'], ['Vx', 'Vy'], ['V3']][task]
    const complete = wanted.every((k) => Object.hasOwn(s.readings, k))
    el('diagramFoot').innerHTML =
      `<b>${meterTasks[task][0]} · ${meterTasks[task][1]}</b><p>${meterTasks[task][2]}</p>
    ${task === 2 ? '' : `<p>切换 S1 时，模拟电源自动重调，使 V2 保持 6 V。S1 只旁路输入电阻，S2 只接入信号负载。</p>`}`
    const captured = wanted
      .map((k) => {
        const mv = task === 1 || task === 3
        const units = mv ? 'mV' : 'V'
        const val = s.readings[k]
        return `<div>${k}<b>${val === undefined ? '待记录' : num(val * (mv ? 1000 : 1), mv ? 4 : 3) + ' ' + units}</b></div>`
      })
      .join('')
    el('probeRecord').innerHTML =
      `<div class="benchStats">${captured}</div><div class="stepStatus" role="status">${s.feedback || '选好测点，点“记录当前读数”。'}</div>`
    const formulas = [
      'Zin = 1 000 × V2 / (V1 − V2)',
      'Zout = 1 000 × (Vo / Vc − 1)',
      'Vx / Vy，且 Vx + Vy = 6 V',
      'Un = V3 (μV) / (Sn × Vexc)'
    ]
    const conclusions = [
      '4.2.3.1 要求大于 200 Ω。等于 200 Ω 时不满足此严格界限。',
      '4.2.3.2 要求小于 3 000 Ω。Vo 与 Vc 要在同一压力和激励条件下读取。',
      '4.2.3.3 规定共模对称性在 ±5% 内，非电阻型可不要求。5.3.3.3 的比值宜为 1.00 ± 0.05。',
      '用零点的电压换算等效压力，再核实能否调整到 ±75 mmHg 范围内。单一示值不足以证明整个调整能力。'
    ]
    const captions = [
      'V1 是电源输出。V2 是实际加在桥上的电压。二者相减得到串联电阻压降。',
      'V3 跨 SIG+ 与 SIG−。S2 断开时为 Vo，闭合时为 Vc。1 kΩ 负载与电压表并联。',
      '红笔接 M、黑笔接 EXC− 得 Vx。红笔移到 EXC+、黑笔移到 M 得 Vy。不得短接两根激励线。',
      '表中 0.300 mV 等于 300 μV。准确性记录的 V₁ 至 V₁₅ 则按次序标识不同压力下的输出，不是 15 个电压表。'
    ]
    const answer = complete ? formatCapture(s) : '等待本组读数'
    el('studyExtra').innerHTML = `<div class="benchExplain">
    <section><b>表笔怎么放</b><p>${captions[task]}</p></section>
    <section><b>代入已记录的数值</b><p>${formulas[task]}</p><strong class="resultText" id="captureResult">${answer}</strong></section>
    <section><b>怎样复核</b><p>${conclusions[task]}</p></section>
   </div><div class="benchNote">图 3 仅绘出 S1、S2。工装上的信号并接开关要查工装说明，不能依编号代入其他试验。这里按端口等效电路模拟，读数独立于“电桥原理”页。</div>`
  }
  function capture() {
    const out = BridgeCircuit.fixture(s)
    const group = [['V1', 'V2'], ['V3'], ['Vx', 'Vy'], ['V3']][s.task]
    const name = group.find((k) => pairs[k][0] === s.red && pairs[k][1] === s.black)
    const reverse = group.find((k) => pairs[k][1] === s.red && pairs[k][0] === s.black)
    if (!name)
      s.feedback = reverse ? '表笔极性相反，交换红、黑表笔再记录。' : '当前跨接的不是本项所需的两个测点。'
    else if (s.task === 0 && (s.s1 || s.s2)) s.feedback = '先断开 S1 和 S2。旁路后无法利用串阻压降。'
    else if (s.task === 1 && !s.s1) s.feedback = '测输出阻抗时请先闭合 S1。'
    else if (s.task === 1 && s.s2 && !Object.hasOwn(s.readings, 'Vo'))
      s.feedback = '先断开 S2，记录同一压力下的 Vo。'
    else if (s.task === 3 && (!s.s1 || s.s2)) s.feedback = '零点输出要在 S1 闭合、S2 断开时读取。'
    else {
      const k = s.task === 1 ? (s.s2 ? 'Vc' : 'Vo') : name
      s.readings[k] = measure(out.nodes, s.red, s.black)
      s.feedback =
        Object.keys(s.readings).length === (s.task === 3 ? 1 : 2)
          ? '已算出 ' + formatCapture(s)
          : '已记录 ' + k + '。' + (s.task === 1 ? '合上 S2，再读 V3。' : '再测另一组电压。')
    }
  }
  function clearReadings() {
    s.readings = {}
    s.feedback = ''
  }
  function opt(k, v) {
    if (k === 'task') {
      Object.assign(s, BridgeCircuit.preset(v), { tip: 'red' })
      clearReadings()
    } else s[k] = v
    if (meter && k === 'sensitivity') clearReadings()
    if (['task', 'pulse'].includes(k)) drawLayout()
    else {
      const slider = root.querySelector(`[data-change="${k}"]`)
      if (slider) slider.value = v
      refreshBench()
      if (k === 'connector')
        root.querySelector(`[data-opt="connector"][data-val="${v}"]`)?.focus({ preventScroll: true })
    }
  }
  root.oninput = (e) => {
    const { change, end } = e.target.dataset
    if (change) {
      s[change] = Number(e.target.value)
      if (meter) clearReadings()
    }
    if (end) {
      s[end] = e.target.value
      s.feedback = ''
    }
    refreshBench()
  }
  root.onclick = (e) => {
    const node = e.target.closest('button,[data-terminal],[data-contact]')
    if (!node) return
    const { opt: k, val, pair, command, terminal, contact, study } = node.dataset
    if (study) return
    if (k) return opt(k, ['tip', 'connector'].includes(k) ? val : Number(val))
    if (command === 'pinout') {
      root.querySelector('.connectorExample').scrollIntoView({ block: 'center' })
      return
    }
    if (command === 'enlarge') {
      const expanded = root.querySelector('.svgWindow').classList.toggle('enlarged')
      node.setAttribute('aria-pressed', expanded)
      node.textContent = expanded ? '适应宽度' : '放大图纸'
      return
    }
    if (pair) {
      ;[s.red, s.black] = pairs[pair]
      s.feedback = ''
    }
    if (terminal) {
      s[s.tip] = terminal
      s.tip = s.tip === 'red' ? 'black' : 'red'
      s.feedback = ''
    }
    if (command === 'swap') {
      ;[s.red, s.black] = [s.black, s.red]
      s.feedback = ''
    }
    if (contact) {
      s[contact] = !s[contact]
      s.feedback = ''
    }
    if (command === 'capture') capture()
    if (command === 'reset') {
      if (meter) {
        Object.assign(s, BridgeCircuit.preset(s.task), {
          zin: 2000,
          zout: 300,
          ratio: 1.02,
          uv: 300,
          sensitivity: 5,
          tip: 'red'
        })
        clearReadings()
      } else
        Object.assign(s, {
          pressure: 100,
          exc: 6,
          sensitivity: 5,
          drift: 0,
          shape: 0,
          red: 'sp',
          black: 'sn',
          fault: 0,
          pulse: 1,
          connector: 'amp',
          tip: 'red'
        })
      drawLayout()
      return
    }
    refreshBench()
  }
  drawLayout()
}
function formatCapture({ task, readings: r, sensitivity }) {
  if (task === 0) return num((1000 * r.V2) / (r.V1 - r.V2), 0) + ' Ω'
  if (task === 1) return num(1000 * (r.Vo / r.Vc - 1), 0) + ' Ω'
  if (task === 2) return num(r.Vx / r.Vy, 3)
  return signed((r.V3 * 1e6) / (sensitivity * 6), 2) + ' mmHg'
}
