// The host injects this panel only into its own embedded lesson.
(() => {
  if (!document.querySelector('#brand svg') || typeof hasPendingPractice !== 'function') return false
  if (el('portableButton')) return true

  const version = '__VERSION__'
  const notices = __NOTICES__
  const pending = new Map()
  window.trackCsv = (url, saved) => pending.set(url.split('/').pop(), saved)
  window.finishCsv = (token, ok) => {
    if (!pending.has(token)) return
    if (ok) pending.get(token)?.()
    pending.delete(token)
    toast(ok ? '已保存 CSV' : '未保存 CSV，练习仍保留在当前窗口')
  }

  const style = document.createElement('style')
  style.textContent = `
    #portableButton {
      display:inline-flex; align-items:center; gap:6px; flex-shrink:0; padding:7px 10px;
      color:var(--blue); background:#f1f7ff; border:1px solid #d2e5ff;
      border-radius:8px; font-size:13px; font-weight:600; white-space:nowrap
    }
    #portableButton:hover { background:var(--tint); border-color:#98c3fa }
    #progress { white-space:nowrap }
    dialog.portable { width:min(550px, 94vw) }
    #portableCard { font-size:14px; line-height:1.7 }
    #portableCard .edition { display:flex; gap:13px; align-items:center; margin:0 0 17px }
    #portableCard .edition b { display:block; font-size:17px }
    #portableCard small { color:var(--muted); font-size:13px }
    #portableCard .share { background:#f1f7ff; border:1px solid #dbeaff; border-radius:12px; padding:16px }
    #portableCard .share p { margin:9px 0 0; color:#385672; font-size:13px; line-height:1.65 }
    #saveOfflineHtml { display:inline-flex; gap:8px; align-items:center; padding:9px 14px;
      border-radius:8px; font-weight:600; text-decoration:none }
    #saveOfflineHtml:hover { background:var(--deep) !important }
    #portableCard h3 { margin:18px 0 5px; font-size:15px }
    #portableCard ul { margin:0; padding-left:19px }
    #portableCard li { margin:5px 0 }
    #portableCard details { border-top:1px solid var(--line); padding-top:13px; margin-top:18px }
    #portableCard summary { cursor:pointer; font-weight:600; color:var(--blue) }
    #portableCard pre { white-space:pre-wrap; overflow-wrap:anywhere; font:12px/1.7 Consolas, monospace }
    @media(min-width:801px) and (max-width:1060px) {
      header { padding-inline:13px }
      header nav { gap:3px }
      header nav button { padding-inline:5px }
      #portableButton span { display:none }
      .tools { gap:9px }
    }
    @media(max-width:555px) {
      #brand span { display:none }
      .tools { gap:7px }
      #portableButton { padding:6px }
      #portableButton span { display:none }
    }
    @media(max-width:380px) { #progress { font-size:0; gap:0 } }
  `
  document.head.append(style)
  const arrow = `<svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor"
    stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <path d="M10 2v10m-4-4 4 4 4-4M3 12v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4"/></svg>`
  const button = document.createElement('button')
  button.id = 'portableButton'
  button.title = '离线版 · 另存网页与更新说明'
  button.setAttribute('aria-label', button.title)
  button.innerHTML = arrow + '<span>离线版</span>'
  el('progress').before(button)
  button.onclick = () => {
    if (playing) stopPlay(true)
    modal('离线版', `<div id="portableCard">
      <div class="edition"><div><b>IBP Atlas · 有创血压</b>
        <small id="offlineVersion">版本 ${version}　·　${lessons.length} 课</small></div></div>
      <div class="share">
        <a id="saveOfflineHtml" href="/IBP-Atlas.html" target="_blank" rel="noopener noreferrer" class="primary">${arrow}另存单文件网页</a>
        <p>发给同事后，用 Edge 或 Chrome 双击打开即可离线学习。副本只包含课程，不带你的进度、设置或手填记录。</p>
      </div>
      <h3>本机数据</h3>
      <p>课程进度、已读清单和实验设置会自动保留。手填读数和备注只在本次打开期间有效，需要留存时请先导出 CSV。网页版与独立窗口各自保存进度。</p>
      <h3>更新说明</h3>
      <ul>
        <li>本版支持独立窗口、另存网页、恢复实验设置和未导出练习提醒。两种传感器与十组安全及抗扰度试验台均可离线使用。</li>
        <li>升级时请先导出手填数据，关闭窗口后替换程序。同一 Windows 账户可继续学习。应用不会自动联网更新，只有主动打开外部参考链接时才需要网络。</li>
      </ul>
      <details><summary>许可与第三方声明</summary><pre></pre></details>
    </div>`, 'portable')
    document.querySelector('#portableCard .edition').prepend(document.querySelector('#brand svg').cloneNode(true))
    document.querySelector('#portableCard pre').textContent = notices
  }
  return true
})()
