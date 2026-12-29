/* Responsive SVG keeps tick text legible at both projector and phone sizes. */
function graphLayout(g) {
  const host = el('graph')
  el('plotTitle').textContent = g.title || '读数复核'
  el('legend').innerHTML = ''
  if (g.trial) return stationGraph(host, g.trial)
  if (g.empty) {
    host.innerHTML = '<div class="empty">' + esc(g.empty) + '</div>'
    return
  }
  if (g.steps) {
    host.innerHTML =
      '<div class="steps">' +
      g.steps
        .map((s, i) => {
          const ok = g.checks?.[i]
          return (
            '<span class="' +
            (ok === true ? 'ok' : ok === false ? 'bad' : '') +
            '">' +
            (ok === true ? '✓ ' : ok === false ? '! ' : '') +
            esc(s) +
            '</span>'
          )
        })
        .join('→') +
      '</div>'
    return
  }
  const w = Math.max(248, host.clientWidth),
    h = Math.max(85, host.clientHeight)
  let svg = ''
  const line = (x, y, a, b, color = '#dfe9f3', width = 1, dash = '') =>
    '<line x1="' +
    x +
    '" y1="' +
    y +
    '" x2="' +
    a +
    '" y2="' +
    b +
    '" stroke="' +
    color +
    '" stroke-width="' +
    width +
    '" stroke-dasharray="' +
    dash +
    '"/>'
  const label = (x, y, str, anchor = 'middle', cls = '') =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" text-anchor="' +
    anchor +
    '" class="' +
    cls +
    '">' +
    esc(str) +
    '</text>'
  const dot = (x, y, r, color) =>
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    r +
    '" fill="' +
    color +
    '" stroke="white" stroke-width="1"/>'
  if (g.timeline) {
    const [a, b, limit] = g.timeline,
      end = Math.max(limit, a + b) + 3
    const X = (t) => 24 + ((w - 57) * t) / end
    const y = h * 0.49
    for (const [start, final, color] of [
      [0, a, '#216aca'],
      [a, a + b, '#0c9483']
    ]) {
      svg +=
        '<rect rx="4" x="' +
        X(start) +
        '" y="' +
        (y - 13) +
        '" width="' +
        (X(final) - X(start)) +
        '" height="26" fill="' +
        color +
        '"/>'
    }
    svg += line(X(limit), y - 32, X(limit), y + 27, '#bc5d1e', 1.6, '5 3')
    svg +=
      label(X(limit), y - 37, '上限 ' + limit + ' s') +
      label(24, y + 33, '0 s') +
      label(X(a + b), y + 33, '合计 ' + num(a + b) + ' s', a + b < 4 ? 'start' : 'end', 'important')
    el('legend').innerHTML =
      '<span style="--tone:#216aca">状态 ' +
      num(a) +
      ' s</span><span style="--tone:#0c9483">信号 ' +
      num(b) +
      ' s</span>'
  } else {
    const n = 420
    const lines = g.lines.map((item) => ({
      ...item,
      values: Array.from({ length: n + 1 }, (_, i) => item.fn((i * g.span) / n))
    }))
    const all = lines.flatMap((l) => l.values)
    const low = Math.min(...all),
      high = Math.max(...all)
    let step = (high - low || 1) / (h < 140 ? 3 : 4)
    const big = Math.pow(10, Math.floor(Math.log10(step)))
    step = big * [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((t) => t * big >= step - 1e-12)
    const min = Math.floor(low / step) * step - (low === high ? step : 0)
    const max = Math.ceil(high / step) * step + (low === high ? step : 0)
    const pad = high >= 1000 || low <= -1000 ? 46 : 37
    const left = pad,
      right = w - 17,
      top = g.marks ? 30 : 18,
      bottom = h - 23
    const X = (t) => left + (t * (right - left)) / g.span,
      Y = (v) => bottom - ((v - min) * (bottom - top)) / (max - min)
    const trim = (v) => Number(v.toFixed(4)).toString()
    svg += label(1, 10, g.unit, 'start')
    for (let i = 0; i <= Math.round((max - min) / step); i++) {
      const v = min + i * step,
        y = Y(v)
      svg += line(left, y, right, y, v === 0 ? '#a1b8ce' : '#e4ecf5') + label(left - 6, y + 4, trim(v), 'end')
    }
    const count = g.ticks ? g.ticks.length - 1 : w < 480 ? 4 : 5
    const stride = g.ticks && count > 8 && w < 580 ? 2 : 1
    for (let i = 0; i <= count; i += stride) {
      const t = (g.span * i) / count,
        x = X(t)
      const txt = g.ticks ? g.ticks[i] : trim(t)
      svg += line(x, top, x, bottom)
      svg += label(
        x,
        bottom + 17,
        txt + (!g.ticks && i === count ? ' ' + g.xUnit : ''),
        i === count ? 'end' : i === 0 ? 'start' : 'middle'
      )
    }
    for (const l of lines) {
      const d = l.values
        .map((y, i) => (i ? 'L' : 'M') + X((g.span * i) / n).toFixed(2) + ',' + Y(y).toFixed(2))
        .join('')
      svg +=
        '<path d="' +
        d +
        '" fill="none" stroke="' +
        l.color +
        '" stroke-width="' +
        (l.dashed ? 1.7 : 2.35) +
        '" stroke-dasharray="' +
        (l.dashed ? '5 4' : '') +
        '" stroke-linejoin="round"/>'
      if (g.points) for (let i = 0; i <= g.span; i++) svg += dot(X(i), Y(l.fn(i)), 3.3, l.color)
    }
    if (g.interval) {
      const [a, b, txt] = g.interval
      svg +=
        line(X(a), 14, X(b), 14, '#794c12') +
        line(X(a), 10, X(a), 18, '#794c12') +
        line(X(b), 10, X(b), 18, '#794c12') +
        label(X((a + b) / 2), 10, txt)
    }
    for (const [x, lo, hi, txt] of g.brackets || []) {
      svg += line(X(x), Y(lo), X(x), Y(hi), '#bf680a', 1.8) + label(X(x) + 4, Y((lo + hi) / 2), txt, 'start')
    }
    for (const [x, y, txt] of g.marks || [])
      svg +=
        dot(X(x), Y(y), 4, '#df7617') +
        label(X(x) + 4, Y(y) + (Y(y) > bottom - 12 ? -8 : 14), txt, 'start', 'important')
    if (g.cursor !== undefined) {
      svg += line(X(g.cursor), top, X(g.cursor), bottom, '#c47617', 1.5, '4 3')
      svg += dot(X(g.cursor), Y(lines.at(-1).fn(g.cursor)), 5, '#c47617')
    }
    el('legend').innerHTML = lines
      .filter((l) => l.name)
      .map(
        (l) =>
          '<span class="' +
          (l.dashed ? 'dash' : '') +
          '" style="--tone:' +
          l.color +
          '">' +
          esc(l.name) +
          '</span>'
      )
      .join('')
    svg +=
      '<g id="playhead" visibility="hidden"><line y1="' +
      top +
      '" y2="' +
      bottom +
      '" stroke="#16466b" stroke-dasharray="4 3"/><circle r="4" fill="#1262d5" stroke="#fff"/></g>'
    host.locate = (t) => [X(t * g.span), Y(lines.at(-1).fn(t * g.span))]
    host.labels = (t) =>
      (g.ticks ? g.ticks[Math.round(t * g.span)] : num(t * g.span, 2) + ' ' + g.xUnit) +
      ' · ' +
      lines
        .filter((l) => l.name)
        .map((l) => l.name + ' ' + num(l.fn(t * g.span), 2))
        .join(' / ') +
      ' ' +
      g.unit
    host.onpointermove = (e) => {
      if (!el('playhead') || playing) return
      const t = Math.max(
        0,
        Math.min(1, (e.clientX - host.getBoundingClientRect().left - left) / (right - left))
      )
      playCursor(t)
      el('graphRead').textContent = host.labels(t)
      el('graphRead').hidden = false
    }
    host.onpointerleave = () => {
      if (!playing) playCursor(-1)
      if (el('graphRead')) el('graphRead').hidden = true
    }
  }
  host.innerHTML =
    '<svg viewBox="0 0 ' +
    w +
    ' ' +
    h +
    '" aria-label="' +
    esc(g.title) +
    '" role="img">' +
    svg +
    '</svg><span id="graphRead" hidden></span>'
}
function playCursor(t) {
  const p = el('playhead')
  if (!p) return
  p.setAttribute('visibility', t < 0 ? 'hidden' : 'visible')
  if (t < 0) return
  const [x, y] = el('graph').locate(t)
  p.setAttribute('transform', 'translate(' + x + ' 0)')
  p.lastElementChild.setAttribute('cy', y)
}
