const records = []
const notes = {}
const exportedRecords = new WeakSet()
let exportedRows = '', pointDraft
function hasPendingPractice() {
  const unsaved = (p) => Object.keys(p.rows).length > 0 && JSON.stringify(p.rows) !== exportedRows
  return records.some((r) => !exportedRecords.has(r)) ||
    Object.values(notes).some((note) => Object.values(note).some((s) => s.trim())) ||
    unsaved(settings.accuracy) ||
    Boolean(el('dialog').open && el('applyTable') && pointDraft && unsaved(pointDraft))
}
function question(l) {
  const [prompt, choices, reason, correct] = l.quiz
  const pick = answers[l.id],
    done = pick !== undefined
  return (
    '<article class="qa" data-qa="' +
    l.id +
    '"><small>' +
    pad2(lessons.indexOf(l) + 1) +
    '　' +
    l.title +
    '</small><h3>' +
    prompt +
    '</h3>' +
    choices
      .map(
        (txt, i) =>
          '<button data-answer="' +
          i +
          '" class="choice ' +
          (i === pick ? (i === correct ? 'correct' : 'incorrect') : '') +
          '">' +
          'ABC'[i] +
          '　' +
          esc(txt) +
          '</button>'
      )
      .join('') +
    (done
      ? '<div class="verdict"><b>' +
        (pick === correct ? '答对了。' : '再试一次。') +
        '</b>' +
        reason +
        '</div>'
      : '') +
    '<div class="links">' +
    navButton(l.id, '回到实验') +
    cite(l.refs[0]) +
    '</div></article>'
  )
}
function quickQuiz() {
  modal('本课自测', question(lesson))
}
function quizPage() {
  const progress = countRight()
  el('reference').innerHTML =
    pageTitle('随堂练习', '每课一题，作答后查看解释，答错可以再试。进度保存在当前浏览器。') +
    '<div class="mapHeader"><div><h2>已答对 ' +
    progress +
    ' / ' +
    lessons.length +
    '</h2><p>已作答 ' +
    Object.keys(answers).length +
    ' 题 · 未作答 ' +
    (lessons.length - Object.keys(answers).length) +
    ' 题</p></div>' +
    '<div class="links"><button id="missed">只看待掌握</button><button id="quizCSV">导出练习结果</button><button id="clearQuiz">重新练习</button></div></div>' +
    '<div class="quizGrid">' +
    lessons.map(question).join('') +
    '</div>'
  el('missed').onclick = () => {
    const showAll = el('missed').textContent === '查看全部'
    $$('.qa').forEach((node, i) => (node.hidden = !showAll && answers[lessons[i].id] === lessons[i].quiz[3]))
    el('missed').textContent = showAll ? '只看待掌握' : '查看全部'
    if (!showAll && progress === lessons.length) toast('已全部答对')
  }
  el('clearQuiz').onclick = () => {
    modal(
      '重新练习',
      '<p>清除本浏览器内的答题进度。实验参数和测量练习不会清除。</p><button id="confirmQuiz">清除答题进度</button>'
    )
    el('confirmQuiz').onclick = () => {
      answers = {}
      saveStudy()
      closeModal()
      quizPage()
    }
  }
  el('quizCSV').onclick = () =>
    csvFile('IBP-随堂练习', [
      ['课程', '题目', '作答', '结果', '解释'],
      ...lessons.map((l) => [
        l.title,
        l.quiz[0],
        l.quiz[1][answers[l.id]] || '',
        answers[l.id] === undefined ? '未答' : answers[l.id] === l.quiz[3] ? '正确' : '待复习',
        l.quiz[2]
      ])
    ])
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-answer]')
  if (!b) return
  const qa = b.closest('.qa')
  const l = lessons.find((l) => l.id === qa.dataset.qa)
  answers[l.id] = Number(b.dataset.answer)
  saveStudy()
  if (el('dialog').open) {
    quickQuiz()
    menu()
  } else {
    const filtered = el('missed').textContent === '查看全部'
    const top = qa.getBoundingClientRect().top
    quizPage()
    if (filtered) {
      $$('.qa').forEach(
        (node, i) => (node.hidden = lessons[i] !== l && answers[lessons[i].id] === lessons[i].quiz[3])
      )
      el('missed').textContent = '查看全部'
    }
    window.scrollBy(0, document.querySelector('[data-qa="' + l.id + '"]').getBoundingClientRect().top - top)
  }
})
function csvFile(title, rows, onSaved) {
  const csv = rows
    .map((row) =>
      row
        .map((v) => {
          let s = String(v ?? '')
          if (typeof v === 'string' && /^[\s]*[=+@-]/.test(s) && !/^[+-]?\d+(\.\d+)?$/.test(s)) s = "'" + s
          return '"' + s.replaceAll('"', '""') + '"'
        })
        .join(',')
    )
    .join('\r\n')
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = title + '.csv'
  if (window.trackCsv) window.trackCsv(url, onSaved)
  a.click()
  if (!window.trackCsv) onSaved?.()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
function sensorCSV(p) {
  const rows = Physics.sensorRows(p)
  const snapshot = JSON.stringify(p.rows)
  csvFile('IBP-15点教学练习', [
    ['教学练习，非检测结果', 'YY 0781—2025', '5.3.3.6', 'Sn (μV/V/mmHg)', p.sn, 'Vexc (V)', p.exc],
    [
      '序号',
      '方向',
      '目标 mmHg',
      '参考压力 mmHg',
      '输出 μV',
      'Ex mmHg',
      '±带宽 mmHg',
      '教学提示',
      '数据来源'
    ],
    ...rows.map((r, i) => [
      i + 1,
      i === 0 ? '起点' : i <= 5 || i >= 13 ? '升' : '降',
      r.pressure,
      r.applied,
      r.raw,
      num(r.error, 6),
      num(r.limit, 5),
      r.status,
      [0, 1].map((k) => (p.rows?.[i]?.[k] != null ? '手填' : '模拟')).join('/')
    ])
  ], () => { exportedRows = snapshot })
}
function pointTable() {
  const p = params()
  const draft = structuredClone(p)
  pointDraft = draft
  el('dialog').addEventListener('close', () => { pointDraft = null }, { once: true })
  modal(
    '15 点准确性 · 逐点练习',
    '<p>参考压力用 mmHg，微伏输出用 μV。首点是所有输出的共同零位。蓝色底纹标出手填项，其余为模拟。应用前可关闭本窗口放弃修改。</p>' +
      '<div class="pointSettings"><label>Sn <input type="number" id="sn" min=".01" max="500" step="any" value="' +
      draft.sn +
      '"></label>' +
      '<label>激励 V<select id="exc">' +
      [4, 6, 8].map((v) => '<option ' + (v === p.exc ? 'selected' : '') + '>' + v + '</option>').join('') +
      '</select></label>' +
      '<label>上限<input type="number" id="hi" min="300" max="3000" step="any" value="' +
      p.hi +
      '"></label>' +
      '<label>下限<input type="number" id="lo" min="-399" max="-30" step="any" value="' +
      p.lo +
      '"></label><button id="restoreDemo">还原模拟读数</button></div>' +
      '<div class="scrollTable"><table><thead><tr><th>点</th><th>目标</th><th>参考 px</th><th>输出 Vx</th><th>Ex</th><th>± 带宽</th><th>提示</th></tr></thead><tbody id="rows"></tbody></table></div>' +
      '<div id="tableMsg" role="status"></div><div class="links"><button id="applyTable" class="primary">应用到实验</button><button id="saveTable">导出当前 CSV</button></div>' +
      '<div class="notice">4、6、8 V 用于对照原文的不同表述。先确认试验依据。改变量程只替换第 6、13 点，改动激励或灵敏度后，模拟输出会随之重算，手填值保留。</div>',
    'wide'
  )
  const fill = () => {
    el('rows').innerHTML = Physics.sensorRows(draft)
      .map(
        (r, i) =>
          '<tr><td>' +
          (i + 1) +
          '</td><td>' +
          r.pressure +
          '</td>' +
          [r.applied, r.raw]
            .map(
              (v, k) =>
                '<td><input aria-label="第 ' +
                (i + 1) +
                ' 点' +
                (k ? '输出' : '参考') +
                '" type="number" min="-100000000" max="100000000" step="any" data-index="' +
                i +
                '" data-field="' +
                k +
                '" value="' +
                v +
                '"></td>'
            )
            .join('') +
          '<td></td><td></td><td></td></tr>'
      )
      .join('')
    updateTable()
  }
  function updateTable() {
    const valid = $$('#dialogBody input').every(
      (inp) => inp.value !== '' && inp.checkValidity() && Number.isFinite(inp.valueAsNumber)
    )
    el('applyTable').disabled = el('saveTable').disabled = !valid
    if (!valid) {
      el('tableMsg').textContent = '请填写有效数字。Sn 须为正值，上限不小于 300，下限不高于 −30。'
      return
    }
    const rows = Physics.sensorRows(draft)
    $$('#rows tr').forEach((tr, i) => {
      const row = rows[i]
      tr.cells[1].textContent = row.pressure
      tr.querySelectorAll('input').forEach((inp, k) => {
        const hand = draft.rows[i]?.[k] != null
        inp.style.background = hand ? '#e9f3ff' : ''
        if (!hand && inp !== document.activeElement) inp.value = k ? row.raw : row.applied
      })
      tr.cells[4].textContent = signed(row.error, 3)
      tr.cells[5].textContent = num(row.limit, 3)
      tr.cells[6].textContent = row.status
      tr.cells[6].className = row.status === '带内' ? 'ok' : 'bad'
    })
    const toCheck = rows.filter((r) => r.status !== '带内').length
    el('tableMsg').textContent =
      '待复核 ' +
      toCheck +
      ' 点 · Ex = (Vx − V1) / (Sn × Vexc) − px。超出压力偏移或顺序异常时优先提示复核压力。'
  }
  el('dialogBody').oninput = (e) => {
    const input = e.target
    if (input.type === 'number' && input.value === '') {
      updateTable()
      return
    }
    const value = Number(input.value)
    if (input.dataset.index != null) {
      const key = Number(input.dataset.index)
      draft.point = key + 1
      draft.rows[key] ??= {}
      draft.rows[key][input.dataset.field] = value
    } else if (['sn', 'hi', 'lo', 'exc'].includes(input.id)) draft[input.id] = value
    updateTable()
  }
  el('restoreDemo').onclick = () => {
    draft.rows = {}
    draft.back = 0
    for (const id of ['hi', 'lo', 'sn', 'exc']) el(id).value = draft[id] = experiment().init[id]
    fill()
  }
  el('applyTable').onclick = () => {
    Object.assign(p, draft)
    persistStudy()
    buildControls()
    refresh()
    closeModal()
  }
  el('saveTable').onclick = () => sensorCSV(draft)
  fill()
}
function formula() {
  const b = params().method
  const r = result.detail
  modal(
    '阶跃响应 · 游标与公式',
    (b
      ? '<p>按图 5，取首谷到随后峰的垂直距离 A₁、该峰到次谷的距离 A₂。tp 是两谷间的时间。保持原图编号。</p>'
      : '<p>按图 4，从共同基线到首峰读取 Mp，从共同基线到最终稳定位置读 Mf。tp 取相邻同向峰之间的时间。幅值单位须一致。</p>') +
      '<div class="formula">' +
      (b ? 'R = A₁ / A₂' : 'R = Mo = Mp / Mf − 1') +
      ' = ' +
      num(r.ratio, 5) +
      '<br>Fd = 1000 / tp(ms) = ' +
      num(r.fd, 3) +
      ' Hz<br>D = −ln(R) / √(π² + ln²(R)) = ' +
      num(r.d, 5) +
      '<br>Fn = Fd / √(1 − D²) = ' +
      num(r.fn, 3) +
      ' Hz<br>F₁₅ = 0.208514 × Fn × √[2√(529D⁴ − 529D² + 100) − 46D² + 23]</div>' +
      '<div class="notice">' +
      (r.error || 'F₁₅ = ' + num(r.f15, 3) + ' Hz。计算使用未舍入中间值。') +
      '</div>' +
      '<p>算例取 Mp、Mf、tp 为 11000、9000、3.4 ms，可复算约 328.28 Hz。电压游标和探头换算仍需核对。只有一列读数且缺少时基与单位的文件，无法证明来自同一次采集。</p><div class="links">' +
      lesson.refs.map(cite).join('') +
      '</div>'
  )
}
function recordDialog() {
  const t = result.trial
  const name = t ? lesson.title + ' · ' + t.title : lesson.title
  const refs = t ? stationRefs(t) : lesson.refs
  const id = t ? lesson.id + '/' + t.key + '/' + t.title : lesson.id
  const render = () => {
    const detail = notes[id] || {}
    modal(
      '记录练习 · ' + name,
      '<p class="tip">仅作培训。自动记录本次参数和模拟值，手填观察单独保存。关闭或刷新页面后清空，离开前请导出。</p>' +
        '<div class="recordForm"><label>参考读数与单位<input id="referenceVal" maxlength="80" value="' +
        esc(detail.ref) +
        '"></label>' +
        '<label>观察读数与单位<input id="observed" maxlength="80" value="' +
        esc(detail.obs) +
        '"></label>' +
        '<label class="notes">复核依据与备注<textarea maxlength="700" id="memo">' +
        esc(detail.memo) +
        '</textarea></label></div>' +
        '<div class="links" style="margin:14px 0"><button class="primary" id="saveRec">记录本次</button><button id="exportRec" ' +
        (records.length ? '' : 'disabled') +
        '>导出全部 ' +
        records.length +
        ' 条 CSV</button></div>' +
        '<div class="scrollTable"><table><thead><tr><th>实验</th><th>参考</th><th>观察</th><th>备注</th><th></th></tr></thead><tbody>' +
        records
          .map(
            (r, i) =>
              '<tr><td>' +
              esc(r[1]) +
              '</td><td>' +
              esc(r[4]) +
              '</td><td>' +
              esc(r[5]) +
              '</td><td>' +
              esc(r[6]) +
              '</td><td><button data-remove="' +
              i +
              '">移除</button></td></tr>'
          )
          .join('') +
        '</tbody></table></div>',
      'wide'
    )
    const read = () => ({ ref: el('referenceVal').value, obs: el('observed').value, memo: el('memo').value })
    el('dialogBody').oninput = () => (notes[id] = read())
    el('saveRec').onclick = () => {
      const r = read()
      const inputs = experiment()
        .controls(params())
        .filter((c) => c.key)
        .map(
          (c) =>
            c.title + '=' + (c.options ? (c.options[params()[c.key]] ?? '自定义') : params()[c.key] + c.unit)
        )
        .join(' | ')
      const values = result.values.map(([a, b]) => a + ' ' + b).join(' | ')
      records.push([
        new Date().toLocaleString('zh-CN'),
        name,
        inputs,
        values,
        r.ref,
        r.obs,
        r.memo,
        result.hint,
        refs.map(([k, n]) => collection[k] + ' P' + n).join(' | '),
        '教学示例，非检测结果'
      ])
      delete notes[id]
      render()
    }
    el('exportRec').onclick = () => {
      const snapshot = records.slice()
      csvFile('IBP-实验记录练习', [
        ['时间', '实验', '参数', '模拟值', '手填参考', '手填观察', '备注', '教学提示', '资料定位', '用途'],
        ...snapshot
      ], () => snapshot.forEach((r) => exportedRecords.add(r)))
    }
    $$('[data-remove]').forEach(
      (b) =>
        (b.onclick = () => {
          records.splice(Number(b.dataset.remove), 1)
          render()
        })
    )
  }
  render()
}
function helpDialog() {
  modal(
    'IBP Atlas · 使用说明',
    '<h3>先学哪条线？</h3><p>入门先看 01–03。做传感器试验看 04–08，做监护仪整机看 09–11，最后用 12–14 复核防护、EMC 与报警。实验顺序为教学安排，正式验证须核查 201.5.8。</p>' +
      '<h3>操作模型</h3><p>点击标注或模型聚焦。左键拖动旋转，右键拖动平移，滚轮或双指缩放。点“一体式凝胶”看剖面，点“桥臂”看四个压敏电阻，点“分体式隔膜”看拆解。选中部件后用左下角切换正面、侧面和背面。“下一件”沿测量链切换部件，“实验台”返回全景。底部演示沿曲线移动游标或逐项读数。</p>' +
      '<h3>安全与抗扰度</h3><p>第 12、13 课顶部各有五种试验台。点演示或直接点下方任一阶段，拖动进度条回看。选中仪器后可以近看面板，点“复位”返回全景。电刀可切换切割、电凝和两种隔离位置。模拟时间和台面距离已压缩，实际接线、试验程序及防护措施应查阅适用标准和实验室文件。</p>' +
      '<h3>电桥与接线</h3><p>从“型号对比”核实范围和激励，在“电桥原理”切换菱形与两组分压器。“四线接法”展示转接、接口方向与差分输入。“表笔测点”可点图中端子或用列表选择红黑笔，按读数计算阻抗、对称性与失调。</p>' +
      '<h3>记录清单</h3><p>按主题、版本或条号查看 25 张卡，按需导出记录字段。旧表中同一组温度读数分成三个主题讲解。已读进度存在当前浏览器，专题中的练习读数关闭后重置。</p>' +
      '<h3>回查原文</h3><p>' +
      (local
        ? '按 / 打开资料检索。可输入条号、连续词或空格分隔的多个词。检索包括标题、章节标签和可提取文字。读原页时可用左右方向键翻页。OCR 可能误识，数字和公式以页图为准。'
        : '教学版可搜索课程、案例和规则，原文请按条款和页码在授权版本中查阅。') +
      '</p>' +
      '<h3>练习与范围</h3><p>当前课程、讲解层级、自测、实验参数和演示偏好自动保存在本机。手填读数、逐点表中的手填项和备注只在本次打开期间有效，关闭或刷新前请导出 CSV。仅限非临床培训，不能替代标准、说明书或经批准的试验方法。</p>' +
      '<p class="subtle">监护仪、示波器、试验台和材质复用 Medical Alarm Atlas 与 Medical EMC Atlas。三维引擎为 Three.js。相应许可见文件内版权声明及 vendor 目录。</p>' +
      (local ? '<div class="links">' + cite(['jig', 1, '工装电路']) + '</div>' : '')
  )
}
