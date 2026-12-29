/* Annotated circuit illustrations. Pins carrying the same name are the same node. */
const BenchDraw = (() => {
  const c = {
    ink: '#294661',
    grey: '#60788f',
    blue: '#135fc9',
    teal: '#00847d',
    red: '#bf3d3d',
    gold: '#b66a0e',
    line: '#cedeea',
    dark: '#102b44'
  }
  const wireColor = { ep: '#b7473e', en: '#334d6b', sp: '#008179', sn: '#7045bc' }
  const text = (x, y, body, fill = c.ink, size = 15, anchor = 'middle', weight = 600) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-weight="${weight}" font-size="${size}">${body}</text>`
  const path = (d, color = c.ink, w = 2.5, extra = '') =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`
  const box = (x, y, w, h, fill = '#fff', edge = c.line, r = 8) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${edge}" stroke-width="1.4"/>`
  const dot = (x, y, r = 4, fill = c.ink, stroke = 'none', w = 1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
  const svg = (title, w, h, content) =>
    `<svg class="circuitGraphic" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`
  function terminal(state, id, x, y) {
    const red = state.red === id,
      black = state.black === id
    const desc = BridgeCircuit.labels[id]
    return `<g class="testJack" data-terminal="${id}"><title>${desc} · 点击放置表笔</title>
    ${dot(x, y, 18, 'transparent')}
    ${red && black ? dot(x, y, 14, '#fff', c.dark, 3) : ''}
    ${dot(x, y, red || black ? 10 : 6, 'white', red ? c.red : black ? c.dark : c.blue, red || black ? 4 : 2.5)}
    ${red || black ? dot(x, y, 4, red ? c.red : c.dark) : ''}</g>`
  }
  function resistor(a, b, tone = c.ink) {
    const [x, y] = a,
      [xx, yy] = b
    const length = Math.hypot(xx - x, yy - y),
      m = length / 2
    return `<g transform="translate(${x} ${y}) rotate(${(Math.atan2(yy - y, xx - x) * 180) / Math.PI})">
     ${path(`M0 0 H${m - 29} M${m + 29} 0 H${length}`)}
     ${path(`M${m - 29} 0 l5 -9 8 18 8 -18 8 18 8 -18 8 18 8 -18 5 9`, tone, 3.5)}</g>`
  }
  function bridge(s, j) {
    const split = s.shape === 1
    const ep = [330, 49],
      en = [330, 321],
      sp = [186, 185],
      sn = [474, 185]
    const line = split
      ? [
          [[186, 49], sp],
          [sp, [186, 321]],
          [[474, 49], sn],
          [sn, [474, 321]]
        ]
      : [
          [ep, sp],
          [sp, en],
          [ep, sn],
          [sn, en]
        ]
    const pos = split
      ? [
          [115, 108],
          [115, 246],
          [545, 108],
          [545, 246]
        ]
      : [
          [184, 75],
          [184, 280],
          [476, 75],
          [476, 280]
        ]
    let body = split ? path('M186 49H474 M186 321H474') : ''
    body += path('M330 34V49 M330 321V338 M128 185H186 M474 185H532')
    for (const [i, [a, b]] of line.entries()) {
      const value = j.arms[i],
        tone = value > 1000 ? c.red : value < 1000 ? c.blue : c.grey
      const [x, y] = pos[i]
      body +=
        resistor(a, b, tone) +
        text(x, y, `R${i + 1} ${value > 1000 ? '↑' : value < 1000 ? '↓' : '＝'}`, tone, 17) +
        text(x, y + 21, num(value, 3) + ' Ω', tone, 15)
    }
    body +=
      text(330, 24, 'EXC+   ' + num(s.exc, 1) + ' V', wireColor.ep, 17) +
      text(330, 359, 'EXC−   0 V', wireColor.en, 17) +
      text(74, 180, 'SIG+', wireColor.sp, 17) +
      text(74, 202, num(j.nodes.sp, 6) + ' V', c.ink, 15) +
      text(586, 180, 'SIG−', wireColor.sn, 17) +
      text(586, 202, num(j.nodes.sn, 6) + ' V', c.ink, 15)
    body +=
      box(232, 155, 196, 60, '#edf7ff', '#ccdff4', 10) +
      text(330, 176, '差分  SIG+ − SIG−', c.grey, 14) +
      text(330, 201, signed(j.diff * 1e3, 3) + ' mV', c.blue, 21)
    for (const [key, [x, y]] of Object.entries({ ep, en, sp, sn })) body += terminal(s, key, x, y)
    return svg('四个压敏电阻组成的惠斯通全桥，激励接上下端，信号从左右中点取出', 660, 376, body)
  }
  function fixture(s, j) {
    const sym = s.task === 2
    let body =
      box(13, 54, 139, 269, '#ecf3fc', '#aec5dd', 12) +
      text(82, 90, '传感器', c.dark, 19) +
      text(82, 113, '被测电桥', c.grey, 14)
    const diamond = [
      [82, 134],
      [30, 185],
      [82, 236],
      [134, 185]
    ]
    for (const [i, p] of diamond.entries()) body += resistor(p, diamond[(i + 1) % 4])
    body += text(
      82,
      270,
      sym ? '信号端并接' : s.task === 1 ? '约 100 mmHg' : s.task === 3 ? '零压力' : '直流分压',
      c.blue,
      14
    )
    body +=
      path('M152 88H298 M413 88H565 M152 165H565') +
      box(565, 69, 81, 113, '#eaf6ff', '#accce4') +
      text(604, 101, '+  DC', c.blue, 16) +
      text(605, 129, num(j.supply, 2) + ' V', c.ink, 15) +
      text(604, 166, '−', c.blue, 21) +
      text(180, 65, 'EXC+', wireColor.ep, 16) +
      text(180, 146, 'EXC−', wireColor.en, 16)
    function meter(x, y, y2, label) {
      const mid = (y + y2) / 2
      return (
        path(`M${x} ${y} V${y2}`, c.grey, 1.8) +
        dot(x, y) +
        dot(x, y2) +
        dot(x, mid, 22, '#fff', c.blue, 2) +
        text(x, mid + 6, label, c.blue, 17)
      )
    }
    function sw(x, y, close, key, rotate = 0) {
      return `<g class="testJack" data-contact="${key}" transform="translate(${x} ${y}) rotate(${rotate})">
    <title>切换 ${key.toUpperCase()}</title>${box(-9, -25, 67, 36, 'transparent', 'none')}
    ${path(`M0 0L46 ${close ? 0 : -21}`, c.blue, 3)}
    ${dot(0, 0, 4, '#fff', c.ink, 2) + dot(46, 0, 4, '#fff', c.ink, 2)}</g>`
    }
    if (sym) {
      body += path('M298 88H413 M152 235H320V309H152 M320 276H397')
      body += text(355, 64, '直流 6 V', c.blue, 15) + dot(320, 276, 5)
      body += text(181, 216, 'SIG+', wireColor.sp, 16) + text(181, 294, 'SIG−', wireColor.sn, 16)
      body +=
        box(425, 211, 221, 129, '#fff7e8', '#efdec2') +
        text(535, 238, '5.3.3.3 · 同一并点 M', c.gold, 16) +
        text(535, 267, 'Vx = M − EXC−') +
        text(535, 293, 'Vy = EXC+ − M') +
        text(535, 318, 'Vx + Vy = 6 V', c.blue, 15) +
        text(371, 256, 'M', c.gold, 20) +
        terminal(s, 'm', 397, 276)
    } else {
      body +=
        resistor([298, 88], [413, 88]) +
        text(355, 119, '1 000 Ω') +
        path('M298 88V40H332 M378 40H413V88') +
        dot(298, 88) +
        dot(413, 88) +
        sw(332, 40, s.s1, 's1') +
        text(270, 45, 'S1', c.blue, 16) +
        meter(495, 88, 165, 'V1') +
        meter(247, 88, 165, 'V2') +
        path('M152 224H565 M142 336H565 M142 336V323') +
        text(181, 207, 'SIG+', wireColor.sp, 16) +
        text(192, 361, 'SIG−', wireColor.sn, 16) +
        meter(495, 224, 336, 'V3') +
        box(565, 206, 81, 147, '#ecf7f6', '#add6ce') +
        text(605, 236, '+', c.teal, 18) +
        text(605, 274, '数字', c.teal) +
        text(605, 295, '万用表', c.teal) +
        text(605, 341, '−', c.teal, 20) +
        resistor([340, 224], [340, 286]) +
        path('M340 332V336') +
        sw(340, 286, s.s2, 's2', 90) +
        dot(340, 224) +
        dot(340, 336) +
        text(397, 259, '1 000 Ω') +
        text(385, 316, 'S2', c.blue, 16) +
        terminal(s, 'sp', 215, 224) +
        terminal(s, 'sn', 215, 336) +
        terminal(s, 'supply', 531, 88)
    }
    body += terminal(s, 'ep', 215, 88) + terminal(s, 'en', 215, 165)
    return svg(
      sym
        ? '对称性专用并接测点，信号端合为 M'
        : 'YY 0781—2025 图 3 教学重绘，S1 控制激励串阻，S2 控制信号负载',
      660,
      378,
      body
    )
  }

  function hookup(s, j) {
    const swapped = s.fault === 1,
      openExc = s.fault === 2,
      openSig = s.fault === 3
    const plus = swapped ? 318 : 230,
      minus = swapped ? 230 : 318
    let b =
      box(12, 72, 114, 230, '#e7f0f9', '#b7cee2', 11) +
      text(69, 111, '传感器', c.dark, 18) +
      text(69, 260, num(s.pressure, 0), c.blue, 19) +
      text(69, 281, 'mmHg', c.grey, 14) +
      path('M69 140L33 179L69 218L105 179Z', c.blue, 3) +
      path('M69 126V140M69 218V232M22 179H33M105 179H116', c.blue) +
      text(69, 185, '桥', c.ink, 17) +
      box(125, 156, 64, 57, '#49627b', '#294661', 6) +
      path('M138 160V209M148 160V209M158 160V209', '#8ca4b9', 4) +
      box(266, 15, 123, 337, '#f1f6fb', '#b7cee2', 11) +
      text(327, 40, '四线转接板', c.ink, 16) +
      box(479, 34, 163, 141, '#e5edf4', '#b9cddd', 10) +
      text(561, 61, '直流稳压源', c.ink, 17) +
      box(505, 78, 120, 52, c.dark, 'none', 5) +
      text(565, 111, num(s.exc, 2) + ' V', '#a6fae1', 22) +
      text(564, 155, openExc ? '回路断开' : '激励供电', openExc ? c.red : c.grey, 14) +
      box(479, 193, 163, 169, '#e5edf4', '#b9cddd', 10) +
      text(561, 215, '示波器 · 差分', c.ink, 16) +
      box(505, 225, 125, 85, '#102c41', 'none', 5)
    for (let x = 516; x < 630; x += 16) b += path(`M${x} 231V304`, '#27465e', 1)
    for (let y = 241; y < 305; y += 18) b += path(`M510 ${y}H625`, '#27465e', 1)
    if (openSig || openExc) b += text(567, 274, '无有效信号', '#ffdf92', 14)
    else {
      // Screen height auto-ranges to the largest absolute value in the two cycles.
      const y = Array.from(
        { length: 155 },
        (_, i) =>
          1000 *
          BridgeCircuit.full({ ...s, pressure: s.pressure + (s.pulse ? Physics.wave(i / 92) : 0) }).diff *
          (swapped ? -1 : 1)
      )
      const limit = Math.max(0.15, ...y.map(Math.abs))
      b += path('M511 267H625', '#7595ae', 1.1, 'stroke-dasharray="4 4"')
      b += path(
        y
          .map(
            (v, i) =>
              (i ? 'L' : 'M') + (511 + i * 0.733).toFixed(2) + ' ' + (267 - (34 * v) / limit).toFixed(2)
          )
          .join(' '),
        '#79f3d5',
        2.2
      )
    }
    b += text(
      565,
      338,
      openExc || openSig ? '—' : signed(1e3 * j.diff * (swapped ? -1 : 1), 3) + ' mV',
      openExc || openSig ? c.grey : c.teal,
      16
    )
    const ports = [
      ['ep', 73, 73],
      ['en', 139, 139],
      ['sp', 230, plus],
      ['sn', 318, minus]
    ]
    for (const [i, [id, y, out]] of ports.entries()) {
      const tint = wireColor[id]
      const broken = (id === 'ep' && openExc) || (id === 'sp' && openSig)
      b += path(`M183 ${165 + i * 13} C222 ${165 + i * 13} 217 ${y} 259 ${y}H288`, tint, 5)
      b += path(`M370 ${y} H398 ${broken ? `M429 ${out}` : `L458 ${out}`}H478`, tint, 4)
      if (broken) b += dot(398, y, 5, '#fff', tint, 3) + dot(429, y, 5, '#fff', tint, 3)
      b +=
        dot(287, y, 7, '#fff', tint, 3) +
        dot(370, y, 7, '#fff', tint, 3) +
        text(328, y + 5, BridgeCircuit.labels[id], tint, 15) +
        dot(479, out, 11, 'white', out === 73 || out === 230 ? c.red : c.ink, 3) +
        text(479, out + 5, out === 73 || out === 230 ? '+' : '−', c.ink, 16)
    }
    b +=
      text(201, 53, '激励回路', c.grey, 15) +
      text(206, 337, '差分输出', c.grey, 15) +
      text(327, 188, '同名直通', c.grey, 14)
    return svg(
      '电缆转接板将 EXC 两线接直流稳压源，将 SIG 两线接示波器差分输入。仅用颜色区分教学线条。',
      660,
      377,
      b
    )
  }
  function connector(key) {
    if (key === 'amp') {
      const pins = [
        ['sp', -1, -1, '+ INPUT'],
        ['sn', 1, -1, '− INPUT'],
        ['en', -1, 1, '− BRIDGE EXC.'],
        ['ep', 1, 1, '+ BRIDGE EXC.']
      ]
      let b = dot(192, 108, 89, '#f4f8fc', '#728da9', 3) + dot(192, 108, 81, '#fff', '#adc0d2', 2)
      for (const [id, sx, sy, label] of pins) {
        const x = 192 + sx * 36,
          y = 108 + sy * 36,
          tint = wireColor[id]
        b +=
          path(`M${x} ${y}H${192 + sx * 100}`, tint, 1.7) +
          dot(x, y, 11, 'white', tint, 3) +
          dot(x, y, 5, tint) +
          text(192 + sx * 139, y - 4, BridgeCircuit.labels[id], tint, 16) +
          text(192 + sx * 139, y + 14, label, c.grey, 12)
      }
      b += box(183, 180, 18, 18, c.dark, c.dark, 1) + text(192, 218, '定位标记朝下', c.grey, 13)
      return svg(
        'NL108A 前面板插座正视，左上 SIG+，右上 SIG−，左下 EXC−，右下 EXC+，下方为定位标记',
        384,
        226,
        b
      )
    }
    if (key === 'npc') {
      let b =
        box(78, 10, 228, 151, '#ebefe9', '#adbbbf', 4) +
        box(96, 27, 49, 23, '#c4ceca') +
        box(243, 27, 39, 23, '#c4ceca') +
        dot(192, 56, 6, 'white', '#94a6af')
      ;['ep', 'sp', 'sn', 'en'].forEach((id, i) => {
        const x = 109 + i * 55
        const halves = i === 1 || i === 2
        b += box(x - 15, 93, 30, halves ? 22 : 55, '#d3ac5a', '#ad8535', 2)
        if (halves)
          b += box(x - 15, 126, 30, 22, '#d3ac5a', '#ad8535', 2) + path(`M${x} 109V132`, wireColor[id], 5)
        b += text(x, 88, String(i + 1), c.ink, 16) + text(x, 186, BridgeCircuit.labels[id], wireColor[id], 15)
      })
      return svg(
        'NPC-100 系列焊盘面，1 到 4 为正激励、正信号、负信号、负激励。2、3 各自有两半。',
        384,
        202,
        b
      )
    }

    if (key === 'pad') {
      let b = ''
      const layouts = [
        [31, 19, 19, 31],
        [20, 20, 20, 46],
        [21, 21, 21, 21]
      ]
      layouts.forEach((widths, n) => {
        const top = n * 84 + 7
        b += text(42, top + 40, '类型 ' + (2 + n), c.ink, 15) + box(88, top, 277, 67, '#ebefe9', '#acbfc1', 5)
        const names = ['+E', '+O', '−O', '−E']
        const colors = [wireColor.ep, wireColor.sp, wireColor.sn, wireColor.en]
        ;[139, 201, 258, 320].forEach((x, i) => {
          b +=
            text(x, top + 23, names[i], colors[i], 15) +
            box(x - widths[i] / 2, top + 32, widths[i], 34, '#dcbe77', '#b4893f', 2)
        })
      })
      return svg('1620 焊盘形式 2、3、4，从左至右为 +E、+O、−O、−E。为教学放大，间距不按比例。', 384, 258, b)
    }
    const pins = [
      ['A', 'sn'],
      ['B', 'ep'],
      ['C', 'sp'],
      ['D', 'en'],
      ['E', 'shield']
    ]
    let b = text(192, 28, 'MS-3106A 14S-6P', c.ink, 18)
    pins.forEach(([letter, id], i) => {
      const col = i * 75 + 42
      b +=
        box(col - 31, 52, 62, 80, '#eef4fa', '#bdcede') +
        text(col, 83, letter, c.ink, 21) +
        text(col, 112, id === 'shield' ? '屏蔽' : BridgeCircuit.labels[id], wireColor[id] || c.grey, 15)
    })
    return svg(
      'MR400 适配线针名与功能对应表，不表示物理方位',
      384,
      156,
      b + text(192, 153, '功能对照，非插头视图', c.grey, 13)
    )
  }
  return { bridge, fixture, hookup, connector }
})()
