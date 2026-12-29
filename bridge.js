/* Separate excitation and output equivalents, with independent DC inputs. */
function bridgeDialog() {
  const p = params(),
    which = p.task
  let closed = which === 2
  const R = '#0067bf',
    G = '#087b70',
    ink = '#2c485e'
  function draw() {
    const svg = []
    function wire(path, tone = ink, width = 2.8) {
      svg.push(
        '<path d="' +
          path +
          '" fill="none" stroke="' +
          tone +
          '" stroke-width="' +
          width +
          '" stroke-linecap="round" stroke-linejoin="round"/>'
      )
    }
    function label(x, y, text, color = ink, size = 17, weight = 500) {
      svg.push(
        '<text x="' +
          x +
          '" y="' +
          y +
          '" text-anchor="middle" fill="' +
          color +
          '" font-weight="' +
          weight +
          '" font-size="' +
          size +
          '">' +
          text +
          '</text>'
      )
    }
    function node(x, y) {
      svg.push(
        '<circle cx="' + x + '" cy="' + y + '" r="4.6" fill="#fff" stroke="' + ink + '" stroke-width="2.6"/>'
      )
    }
    function resistor(x, y, name, color = ink) {
      wire('M' + x + ' ' + y + 'h12 l6 -9 12 18 12 -18 12 18 12 -18 6 9 h12', color)
      label(x + 42, y - 17, name, color, 16, 600)
    }
    function meter(x, y, name, value) {
      svg.push(
        '<circle cx="' + x + '" cy="' + y + '" r="24" fill="#fff" stroke="' + R + '" stroke-width="2.4"/>'
      )
      label(x, y + 6, name, R, 17, 700)
      if (which === 2) label(x - 69, y + 5, value, R, 15, 700)
      else label(x, 276, value, R, 17, 700)
    }
    function toggle(x, y, name) {
      wire('M' + x + ' ' + y + ' l66 ' + (closed ? '0' : '-24'), closed ? G : '#c0771e', 4)
      node(x, y)
      node(x + 66, y)
      label(x + 33, y - 37, name + (closed ? ' 闭合' : ' 断开'), closed ? G : '#99520b', 17, 650)
    }
    let resultText, compare
    if (which === 0) {
      const voltage = closed ? 6 : 6 + 6000 / p.zin
      const v2 = 6
      wire('M60 119 H252 M336 119 H578 V241 H60 V119')
      wire('M225 119 V66 H262 M328 66 H367 V119')
      toggle(262, 66, 'S1')
      resistor(252, 119, '1 kΩ', closed ? ink : R)
      for (const x of [155, 442]) wire('M' + x + ' 119 V154 M' + x + ' 202 V241')
      meter(155, 178, 'V1', num(voltage, 3) + ' V')
      meter(442, 178, 'V2', num(v2, 3) + ' V')
      svg.push('<rect x="536" y="139" width="84" height="85" rx="8" fill="#e6f5f1" stroke="' + G + '"/>')
      label(578, 174, 'Zin', G, 19, 700)
      label(578, 200, p.zin + ' Ω', G, 15)
      svg.push('<circle cx="60" cy="180" r="28" stroke="' + ink + '" fill="#fff" stroke-width="2.5"/>')
      label(60, 177, '+')
      label(60, 199, '−')
      label(60, 102, '电源')
      resultText = closed
        ? 'S1 旁路串联电阻，V1 与 V2 相同，分母为零，不能反算 Zin。'
        : 'Zin = 1000 × 6 / (' + num(voltage, 3) + ' − 6) ≈ ' + p.zin + ' Ω。'
      compare =
        '这是两个独立的示意状态，均以桥路端 6 V 为例。不得带着原先的电源设定直接旁路串联电阻。试验前按说明书核定范围。'
    } else if (which === 1) {
      const v = closed ? (3 * 1000) / (1000 + p.zout) : 3
      wire('M72 90 H171 M255 90 H571 V143 M571 191 V250 H72 V90')
      resistor(171, 90, 'Zout', G)
      svg.push('<circle cx="72" cy="169" r="29" stroke="' + ink + '" fill="#fff" stroke-width="2.4"/>')
      label(72, 165, '+')
      label(72, 188, '−')
      label(72, 70, '3 mV', G, 18, 700)
      wire('M318 90 V162 H350 M416 162 H452 V214 H444 M360 214 H318 V250')
      toggle(350, 162, 'S2')
      resistor(360, 214, '1 kΩ', closed ? R : ink)
      meter(571, 167, 'V3', num(v, 4) + ' mV')
      label(208, 121, p.zout + ' Ω', G, 15)
      resultText = closed
        ? '加载值 Vc = ' + num(v, 4) + ' mV。Zout = 1000 × (Vo/Vc − 1) = ' + p.zout + ' Ω。'
        : '开路值 Vo = 3.0000 mV。再读取闭合 S2 的加载值 Vc。'
      compare = '本图只画信号端戴维南等效电路。激励侧 S1 保持闭合。压力和激励在两次读数之间相同。'
    } else {
      const vy = 6 / (1 + p.ratio)
      wire('M330 45 L192 150 L330 256 L468 150 Z')
      for (const [x, y, angle] of [
        [261, 97, -37],
        [399, 97, 37],
        [261, 203, 37],
        [399, 203, -37]
      ]) {
        svg.push(
          '<rect x="' +
            (x - 31) +
            '" y="' +
            (y - 10) +
            '" width="62" height="20" rx="2" transform="rotate(' +
            angle +
            ' ' +
            x +
            ' ' +
            y +
            ')" fill="#ebf4ff" stroke="' +
            R +
            '" stroke-width="2.4"/>'
        )
      }
      wire('M192 150 H297 M363 150 H468')
      toggle(297, 150, '并接')
      wire('M330 45 H558 V73 M558 121 V150 H468 M558 150 V179 M558 227 V256 H330')
      for (const [x, y] of [
        [192, 150],
        [468, 150],
        [330, 45],
        [330, 256]
      ])
        node(x, y)
      label(330, 27, '正激励 · 6 V', G)
      label(330, 279, '负激励 · 0 V', G)
      label(127, 156, '正信号')
      label(496, 138, '负信号')
      meter(558, 97, 'Vy', closed ? num(vy, 3) + ' V' : '—')
      meter(558, 203, 'Vx', closed ? num(6 - vy, 3) + ' V' : '—')
      resultText = closed
        ? 'Vx/Vy = ' + num(p.ratio, 3) + '。先明确两段电压的起止点，再看与 1 的偏离。'
        : '信号端尚未并接，本图不计算对称性。'
      compare = '这里的“并接”表示测试功能，不指代所有工装的 S3。真实操作须按实物核线和批准方法确认。'
    }
    modal(
      '电桥与开关 · ' + ['激励阻抗', '输出阻抗', '对称性'][which],
      '<p>当前任务的简化等效电路。仅用于解释分压和测点，完整试验连接见图 3。</p>' +
        '<div class="circuit"><svg viewBox="0 0 650 292" aria-label="电桥测点与开关示意">' +
        svg.join('') +
        '</svg></div>' +
        '<div class="row"><b>' +
        resultText +
        '</b><button class="primary" id="switchIt">' +
        (closed ? '断开' : '闭合') +
        ' ' +
        ['S1', 'S2', '并接点'][which] +
        '</button></div>' +
        '<div class="notice">' +
        compare +
        '</div><div class="links">' +
        [
          ['s', 14, '图 3'],
          ['s', 17, '5.3.3'],
          ['jig', 1, '工装说明']
        ]
          .map(cite)
          .join('') +
        '</div>',
      'wide'
    )
    el('switchIt').onclick = () => {
      closed = !closed
      draw()
    }
  }
  draw()
}
