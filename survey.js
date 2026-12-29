/* The checklist stores only topic ids. No measurements or project identifiers. */
const surveyStorage = 'ibp-atlas-read-topics-v1'
function loadSurvey() {
  try {
    const keys = JSON.parse(localStorage.getItem(surveyStorage) || '[]')
    return new Set(surveyItems.filter((i) => keys.includes(i.key)).map((i) => i.key))
  } catch {
    return new Set()
  }
}
const surveyed = loadSurvey()
const surveyName = (item) =>
  !item.old ? '新版新增' : !item.now ? '旧版回看' : item.sheet ? '专项记录' : '总览项目'
function exportSurvey() {
  const rows = surveyItems.map((v, i) => [
    i + 1,
    v.group,
    v.title,
    surveyName(v),
    v.old || '无',
    v.now || '已删除原要求',
    v.method,
    v.measure,
    v.fields.split('|').join('、'),
    v.review,
    lessons.find((l) => l.id === v.lab).title,
    v.before || '无',
    v.requirement,
    v.procedure,
    surveyed.has(v.key) ? '已读' : '待读'
  ])
  csvFile('IBP-0781-教学项目与记录字段', [
    [
      '序号',
      '类别',
      '学习主题',
      '来源',
      '2010 版条号',
      '2025 版条号',
      '方法或依据',
      '观察内容',
      '记录字段（教学用）',
      '复核要点',
      '关联课程',
      '旧版 PDF 页',
      '新版要求或前言 PDF 页',
      '新版方法或前言 PDF 页',
      '学习状态'
    ],
    ...rows
  ])
}
function mountSurvey(host, focus) {
  let selected =
    surveyItems.find((v) => v.key === (focus || benchState.lastTopic)) ||
    surveyItems.find((v) => v.lab === lesson.id) ||
    surveyItems[0]
  const categories = [...new Set(surveyItems.map((v) => v.group))]
  let visible = []
  const counts = {
    all: surveyItems.length,
    current: surveyItems.filter((v) => v.now).length,
    old: surveyItems.filter((v) => !v.now).length
  }
  const root = document.createElement('div')
  root.className = 'survey'
  host.appendChild(root)
  root.innerHTML = `<div class="surveyIntro"><div><h3>每一项要测什么？</h3><p>按历史记录的 19 个总览项目展开，另列 5 个说明书实测专题和新版 EMC。共 ${counts.all} 张教学卡，含 ${counts.old} 张旧版回看。</p></div>
   <button id="surveyExport">导出字段清单 ↓</button></div>
  <div class="surveyFilter"><input id="surveyQuery" aria-label="检索记录项目" type="search" placeholder="查项目、条号或测点，如 Vx">
   <select id="surveyFilter" aria-label="版本和学习状态">
    <option value="all">全部 ${counts.all} 项</option><option value="current">2025 相关 ${counts.current} 项</option><option value="old">旧版回看 ${counts.old} 项</option>
    <option value="sheets">有专项记录</option><option value="unread">仅看未读</option>
    ${categories.map((g, i) => `<option value="${i}">${g}</option>`).join('')}
   </select><span id="surveyCount"></span></div>
  <div class="surveyGrid"><div role="navigation" id="surveyList" aria-label="记录项目"></div>
  <select aria-label="选择项目" id="surveyMobile"></select><section id="surveyDetail" class="benchCard"></section></div>
  <details class="surveyContext"><summary>清单怎样分组？还有哪些信息每次都要记？</summary>
   <p>历史记录有基本信息、总览、12 张专项表和仪器登记，共 15 张表。三类漂移和温度变化合用一张表。安装与灵敏度等项目可与其他专项表共用读数。卡片按讲解内容拆分，数量不代表法定检验项数。</p>
   <p>每组记录另附样品和配件标识、依据及版本、日期、环境、仪器和校准有效性、预热、实际接线、原始数据与单位、证据位置和结论依据。适用性、资料核查与实测应分别注明。这里只练习记录方法，已读标记与检验结论无关。</p>
   <p>YY 0781—2010 前言说明修改采用 ANSI/AAMI BP22:1994。ANSI 提供 R2016 目录，范围含血压传感器及电缆。这里没有引用 BP22 付费全文，也不假定其与 2025 版条文完全对应。</p>
   <div class="studySources">${cite(['old', 3, '前言'])}${cite(['s', 5, '主要变化'])}${cite(['s', 12, '一般条件'])}${linkTo(referenceLinks.bp22, 'ANSI / AAMI BP22 目录')}</div>
  </details>`
  const list = el('surveyList'),
    detail = el('surveyDetail'),
    mobile = el('surveyMobile')
  const index = (v) => pad2(surveyItems.indexOf(v) + 1)
  function showCard(keepFocus = false) {
    const v = selected
    const count = el('surveyCount')
    count.textContent = '匹配 ' + visible.length + ' 项 · 已读 ' + surveyed.size + ' / ' + counts.all
    const nav = visible
      .map(
        (x) =>
          `<button data-topic="${x.key}" aria-current="${x === v ? 'true' : 'false'}"><small>${index(x)}</small>${x.title}${surveyed.has(x.key) ? '<i>✓</i>' : ''}</button>`
      )
      .join('')
    list.innerHTML = nav
    mobile.innerHTML = visible
      .map(
        (x) =>
          `<option value="${x.key}" ${x === v ? 'selected' : ''}>${index(x)}　${x.title}${surveyed.has(x.key) ? ' ✓' : ''}</option>`
      )
      .join('')
    mobile.disabled = !v
    if (!v) {
      detail.innerHTML =
        '<h3>没有匹配的项目</h3><p>试试其他关键词，或切回全部项目。</p><button data-survey="clear">查看全部</button>'
      return
    }
    benchState.lastTopic = v.key
    const navItem = list.querySelector('[aria-current="true"]')
    if (
      navItem.offsetTop < list.scrollTop ||
      navItem.offsetTop + navItem.offsetHeight > list.scrollTop + list.clientHeight
    )
      list.scrollTop = Math.max(0, navItem.offsetTop - list.clientHeight * 0.4)
    if (keepFocus) navItem.focus({ preventScroll: true })
    const n = visible.indexOf(v)
    const related = lessons.find((l) => l.id === v.lab)
    const practicePath = {
      isolation: 'safety/leakage/single',
      leak: 'safety/leakage/single',
      defib: 'safety/defib/sensor',
      cable: 'safety/defib/cable',
      emc: 'emc/esu'
    }
    const refs = []
    if (v.before) refs.push(['old', v.before, '旧版依据'])
    if (v.now) refs.push(['s', v.requirement, '要求'])
    refs.push(['s', v.procedure, v.now ? '试验方法' : '主要变化'])
    if (v.key === 'step') refs.push(['s', 16, '方法 B'])
    if (['zin', 'zout', 'symmetry', 'offset', 'accuracy', 'step'].includes(v.key))
      refs.push(['s', 14, '图 3'])
    if (v.key === 'manual') refs.push(['s', 10, '声明续页'])
    if (['leak', 'isolation'].includes(v.key)) refs.push(['s', 19, '图 6'])
    const target = v.tool.split(':')[0]
    const checked = surveyed.has(v.key)
    detail.innerHTML = `<div class="surveyHeading"><span>${index(v)} / ${counts.all}　${v.group}</span><span class="formKind">${surveyName(v)}${v.sheet ? ' ' + pad2(v.sheet) : ''}</span></div>
    <h3>${v.title}</h3>
    <div class="clauseMap"><div>2010 版<b>${v.old || '无此独立项目'}</b></div><div>2025 版<b>${v.now || '删除原要求'}</b></div><div>新版依据<b>${v.method}</b></div></div>
    <h4>观察或核对什么</h4><p>${v.measure}</p><h4>记录字段</h4>
    <ul class="fieldTags">${v.fields
      .split('|')
      .map((f) => `<li>${f}</li>`)
      .join('')}</ul>
    <h4>如何复核</h4><p>${v.review}</p>
    <div class="studySources">${refs.map(cite).join('')}</div>
    <div class="surveyJumps">${target ? `<button class="primary" data-survey="exercise">${studySections[target]} →</button>` : ''}
    ${navButton(practicePath[v.key] || v.lab, related.title)}</div>
    <div class="surveyMove"><button data-survey="prev" ${n === 0 ? 'disabled' : ''}>← 上一项</button>
    <button data-survey="read" aria-pressed="${checked}">${checked ? '✓ 已读' : '标为已读'}</button>
    <button data-survey="next" ${n === visible.length - 1 ? 'disabled' : ''}>下一项 →</button></div>`
  }
  function applyFilter() {
    const words = el('surveyQuery').value.split(/\s+/).filter(Boolean).map(normalized)
    const f = el('surveyFilter').value
    visible = surveyItems.filter((v) => {
      if (
        (f === 'current' && !v.now) ||
        (f === 'old' && v.now) ||
        (f === 'unread' && surveyed.has(v.key)) ||
        (f === 'sheets' && !v.sheet)
      )
        return false
      if (categories[f] && categories[f] !== v.group) return false
      const haystack = normalized(
        [v.title, v.group, v.old, v.now, v.method, v.measure, v.fields, v.review].join(' ')
      )
      return words.every((w) => haystack.includes(w))
    })
    if (!visible.includes(selected)) selected = visible[0]
    showCard()
  }
  el('surveyQuery').oninput = applyFilter
  el('surveyFilter').onchange = applyFilter
  el('surveyExport').onclick = exportSurvey
  mobile.onchange = () => {
    selected = visible.find((i) => i.key === mobile.value)
    showCard()
  }
  root.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    const { survey: act, topic } = b.dataset
    if (!act && !topic) return
    if (act === 'clear') {
      el('surveyQuery').value = ''
      el('surveyFilter').value = 'all'
      applyFilter()
      return
    }
    if (topic) selected = visible.find((t) => t.key === topic)
    if (act === 'prev') selected = visible[visible.indexOf(selected) - 1]
    if (act === 'next') selected = visible[visible.indexOf(selected) + 1]
    if (act === 'read') {
      if (surveyed.has(selected.key)) surveyed.delete(selected.key)
      else surveyed.add(selected.key)
      try {
        localStorage.setItem(surveyStorage, JSON.stringify([...surveyed]))
      } catch {}
      if (el('surveyFilter').value === 'unread') {
        applyFilter()
        return
      }
    }
    if (act === 'exercise') {
      const [tab, task] = selected.tool.split(':')
      if (tab === 'meters')
        Object.assign(benchState.test, BridgeCircuit.preset(Number(task)), {
          tip: 'red',
          readings: {},
          feedback: ''
        })
      studyDialog(tab)
      return
    }
    showCard(!!topic)
    if (act === 'next' || act === 'prev') el('dialogBody').scrollTop = 0
    if (act === 'read') detail.querySelector('[data-survey="read"]').focus({ preventScroll: true })
  }
  applyFilter()
}
