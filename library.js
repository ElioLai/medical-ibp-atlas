const folder = '有创压 Atlas 本机资料/原页/'
const docURLs = {
  tube: 'https://std.samr.gov.cn/hb/search/stdHBDetailedCNF?id=8B1827F1F775BB19E05397BE0A0AB44A',
  s: 'https://std.samr.gov.cn/hb/search/stdHBDetailed?id=41516D3BB21E1C3AE06397BE0A0A3FB7',
  m: 'https://std.samr.gov.cn/hb/search/stdHBDetailed?id=D7B65558A87195E0E05397BE0A0AEA40',
  old: 'https://std.samr.gov.cn/hb/search/stdHBDetailed?id=8B1827F1A47EBB19E05397BE0A0AB44A',
  i11: 'https://webstore.iec.ch/en/publication/2650',
  i24: 'https://webstore.iec.ch/en/publication/68609'
}
const original = (path, page) =>
  path.split('/').map(encodeURIComponent).join('/') + (page ? '#page=' + page : '')
const shot = (k, n) => folder + k + '/' + n + '.webp'
function cite([k, n, desc]) {
  const name = collection[k] || local?.docs[k]?.title || k
  const isPdf = !['jig', 'note', 'step', 'sheet', 'csv'].includes(k)
  if (!local && !isPdf) return ''
  return (
    '<button class="cite" data-doc="' +
    k +
    '" data-page="' +
    n +
    '" title="' +
    esc(name) +
    '">' +
    esc(name) +
    (desc ? ' · ' + esc(desc) : '') +
    (isPdf ? ' · P' + n : '') +
    '</button>'
  )
}
const linkTo = (url, title) =>
  '<a target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">' + esc(title) + ' ↗</a>'
const navButton = (id, txt = '进入实验') =>
  '<button class="go" data-lab="' + id + '">' + esc(txt) + ' →</button>'
function pageTitle(title, text) {
  return (
    '<div class="pageIntro"><div><h1>' +
    title +
    '</h1><p>' +
    text +
    '</p></div>' +
    navButton(lesson.id, '返回实验') +
    '</div>'
  )
}
let readerPage = 1,
  readerKey = '',
  readerZoom = 1,
  readerMode = 'image'
function openDoc(key, n, keep = false) {
  const doc = local?.docs[key]
  if (!doc) {
    modal(
      collection[key] || '资料定位',
      '<p>对应 PDF 文件第 ' +
        n +
        ' 页。文件页码可能与正文页码不同，请在所用版本中核对条款。</p><p>' +
        (docURLs[key] ? linkTo(docURLs[key], '查看官方目录') : '') +
        '</p>'
    )
    return
  }
  const pdf = doc.ext === 'pdf'
  readerPage = Math.min(Math.max(1, Math.round(n) || 1), doc.pages.length)
  readerKey = key
  if (!keep) {
    readerZoom = 1
    readerMode = doc.images ? 'image' : 'text'
  }
  const ocr = doc.ocr.includes(readerPage) || ['m', 'old'].includes(key)
  const bar =
    '<div class="readerBar">' +
    (pdf
      ? '<button id="prevPage" ' +
        (readerPage === 1 ? 'disabled' : '') +
        '>‹ 上页</button><label>PDF <input id="pageN" aria-label="PDF 页码" type="number" min="1" max="' +
        doc.pages.length +
        '" value="' +
        readerPage +
        '"> / ' +
        doc.pages.length +
        '</label><button id="nextPage" ' +
        (readerPage === doc.pages.length ? 'disabled' : '') +
        '>下页 ›</button>'
      : '') +
    (doc.images
      ? '<button id="minusZoom" aria-label="缩小页面">−</button><button id="plusZoom" aria-label="放大页面">+</button>'
      : '') +
    (doc.preview
      ? '<button id="textMode">' + (readerMode === 'image' ? '查看文字' : '看原页') + '</button>'
      : '') +
    linkTo(original(doc.path, pdf ? readerPage : null), '打开原件') +
    '</div>'
  const content =
    doc.preview && readerMode === 'image'
      ? '<img alt="' + esc(doc.title) + ' PDF 第 ' + readerPage + ' 页" src="' + shot(key, readerPage) + '">'
      : '<div class="extracted">' +
        highlight(doc.pages[readerPage - 1] || '本页无可检索文字，请查看原页。', searchState.q) +
        '</div>' +
        (!pdf
          ? Array.from(
              { length: doc.images },
              (_, i) => '<img alt="文档内嵌图 ' + (i + 1) + '" src="' + shot(key, i + 1) + '">'
            ).join('')
          : '')
  const note = pdf
    ? ocr
      ? '本页文字含识别结果，公式、正负号与条号请核对原图。'
      : '页码按 PDF 文件计数，可能与正文印刷页码不同。'
    : '本机材料 · 保留原文语境，不能代替适用标准。'
  modal(
    doc.title,
    bar +
      '<div class="readerInfo">' +
      note +
      (docURLs[key] ? linkTo(docURLs[key], '官方目录') : '') +
      '</div><div class="viewer">' +
      content +
      '</div>',
    'reader'
  )
  const goTo = (n) => openDoc(key, n, true)
  if (pdf) {
    el('prevPage').onclick = () => goTo(readerPage - 1)
    el('nextPage').onclick = () => goTo(readerPage + 1)
    el('pageN').onchange = (e) => goTo(Number(e.target.value))
  }
  if (doc.preview)
    el('textMode').onclick = () => {
      readerMode = readerMode === 'image' ? 'text' : 'image'
      goTo(readerPage)
    }
  if (doc.images) {
    const fit = () => {
      $$('.viewer img').forEach((img) => {
        img.style.width = readerZoom * 100 + '%'
        img.style.maxWidth = readerZoom * 900 + 'px'
      })
      const t = document.querySelector('.extracted')
      if (t) t.style.fontSize = readerZoom * 15 + 'px'
    }
    el('minusZoom').onclick = () => {
      readerZoom = Math.max(0.6, readerZoom - 0.2)
      fit()
    }
    el('plusZoom').onclick = () => {
      readerZoom = Math.min(3, readerZoom + 0.25)
      fit()
    }
    fit()
  }
}
document.addEventListener('keydown', (e) => {
  if (!el('dialog').open || e.target.matches('input,textarea,select')) return
  if (el('dialog').classList.contains('reader')) {
    if (e.key === 'ArrowLeft') el('prevPage')?.click()
    if (e.key === 'ArrowRight') el('nextPage')?.click()
  }
})
const searchState = { q: '', doc: 'all', group: 'all', shown: 35 }
let entries
function normalized(s) {
  return String(s)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s\u00ad\u200b\u3000]/g, '')
    .replace(/[‐‑‒–—−]/g, '-')
    .replace(/。/g, '.')
    .replace(/μ/g, 'µ')
}
function highlight(raw, q, short = false) {
  if (!q.trim()) return esc(short ? raw.slice(0, 150) : raw)
  const marks = []
  const text = normalized(raw)
  for (const token of q.trim().split(/\s+/)) {
    const term = normalized(token)
    let idx = text.indexOf(term)
    while (idx >= 0 && marks.length < 80 && term.length) {
      marks.push([idx, idx + term.length])
      idx = text.indexOf(term, idx + term.length)
    }
  }
  const offsets = []
  for (let i = 0; i < raw.length; i++) {
    for (let j = 0; j < normalized(raw[i]).length; j++) offsets.push(i)
  }
  offsets.push(raw.length)
  marks.sort((a, b) => a[0] - b[0])
  const first = offsets[marks[0]?.[0]] || 0
  const from = short ? Math.max(0, first - 55) : 0,
    to = short ? Math.min(raw.length, Math.max(first + 136, from + 180)) : raw.length
  let html = from ? '…' : '',
    at = from
  for (const [start, end] of marks) {
    const a = offsets[start],
      b = Math.min(offsets[end] || to, to)
    if (a < at || a >= to) continue
    html += esc(raw.slice(at, a)) + '<mark>' + esc(raw.slice(a, b)) + '</mark>'
    at = b
  }
  return html + esc(raw.slice(at, to)) + (to < raw.length ? '…' : '')
}
function searchEntries() {
  if (entries) return entries
  entries = []
  function add(k, n, title, group, text, lab, extra = '') {
    entries.push({
      k,
      n,
      title,
      group,
      text,
      lab,
      index: normalized([title, text, extra].join(' ')),
      body: normalized(text)
    })
  }
  for (const l of lessons) add(l.id, 0, l.title + ' · ' + l.en, '课程', l.levels.join(' '), l.id, l.aim)
  const terms = {
    source: 'pressure reference',
    valve: 'stopcock',
    dome: 'dome diaphragm',
    pad: 'pressure transducer sensing element',
    cable: 'transducer cable',
    monitor: 'patient monitor',
    scope: 'oscilloscope',
    jig: 'bridge test fixture'
  }
  for (const [id, [title, description]] of Object.entries(partInfo)) {
    const lab = id === 'scope' ? 'step' : id === 'jig' ? 'bridge' : 'chain'
    add('model-' + id, 0, title + ' · ' + terms[id], '三维模型', description, lab + '/' + id)
  }
  for (const [i, c] of investigations.entries())
    add('cases', i + 1, c.title, '故障推演', c.scene + ' ' + c.why)
  for (const row of comparisons)
    for (const [k, n, clause, body] of row.cells)
      add(k, n, row.title + ' · ' + collection[k] + ' ' + clause, '导读', body, null, row.tags || '')
  if (local) {
    for (const [k, doc] of Object.entries(local.docs)) {
      doc.pages.forEach((s, i) => {
        const tags =
          maps[k]
            ?.filter((r) => i + 1 >= r[1] && i + 1 <= r[2])
            .map((r) => r[0] + ' ' + r[3])
            .join(' ') || ''
        add(k, i + 1, doc.title, doc.group, s, null, tags)
      })
    }
  }
  return entries
}
function searchPage() {
  const all = searchEntries()
  const docs = local ? Object.entries(local.docs) : []
  const total = docs.reduce((n, [, d]) => n + (d.ext === 'pdf' ? d.pages.length : 0), 0)
  const root = el('reference')
  root.innerHTML =
    pageTitle(
      '资料检索',
      local
        ? docs.length + ' 份本机资料 · ' + total + ' 页 PDF。检索在本机完成。'
        : '可搜索实验、三维模型、案例与规则导读。条文原件请查阅授权版本。'
    ) +
    '<div class="searchLine"><input id="query" placeholder="搜索条号、中文或英文，如 201.12.1.101.3" aria-label="检索词" type="search" autocomplete="off">' +
    '<select id="sourceGroup" aria-label="类型"><option value="all">所有类型</option>' +
    Array.from(new Set(all.map((r) => r.group)))
      .map((g) => '<option>' + g + '</option>')
      .join('') +
    '</select>' +
    (local
      ? '<select id="sourceDoc" aria-label="限定资料"><option value="all">全部资料</option>' +
        docs.map(([k, d]) => '<option value="' + k + '">' + esc(d.title) + '</option>').join('') +
        '</select>'
      : '') +
    '</div>' +
    '<div class="suggest"><span>试试</span>' +
    ['频率响应', '5.3.2.4', '传感器 对称', '导管断开', 'pressure transducer', 'step response', 'S3', 'F15']
      .map((s) => '<button>' + s + '</button>')
      .join('') +
    '</div>' +
    '<div class="row"><h2 id="hitCount"></h2><button id="clearSearch">清除筛选</button></div><div id="hits"></div>'
  el('query').value = searchState.q
  el('sourceGroup').value = searchState.group
  if (local) el('sourceDoc').value = searchState.doc
  function find() {
    const q = searchState.q.trim()
    const terms = q.split(/\s+/).map(normalized).filter(Boolean)
    const results = all.filter(
      (e) =>
        (searchState.group === 'all' || searchState.group === e.group) &&
        (searchState.doc === 'all' || (e.k === searchState.doc && e.group !== '导读')) &&
        terms.every((t) => e.index.includes(t))
    )
    if (
      !q &&
      searchState.doc === 'all' &&
      local &&
      (searchState.group === 'all' || docs.some(([, d]) => d.group === searchState.group))
    ) {
      const display = docs.filter(([, d]) => searchState.group === 'all' || searchState.group === d.group)
      el('hitCount').textContent = '本机书架 · ' + display.length + ' 份'
      el('hits').innerHTML =
        '<div class="shelf">' +
        display
          .map(
            ([k, d]) =>
              '<article>' +
              (d.images
                ? '<button class="cover" data-doc="' +
                  k +
                  '" aria-label="打开' +
                  esc(d.title) +
                  '"><img loading="lazy" src="' +
                  shot(k, 1) +
                  '" alt=""></button>'
                : '') +
              '<span class="tag">' +
              d.group +
              '</span><h3>' +
              esc(d.title) +
              '</h3><p>' +
              d.ext.toUpperCase() +
              (d.ext === 'pdf' ? ' · ' + d.pages.length + ' 页' : '') +
              (d.ocr.length || ['m', 'old'].includes(k) ? ' · 含 OCR' : '') +
              '</p><div class="links"><button data-doc="' +
              k +
              '">打开</button><button data-filter="' +
              k +
              '">在此检索</button></div></article>'
          )
          .join('') +
        '</div>'
      el('hits')
        .querySelectorAll('[data-filter]')
        .forEach(
          (b) =>
            (b.onclick = () => {
              searchState.doc = b.dataset.filter
              el('sourceDoc').value = searchState.doc
              find()
              el('query').focus()
            })
        )
      return
    }
    if (q) {
      function rank(entry) {
        const title = normalized(entry.title)
        if (title.split('·').some((part) => part === normalized(q))) return 3
        if (terms.every((term) => title.includes(term))) return 2
        return Number(terms.every((term) => entry.body.includes(term)))
      }
      results.sort((a, b) => rank(b) - rank(a))
    }
    el('hitCount').textContent = '找到 ' + results.length + ' 条结果'
    el('hits').innerHTML =
      results
        .slice(0, searchState.shown)
        .map((e) => {
          const doc = local?.docs[e.k]
          const where =
            e.group === '三维模型'
              ? '查看部件'
              : e.group === '课程'
                ? '实验讲解'
                : e.k === 'cases'
                  ? '案例 ' + e.n
                  : doc && doc.ext !== 'pdf'
                    ? doc.ext.toUpperCase()
                    : 'PDF 第 ' + e.n + ' 页'
          const marker =
            e.group !== '导读' && (doc?.ocr.includes(e.n) || ['m', 'old'].includes(e.k)) ? ' · OCR' : ''
          const action = e.lab
            ? 'data-lab="' + e.lab + '"'
            : e.k === 'cases'
              ? 'data-case="' + (e.n - 1) + '"'
              : 'data-doc="' + e.k + '" data-page="' + e.n + '"'
          return (
            '<article class="hit"><div class="row"><button ' +
            action +
            '>' +
            esc(e.title) +
            '</button><small>' +
            e.group +
            ' · ' +
            where +
            marker +
            '</small></div><p>' +
            highlight(e.text || '本页暂无可提取文字，可打开原页核对。', q, true) +
            '</p></article>'
          )
        })
        .join('') +
      (results.length > searchState.shown ? '<button id="moreHits">显示更多</button>' : '') +
      (results.length
        ? ''
        : '<div class="empty">没有匹配内容。可缩短关键词、移除资料筛选，或用英文术语再查。扫描图和公式不一定能完整检出。</div>')
    if (el('moreHits'))
      el('moreHits').onclick = () => {
        searchState.shown += 45
        find()
      }
  }
  el('query').oninput = (e) => {
    searchState.q = e.target.value
    searchState.shown = 35
    find()
  }
  el('sourceGroup').onchange = (e) => {
    searchState.group = e.target.value
    searchState.doc = 'all'
    if (local) el('sourceDoc').value = 'all'
    find()
  }
  if (local)
    el('sourceDoc').onchange = (e) => {
      searchState.doc = e.target.value
      searchState.group = 'all'
      el('sourceGroup').value = 'all'
      find()
    }
  el('clearSearch').onclick = () => {
    Object.assign(searchState, { q: '', doc: 'all', group: 'all', shown: 35 })
    searchPage()
  }
  $$('.suggest button').forEach(
    (b) =>
      (b.onclick = () => {
        el('query').value = b.textContent
        el('query').dispatchEvent(new Event('input'))
      })
  )
  find()
  if (innerWidth > 800) el('query').focus()
}
