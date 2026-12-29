/* The split reader always loads local page images. No PDF data is sent to a service. */
function pairReader(refs, initial = 0) {
  const unique = refs.filter(
    ([k, n], i) => local?.docs[k]?.preview && refs.findIndex(([u, v]) => k === u && v === n) === i
  )
  if (unique.length < 2) return
  const pdfs = Object.entries(local.docs).filter(([, doc]) => doc.preview)
  const orig = unique[initial] || unique[0]
  const pair = [orig, unique.find((v) => v !== orig)]
  modal(
    '原页对读',
    '<div class="pairOptions"><div class="links">' +
      unique
        .map(
          ([k, n, clause], i) =>
            '<button class="cite" data-pair="' +
            i +
            '">' +
            esc(collection[k]) +
            ' · P' +
            n +
            ' ' +
            esc(clause || '') +
            '</button>'
        )
        .join('') +
      '</div><small>点击上方条目替换右页。两侧可以独立翻页、放大；页码按 PDF 文件计数。</small></div><div class="pairGrid"><section id="pair0"></section><section id="pair1"></section></div>',
    'pairModal'
  )
  function build(side) {
    const [k, start] = pair[side]
    const doc = local.docs[k]
    let n = start,
      z = 1
    const box = el('pair' + side)
    box.innerHTML =
      '<select aria-label="对照资料 ' +
      (side + 1) +
      '">' +
      pdfs
        .map(
          ([v, d]) =>
            '<option value="' + v + '" ' + (v === k ? 'selected' : '') + '>' + esc(d.title) + '</option>'
        )
        .join('') +
      '</select>' +
      '<div class="pairControls"><button data-dir="-1" aria-label="上一页">‹</button><input type="number" min="1" max="' +
      doc.pages.length +
      '" aria-label="对照页码 ' +
      (side + 1) +
      '"><small>/ ' +
      doc.pages.length +
      '</small><button data-dir="1" aria-label="下一页">›</button><button data-z="-1">−</button><button data-z="1">+</button><a target="_blank" rel="noopener noreferrer">原件 ↗</a></div>' +
      '<div class="pairView"><img alt="原页对照"></div>'
    const input = box.querySelector('input'),
      img = box.querySelector('img')
    const update = () => {
      n = Math.max(1, Math.min(doc.pages.length, Math.round(n) || 1))
      input.value = n
      img.src = shot(k, n)
      img.alt = doc.title + ' P' + n
      box.querySelector('a').href = original(doc.path, n)
      box.querySelector('.pairView').scrollTo(0, 0)
      box.querySelector('[data-dir="-1"]').disabled = n === 1
      box.querySelector('[data-dir="1"]').disabled = n === doc.pages.length
    }
    input.onchange = () => {
      n = Number(input.value)
      update()
    }
    box.querySelectorAll('[data-dir]').forEach(
      (b) =>
        (b.onclick = () => {
          n += Number(b.dataset.dir)
          update()
        })
    )
    box.querySelectorAll('[data-z]').forEach(
      (b) =>
        (b.onclick = () => {
          z = Math.max(0.7, Math.min(3, z + 0.25 * Number(b.dataset.z)))
          img.style.width = 100 * z + '%'
        })
    )
    box.querySelector('select').onchange = (e) => {
      pair[side] = [e.target.value, 1]
      build(side)
    }
    update()
  }
  build(0)
  build(1)
  $$('[data-pair]').forEach(
    (b) =>
      (b.onclick = () => {
        pair[1] = unique[Number(b.dataset.pair)]
        build(1)
      })
  )
}
function compareBtn(refs, attr) {
  if (!local || refs.filter(([k]) => local.docs[k]?.preview).length < 2) return ''
  return '<button class="go" ' + attr + '>原页对读</button>'
}
