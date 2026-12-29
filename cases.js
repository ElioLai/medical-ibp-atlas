/* Fault cases are deliberately separated from subject records and numeric limits. */
const investigations = [
  {
    labs: ['chain', 'level'],
    title: '校零成功，为什么还少了 7 mmHg？',
    scene:
      '台架压力稳定在 100 mmHg。通大气时监护仪显示 0，接回液路后显示约 92.6。更换同型号传感器后仍然如此。',
    evidence: [
      ['看布置', '感压面比压力源参考口高 10 cm，管中充水。'],
      ['看电信号', '把压力源调到 200 mmHg，监护读数约为 192.6 mmHg。'],
      ['做对照', '把两个参考面调至同高，保持已存零点，示值回到约 100 mmHg。']
    ],
    question: '哪项证据最能解释近似恒定的偏差？',
    choices: ['第二支传感器的标称灵敏度也偏低', '液柱高度差引入了额外压差', '显示刷新率偏低'],
    correct: 1,
    why: '压力从 100 加倍到 200 后偏差近似不变，符合加性偏置。10 cm 水柱约对应 7.36 mmHg。调平后偏差消失，进一步支持这一解释。',
    retest: '在“调平与校零”中依次通大气、采零、接回压力源，再把高度调到 0。记录每一次的剩余零偏与液柱贡献。',
    refs: [
      ['note', 1, '调平笔记'],
      ['m', 20, '压力参考']
    ],
    demo: 'level'
  },
  {
    labs: ['damping', 'pulse'],
    title: '平均值相近，为什么峰谷变了？',
    scene:
      '两套测量链使用同一周期性输入。一套波峰明显偏高、谷值偏低，但平均值变化不大。静压检查没有发现对应偏差。',
    evidence: [
      ['换参考', '并接参考通道，确认压力输入未出现尖峰。'],
      ['换管路', '保持监护仪设置不变，换短而硬且排净空气的管路后，差异缩小。'],
      ['看阶跃', '原组合的阶跃后出现多个衰减峰。']
    ],
    question: '下一步哪项比较最有信息量？',
    choices: ['比较整套液路的固有频率、阻尼和动态响应', '只重新计算零点电压', '把峰谷取平均后结束试验'],
    correct: 0,
    why: '管路的弹性、质量和阻力会改变频率特性。静压与平均值相近，不能保证谐波幅相正确。单个故障现象也不能直接锁定某一个零件。',
    retest: '切换平稳、振铃、钝化三种模型，比较同一输入下的峰值、谷值和延迟，再回到真实布置做单变量排查。',
    refs: [
      ['tir', 12, '动态响应'],
      ['bio', 38, '材料影响'],
      ['s', 23, 'A.3.2.2.4']
    ],
    demo: 'damping'
  },
  {
    labs: ['bridge', 'offset'],
    title: '6 V 与 3 mV，应该读哪一侧？',
    scene: '电源表显示 9 V，工装 V2 读到 6 V，V3 读到 3 mV。某份练习记录把 9 V 填成了传感器实际激励。',
    evidence: [
      ['查开关', '当前 S1 断开，激励回路串入 1 kΩ。S2 断开。'],
      ['查数据表', '示例 NPC 数据表的输入阻抗为 1800–3300 Ω，标称灵敏度为 5 μV/V/mmHg。'],
      ['复算', '激励支路电流为 3 mA，传感器输入阻抗为 6 V / 3 mA = 2000 Ω。']
    ],
    question: '计算理想输出时，哪一个量代表桥路端实际激励？',
    choices: ['V1，9 V', 'V3，3 mV', 'V2，6 V'],
    correct: 2,
    why: '串联电阻上有压降。若电桥零偏为零，实际激励 6 V、Sn 为 5、100 mmHg 时，理想输出为 3000 μV。用 9 V 反推会低估压力。',
    retest:
      '打开电桥原理图，观察 S1 断开和闭合的不同取样点。注意本案例是计算练习，正式准确性试验有自己的开关状态。',
    refs: [
      ['s', 14, '图 3'],
      ['s', 17, '阻抗'],
      ['npc', 2, '器件规格'],
      ['jig', 1, '工装']
    ],
    demo: 'bridge'
  },
  {
    labs: ['accuracy', 'thermal'],
    title: '升程正常，降程第 9 点异常',
    scene: '6 V 激励、Sn 为 5。初始零点 300 μV。两次实际压力均为 50 mmHg，升程读 1809 μV，回程读 1860 μV。',
    evidence: [
      ['确认序号', '同一压力分别是第 3 点和第 9 点，中间经过了上限。'],
      ['复算误差', '升程为 +0.30 mmHg，回程为 +2.00 mmHg。'],
      ['对照方法', '这两点都使用 ±1.50 mmHg 误差带。原压力记录还需要核对有无倒转、尖峰和温度变化。']
    ],
    question: '怎样保留这组数据？',
    choices: [
      '把两次读数平均后只保留一行',
      '分别保留，定位回程异常并复核压力历史',
      '删除回程读数，再用升程补齐'
    ],
    correct: 1,
    why: '两次误差平均后可能落在带内，却会抹去方向信息。先保留两个点和初始零点，不从一个异常点武断认定迟滞是唯一原因。',
    retest: '进入 15 点表格，将第 9 点输出改成 1860 μV，再逐个查看第 3、9 点，导出带原始输入的 CSV。',
    refs: [
      ['s', 8, '迟滞'],
      ['s', 18, '5.3.3.6'],
      ['s', 11, '图 1']
    ],
    demo: 'accuracy'
  },
  {
    labs: ['step'],
    title: '同一张截图，能否证明 328.28 Hz？',
    scene: '练习表列出 Mp = 11000、Mf = 9000、tp = 3.4 ms。另有示波器截图和一份单列 CSV。',
    evidence: [
      ['查工作表', '按表中同单位幅值和时间复算，Mo 约 0.2222，Fn 约 326.09 Hz，F₁₅ 约 328.28 Hz。'],
      ['查游标', '截图上两条时间游标为 1.20 与 4.60 ms。电压坐标还需要确认基线、探头倍率和幅值定义。'],
      ['查数据文件', 'CSV 只有一列，缺采样率、单位和试验标识。不能确认它与工作表来自同一次测量。']
    ],
    question: '现有材料能支持哪种表述？',
    choices: ['可以复算表中结果，仍需追溯原始测量', 'CSV 的行号就是毫秒', '截图电压之差必然是 Mf'],
    correct: 0,
    why: '能复算公式与能追溯原始记录是两个问题。3.4 ms 与游标差相符，不足以证明幅值、方法与样品的对应关系。',
    retest: '核对截图、原表、方法 A 的图 4。若实际上使用快速释压，还需另查图 5 的幅值定义和版本依据。',
    refs: [
      ['sheet', 1, '历史表'],
      ['csv', 1, '采样列'],
      ['step', 1, '历史讨论'],
      ['s', 16, '原图']
    ],
    demo: 'step'
  },
  {
    labs: ['system', 'band'],
    title: '10 Hz 示值只有 65，能否直接下结论？',
    scene: '1 Hz 时参考与被测都显示 100 mmHg 峰峰值。切换到 10 Hz 后，被测只剩 65 mmHg。',
    evidence: [
      ['查参考通道', '10 Hz 参考幅度同时降至 80 mmHg。'],
      ['查布置', '两条支路长度不同。排气后还需确认参考通道带宽及输入。'],
      ['重新比对', '调整并保持 10 Hz 参考幅度为 100 mmHg 后，示例被测输出为 80 mmHg。']
    ],
    question: '哪一组被测值可用于本例的同幅衰减比较？',
    choices: ['100 与 65', '80 与 65', '100 与重新调整后的 80'],
    correct: 2,
    why: '第一次输入也改变了，不能直接比较。恢复同幅输入后，20 log₁₀(100/80) 约为 1.938 dB。还须保留参考幅度和完整试验条件。',
    retest: '进入整机频响，分别模拟参考变化与同幅两种状态。对照 0781 的阶跃法，说明为什么两项结果不能互用。',
    refs: [
      ['m', 23, '频响'],
      ['m', 24, '图 201.111'],
      ['i24', 31, '电模拟条件']
    ],
    demo: 'band'
  },
  {
    labs: ['safety', 'emc'],
    title: '屏幕亮了，恢复证据够不够？',
    scene: '电外科干扰结束 8 s 后，屏幕上重新显示压力。操作者认为已满足恢复时间。',
    evidence: [
      ['查模式', '设备重新启动后回到了默认模式。'],
      ['查记录', '干扰前存储的一段数据无法调出。'],
      ['查试验表', '表内只填写了“8 s”，没有原运行模式、恢复后的模式或数据保持记录。']
    ],
    question: '现有记录能否证明恢复要求全部满足？',
    choices: ['能，只要时间未超过 10 s', '不能，运行模式和存储数据也要核对', '能，记录一次开机时间即可'],
    correct: 1,
    why: '恢复示值、恢复原模式和未丢失存储数据要分别验证。即便时间在窗口内，模式改变或数据丢失仍需处理。',
    retest:
      '在 EMC 实验选择电外科，保持恢复时间为 8 s，再切换模式和数据保持选项，比较提示。现场项目按批准安全程序执行。',
    refs: [
      ['m', 29, '202.6.2.101'],
      ['i24', 38, '新版电外科']
    ],
    demo: 'emc'
  },
  {
    labs: ['alarm'],
    title: '两条平线，同一个故障吗？',
    scene:
      '模拟动脉输入起始 120/80 mmHg。第一次拔出传感器插头，第二次保留电连接并使输入在 2 s 内降为 5 mmHg 平线。',
    evidence: [
      ['查电连接', '第一例监护仪检测到连接器脱开，读数不再有效。'],
      ['查液路输入', '第二例仍有传感器信号，模拟平均压低于 10 mmHg 且无心脏活动。'],
      ['查时间', '两例均在 8 s 指示，记录中均写了中优先级。']
    ],
    question: '按 YY 9706.234—2021，哪一例的优先级需要复核？',
    choices: ['第二例，应核对动脉导管断开的高优先级', '两例均正确', '只要低于 20 s 就没有问题'],
    correct: 0,
    why: '拔插对应中优先级技术报警，动脉导管断开对应高优先级。两者都有合计 10 s 的要求。触发条件比单独一张平线截图更有判别力。',
    retest:
      '切换拔出、动脉断管，分别记录触发证据、优先级、状态延迟、信号产生延迟。另对照 IEC 2024 的分类变化。',
    refs: [
      ['m', 37, '传感器故障'],
      ['m', 38, '导管断开'],
      ['i24', 41, '拔出'],
      ['i24', 42, '线路故障']
    ],
    demo: 'alarm'
  }
]
function showCase(index = investigations.findIndex((c) => c.labs.includes(lesson.id))) {
  stopPlay()
  const c = investigations[Math.max(0, index)]
  modal(
    '故障推演 · 教学案例',
    '<div class="caseNav"><select id="caseSelect" aria-label="选择案例">' +
      investigations
        .map(
          (item, i) =>
            '<option value="' +
            i +
            '" ' +
            (i === index ? 'selected' : '') +
            '>' +
            pad2(i + 1) +
            '　' +
            item.title +
            '</option>'
        )
        .join('') +
      '</select><button id="nextCase">下一例 →</button></div>' +
      '<h2>' +
      c.title +
      '</h2><p>' +
      c.scene +
      '</p><h3>逐项查证</h3>' +
      c.evidence
        .map(
          ([name, detail], i) =>
            '<details class="evidence"><summary>' +
            pad2(i + 1) +
            '　' +
            name +
            '</summary><p>' +
            detail +
            '</p></details>'
        )
        .join('') +
      '<div class="qa"><h3>' +
      c.question +
      '</h3>' +
      c.choices
        .map(
          (choice, i) =>
            '<button class="choice" data-case-answer="' + i + '">' + 'ABC'[i] + '　' + choice + '</button>'
        )
        .join('') +
      '</div>' +
      '<div id="caseReview"></div><div class="links">' +
      c.refs.map(cite).join('') +
      '</div>',
    'wide'
  )
  el('caseSelect').onchange = (e) => showCase(Number(e.target.value))
  el('nextCase').onclick = () => showCase((index + 1) % investigations.length)
  $$('[data-case-answer]').forEach(
    (b) =>
      (b.onclick = () => {
        const right = Number(b.dataset.caseAnswer) === c.correct
        $$('[data-case-answer]').forEach((n) => n.classList.remove('correct', 'incorrect'))
        b.classList.add(right ? 'correct' : 'incorrect')
        el('caseReview').innerHTML = right
          ? '<div class="tip"><b>判断正确。</b>' +
            c.why +
            '</div><p><b>复现练习　</b>' +
            c.retest +
            '</p><div class="links">' +
            navButton(c.demo, '进入对应课') +
            '</div>'
          : '<div class="notice">再核一下证据。' + c.evidence[1][1] + '</div>'
        el('caseReview').scrollIntoView({ block: 'nearest' })
      })
  )
}
