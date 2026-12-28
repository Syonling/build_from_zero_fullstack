// 用纯代码生成 SVG 图片，不依赖任何第三方库
const W = 760
const SANS = "-apple-system, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif"
const MONO = "Menlo, Consolas, 'PingFang SC', 'Microsoft YaHei', monospace"
const COLOR = {
  text: '#1f2937', muted: '#6b7280', line: '#d1d5db', blue: '#2563eb',
  new: '#15803d', newBg: '#dcfce7', mod: '#b45309', modBg: '#fef3c7', bad: '#dc2626', badBg: '#fee2e2'
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const text = (x, y, s, { size = 14, fill = COLOR.text, mono, bold, anchor = 'start', strike } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-family="${mono ? MONO : SANS}" text-anchor="${anchor}"${bold ? ' font-weight="600"' : ''}${strike ? ' text-decoration="line-through"' : ''}>${esc(s)}</text>`

export const rect = (x, y, w, h, { fill = '#fff', stroke = 'none', r = 6 } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`

const svg = (h, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(title)}">
${rect(0.5, 0.5, W - 1, h - 1, { fill: '#f8fafc', stroke: COLOR.line, r: 10 })}
${body.join('\n')}
</svg>
`

const badge = (x, y, status) => {
  const isNew = status === 'new'
  return rect(x, y - 15, 44, 21, { fill: isNew ? COLOR.newBg : COLOR.modBg, r: 10 }) +
    text(x + 22, y, isNew ? '新建' : '修改', { size: 12, fill: isNew ? COLOR.new : COLOR.mod, anchor: 'middle', bold: true })
}

/** 文件夹图。rows: [层级, 名称（文件夹以 / 结尾）, 说明, 'new' | 'mod'] */
export function tree(title, rows) {
  const ROW = 30, top = 58
  const body = [text(24, 34, title, { size: 15, bold: true })]
  rows.forEach(([depth, name, note, status], i) => {
    const y = top + i * ROW, x = 28 + depth * 28, base = y + 20
    const dir = name.endsWith('/')
    if (status) body.push(rect(12, y + 1, W - 24, ROW - 2, { fill: status === 'new' ? '#f0fdf4' : '#fffbeb' }))
    for (let d = 1; d <= depth; d++) body.push(`<path d="M${28 + d * 28 - 20} ${y}v${ROW}" stroke="${COLOR.line}"/>`)
    body.push(dir
      ? `<path d="M${x} ${y + 8}h7l2 3h9v12h-18z" fill="#f59e0b"/>`
      : `<path d="M${x + 2} ${y + 6}h9l4 4v13h-13z" fill="#fff" stroke="#64748b"/>`)
    const fill = status === 'new' ? COLOR.new : status === 'mod' ? COLOR.mod : COLOR.text
    body.push(text(x + 26, base, name, { mono: true, fill, bold: dir || !!status }))
    if (note) body.push(text(390, base, note, { size: 13, fill: COLOR.muted }))
    if (status) body.push(badge(W - 72, base, status))
  })
  return svg(top + rows.length * ROW + 16, title, body)
}

/** 浏览器窗口示意图。draw 返回窗口内的元素，坐标从 (0, 0) 开始 */
export function browser(title, url, height, draw) {
  const h = height + 92
  return svg(h, title, [
    rect(20, 20, W - 40, height + 44, { stroke: COLOR.line, r: 8 }),
    `<path d="M20 60h${W - 40}" stroke="${COLOR.line}"/>`,
    ...['#f87171', '#fbbf24', '#4ade80'].map((c, i) => `<circle cx="${40 + i * 18}" cy="40" r="5.5" fill="${c}"/>`),
    rect(104, 28, W - 148, 24, { fill: '#f1f5f9', r: 12 }),
    text(120, 45, url, { size: 13, mono: true, fill: COLOR.muted }),
    `<g transform="translate(20 60)">${draw.join('')}</g>`,
    text(W - 24, h - 10, '示意图，实际样式可能略有不同', { size: 12, fill: COLOR.muted, anchor: 'end' })
  ])
}

/** 数据流图。lanes: [名称, 说明]；steps: { from, to, label, note, state: 'ok' | 'bad' | 'blocked' }
 *  结论的颜色默认由 steps 决定，也可以用 resultState 指定 'ok' 或 'bad' */
export function flow(title, lanes, steps, result, resultState) {
  const gap = (W - 40) / lanes.length, cx = (i) => 20 + gap * (i + 0.5)
  const boxW = Math.min(gap - 24, 190), top = 126, ROW = 60
  const end = top + steps.length * ROW
  const body = [text(24, 34, title, { size: 15, bold: true })]
  lanes.forEach(([name, note], i) => {
    body.push(`<path d="M${cx(i)} 104V${end}" stroke="${COLOR.line}" stroke-dasharray="4 4"/>`)
    body.push(rect(cx(i) - boxW / 2, 52, boxW, 52, { stroke: COLOR.blue }))
    body.push(text(cx(i), 74, name, { bold: true, anchor: 'middle' }))
    body.push(text(cx(i), 93, note, { size: 12, mono: true, fill: COLOR.muted, anchor: 'middle' }))
  })
  steps.forEach(({ from, to, label, note, state = 'ok' }, i) => {
    if (from === to) {
      const y = top + i * ROW + 26
      body.push(rect(cx(from) - 120, y - 24, 240, 42, { fill: '#eff6ff', stroke: COLOR.blue }))
      body.push(`<circle cx="${cx(from) - 106}" cy="${y - 11}" r="9" fill="${COLOR.blue}"/>`)
      body.push(text(cx(from) - 106, y - 7, i + 1, { size: 11, fill: '#fff', anchor: 'middle', bold: true }))
      body.push(text(cx(from) - 92, y - 7, label, { size: 12, mono: true, fill: COLOR.blue }))
      if (note) body.push(text(cx(from), y + 11, note, { size: 12, fill: COLOR.muted, anchor: 'middle' }))
      return
    }
    const y = top + i * ROW + 26, dir = to > from ? 1 : -1
    const color = state === 'ok' ? COLOR.blue : COLOR.bad
    const x1 = cx(from), mid = (cx(from) + cx(to)) / 2
    const x2 = state === 'blocked' ? mid : cx(to) - dir * 2
    const tw = [...label].reduce((n, c) => n + (c.charCodeAt(0) > 255 ? 13 : 8), 0) + 34
    const nw = Math.min(220, Math.abs(cx(to) - cx(from)) - 10)
    body.push(`<path d="M${x1} ${y}H${x2}" stroke="${color}" stroke-width="2"${state === 'blocked' ? ' stroke-dasharray="5 4"' : ''}/>`)
    body.push(state === 'blocked'
      ? `<path d="M${mid - 7} ${y - 7}l14 14m0 -14l-14 14" stroke="${color}" stroke-width="3"/>`
      : `<path d="M${x2} ${y}l${-dir * 9} -5v10z" fill="${color}"/>`)
    body.push(rect(mid - tw / 2, y - 27, tw, 20, { fill: '#f8fafc', r: 3 }))
    body.push(`<circle cx="${mid - tw / 2 + 10}" cy="${y - 17}" r="9" fill="${color}"/>`)
    body.push(text(mid - tw / 2 + 10, y - 13, i + 1, { size: 11, fill: '#fff', anchor: 'middle', bold: true }))
    body.push(text(mid - tw / 2 + 24, y - 12, label, { size: 13, mono: true, fill: color }))
    if (note) body.push(rect(mid - nw / 2, y + 8, nw, 17, { fill: '#f8fafc', r: 3 }), text(mid, y + 21, note, { size: 12, fill: COLOR.muted, anchor: 'middle' }))
  })
  const bad = resultState ? resultState === 'bad' : steps.some((s) => s.state && s.state !== 'ok')
  body.push(rect(20, end + 12, W - 40, 36, { fill: bad ? COLOR.badBg : COLOR.newBg }))
  body.push(text(W / 2, end + 35, result, { fill: bad ? COLOR.bad : COLOR.new, anchor: 'middle', bold: true }))
  return svg(end + 64, title, body)
}

export { COLOR }
