const el = (id) => document.getElementById(id)
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  )
const $$ = (s) => Array.from(document.querySelectorAll(s))
const local = window.privateLibrary
const storageKey = 'ibp-atlas-study-1'
function readStudy() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {}
  } catch {
    return {}
  }
}
const saved = readStudy()
let design = saved.design === 'split' ? 'split' : 'gel'
let lesson = lessons.find((l) => l.id === saved.lesson) || lessons[0]
let level = [0, 1, 2, 3].includes(saved.level) ? saved.level : 0
let answers = {},
  currentTab = 'lab',
  selectedPart = '',
  result,
  playing = false,
  frame,
  toastTimer
for (const { id, quiz } of lessons) {
  const choice = saved.answers?.[id]
  if (Number.isInteger(choice) && choice >= 0 && choice < quiz[1].length) answers[id] = choice
}

// Reuse the controls as the schema. Old or damaged preferences must not select
// a missing apparatus, an out-of-range pressure or an invalid table index.
function restoreSettings(id) {
  const { init, controls } = experiments[id]
  const p = structuredClone(init)
  const prior = saved.settings?.[id]
  if (!prior || typeof prior !== 'object') return p
  for (const [, , entry] of stationRoutes[id] || []) {
    const key = Object.hasOwn(entry, 'test') ? 'test' : 'event'
    if (entry[key] === prior[key]) p[key] = prior[key]
  }
  const restore = ({ key, min, max, step, options }) => {
    const v = prior[key]
    if (!key || !Number.isFinite(v)) return
    if (options) {
      if (Number.isInteger(v) && v >= 0 && v < options.length) p[key] = v
    } else if (v >= min && v <= max) {
      const index = (v - min) / step
      if (Math.abs(index - Math.round(index)) < 1e-7) p[key] = v
    }
  }
  // Some selectors change the range or reveal another set of controls.
  const variants = stationRoutes[id]?.map(([, , entry]) => ({ ...init, ...entry })) || [init]
  for (const variant of variants) {
    for (const { key, options } of controls(variant)) {
      if (options) options.forEach((_, i) => controls({ ...variant, [key]: i }).forEach(restore))
    }
  }
  controls(p).forEach(restore)
  if (id === 'chain' && !p.steady) p.pressure = Math.max(30, Math.min(260, p.pressure))
  if (id === 'damping' && prior.preset === -1) p.preset = -1
  if (id === 'level' && prior.done === true && Number.isFinite(prior.zero) && Math.abs(prior.zero) <= 10) {
    p.zero = prior.zero
    p.done = true
  }
  if (id === 'accuracy') {
    for (const [key, min, max] of [['sn', 0.01, 500], ['hi', 300, 3000], ['lo', -399, -30]]) {
      const v = prior[key]
      if (Number.isFinite(v) && v >= min && v <= max) p[key] = v
    }
    if ([4, 6, 8].includes(prior.exc)) p.exc = prior.exc
  }
  return p
}
const settings = Object.fromEntries(lessons.map(({ id }) => [id, restoreSettings(id)]))
const params = () => settings[lesson.id]
const experiment = () => experiments[lesson.id]
const pad2 = (n) => String(n).padStart(2, '0')
const scene = createScene(selectPart)
const countRight = () => lessons.filter((l) => answers[l.id] === l.quiz[3]).length
if (['0.5', '1', '2'].includes(saved.speed)) el('speed').value = saved.speed
if (saved.labels === false && scene.webgl) el('labels').setAttribute('aria-pressed', scene.labels())
if (saved.closed === true) el('workspace').classList.add('closed')

function persistStudy() {
  // Persist only scalar lesson controls. Never serialize the 15 hand-entered
  // readings, observation forms, CSV data or a copy of the document.
  const preferences = {}
  for (const { id } of lessons) {
    const values = settings[id]
    preferences[id] = {}
    for (const key of Object.keys(experiments[id].init)) {
      if (Number.isFinite(values[key]) || typeof values[key] === 'boolean') preferences[id][key] = values[key]
    }
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      lesson: lesson.id, level, answers, design, settings: preferences,
      speed: el('speed').value, labels: el('labels').getAttribute('aria-pressed') === 'true',
      closed: el('workspace').classList.contains('closed')
    }))
  } catch {
    el('progress').title = '本地存储不可用，本次进度仅在当前页面有效'
  }
}
function saveStudy() {
  persistStudy()
  el('progress').innerHTML =
    '<i style="--portion:' +
    (countRight() / lessons.length) * 100 +
    '%"></i>已掌握 ' +
    countRight() +
    ' / ' +
    lessons.length
}
function toast(msg) {
  clearTimeout(toastTimer)
  el('toast').textContent = msg
  el('toast').hidden = false
  toastTimer = setTimeout(() => (el('toast').hidden = true), 2900)
}
function modal(title, html, size = '') {
  el('dialogBody').oninput = null
  el('dialogTitle').textContent = title
  el('dialog').className = size
  el('dialogBody').innerHTML = html
  el('dialogBody').scrollTop = 0
  if (!el('dialog').open) el('dialog').showModal()
}
const closeModal = () => el('dialog').close()
el('close').onclick = closeModal
el('dialog').onclick = (e) => {
  if (
    e.target === el('dialog') &&
    (e.clientX < el('dialog').getBoundingClientRect().left ||
      e.clientX > el('dialog').getBoundingClientRect().right ||
      e.clientY < el('dialog').getBoundingClientRect().top ||
      e.clientY > el('dialog').getBoundingClientRect().bottom)
  )
    closeModal()
}
function route(tab, id = lesson.id) {
  if (el('dialog').open) closeModal()
  const hash = '#' + tab + '/' + id
  if (hash === location.hash) showPage()
  else location.hash = hash
}
function showPage() {
  if (el('dialog').open) closeModal()
  stopPlay()
  const [name, id, focus, detail, item] = location.hash.slice(1).split('/')
  currentTab = ['lab', 'rules', 'map', 'search', 'quiz'].includes(name) ? name : 'lab'
  const nextLesson = lessons.find((l) => l.id === id)
  if (nextLesson && nextLesson !== lesson) {
    lesson = nextLesson
    level = 0
    ruleFilter = '关联本课'
    mapKey = ''
  }
  document.title =
    (currentTab === 'lab'
      ? lesson.title
      : document.querySelector('[data-tab="' + currentTab + '"]').textContent) + ' · IBP Atlas'
  $$('[data-tab]').forEach((b) =>
    b.setAttribute('aria-current', b.dataset.tab === currentTab ? 'page' : 'false')
  )
  el('lab').hidden = currentTab !== 'lab'
  el('reference').hidden = currentTab === 'lab'
  el('workspace').classList.remove('open')
  el('stage').classList.remove('full')
  if (currentTab === 'lab') {
    if (['pad', 'dome', 'split'].includes(focus)) design = 'split'
    if (['gel', 'channel', 'die', 'vent', 'section', 'chip'].includes(focus)) design = 'gel'
    openStation(lesson.id, focus, detail)
    mountLesson()
    const model = result.trial ? item || detail : focus
    if (scene.parts().includes(model)) selectPart(model)
    if (['section', 'split'].includes(focus)) setView('explode')
    if (focus === 'chip' && scene.webgl) setView('chip')
    if (studyTabs.includes(focus)) studyDialog(focus, detail)
  } else {
    el('reference').replaceChildren()
    if (currentTab === 'rules') rulesPage()
    if (currentTab === 'map') mapPage()
    if (currentTab === 'search') searchPage()
    if (currentTab === 'quiz') quizPage()
  }
  saveStudy()
  window.scrollTo(0, 0)
}
function menu() {
  el('menu').innerHTML =
    groups
      .map(
        (group, n) =>
          '<h3>' +
          group +
          '</h3>' +
          lessons
            .map((l, i) =>
              l.group === n
                ? '<button data-lab="' +
                  l.id +
                  '" class="' +
                  (lesson === l ? 'selected' : '') +
                  '"><span>' +
                  pad2(i + 1) +
                  '</span>' +
                  l.title +
                  (answers[l.id] === l.quiz[3] ? '<i>✓</i>' : '') +
                  '</button>'
                : ''
            )
            .join('')
      )
      .join('') +
    '<div class="menuNote">仅用于非临床台架培训。模拟值不作为检测结果。<br>正式判定请核对适用版本与原文。</div>'
}
function mountRig() {
  selectedPart = ''
  const t = result.trial
  buildStationBar(t)
  const links = t ? stationRefs(t) : lesson.refs
  el('citations').innerHTML = compareBtn(links, 'data-pair-lesson="1"') + links.map(cite).join('')
  el('sceneNote').textContent = t ? '缩尺模拟 · 不作实际接线依据' : sceneTip('bench')
  scene.mount(lesson.rig, params(), result, design)
  $$('[data-design]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.design === design))
  el('viewSwitch').querySelector('[data-view="explode"]').textContent = design === 'gel' ? '剖视' : '拆解'
  const ids = scene.parts()
  if (!t) ids.sort((a, b) => Object.keys(partInfo).indexOf(a) - Object.keys(partInfo).indexOf(b))
  el('partList').innerHTML = ids
    .map((id) => '<button data-part="' + id + '">' + (partNames[id] || partInfo[id][0]) + '</button>')
    .join('')
}
function mountLesson() {
  const index = lessons.indexOf(lesson)
  menu()
  el('heading').textContent = lesson.title
  el('number').textContent = pad2(index + 1)
  el('basis').textContent = [
    '测量链',
    'YY 0781—2025',
    'YY 9706.234—2021',
    lesson.id === 'safety' || lesson.id === 'emc' ? '组合验证' : 'YY 9706.234—2021'
  ][lesson.group]
  el('next').textContent = index === lessons.length - 1 ? '综合练习 →' : '下一课 →'
  el('summary').textContent = lesson.aim
  result = experiment().calc(params())
  mountRig()
  el('modelGuide').hidden = !scene.webgl
  el('guide').scrollTop = 0
  renderText()
  buildControls()
  refresh()
  const item = el('menu').querySelector('.selected')
  if (
    item.offsetTop + item.offsetHeight > el('menu').clientHeight + el('menu').scrollTop ||
    item.offsetTop < el('menu').scrollTop
  )
    el('menu').scrollTop = item.offsetTop - 80
  if (!scene.webgl) for (const id of ['viewSwitch', 'viewTools', 'zoomTools']) el(id).hidden = true
}
function renderText() {
  $$('#depth button').forEach((b, i) => b.setAttribute('aria-pressed', i === level))
  el('lessonText').innerHTML = '<strong>' + esc(lesson.aim) + '</strong>' + esc(lesson.levels[level])
  el('partCard').hidden = !selectedPart
  $$('#partList button').forEach((b) => b.classList.toggle('chosen', b.dataset.part === selectedPart))
  if (selectedPart) {
    const [name, body] =
      scene.mode() === 'chip'
        ? [
            '压敏电阻 · R1 至 R4',
            '俯视膜片，四个压敏电阻组成全桥。正压时 R1、R4 阻值下降，R2、R3 上升。两个中点向相反方向变化，差分信号增大。点击“电桥原理”核对同一组编号。图中线路为功能示意，位置和形变量经过放大。'
          ]
        : partInfo[selectedPart]
    const links = result.trial ? stationRefs(result.trial) : partRefs(selectedPart)
    const views = result.trial
      ? ''
      : '<div class="modelViews"><button data-view="sensor">装配全图</button><button data-view="explode">' +
        (design === 'gel' ? '剖视全图' : '拆解全图') +
        '</button>' +
        partAction(selectedPart) +
        '</div>'
    el('partCard').innerHTML =
      '<div class="row"><b>' +
      esc(name) +
      '</b><button id="unfocus">返回全景</button></div><p>' +
      esc(body) +
      '</p>' +
      views +
      links.map(cite).join('')
    el('unfocus').onclick = () => setView('bench')
  }
}
function selectPart(id) {
  if (!partInfo[id] || !scene.parts().includes(id)) return
  if (result.trial) {
    if (playing) stopPlay(true)
  } else stopPlay()
  selectedPart = id
  scene.focus(id)
  renderText()
  if (innerWidth > 800) el('guide').scrollTop = 0
  if (!scene.webgl) return
  const isSensor = !result.trial && !['source', 'monitor', 'scope', 'jig'].includes(id)
  const views = isSensor
    ? [
        ['front', '正面'],
        ['side', '侧面'],
        ['back', '背面']
      ]
    : [
        ['front', '正面'],
        ['angle', '斜视'],
        ['top', '俯视']
      ]
  const order = $$('#partList button').map((b) => b.dataset.part)
  const next = order[(order.indexOf(id) + 1) % order.length]
  el('sceneNote').innerHTML =
    views
      .map(([key, label]) => '<button data-angle="' + key + '" aria-pressed="false">' + label + '</button>')
      .join('') +
    '<button data-part="' +
    next +
    '" title="查看' +
    partInfo[next][0] +
    '">下一件 →</button>'
}
function setView(mode) {
  if (result.trial) {
    mode = 'bench'
    if (playing) stopPlay(true)
  } else stopPlay()
  selectedPart = mode === 'chip' ? 'die' : ''
  scene.setView(mode)
  if (result.trial) scene.sample(playProgress)
  el('sceneNote').textContent = result.trial ? '缩尺模拟 · 不作实际接线依据' : sceneTip(mode)
  if (mode === 'chip') {
    el('sceneNote').innerHTML =
      lesson.id === 'chain'
        ? '<button data-press="-30">−30</button><button data-press="0">零压</button><button data-press="100">+100</button><button data-study="principle">电桥原理 →</button>'
        : '<button data-study="principle">电桥原理 →</button>　蓝 ↓ 降阻 · 红 ↑ 增阻'
    syncChipPresets()
    el('guide').scrollTop = 0
  }
  renderText()
}
function buildControls() {
  const p = params()
  el('controls').innerHTML = experiment()
    .controls(p)
    .map((c) => {
      if (c.action) return '<button class="extra" data-action="' + c.action + '">' + c.title + '</button>'
      if (c.options)
        return (
          '<div><span class="controlName">' +
          c.title +
          '</span><div class="seg" role="group" aria-label="' +
          c.title +
          '">' +
          c.options
            .map(
              (v, i) =>
                '<button aria-pressed="' +
                (p[c.key] === i) +
                '" data-key="' +
                c.key +
                '" data-opt="' +
                i +
                '">' +
                v +
                '</button>'
            )
            .join('') +
          '</div></div>'
        )
      return (
        '<div><div class="row"><label for="slider-' +
        c.key +
        '">' +
        c.title +
        '</label><output id="out-' +
        c.key +
        '">' +
        p[c.key] +
        ' ' +
        c.unit +
        '</output></div><input type="range" id="slider-' +
        c.key +
        '" data-key="' +
        c.key +
        '" data-unit="' +
        c.unit +
        '" min="' +
        c.min +
        '" max="' +
        c.max +
        '" step="' +
        c.step +
        '" value="' +
        p[c.key] +
        '"></div>'
      )
    })
    .join('')
  const zero = document.querySelector('[data-action=zero]')
  if (zero) zero.disabled = !p.vent
  if (el('slider-back') && p.rows[8]?.[1] != null) {
    el('slider-back').disabled = true
    el('out-back').textContent = '已手填，模拟停用'
  }
}
function refresh() {
  const p = params()
  const previous = result?.trial?.key
  result = experiment().calc(p)
  if (result.trial && result.trial.key !== previous) {
    mountRig()
    renderText()
  }
  el('readout').innerHTML = result.values
    .map(([k, v]) => '<div><small>' + esc(k) + '</small><b>' + esc(v) + '</b></div>')
    .join('')
  el('hint').classList.toggle('warn', !!result.warn)
  el('hint').textContent = result.hint
  graphLayout(result.graph)
  scene.update(p, result)
  if (result.trial && playProgress > 0) scene.sample(playProgress)
  el('play').disabled = !!result.graph.empty
  if (!result.trial) el('summary').textContent = lesson.aim
  syncChipPresets()
}
function syncChipPresets() {
  for (const b of $$('#sceneNote [data-press]')) {
    b.title = '设为静压 ' + b.dataset.press + ' mmHg'
    b.setAttribute('aria-pressed', Boolean(params().steady) && Number(b.dataset.press) === params().pressure)
  }
}
el('controls').oninput = (e) => {
  const s = e.target
  if (s.type !== 'range') return
  if (result.trial) {
    if (playing) stopPlay(true)
  } else stopPlay()
  const key = s.dataset.key,
    p = params()
  p[key] = Number(s.value)
  if (key === 'fn' || key === 'd') {
    p.preset = -1
    $$('[data-key="preset"]').forEach((b) => b.setAttribute('aria-pressed', 'false'))
  }
  el('out-' + key).textContent = p[key] + ' ' + s.dataset.unit
  refresh()
  persistStudy()
}
el('controls').onclick = (e) => {
  const b = e.target.closest('button')
  if (!b) return
  if (!result.trial || ['target', 'boundary', 'warning', 'port'].includes(b.dataset.key)) stopPlay()
  else if (playing) stopPlay(true)
  const p = params()
  if (b.dataset.action === 'table') return pointTable()
  if (b.dataset.action === 'bridge') return bridgeDialog()
  if (b.dataset.action === 'formula') return formula()
  if (b.dataset.action === 'zero' && p.vent) {
    p.zero = p.offset
    p.done = true
  }
  if (b.dataset.opt !== undefined) {
    const key = b.dataset.key
    p[key] = Number(b.dataset.opt)
    if (result.trial && ['target', 'isolation', 'boundary', 'port'].includes(key)) {
      history.replaceState(null, '', stationPermalink(result.trial, p))
    }
    if (key === 'steady' && !p.steady) p.pressure = Math.max(30, Math.min(260, p.pressure))
    if (key === 'preset') [p.fn, p.d] = presets[p.preset]
    if (key === 'event' && lesson.id === 'alarm') p.priority = p.event === 2 ? 2 : 1
  }
  buildControls()
  refresh()
  persistStudy()
}
let playProgress = 0
function stopPlay(pause = false) {
  const hadProgress = playing || playProgress > 0
  playing = false
  cancelAnimationFrame(frame)
  if (pause) {
    el('play').textContent = '▶ 继续'
    if (result?.trial) syncStation(result.trial, playProgress)
    return
  }
  if (hadProgress) scene.sample(-1)
  playProgress = 0
  playCursor(-1)
  el('play').textContent = '▶ 演示'
  if (result?.trial) syncStation(result.trial, 0)
  else el('summary').textContent = lesson.aim
  $$('#graph .steps span').forEach((s) => (s.style.outline = ''))
}
function play() {
  if (playing) {
    stopPlay(true)
    return
  }
  if (el('graphRead')) el('graphRead').hidden = true
  if (result.trial && playProgress >= 1) playProgress = 0
  playing = true
  el('play').textContent = 'Ⅱ 暂停'
  let last = performance.now(),
    lastIndex = -1,
    lastFrame = -Infinity
  const duration = result.trial ? (result.trial.repetitions === 5 ? 15000 : 10500) : 7500
  function tick(t) {
    if (!playing) return
    playProgress = Math.min(1, playProgress + ((t - last) * Number(el('speed').value)) / duration)
    const progress = playProgress
    last = t
    const g = result.graph
    if ((g.xUnit === 's' || g.timeline || lesson.id === 'step') && t - lastFrame >= 50) {
      scene.sample(progress)
      lastFrame = t
    }
    if (g.trial) {
      if (t - lastFrame >= 50 || progress >= 1) {
        scene.sample(progress)
        syncStation(g.trial, progress)
        lastFrame = t
      }
    } else if (g.steps) {
      const index = Math.min(g.steps.length - 1, Math.floor(progress * g.steps.length))
      $$('#graph .steps span').forEach((s, i) => (s.style.outline = i === index ? '2px solid #1676dc' : ''))
      el('summary').textContent = index + 1 + ' / ' + g.steps.length + '　' + g.steps[index]
    } else if (g.timeline) {
      const at = progress * (Math.max(g.timeline[2], g.timeline[0] + g.timeline[1]) + 1)
      el('summary').textContent =
        num(at) +
        ' s · ' +
        (at < g.timeline[0]
          ? '等待报警状态成立'
          : at < g.timeline[0] + g.timeline[1]
            ? '报警信号产生延迟'
            : '报警信号已产生')
    } else if (['accuracy', 'system'].includes(lesson.id)) {
      const index = Math.min(g.span, Math.floor(progress * (g.span + 1)))
      if (index !== lastIndex) {
        params().point = index + 1
        buildControls()
        refresh()
        lastIndex = index
      }
      el('summary').textContent = '正在读取第 ' + (index + 1) + ' 点 · ' + result.values[0][1]
    } else {
      playCursor(progress)
      if (el('graph').labels) el('summary').textContent = el('graph').labels(progress)
    }
    if (progress < 1) frame = requestAnimationFrame(tick)
    else if (g.trial) {
      playing = false
      el('play').textContent = '↻ 重播'
      syncStation(g.trial, 1)
    } else stopPlay()
  }
  frame = requestAnimationFrame(tick)
}
el('play').onclick = play
el('trialToggle').onclick = play
el('trialBar').onclick = (e) => {
  const b = e.target.closest('[data-station]')
  if (!b) return
  stopPlay()
  openStation(lesson.id, b.dataset.station)
  history.replaceState(null, '', stationPermalink(experiment().calc(params()).trial, params()))
  mountLesson()
  persistStudy()
}
el('graph').addEventListener('input', (e) => {
  if (e.target.id === 'stationScrub') seekStation(Number(e.target.value) / 1000)
})
el('graph').addEventListener('click', (e) => {
  const b = e.target.closest('[data-phase]')
  if (b && result.trial) seekStation(stationStep(result.trial, Number(b.dataset.phase)))
})
el('catalog').onclick = () => {
  el('workspace').classList.toggle(innerWidth <= 1050 ? 'open' : 'closed')
  persistStudy()
}
el('speed').onchange = persistStudy
el('brand').onclick = () => route('lab')
el('reset').onclick = () => {
  stopPlay()
  function reset() {
    settings[lesson.id] = structuredClone(experiment().init)
    if (result.trial) {
      openStation(lesson.id, result.trial.route)
      history.replaceState(null, '', stationPermalink(result.trial, params()))
    }
    mountLesson()
    persistStudy()
  }
  if (lesson.id === 'accuracy' && Object.keys(params().rows).length) {
    modal(
      '重置本课练习',
      '<p>此操作会清除 15 点表格中的手填数值。可先导出当前练习。</p><div class="links"><button id="backupPoints">导出 CSV</button><button id="discardPoints">确认重置</button></div>'
    )
    el('backupPoints').onclick = () => sensorCSV(params())
    el('discardPoints').onclick = () => {
      closeModal()
      reset()
    }
  } else reset()
}
el('next').onclick = () => {
  const l = lessons[lessons.indexOf(lesson) + 1]
  l ? route('lab', l.id) : route('quiz')
}
el('jump').onclick = () => {
  ruleFilter = '关联本课'
  route('rules')
}
el('progress').onclick = () => route('quiz')
el('record').onclick = () => {
  stopPlay()
  recordDialog()
}
el('caseBtn').onclick = () => {
  stopPlay()
  quickQuiz()
}
el('investigate').onclick = () => showCase()
el('modelGuide').onclick = () => selectPart(result.trial ? scene.parts()[0] : 'source')
el('help').onclick = () => {
  stopPlay()
  helpDialog()
}
el('smaller').onclick = () => scene.scale(0.84)
el('larger').onclick = () => scene.scale(1.2)
el('overhead').onclick = () => scene.top()
el('home').onclick = () => setView(scene.mode())
el('labels').onclick = () => {
  el('labels').setAttribute('aria-pressed', scene.labels())
  persistStudy()
}
el('expand').onclick = () => {
  const full = el('stage').classList.toggle('full')
  el('expand').setAttribute('aria-label', full ? '还原场景' : '放大场景')
  el('expand').title = full ? '还原场景' : '放大场景'
}
document.addEventListener('keydown', (e) => {
  if (el('dialog').open) return
  if (e.key === 'Escape') {
    el('stage').classList.remove('full')
    el('workspace').classList.remove('open')
  }
  if (e.key === '/' && !e.target.matches('input,textarea,select')) {
    e.preventDefault()
    route('search')
  }
})
$$('#depth button').forEach(
  (b, i) =>
    (b.onclick = () => {
      level = i
      renderText()
      saveStudy()
    })
)
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!e.target.closest('#menu,#catalog')) el('workspace').classList.remove('open')
  if (!b) return
  const d = b.dataset
  if (d.tab) route(d.tab)
  if (d.lab) route('lab', d.lab)
  if (d.view) setView(d.view)
  if (d.design) {
    stopPlay()
    design = d.design
    if (el('dialog').open) closeModal()
    const focus = design === 'gel' ? 'section' : 'split'
    history.replaceState(null, '', '#lab/' + lesson.id + '/' + focus)
    mountLesson()
    setView('explode')
    persistStudy()
  }
  if (d.study === 'survey' && result?.trial && b.closest('#trialBar')) {
    const topic = {
      leadTest: 'cable',
      sensorTest: 'defib',
      exception: 'defib',
      recovery: 'defib',
      bubble: 'defib'
    }
    studyDialog('survey', topic[result.trial.key] || (lesson.id === 'emc' ? 'emc' : 'leak'))
    return
  }
  if (d.study)
    studyDialog(
      d.study === 'bridge'
        ? lesson.id === 'bridge' || lesson.id === 'offset'
          ? 'meters'
          : 'principle'
        : d.study
    )
  if (d.press !== undefined && lesson.id === 'chain') {
    stopPlay()
    Object.assign(params(), { steady: 1, pressure: Number(d.press) })
    buildControls()
    refresh()
    persistStudy()
  }
  if (d.part) selectPart(d.part)
  if (d.doc) {
    stopPlay()
    openDoc(d.doc, Number(d.page) || 1)
  }
  if (d.angle) {
    scene.angle(d.angle)
    $$('#sceneNote [data-angle]').forEach((item) => item.setAttribute('aria-pressed', item === b))
  }
  if (d.case !== undefined) showCase(Number(d.case))
  if (d.pairLesson) {
    stopPlay()
    pairReader(result?.trial ? stationRefs(result.trial) : lesson.refs)
  }
  if (d.pairRule !== undefined) pairReader(comparisons[Number(d.pairRule)].cells)
})
new ResizeObserver(() => {
  if (currentTab === 'lab' && result) graphLayout(result.graph)
}).observe(el('graph'))
window.addEventListener('hashchange', showPage)
showPage()
