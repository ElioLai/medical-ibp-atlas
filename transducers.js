const partNames = {
  source: '压力源',
  valve: '三通',
  channel: '液路',
  gel: '凝胶',
  die: '硅膜片',
  vent: '参考气口',
  cable: '电缆',
  jig: '电桥工装'
}
const studySections = {
  specs: '型号对比',
  principle: '电桥原理',
  wiring: '四线接法',
  meters: '表笔测点',
  survey: '记录清单'
}
const studyTabs = Object.keys(studySections)
const referenceLinks = {
  bp22: 'https://webstore.ansi.org/standards/aami/ANSIAAMIBP221994R2016-1729604',
  amp: 'https://www.digitimer.com/wp-content/uploads/2019/10/NL108A-Pressure-Amplifier.pdf#page=1',
  mr: 'https://www.documents.philips.com/assets/Instruction%20for%20Use/20210714/80d8544b18344c1da98fad6500f4166e.pdf#page=388',
  scope:
    'https://www.tek.com/en/documents/application-note/oscilloscope-and-high-voltage-probe-facilitate-motor-drive-design'
}
function sceneTip(mode) {
  if (mode === 'bench') return '台架示意 · 传感器已放大'
  if (mode === 'sensor') return '装配外观 · 拖动旋转，滚轮缩放'
  return design === 'gel' ? '蓝色传压 · 橙色通大气 · 形变放大' : '分体式 · 上方流路，下方感压组件'
}
function partAction(id) {
  const route = { die: 'principle', cable: 'wiring', jig: 'meters', scope: 'wiring' }
  const target = route[id] || 'specs'
  return `<button data-study="${target}">${studySections[target]} ↗</button>`
}
function partRefs(id) {
  const refs = {
    gel: [
      ['app', 3, '图 5'],
      ['npc', 2, '保护凝胶']
    ],
    die: [
      ['mems', 2, '硅膜片'],
      ['app', 5, '图 7']
    ],
    channel: [['app', 3, '液路与凝胶']],
    vent: [
      ['app', 4, '参考压力'],
      ['npc', 2, '通气孔']
    ],
    dome: [['cpj', 15, '压力罩']],
    pad: [
      ['cpj', 1, '分体示例'],
      ['cpj', 16, '额定参数']
    ],
    cable: [
      ['s', 9, '4.1.2 e)'],
      ['npc', 3, '器件端子']
    ],
    jig: [
      ['s', 14, '图 3'],
      ['s', 17, '测点']
    ]
  }
  return refs[id] || []
}
function specSection() {
  const pairs = [
    ['测量范围', '−50 至 300 mmHg', '−30 至 300 mmHg'],
    ['过压指标', '至少 125 psi', '最高 10 000 mmHg'],
    ['工作激励', '直流 1–10 V，按 6 V 校准', '4–8 V，直流或交流，交流最高 5 kHz'],
    ['灵敏度¹', '典型 5，范围 4.95–5.05', '5，容差 ±3%'],
    ['输入 / 输出', '1 800–3 300 Ω / 285–315 Ω', '最小 200 Ω / 最大 3 000 Ω'],
    ['电气隔离', '介电击穿 10 000 V DC，见注 ²', '绝缘电阻至少 1 GΩ，规格页未列击穿电压'],
    ['电流指标', '风险电流最大 2 μA，见注 ²', '漏电流最大 1.5 μA，条件为 250 V、50 Hz'],
    ['工作温度', '15–40 °C', '15–40 °C']
  ]
  return `<div class="specIntro"><b>同样测压，压力传到哪里？</b> 点下面的模型按钮，对照受压面和电连接。型号用于说明这一类结构，外壳、颜色及尺寸按教学需要简化。</div>
 <div class="specPair">
 <section><span>一体式 · 封装器件示例</span><h3>NovaSensor NPC-100 / 120</h3>
 <p>液柱 → 医用绝缘凝胶 → 硅膜片。压力从上方传入，芯片背面的小孔通大气。器件封装进一次性流路后，现场不用另配感压座。</p>
 <button data-design="gel">打开一体式剖面 →</button></section>
 <section><span>分体式 · 传感器与配件示例</span><h3>MEMSCAP CPJ840J6</h3>
 <p>液柱 → 一次性压力罩的隔膜 → 感压组件。CPJ84022 是配套压力罩之一。要核对接合面、配套管路和监护仪适配线。</p>
 <button data-design="split">拆开传压隔膜和底座 →</button></section>
 </div>
 <table class="specTable"><thead><tr><th>资料项目</th><th>NPC-100 / 120</th><th>CPJ840J6</th></tr></thead><tbody>${pairs.map(([label, a, b]) => `<tr><th>${label}</th><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>
 <div class="benchNote">¹ 单位为 μV/V/mmHg。² NPC 表注 5 说明该项做过鉴定，生产时不逐件测试。介电击穿、绝缘电阻、漏电流的试验条件不同。切勿把耐压数据当作供电电压。器件指标不能代替成套产品的合格判定。</div>
 <details class="surveyContext"><summary>同为凝胶封装，1620 的参数能直接套用吗？</summary><p>1620 数据表第 2 页列出 −50 至 300 mmHg、过载至少 125 psi、激励 2–10 V（直流或交流有效值，典型 6 V）、输入 1 200–3 200 Ω、输出 285–315 Ω，绝缘击穿电压典型值 10 000 V DC。各项按该型号与资料版本单独核实。第 5 页的三种焊盘可在“四线接法”中比较。</p></details>
 <div class="studySources">${[
   ['sensor', 1, '1620 构造'],
   ['sensor', 2, '1620 规格'],
   ['npc', 2, '规格'],
   ['cpj', 15, '压力罩'],
   ['cpj', 16, '规格'],
   ['app', 3, '图 5'],
   ['s', 10, '要求']
 ]
   .map(cite)
   .join('')}</div>`
}
function studyDialog(key, detail) {
  if (!studyTabs.includes(key)) return
  stopPlay()
  const active = el('dialog').open && el('dialog').classList.contains('study')
  if (!active) {
    startBenchStudy()
    if (key === 'meters' && /^[0-3]$/.test(detail))
      Object.assign(benchState.test, BridgeCircuit.preset(Number(detail)))
    modal(
      '传感器与电桥实验室',
      `<div id="studyNav" role="group" aria-label="学习专题">${studyTabs.map((t) => `<button data-study="${t}">${studySections[t]}</button>`).join('')}</div><section id="studyContent"></section>`,
      'study'
    )
  }
  $$('#studyNav button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.study === key))
  const body = el('studyContent')
  body.replaceChildren()
  el('dialogBody').scrollTop = 0
  if (key === 'specs') body.innerHTML = specSection()
  else if (key === 'survey') mountSurvey(body, detail)
  else mountBenchStudy(body, key)
}
