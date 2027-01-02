// 内容 hash 版本号：资源内容变化即换 URL，避免浏览器缓存旧文件
function assetVer(rel) {
  try {
    const buf = readFileSync(join(BLOG, rel))
    return '?v=' + createHash('md5').update(buf).digest('hex').slice(0, 8)
  } catch { return '' }
}

// 静态博客构建脚本（Editorial 模板 + 零依赖）
// 用法：node static/build/build.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, readdirSync, copyFileSync, cpSync } from 'node:fs'
import { join, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { TAXONOMY, DOMAIN_ORDER, DOMAIN_META } from './taxonomy.mjs'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const BLOG = join(__dirname, '..')
const ROOT = join(__dirname, '..', '..')          // blog-cnb/
const DOCS = join(ROOT, 'docs')
const POSTS = join(DOCS, 'posts')
const OUT = join(BLOG, 'dist')
const SITE = {
  url: 'https://johboby.github.io/lanyuejie-blog/',
  nameZh: '揽月界博客',
  name: 'Lanyuejie Blog',
  company: '上海揽月界科技有限公司',
  companyShort: '揽月界',
  description: 'Research & AI knowledge blog — 研究与 AI 知识博客',
  author: '上海揽月界科技有限公司',
  email: 'samhoclub@163.com',
  wechat: '揽月界',
  perPage: 12,
}
// 模板卡片图的真实尺寸（宽x高），用于图片 width/height 以减少 CLS
const IMG_SIZES = {
  'pic01': '416x256', 'pic02': '416x256', 'pic03': '416x256', 'pic04': '416x256',
  'pic05': '416x256', 'pic06': '416x256',
  'pic07': '288x174', 'pic08': '288x174', 'pic09': '288x174',
  'pic10': '736x512', 'pic11': '1280x416',
}
// 根据图片 src 文件名（如 pic04.jpg）返回 width/height 属性（查不到则返回空串）
function imgDimAttrs(src) {
  const m = String(src).match(/pic(\d+)/)
  if (!m) return ''
  const d = IMG_SIZES['pic' + m[1]]
  if (!d) return ''
  const parts = d.split('x')
  return ` width="${parts[0]}" height="${parts[1]}"`
}
// 1×1 占位图检测：读文件头解析真实尺寸，命中则返回 true（缓存避免重复 IO）
// 用于把「尚无任何内容」的占位图渲染成可见占位块，而非不可见的小点/碎图。
// 将来若把同名文件替换为真实图片，构建时会自动切回正常 <img>。
const _tinyCache = new Map()
function isTinyImage(src) {
  const rel = String(src).replace(/^(\.\.\/|\.\/)+/, '').replace(/^\//, '')
  if (!/\.(jpe?g|png|gif|webp)$/i.test(rel)) return false
  if (_tinyCache.has(rel)) return _tinyCache.get(rel)
  let tiny = false
  try {
    const f = join(DOCS, 'public', rel)
    if (existsSync(f)) {
      const b = readFileSync(f)
      if (b.length < 512) {
        if (b[0] === 0x89 && b[1] === 0x50 && b.length >= 24) { // PNG
          tiny = b.readUInt32BE(16) <= 2 && b.readUInt32BE(20) <= 2
        } else if (b[0] === 0xFF && b[1] === 0xD8) { // JPEG：扫描 SOF marker
          let off = 2
          while (off + 9 < b.length) {
            if (b[off] !== 0xFF) { off++; continue }
            const marker = b[off + 1]
            if (marker === 0xC0 || marker === 0xC1 || marker === 0xC2) {
              tiny = b.readUInt16BE(off + 7) <= 2 && b.readUInt16BE(off + 5) <= 2
              break
            }
            if (marker === 0xD8 || marker === 0xD9 || (marker >= 0xD0 && marker <= 0xD7)) { off += 2; continue }
            const len = b.readUInt16BE(off + 2)
            if (len < 2) break
            off += 2 + len
          }
        }
      }
    }
  } catch { /* 读不到文件按非占位处理 */ }
  _tinyCache.set(rel, tiny)
  return tiny
}

// 相对路径前缀：首页/关于/搜索/归档用 './'，文章页在 posts/ 下用 '../'

// ---------- 零依赖 CSS 压缩（构建期，跳过字符串与注释） ----------
function minifyCss(src) {
  let out = ''
  let i = 0
  const n = src.length
  const ws = (c) => c === ' ' || c === '\t' || c === '\n' || c === '\r' || c === '\f'
  while (i < n) {
    const c = src[i]
    // 注释：直接丢弃
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2)
      i = end === -1 ? n : end + 2
      continue
    }
    // 字符串：原样保留（含转义）
    if (c === '"' || c === "'") {
      const q = c
      out += c
      i++
      while (i < n) {
        if (src[i] === '\\') { out += src[i] + (src[i + 1] || ''); i += 2; continue }
        out += src[i]
        i++
        if (src[i - 1] === q) break
      }
      continue
    }
    if (c === '{' || c === '}' || c === ';') { out += c; i++; continue }
    if (ws(c)) {
      i++
      while (i < n && ws(src[i])) i++
      // 花括号/分号/结尾前的空白无意义
      const nx = src[i]
      if (nx === undefined || nx === '{' || nx === '}' || nx === ';') continue
      out += ' '
      continue
    }
    out += c
    i++
  }
  return out
    .replace(/\s*,\s*/g, ',')
    .replace(/ !important/g, '!important')
    .replace(/:\s*(})/g, ':$1')
    .replace(/;\s*}/g, '}')
}

// ---------- markdown → HTML（零依赖） ----------
function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// 解析文章内图片路径：加相对前缀 P。
// 占位图（chart-placeholder/photo-placeholder）保留原路径——由 mdToHtml 渲染成诚实的占位块，
// 不再替换成 pic11/pic04（海浪/风景照片）：把与内容无关的照片当配图，读者会误以为是真实图表。
function resolveImage(src, P = '') {
  if (/^(https?:|data:)/.test(src)) return src
  let p = src.replace(/^\//, '')
  return P + p
}

// 跨文章链接归一：VitePress 迁移遗留的干净 URL（/posts/slug 或 ../posts/slug，无 .html）
// 在静态 .html 站点下会 404。此处仅在「目标确为 posts/ 下裸 slug 且无扩展名/片段」时补 .html，
// 不触碰已带扩展名、片段或外部链接，避免误伤。
function fixPostHref(href) {
  const m = href.match(/^((?:\.\.\/|\/)?posts\/)([a-z0-9-]+)$/)
  if (m && !/\.[a-z0-9]+$/.test(href)) return m[1] + m[2] + '.html'
  return href
}

// 内联数据图表 SVG（docs/public/images/chart-*.svg，不含 placeholder）。
// 通过 <img> 外链加载的 SVG 是独立文档，无法继承宿主 CSS 变量——暗色主题下
// var(--text-heading) 求值失败落回浅色回退值，深灰字压在深底上不可读（对比度 1.88:1）。
// 内联后 var() 实时随主题切换，且恢复 .bar:hover 等交互。style 用唯一 id 前缀作用域隔离。
const _chartCache = new Map()
function inlineChartSvg(src, alt) {
  const name = String(src).replace(/^(\.\.\/|\.\/|\/)+/, '').split('/').pop()
  if (!/^chart-[^.]+\.svg$/.test(name) || /placeholder/.test(name)) return null
  let svg
  if (_chartCache.has(name)) svg = _chartCache.get(name)
  else {
    try {
      svg = readFileSync(join(DOCS, 'public', 'images', name), 'utf8')
    } catch { return null }
    _chartCache.set(name, svg)
  }
  // 作用域隔离：给 <style> 里的类选择器加 .chart-svg-<name> 前缀
  const scope = 'chart-svg-' + name.replace(/\.svg$/, '').replace(/[^a-z0-9-]/gi, '-')
  svg = svg.replace(/<style>([\s\S]*?)<\/style>/, (m, css) => {
    const scoped = css.replace(/(^|})([^{}]*?)\s*\{/g, (mm, lead, sel) => {
      if (sel.indexOf('.') !== 0) return mm
      return lead + '.' + scope + ' ' + sel + ' {'
    })
    return '<style>' + scoped + '</style>'
  })
  // 注入 scope 类到根 svg，并用 aria-label 作为无障碍名称
  svg = svg.replace('<svg ', `<svg class="${scope}" `)
  // 源 SVG 自带 aria-label/role，此处统一移除后重设，避免重复属性（非法 HTML）
  svg = svg.replace(/<svg([^>]*)>/, (m, attrs) => {
    const clean = attrs.replace(/\s*(?:aria-label|role)="[^"]*"/g, '')
    return `<svg${clean} role="img" aria-label="${escHtml(alt)}">`
  })
  return svg
}

function inline(text, P = '') {
  let t = escHtml(text)
  // 图片：支持 ![alt](src) 与 ![alt](src "title")（title 经 escHtml 变为 &quot;...&quot;）
  t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[\s\S]*?&quot;)?\)/g, (m, alt, src) => {
    const inlined = inlineChartSvg(src, alt)
    if (inlined) return inlined
    return `<img src="${resolveImage(src, P)}" alt="${alt}"${imgDimAttrs(src)} loading="lazy" decoding="async" />`
  })
  t = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, txt, href) => {
    if (/^(#|https?:|\.?\/)/.test(href)) return `<a href="${fixPostHref(href)}">${txt}</a>`
    return txt
  })
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  // 容错：未配对的孤立 **（语法笔误，如 "4.0**"、"**文本漏闭合"）不再残留为字面星号，移除之。
  // 合法 **bold** 已在上一步转成 <strong>，此处只清残留的非法 **，不影响 italic 的单 *。
  t = t.replace(/\*\*/g, '')
  t = t.replace(/\$([^\$\n]+)\$/g, m => `<code class="math">${m.slice(1, -1)}</code>`)
  t = t.replace(/(^|[\W])\*([^*\n]+)\*(?=[\W]|$)/g, '$1<em>$2</em>')
  t = t.replace(/`([^`]+)`/g, (m, c) => `<code>${c}</code>`)
  return t
}

// 表格解析：| a | b |
function parseTable(lines, i) {
  const parseRow = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())
  const row = parseRow(lines[i])
  const sep = parseRow(lines[i + 1])
  if (sep.length !== row.length || !sep.every(c => /^:?-{2,}:?$/.test(c))) return null
  const aligns = sep.map(c => (c.endsWith(':') && c.startsWith(':') ? 'center' : c.endsWith(':') ? 'right' : ''))
  let j = i + 2
  const body = []
  while (lines[j] && lines[j].includes('|')) { body.push(parseRow(lines[j])); j++ }
  const head = `<tr>${row.map((h, k) => `<th${aligns[k] ? ` style="text-align:${aligns[k]}"` : ''}>${inline(h)}</th>`).join('')}</tr>`
  const rows = body.map(r => `<tr>${r.map((c, k) => `<td${aligns[k] ? ` style="text-align:${aligns[k]}"` : ''}>${inline(c)}</td>`).join('')}</tr>`).join('')
  return { html: `<div class="table-wrap"><table>${head}<tbody>${rows}</tbody></table></div>`, next: j }
}

function slugify(s) {
  return s
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/[^\w\u4e00-\u9fff\s-]/g, '')
    .trim().replace(/\s+/g, '-').toLowerCase().slice(0, 60)
}

function decodeEntities(s) {
  return s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ')
}

// 旧模板遗留壳：正文顶部的 <p class="reading-time">…</p> 与 <div class="toc">…</div>
// 仅作包裹用（阅读时长来自 frontmatter，目录由侧栏与正文 ## 目录 列表生成），
// 直接渲染会被转义成可见文本，造成“代码泄露”。渲染前剥离这两个壳，保留其中的目录标题与链接列表。
function stripLegacyTocWrappers(md) {
  const lines = md.split('\n')
  const out = []
  let inToc = false
  for (const line of lines) {
    if (/^\s*<p class="reading-time">[\s\S]*<\/p>\s*$/.test(line)) continue
    if (/^\s*<div class="toc">\s*$/.test(line)) { inToc = true; continue }
    if (inToc && /^\s*<\/div>\s*$/.test(line)) { inToc = false; continue }
    out.push(line)
  }
  return out.join('\n')
}

function mdToHtml(md, P = '') {
  md = stripLegacyTocWrappers(md)
  // 标题 id 去重：同名标题（如多个「定价」「优缺点」）追加 -2/-3，避免 TOC 锚点串到错误章节
  const usedIds = new Set()
  const normHead = s => decodeEntities(String(s).replace(/<[^>]*>/g, '')).replace(/[\s*`_]/g, '').toLowerCase()
  // 预扫描：正文手写目录 [文本](#锚点) 与 <span id> 手写锚点，建立 文本→锚点 别名，供标题复用
  // 这样既保留文章自带目录的锚点，又不猜测 slug 算法（链接文本即标题文本）
  const aliasByText = new Map()
  for (const mm of md.matchAll(/\[([^\]]+)\]\(#([^)]+)\)/g)) {
    const k = normHead(mm[1])
    if (k && !aliasByText.has(k)) aliasByText.set(k, mm[2])
  }
  const forcedIds = new Set()
  for (const mm of md.matchAll(/^#{1,6}\s+<span\s+id="([^"]+)"\s*>/gm)) forcedIds.add(mm[1])
  // 预扫描：正文手写 HTML 里已存在的 id（如 <div id="x">），别名锚点不得与其冲突
  const preExistingIds = new Set()
  for (const mm of md.matchAll(/\sid="([^"]+)"/g)) preExistingIds.add(mm[1])
  const uniqueSlug = (text) => {
    const base = slugify(text) || 'section'
    let id = base, n = 2
    while (usedIds.has(id) || forcedIds.has(id)) id = base + '-' + (n++)
    usedIds.add(id)
    return id
  }
  const fixSrc = s => resolveImage(s, P)
  const lines = md.replace(/\r\n/g, '\n').split('\n')
  const out = []
  let i = 0
  while (i < lines.length) {
    const L = lines[i]
    if (/^```/.test(L)) {
      const lang = L.slice(3).trim()
      const buf = []
      i++
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++])
      i++
      out.push(`<pre class="lang-${lang}"><code>${escHtml(buf.join('\n'))}</code></pre>`)
      continue
    }
    if (L && /^#{1,6}\s/.test(L)) {
      const m = L.match(/^(#{1,6})\s+(.*)$/)
      const mdLevel = m[1].length
      const outLevel = mdLevel === 1 ? 2 : mdLevel
      const cls = mdLevel === 1 ? ' class="from-h1"' : ''
      // 支持标题内手写锚点：## <span id="x">标题</span> → 用 x 作为 id，正文只显示标题
      let raw = m[2], forcedId = ''
      const spanM = raw.match(/^\s*<span\s+id="([^"]+)"\s*>([\s\S]*?)<\/span>\s*$/)
      if (spanM) { forcedId = spanM[1]; raw = spanM[2] }
      const text = inline(raw)
      let id = ''
      if (mdLevel >= 2) {
        if (forcedId) {
          let fid = forcedId, fn = 2
          while (usedIds.has(fid)) fid = forcedId + '-' + (fn++)
          usedIds.add(fid); id = ` id="${fid}"`
        } else id = ` id="${uniqueSlug(text)}"`
      }
      // 手写目录锚点别名：若正文目录里存在指向本标题的 [文本](#锚点)，补一个隐藏锚点让链接可达。
      // 仅当目标锚点尚未被任何元素占用（避免同名标题造成重复 id）时才插入，否则链接本就可达。
      const alias = aliasByText.get(normHead(raw)) || ''
      const ownId = (id.match(/id="([^"]+)"/) || [])[1] || ''
      const aliasHtml = (alias && alias !== ownId && !usedIds.has(alias) && !forcedIds.has(alias) && !preExistingIds.has(alias) && !usedIds.has('alias:' + alias))
        ? (usedIds.add('alias:' + alias), `<span class="anchor-alias" id="${alias}"></span>`) : ''
      out.push(`<h${outLevel}${cls}${id}>${aliasHtml}${text}</h${outLevel}>`)
      i++; continue
    }
    if (L.includes('|') && i + 1 < lines.length && lines[i + 1]?.includes('|') && /^[\s|:-]+$/.test(lines[i + 1])) {
      const t = parseTable(lines, i)
      if (t) { out.push(t.html); i = t.next; continue }
    }
    if (/^\s*>/.test(L)) {
      const buf = []
      while (i < lines.length && /^\s*>/.test(lines[i])) { buf.push(lines[i].replace(/^\s*>\s?/, '')); i++ }
      out.push(`<blockquote>${mdToHtml(buf.join('\n'), P).html}</blockquote>`)
      continue
    }
    if (L.trim() === '---' || L.trim() === '***') { out.push('<hr/>'); i++; continue }
    if (/^\s*<img[^>]+>/.test(L)) {
      const m = L.match(/<img[^>]*src="([^"]+)"[^>]*>/)
      const a = L.match(/alt="([^"]*)"/)
      out.push(`<p><img src="${fixSrc(m ? m[1] : '')}" alt="${a ? escHtml(a[1]) : ''}"${imgDimAttrs(m ? m[1] : '')} loading="lazy" decoding="async" /></p>`)
      i++; continue
    }
    if (/^\s*<table>/.test(L)) {
      const buf = []
      while (i < lines.length && !/<\/table>/s.test(lines[i])) { buf.push(lines[i]); i++ }
      buf.push(lines[i] || ''); i++
      out.push(`<div class="table-wrap">${buf.join('\n').trim()}</div>`)
      continue
    }
    if (/^(\d+)[.)]\s/.test(L)) {
      const buf = []
      while (i < lines.length && /^(\d+)[.)]\s/.test(lines[i])) { buf.push(lines[i]); i++ }
      out.push(`<ol>${buf.map(l => `<li>${inline(l.replace(/^(\d+)[.)]\s/, ''))}</li>`).join('')}</ol>`)
      continue
    }
    if (/^[-*]\s/.test(L)) {
      const buf = []
      while (i < lines.length && /^[-*]\s/.test(lines[i])) { buf.push(lines[i]); i++ }
      out.push(`<ul>${buf.map(l => `<li>${inline(l.replace(/^[-*]\s/, ''))}</li>`).join('')}</ul>`)
      continue
    }
    if (L.trim() === '') { i++; continue }
    const buf = []
    while (i < lines.length && lines[i].trim() !== '' && !/^(#{1,6}\s|```|[-*]\s|\d+[.)]\s|\s*>|<table|<img)/.test(lines[i])) buf.push(lines[i++])
    if (!buf.length) { i++; continue }
    out.push(`<p>${buf.map(l => inline(l, P)).join('<br/>')}</p>`)
  }
  // 占位图 → 明确标注「原图暂缺」的可见占位块，而不是替换成无关的通用照片。
  // 旧逻辑把 chart-placeholder/photo-placeholder 替换成 pic11/pic04（海浪/风景照片），
  // 读者看到与内容无关的照片会误以为它是真实配图——这是误导。改为诚实标注占位。
  let html = out.join('\n')
  html = html.replace(/<img src="([^"]*placeholder[^"]*)"([^>]*)>/g, (m, src, rest) => {
    const altM = rest.match(/alt="([^"]*)"/)
    const alt = (altM && altM[1].trim()) ? altM[1] : '图表占位（原图暂缺）'
    return `<div class="img-placeholder" role="img" aria-label="${alt}"><span class="img-placeholder-mark" aria-hidden="true">▧</span><span class="img-placeholder-text">${alt}</span></div>`
  })
  // 对所有含 picNN.jpg 的 img，补 width/height（若缺失）
  html = html.replace(/<img src="([^"]+)"([^>]*)>/g, (m, src, rest) => {
    if (!/pic\d+/.test(src) || /width=/.test(rest)) return m
    return `<img src="${src}"${imgDimAttrs(src)}${rest}>`
  })
  // 1×1 占位图 → 可见占位块（alt 作为可读文案，role=img + aria-label 供屏幕阅读器）
  html = html.replace(/<img src="([^"]+)"([^>]*)>/g, (m, src, rest) => {
    if (!isTinyImage(src)) return m
    const altM = rest.match(/alt="([^"]*)"/)
    const alt = (altM && altM[1].trim()) ? altM[1] : '图表占位（原图暂缺）'
    return `<div class="img-placeholder" role="img" aria-label="${alt}"><span class="img-placeholder-mark" aria-hidden="true">▧</span><span class="img-placeholder-text">${alt}</span></div>`
  })
  // 占位块是块级 div，去掉包裹它的 <p>（div 嵌在 p 内是非法 HTML）
  html = html.replace(/<p>\s*(<div class="img-placeholder"[\s\S]*?<\/div>)\s*<\/p>/g, '$1')
  // 收集 h2/h3 作为 TOC（去掉内联 HTML 标签；排除从 h1 降级而来的 from-h1）
  const toc = []
  html.replace(/<h([23])([^>]*)>(.*?)<\/h[23]>/g, (m, level, attrs, inner) => {
    if (m.includes('from-h1')) return m
    const text = decodeEntities(inner.replace(/<[^>]*>/g, ''))
    const idM = attrs.match(/id="([^"]+)"/)
    toc.push({ level: +level, text, id: idM ? idM[1] : slugify(text) })
    return m
  })
  return { html, toc }
}

function frontMatter(text) {
  text = text.replace(/^\uFEFF/, '')
  const data = {}
  if (!text.startsWith('---')) return { data, body: text }
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!m) return { data, body: text }
  const fmEnd = m[0].length
  let listKey = null
  let blockKey = null, blockStyle = '', blockLines = []
  const flushBlock = () => {
    if (!blockKey) return
    const sep = blockStyle === '|' ? '\n' : ' '
    data[blockKey] = blockLines.map(l => l.trim()).filter(Boolean).join(sep)
    blockKey = null
    blockStyle = ''
    blockLines = []
    listKey = null
  }
  for (const line of m[1].split(/\r?\n/)) {
    // 块标量续行（`description: >-` / `|-` 等）：消费后续缩进行
    if (blockKey) {
      if (/^\s/.test(line) && line.trim() !== '') { blockLines.push(line); continue }
      flushBlock()
    }
    const item = line.match(/^\s+-\s+(.*)$/)
    if (item && listKey) { data[listKey].push(item[1].trim().replace(/^["'](.*)["']$/, '$1')); continue }
    const idx = line.indexOf(':')
    if (idx < 0) continue
    const k = line.slice(0, idx).trim()
    const v = line.slice(idx + 1).trim()
    if (/^[>|][+-]?$/.test(v)) { flushBlock(); blockKey = k; blockStyle = v[0]; blockLines = []; continue }
    if (v === '') { data[k] = []; listKey = k }
    else if (/^\[.*\]$/.test(v)) {
      data[k] = v.slice(1, -1).split(',').map(s => s.trim().replace(/^["'](.*)["']$/, '$1')).filter(Boolean)
      listKey = null
    } else { data[k] = v.replace(/^["'](.*)["']$/, '$1'); listKey = null }
  }
  flushBlock()
  return { data, body: text.slice(fmEnd) }
}

// ---------- SEO 结构化数据 ----------
function siteJsonLd() {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': SITE.url + '#website',
    name: SITE.nameZh,
    alternateName: SITE.name,
    url: SITE.url,
    inLanguage: 'zh-CN',
    description: SITE.description,
    publisher: {
      '@type': 'Organization',
      name: SITE.company,
      alternateName: SITE.companyShort,
      url: SITE.url,
      logo: { '@type': 'ImageObject', url: SITE.url + 'images/favicon.svg' },
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: SITE.url + 'search.html?q={search_term_string}' },
      'query-input': 'required name=search_term_string',
    },
  })
}

function breadcrumbJsonLd(p) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '首页', item: SITE.url },
      { '@type': 'ListItem', position: 2, name: '归档', item: SITE.url + 'archive.html' },
      { '@type': 'ListItem', position: 3, name: p.title, item: SITE.url + 'posts/' + p.slug + '.html' },
    ],
  })
}

// ---------- 内联 SVG 图标（替代 FontAwesome，避免 ~2.7MB webfonts） ----------
const ICONS = {
  home: 'M12 3.1 2.7 10.9 4 12.6V21h5.6v-5.7h4.8V21H20v-8.4l1.3-1.7z',
  info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z',
  archive: 'M3 4h18v5H3zm2 6h14v10H5zm3 2v2h8v-2z',
  search: 'M10.5 2a8.5 8.5 0 1 0 5.2 15.2l5.3 5.3 1.5-1.5-5.3-5.3A8.5 8.5 0 0 0 10.5 2zm0 2.2a6.3 6.3 0 1 1 0 12.6 6.3 6.3 0 0 1 0-12.6z',
  sitemap: 'M12 2a3 3 0 0 1 1 5.8V10h3a3 3 0 0 1 3 3v.5a3 3 0 0 1-2 2.8V19a3 3 0 1 1-2 0v-2H9v2a3 3 0 1 1-2 0v-2.7a3 3 0 0 1-2-2.8V13a3 3 0 0 1 3-3h3V7.8A3 3 0 0 1 12 2z',
  list: 'M4 4h2v2H4zm4 0h12v2H8zm-4 7h2v2H4zm4 0h12v2H8zm-4 7h2v2H4zm4 0h12v2H8z',
  grid: 'M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z',
  tags: 'M21.7 11.3 12.7 2.3A1 1 0 0 0 12 2H3a1 1 0 0 0-1 1v9a1 1 0 0 0 .3.7l9 9a1 1 0 0 0 1.4 0l8-8a1 1 0 0 0 0-1.4zM6 7a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z',
  newspaper: 'M3 4h15a1 1 0 0 1 1 1v14H3zM5 8h11v2H5zm0 4h11v2H5zm0 4h7v2H5z',
  user: 'M12 3a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM4 21a8 8 0 0 1 16 0z',
  calendar: 'M3 5h18v16H3zm2 2v2h14V7zm2-5h2v3H7zm6 0h2v3h-2zM5 11h3v2H5zm5 0h3v2h-3zm5 0h4v2h-4zM5 15h3v2H5zm5 0h3v2h-3z',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5h-2v6l4.5 2.7 1-1.6-3.5-2.1z',
  rss: 'M6.18 15.82a3.18 3.18 0 1 0 3.18 3.18 3.18 3.18 0 0 0-3.18-3.18zm0-5.64v2.82A6 6 0 0 1 12.18 18H15a9 9 0 0 0-8.82-8.82zM6.18 4v2.82A11.18 11.18 0 0 1 17.36 18H20.18A14 14 0 0 0 6.18 4z',
  chip: 'M15 9H9v6h6V9zm-2 8H7v3H4v-3H1V8h3V5h3v3h6V5h3v3h3v10h-3v3h-3v-3zm-8-8H3v8h2v-8zm14 0h-2v8h2v-8z',
  bot: 'M11 1h2v3h-2zM6 5h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM7 20h10v3H7z',
  cpu: 'M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm2 3v10h12V7H6zm2 2h8v6h-8V9z',
  play: 'M8 4l12 8-12 8z',
  robot: 'M9 2h2v3H9zM7 5h10a2 2 0 0 1 2 2v2h2v3h-2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6H3V9h2V7a2 2 0 0 1 2-2zM8.9 12a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0zm5 0a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0z',
  flask: 'M10 2h4v7l5.2 8.9a2 2 0 0 1-1.7 3H6.5a2 2 0 0 1-1.7-3L10 9V2z',
  shield: 'M12 2l9 4v6c0 5-3.8 9.3-9 10-5.2-.7-9-5-9-10V6z',
  chart: 'M4 13h4v7H4zm6-6h4v13h-4zm6 3h4v10h-4z',
  book: 'M5 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zm2 4v2h9V6H7zm0 4v2h9v-2H7z',
  leaf: 'M21 3C11 3 4 8 4 16c0 1.2.3 2.3.7 3.3C7 12 13 7.5 21 3z',
}
function svgIcon(name) {
  const d = ICONS[name] || ''
  return `<svg class="icon-svg" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false">${d ? `<path d="${d}"/>` : ''}</svg>`
}

// 领域 → 图标名映射（用于首页领域速览网格）
function domainIcon(domain) {
  const map = {
    '模型与算法': 'chip', '智能体与工程': 'bot', '芯片与算力': 'cpu',
    '多模态与创作': 'play', '具身智能与机器人': 'robot', 'AI for Science': 'flask',
    '治理安全与伦理': 'shield', '产业经济与市场': 'chart', '人文社会与成长': 'book',
    '农业能源与地球': 'leaf',
  }
  return map[domain] || 'grid'
}

// ---------- 站点模板函数（Editorial：#header 后直接放各 section，无 wrapper） ----------
function headOpen(title, desc, prefix, withPostCss, jsonLd, seo = {}) {
  const {
    path = 'index.html',
    image = 'images/og-default.png',
    type = 'website',
    keywords = 'AI, 人工智能, 研究, 科技, 经济, 博客',
    published = '',
    modified = '',
    tags = [],
    extraHead = '',
    bodyAttrs = '',
    robots = 'index, follow',
  } = seo
  const canonical = (path === 'index.html' || !path) ? SITE.url : SITE.url + path
  const ogImage = SITE.url + image
  const isArticle = type === 'article'
  const allJsonLd = [siteJsonLd(), ...(jsonLd || [])]
  const rawTitle = escHtml(title)
  const displayTitle = rawTitle.length > 60 ? rawTitle.slice(0, 60) : rawTitle
  const articleMeta = isArticle ? `
		<meta property="article:published_time" content="${escHtml(published)}" />
		<meta property="article:modified_time" content="${escHtml(modified || published)}" />
		<meta property="article:author" content="${escHtml(SITE.author)}" />
		${tags.map(t => `<meta property="article:tag" content="${escHtml(t)}" />`).join('\n\t\t')}` : ''
  const homePreload = (path === 'index.html' || !path)
    ? `\n\t\t<link rel="preload" as="image" href="${prefix}images/pic10.jpg" fetchpriority="high" />` : ''
  return `<!DOCTYPE html>
<html lang="zh-CN">
	<head>
		<title>${displayTitle}</title>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1" />
		<meta name="description" content="${escHtml(desc || SITE.description)}" />
		<meta name="author" content="${escHtml(SITE.author)}" />
		<meta name="keywords" content="${escHtml(keywords)}" />
		<meta name="robots" content="${robots}" />
		<meta name="theme-color" content="#ffffff" />
		<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#12121c" />
		<script>
		// Apply saved theme before first paint to avoid a flash of the wrong scheme
		(function () {
			var t;
			try { t = localStorage.getItem('lanyuejie-theme'); } catch (e) {}
			if (t !== 'dark' && t !== 'light') {
				t = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
			}
			document.documentElement.setAttribute('data-theme', t);
		})();
		</script>
		<link rel="canonical" href="${escHtml(canonical)}" />
		<link rel="alternate" type="application/rss+xml" title="${escHtml(SITE.nameZh + ' — RSS')}" href="${SITE.url}feed.xml" />
		<meta property="og:type" content="${type}" />
		<meta property="og:site_name" content="${SITE.nameZh}" />
		<meta property="og:locale" content="zh_CN" />
		<meta property="og:title" content="${displayTitle}" />
		<meta property="og:description" content="${escHtml(desc || SITE.description)}" />
		<meta property="og:url" content="${escHtml(canonical)}" />
		<meta property="og:image" content="${escHtml(ogImage)}" />
		<meta name="twitter:card" content="summary_large_image" />
		<meta name="twitter:title" content="${displayTitle}" />
		<meta name="twitter:description" content="${escHtml(desc || SITE.description)}" />
		<meta name="twitter:image" content="${escHtml(ogImage)}" />
		${articleMeta}
		${allJsonLd.map(s => `<script type="application/ld+json">${s}</script>`).join('\n\t\t')}
		<link rel="stylesheet" href="${prefix}assets/css/main.css${assetVer('assets/css/main.css')}" />
		${withPostCss ? `<link rel="stylesheet" href="${prefix}assets/css/post.css${assetVer('assets/css/post.css')}" />` : ''}
		<link rel="icon" href="${prefix}images/favicon.svg" type="image/svg+xml" />${homePreload}${extraHead}
	</head>
	<body class="is-preload"${bodyAttrs}>
		<a class="skip-link" href="#banner">跳到主要内容</a>
		<button type="button" class="theme-toggle" id="theme-toggle" aria-label="切换主题">
			<svg class="icon-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
			<svg class="icon-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
		</button>
`
}

function headerOpen(prefix) {
  const nav = (href, icon, title) => `<li><a href="${href}" class="icon" aria-label="${title}">${svgIcon(icon)}</a></li>`
  return `
				<!-- Header -->
		<div id="header">
			<a href="${prefix}index.html" class="logo"><strong>${SITE.nameZh}</strong> ${SITE.name}</a>
			<ul class="icons" aria-label="主导航">
				${nav(`${prefix}index.html`, 'home', '首页')}
				${nav(`${prefix}categories.html`, 'grid', '分类')}
				${nav(`${prefix}labs.html`, 'flask', 'Labs')}
				${nav(`${prefix}about.html`, 'info', '关于')}
				${nav(`${prefix}archive.html`, 'archive', '归档')}
				${nav(`${prefix}search.html`, 'search', '搜索')}
				${nav(`${prefix}feed.xml`, 'rss', 'RSS 订阅')}
			</ul>
		</div>
`
}

function footerClose(prefix) {
  const nav = (href, icon, title) => `<li><a href="${href}" class="icon" aria-label="${title}">${svgIcon(icon)}</a></li>`
  return `
		<!-- Footer -->
		<footer id="footer">
			<ul class="icons" aria-label="页脚导航">
				${nav(`${prefix}index.html`, 'home', '首页')}
				${nav(`${prefix}categories.html`, 'grid', '分类')}
				${nav(`${prefix}labs.html`, 'flask', 'Labs')}
				${nav(`${prefix}about.html`, 'info', '关于')}
				${nav(`${prefix}archive.html`, 'archive', '归档')}
				${nav(`${prefix}search.html`, 'search', '搜索')}
				${nav(`${prefix}sitemap.xml`, 'sitemap', 'Sitemap')}
			</ul>
			<copyright>&copy; ${new Date().getFullYear()} ${SITE.company}</copyright>
		</footer>
		<script defer src="${prefix}assets/js/main.js${assetVer('assets/js/main.js')}"></script>
	</body>
</html>
`
}

// Score-based related posts: same topic > same tag > same domain, newest first
function pickRelated(p, posts) {
  const scored = []
  for (const x of posts) {
    if (x.slug === p.slug) continue
    let score = 0
    for (const t of p.topics || []) {
      if ((x.topics || []).includes(t)) score += 4
    }
    for (const t of p.tags) {
      if (x.tags.includes(t)) score += 2
    }
    if (x.domain === p.domain) score += 1
    if (score > 0) scored.push({ x, score })
  }
  scored.sort((a, b) => b.score - a.score || b.x.date.localeCompare(a.x.date))
  return scored.slice(0, 3).map(s => s.x)
}

// Read intrinsic PNG dimensions so cards declare the real aspect ratio (avoids CLS)
function pngSize(rel) {
  const f = join(DOCS, 'public', rel)
  try {
    const b = readFileSync(f)
    if (b.length < 24) return ['416', '256']
    const w = b.readUInt32BE(16), h = b.readUInt32BE(20)
    return w && h ? [String(w), String(h)] : ['416', '256']
  } catch {
    return ['416', '256']
  }
}

function postCard(p, prefix, imgIdx) {
  const n = (imgIdx % 11) + 1
  const link = prefix + `posts/${p.slug}.html`
  // Prefer the post's own first image; fall back to the rotating editorial stock photos
  const ownImg = p.firstImage && !/\.svg$/i.test(p.firstImage) ? prefix + p.firstImage : ''
  const img = ownImg || (prefix + `images/pic${String(n).padStart(2, '0')}.jpg`)
  const [w, h] = ownImg ? pngSize(p.firstImage) : (IMG_SIZES['pic' + n] || '416x256').split('x')

  return `
						<article>
							<a href="${link}" class="image"><img src="${img}" alt="${escHtml(p.title)}" width="${w}" height="${h}" loading="lazy" decoding="async" sizes="(max-width: 736px) 100vw, 416px" /></a>
							<h3><a href="${link}">${escHtml(p.title)}</a></h3>
							<p class="card-meta"><a href="${prefix}categories.html#${catAnchor(p.domain)}" class="card-domain">${escHtml(p.domain)}</a>${p.date ? `<time datetime="${escHtml(p.date)}">${escHtml(p.date)}</time>` : ''}</p>
							<p>${escHtml(p.excerpt)}</p>
							<ul class="actions">
								<li><a href="${link}" class="button">阅读全文</a></li>
							</ul>
						</article>
`
}

// ---------- 各页面 ----------
function buildHome(posts) {
  const latest = posts.slice(0, SITE.perPage)
  const rest = posts.slice(SITE.perPage)
  const P = './'
  const totalLabsArticles = posts.filter(p => LAB_ARTICLE_MAP[p.slug]).length
  const counts = {}
  for (const p of posts) counts[p.domain] = (counts[p.domain] || 0) + 1
  const tagCount = new Set(posts.flatMap(p => p.tags || [])).size
  let html = headOpen(SITE.nameZh + ' — ' + SITE.name, SITE.description, P, true, null, {
    path: 'index.html',
    image: 'images/pic10.jpg',
    keywords: '揽月界, 上海揽月界科技有限公司, AI, 人工智能, 研究, 科技, 经济, 博客',
  })
  html += headerOpen(P)
  html += `
		<!-- Banner：紧跟 #header，负 margin 上移 -->
		<section id="banner" class="home-banner">
			<div class="content">
				<header>
					<h1>${SITE.nameZh}<br />
					by ${SITE.name}</h1>
					<p>${escHtml(SITE.description)}</p>
				</header>
				<p>${escHtml(posts[0] ? posts[0].excerpt : SITE.description)}</p>
				<div class="home-stats" aria-label="站点统计">
					<span class="stat"><strong>${posts.length}</strong> 篇文章</span>
					<span class="stat"><strong>${Object.keys(counts).length}</strong> 个领域</span>
					<span class="stat"><strong>${tagCount}</strong> 个关键词</span>
				</div>
				<ul class="actions">
					<li><a href="#content" class="button big">开始阅读</a></li>
				</ul>
			</div>
			<span class="image object">
				<img src="${P}images/pic10.jpg" alt="${SITE.nameZh} — ${SITE.name}" width="736" height="512" fetchpriority="high" />
			</span>
		</section>

		<!-- Section: 分类速览 -->
		<section class="home-cats reveal">
			<div class="inner">
				<header class="major">
					<h2>按领域浏览</h2>
				</header>
				<ul class="home-cat-grid">
` + DOMAIN_ORDER.filter(d => counts[d]).map(d => `<li><a href="${P}categories.html#${catAnchor(d)}"><span class="cat-ico">${svgIcon(domainIcon(d))}</span><span class="cat-txt"><strong>${escHtml(d)}</strong><small>${counts[d]} 篇</small></span></a></li>`).join('\n') + `
				</ul>
				<ul class="actions">
					<li><a href="${P}categories.html" class="button alt">查看全部分类 →</a></li>
				</ul>
			</div>
		</section>

		<!-- Section: 最新文章 -->
		<section id="content" class="reveal">
			<div class="inner">
			<header class="major">
				<h2>最新文章</h2>
			</header>
			<div class="posts">
` + latest.map((p, i) => postCard(p, P, i)).join('\n') + `
			</div>
			${rest.length ? `
			<ul class="actions">
				<li><a href="${P}archive.html" class="button big">查看全部 ${posts.length} 篇 →</a></li>
			</ul>` : ''}
			</div>
		</section>

		<!-- Section: 项目落地页 -->
		<section class="reveal">
			<div class="inner">
			<header class="major">
				<h2>项目落地页</h2>
			</header>
			<p>完整技术研究报告与产品方案已发布在 <a href="https://cycu.top/labs/" target="_blank" rel="noopener">cycu.top/labs</a>：</p>
			<div class="posts">
			${[
				['01-high-dim-reliability', '让 AI 学会说「我不知道」', '高维空间与可靠性：5条否证、4档证据、3条写死的限定'],
				['02-meta-learning', '区分「想得更久」和「学会适应」', '元学习与适应协议：分布漂移下的快速适应'],
				['03-agent-long-horizon', '长任务，为什么越走越难', '智能体长时程可靠性与工程对策'],
				['04-hybrid-ai-arch', '让不同模型协同，先立规矩再谈性能', '混合 AI 架构：路由、仲裁与降级策略'],
				['05-perception-programming', '安全保证的账，一分不多一分不少', '感知编程：把安全边界写成可验证的约束'],
				['06-bayesian-optimization', '哪些「更优选择」，其实无法被预判', '贝叶斯优化：探索-利用权衡的边界'],
				['07-smart-agri-insurance', '把每一块地、每一张保单对上号', '智慧农险数字化平台：承保、核验与理赔'],
				['08-space-air-ground-sensing', '看见之后，得有人管', '空天地智能感知平台：协同感知与事件闭环'],
				['09-bajie-pig-platform', '让风险在赔付之前就被处理', '八戒安心生猪平台：养殖数字化与保险风控'],
				['10-lac', '图层即代码', 'LAC — Layers as Code 可运行参考实现'],
			].map(([slug, t, d]) => `<article class="mini-post"><header><h3><a href="https://cycu.top/labs/${slug}/" target="_blank" rel="noopener">${t}</a></h3></header><p>${d}</p></article>`).join('\n')}
			</div>
			<ul class="actions">
				<li><a href="${P}labs.html" class="button">浏览 Labs 专题合集（${totalLabsArticles} 篇）→</a></li>
				<li><a href="https://cycu.top/labs/" class="button alt" target="_blank" rel="noopener">访问全部项目落地页 →</a></li>
			</ul>
			</div>
		</section>

		<!-- Section: 站内搜索 -->
		<section class="alt reveal">
			<div class="inner">
			<header class="major">
				<h2>站内搜索</h2>
			</header>
			<p>输入关键词即见联想建议，回车直达搜索结果；↑↓ 选择、Esc 关闭。</p>
			<div class="row">
				<div class="4 12"><label class="sr-only" for="site-search">搜索关键词</label><input type="search" id="site-search" class="text" placeholder="输入关键词搜索…" aria-label="搜索关键词" autocomplete="off" enterkeyhint="search" /></div>
				<div class="4 12"><a href="${P}search.html" class="button">搜索</a></div>
			</div>
			</div>
		</section>

		<script>
		(function () {
			var input = document.getElementById('site-search');
			if (!input) return;
			var P = '${P}';
			// 联想下拉容器：包住输入框，下拉项绝对定位
			var wrap = document.createElement('div');
			wrap.className = 'search-wrap';
			input.parentNode.insertBefore(wrap, input);
			wrap.appendChild(input);
			var box = document.createElement('div');
			box.className = 'search-suggest';
			box.id = 'search-suggest';
			box.setAttribute('role', 'listbox');
			box.setAttribute('aria-label', '搜索建议');
			box.hidden = true;
			wrap.appendChild(box);
			input.setAttribute('aria-controls', 'search-suggest');
			input.setAttribute('aria-autocomplete', 'list');

			var INDEX = null, pending = null, active = -1;
			function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
			function hl(text, q) {
				var t = String(text), i = t.toLowerCase().indexOf(q);
				if (i < 0) return esc(t);
				return esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length));
			}
			function load() {
				if (INDEX) return Promise.resolve(INDEX);
				if (pending) return pending;
				pending = fetch(P + 'search-index.json')
					.then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
					.then(function (d) { INDEX = d; return d; })
					.catch(function () { pending = null; return Promise.resolve([]); });
				return pending;
			}
			function close() {
				box.hidden = true;
				active = -1;
				input.removeAttribute('aria-activedescendant');
				Array.prototype.slice.call(box.querySelectorAll('.is-active')).forEach(function (a) {
					a.classList.remove('is-active');
					a.setAttribute('aria-selected', 'false');
				});
			}
			function go(q) {
				if (!q) { input.focus(); return; }
				location.href = P + 'search.html?q=' + encodeURIComponent(q);
			}
			function render() {
				var q = input.value.trim().toLowerCase();
				if (!q) { close(); return; }
				load().then(function (data) {
					var items = data.filter(function (p) {
						var ok = p.t.toLowerCase().indexOf(q) >= 0 || p.g.some(function (g) { return g.toLowerCase().indexOf(q) >= 0 }) || (p.c && p.c.toLowerCase().indexOf(q) >= 0);
						if (!ok && Array.isArray(p.o)) ok = p.o.some(function (s) { return s.toLowerCase().indexOf(q) >= 0 });
						if (!ok && p.x) ok = p.x.toLowerCase().indexOf(q) >= 0;
						return ok;
					}).slice(0, 7);
					if (!items.length) {
						box.innerHTML = '<div class="s-empty">没有匹配「' + esc(input.value.trim()) + '」的文章</div>';
						box.hidden = false;
						active = -1;
						return;
					}
					box.innerHTML = items.map(function (p, i) {
						var id = 'ss-' + i;
						return '<a id="' + id + '" href="' + P + 'posts/' + p.s + '.html" role="option" aria-selected="false"><span class="s-title">' + hl(p.t, q) + '</span><span class="s-meta">' + esc(p.c || '') + (p.d ? ' · ' + esc(p.d) : '') + '</span></a>';
					}).join('');
					box.hidden = false;
					active = -1;
					input.removeAttribute('aria-activedescendant');
				});
			}
			function move(delta) {
				var links = Array.prototype.slice.call(box.querySelectorAll('a'));
				if (!links.length) return;
				active = (active + delta + links.length) % links.length;
				links.forEach(function (a, i) {
					var on = i === active;
					a.classList.toggle('is-active', on);
					a.setAttribute('aria-selected', on ? 'true' : 'false');
				});
				input.setAttribute('aria-activedescendant', links[active].id);
				links[active].scrollIntoView({ block: 'nearest' });
			}
			var timer = null;
			input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(render, 120); });
			input.addEventListener('keydown', function (e) {
				if (e.key === 'Enter') {
					var links = Array.prototype.slice.call(box.querySelectorAll('a'));
					if (active >= 0 && links[active]) { location.href = links[active].href; e.preventDefault(); return; }
					e.preventDefault();
					go(input.value.trim());
					return;
				}
				if (e.key === 'ArrowDown') { if (!box.hidden) { e.preventDefault(); move(1); } }
				else if (e.key === 'ArrowUp') { if (!box.hidden) { e.preventDefault(); move(-1); } }
				else if (e.key === 'Escape') { close(); }
			});
			document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(); });
			box.addEventListener('mousedown', function (e) { e.preventDefault(); });
		})();
		</script>
` + footerClose(P)
  return html
}

function shortcutPanel(P, newer, older) {
  return `
		<!-- 键盘快捷键 -->
		<button id="kbd-toggle" class="kbd-toggle" aria-label="显示键盘快捷键" title="键盘快捷键 (?)">?</button>
		<div id="kbd-help" class="kbd-help" hidden role="dialog" aria-label="键盘快捷键">
			<h4>键盘快捷键</h4>
			<dl>
				<dt>?</dt><dd>显示 / 隐藏本面板</dd>
				<dt>B</dt><dd>回到页首</dd>
				<dt>T</dt><dd>跳到本文目录</dd>
				<dt>E</dt><dd>跳到文章末尾关键词</dd>
				<dt>J</dt><dd>更新一篇${newer ? '' : '（无）'}</dd>
				<dt>K</dt><dd>更早一篇${older ? '' : '（无）'}</dd>
				<dt>S</dt><dd>打开站内搜索</dd>
				<dt>A</dt><dd>打开归档页</dd>
				<dt>H</dt><dd>回到首页</dd>
				<dt>Esc</dt><dd>关闭本面板</dd>
			</dl>
		</div>
`
}

function buildPost(p, posts) {
  const P = '../'
  const idx = posts.findIndex(x => x.slug === p.slug)
  const newer = idx > 0 ? posts[idx - 1] : null
  const older = idx >= 0 && idx < posts.length - 1 ? posts[idx + 1] : null
  const related = pickRelated(p, posts)
  const tocHtml = p.toc && p.toc.length ? `<nav id="post-toc" class="side-block post-toc"><h4><span class="icon">${svgIcon('list')}</span> 本文目录</h4><button type="button" class="toc-toggle" aria-expanded="true" aria-controls="toc-list" title="收起/展开目录"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg><span class="toc-toggle-label">收起目录</span></button><ul id="toc-list">${p.toc.map(h => `<li><a href="#${escHtml(h.id)}">${escHtml(h.text)}</a></li>`).join('')}</ul></nav>` : ''
  const catCount = {}
  for (const x of posts) catCount[x.domain] = (catCount[x.domain] || 0) + 1
  const catHtml = `<nav class="side-block post-cats"><h4><span class="icon">${svgIcon('grid')}</span> 分类浏览</h4><ul>
    <li><a href="${P}categories.html">全部分类 <small>${Object.keys(catCount).length}</small></a></li>
    ${DOMAIN_ORDER.filter(d => catCount[d]).map(d => `<li><a href="${P}categories.html#${catAnchor(d)}"${d === p.domain ? ' aria-current="page"' : ''}>${escHtml(d)} <small>${catCount[d]}</small></a></li>`).join('\n    ')}
  </ul></nav>`
  const tagHtml = p.tags.length ? `<nav class="side-block post-tags"><h4><span class="icon">${svgIcon('tags')}</span> 本文关键词</h4><div class="tag-cloud">${p.tags.map(t => `<a href="${P}search.html?q=${encodeURIComponent(t)}" rel="tag">${escHtml(t)}</a>`).join('')}</div></nav>` : ''
  const sideRelatedHtml = related.length ? `<nav class="side-block post-related"><h4><span class="icon">${svgIcon('newspaper')}</span> 同话题文章</h4><ul>${related.map(r => `<li><a href="${P}posts/${r.slug}.html">${escHtml(r.title)}</a></li>`).join('')}</ul></nav>` : ''
  const sidebarHtml = `<aside class="post-sidebar">${catHtml}${tagHtml}${tocHtml}${sideRelatedHtml}</aside>`
  const blogPosting = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: p.title,
    description: p.excerpt,
    author: { '@type': 'Person', name: p.author },
    publisher: { '@type': 'Organization', name: SITE.company, alternateName: SITE.companyShort },
    datePublished: p.date || '',
    dateModified: p.date || '',
    image: `${SITE.url}${p.firstImage && !/\.svg$/i.test(p.firstImage) ? p.firstImage : 'images/og-default.png'}`,
    mainEntityOfPage: `${SITE.url}posts/${p.slug}.html`,
    keywords: p.tags.join(', '),
    articleSection: p.tags.join(', '),
    wordCount: p.wordCount || 0,
    timeRequired: `PT${Math.max(1, parseInt(p.readingTime, 10) || 1)}M`,
    inLanguage: 'zh-CN',
  })
  // Social crawlers do not render SVG, so only raster first images are used for og:image
  const ogImagePath = p.firstImage && !/\.svg$/i.test(p.firstImage) ? p.firstImage : 'images/og-default.png'
  let html = headOpen(p.title + ' — ' + SITE.nameZh, p.excerpt, P, true, [blogPosting, breadcrumbJsonLd(p)], {
    path: `posts/${p.slug}.html`,
    image: ogImagePath,
    type: 'article',
    keywords: [...p.tags, SITE.nameZh, SITE.companyShort, 'AI'].join(', '),
    published: p.date || '',
    modified: p.date || '',
    tags: p.tags,
    // 键盘快捷键数据由 main.js 消费：slug 经 body data 属性传递，逻辑外部化去重
    bodyAttrs: ` data-kbd-base="${P}" data-kbd-newer="${newer ? newer.slug : ''}" data-kbd-older="${older ? older.slug : ''}"`,
  })
  html += headerOpen(P)
  html += `
		<!-- Banner -->
		<section id="banner">
			<div class="inner">
				<header class="major">
					<h1>${escHtml(p.title)}</h1>
					${p.subtitle ? `<p>${escHtml(p.subtitle)}</p>` : ''}
				</header>
			</div>
		</section>

		<!-- Meta -->
		<section class="post-header-meta">
			<div class="post-meta-card">
				<span class="meta-item"><span class="icon">${svgIcon('user')}</span> ${escHtml(p.author)}</span>
				<span class="meta-item"><span class="icon">${svgIcon('calendar')}</span> ${escHtml(p.date)}</span>
				${p.readingTime ? `<span class="meta-item"><span class="icon">${svgIcon('clock')}</span> ${escHtml(p.readingTime)}</span>` : ''}
				<span class="meta-item meta-domain"><span class="icon">${svgIcon('grid')}</span> <a href="${P}categories.html#${catAnchor(p.domain)}">${escHtml(p.domain)}</a></span>
				${p.tags.length ? `<span class="meta-item meta-tags">${p.tags.map(t => `<a href="${P}search.html?q=${encodeURIComponent(t)}">${escHtml(t)}</a>`).join('')}</span>` : ''}
				<span class="reading-tools" role="group" aria-label="阅读字号设置">
					<span class="reading-tools-label">字号</span>
					<button type="button" class="font-btn" data-font="down" aria-label="缩小正文字号">A−</button>
					<button type="button" class="font-btn" data-font="reset" aria-label="恢复默认字号">A</button>
					<button type="button" class="font-btn" data-font="up" aria-label="放大正文字号">A＋</button>
				</span>
			</div>
		</section>

		<!-- Content + TOC -->
		<section class="post-layout">
			${sidebarHtml}
			<div class="post-content">
${p.html}
${p.tags.length ? `<footer class="post-keywords"><span class="icon">${svgIcon('tags')}</span> <strong>关键词：</strong>${p.tags.map(t => `<a href="${P}search.html?q=${encodeURIComponent(t)}" rel="tag">${escHtml(t)}</a>`).join(' · ')}</footer>` : ''}
			</div>
		</section>
` + (related.length ? `
		<!-- Related -->
		<section>
			<header class="major">
				<h2>相关话题</h2>
			</header>
			<div class="posts">
` + related.map((r, i) => postCard(r, P, i + 1)).join('\n') + `
			</div>
		</section>
` : '') + `
		<!-- Back -->
		<section class="alt">
			<header class="major">
				<h2>返回</h2>
			</header>
			<nav class="post-pager">
				${older ? `<a href="${P}posts/${older.slug}.html" class="pager-prev" title="${escHtml(older.title)}">← 更早一篇：${escHtml(older.title.length > 24 ? older.title.slice(0, 24) + '…' : older.title)}</a>` : '<span></span>'}
				${newer ? `<a href="${P}posts/${newer.slug}.html" class="pager-next" title="${escHtml(newer.title)}">更新一篇：${escHtml(newer.title.length > 24 ? newer.title.slice(0, 24) + '…' : newer.title)} →</a>` : '<span></span>'}
			</nav>
			<ul class="actions">
				<li><a href="${P}index.html" class="button big"><span class="label">← 返回文章列表</span></a></li>
			</ul>
		</section>
` + footerClose(P) + shortcutPanel(P, newer, older)
  return html
}

function build404(posts) {
  const P = './'
  let html = headOpen('页面未找到 — ' + SITE.nameZh, `您访问的页面不存在或已移除。请返回首页或搜索关键词，从 ${posts.length} 篇文章中找到内容。`, P, false, null, {
    path: '404.html',
    keywords: '404, 页面未找到, ' + SITE.nameZh,
    robots: 'noindex, follow',
  })
  html += headerOpen(P)
  html += `
		<!-- 404 -->
		<section id="banner">
			<div class="inner">
				<header class="major">
					<h1>404 — 页面未找到</h1>
					<p>您访问的页面不存在，或文章已移除。可以返回首页，或搜索关键词查找替代内容。</p>
				</header>
				<ul class="actions">
					<li><a href="${P}index.html" class="button big"><span class="label">← 返回首页</span></a></li>
					<li><a href="${P}archive.html" class="button"><span class="label">全部 ${posts.length} 篇文章</span></a></li>
					<li><a href="${P}search.html" class="button"><span class="label">搜索</span></a></li>
				</ul>
			</div>
		</section>
` + footerClose(P)
  return html
}

function buildAbout(posts) {
  const P = './'
  let html = headOpen('关于 — ' + SITE.nameZh, `关于${SITE.company}（简称"${SITE.companyShort}"）——专注于人工智能、风险控制与产业研究。`, P, true, null, {
    path: 'about.html',
    image: 'images/pic10.jpg',
    keywords: `${SITE.company}, ${SITE.companyShort}, 关于, AI, 风险控制, 产业研究`,
  })
  html += headerOpen(P)
  html += `
		<!-- Banner -->
		<section id="banner">
			<div class="inner">
				<header class="major">
					<h1>关于</h1>
					<p>${escHtml(SITE.description)}</p>
				</header>
			</div>
		</section>

		<section>
			<div class="inner">
			<header class="major">
				<h2>关于本站</h2>
			</header>
			<p><strong>${SITE.company}</strong>（简称"揽月界科技"）是一家产学研结合的前沿研究型综合企业，聚焦人工智能、风险控制与产业应用。</p>
			<p>创始人 pan：中央财经大学风险科学与智能保险创新研究中心研究员，尘渊文化创始人，临港新片区上海揽月界科技有限公司负责人，四川西部专精特新企业联盟创始会员。</p>
			<p>本站共收录 <strong>${posts.length}</strong> 篇文章，涵盖 AI 研究、科技产业、经济观察等领域；内容以 markdown 管理，静态构建后零依赖部署。</p>
			<h3>联系方式</h3>
			<p>邮箱：<a href="mailto:${SITE.email}">${SITE.email}</a></p>
			<p>微信公众号：${escHtml(SITE.wechat)}</p>
			<h3>项目落地页</h3>
			<p>技术研究报告与产品方案落地页（<a href="https://cycu.top/labs/" target="_blank" rel="noopener">cycu.top/labs</a>）：</p>
			<ul>
				<li><a href="https://cycu.top/labs/01-high-dim-reliability/" target="_blank" rel="noopener">让 AI 学会说「我不知道」· 高维空间与可靠性</a></li>
				<li><a href="https://cycu.top/labs/02-meta-learning/" target="_blank" rel="noopener">区分「想得更久」和「学会适应」· 元学习与适应协议</a></li>
				<li><a href="https://cycu.top/labs/03-agent-long-horizon/" target="_blank" rel="noopener">长任务，为什么越走越难 · 智能体长时程可靠性</a></li>
				<li><a href="https://cycu.top/labs/04-hybrid-ai-arch/" target="_blank" rel="noopener">让不同模型协同，先立规矩再谈性能 · 混合 AI 架构</a></li>
				<li><a href="https://cycu.top/labs/05-perception-programming/" target="_blank" rel="noopener">安全保证的账，一分不多一分不少 · 感知编程</a></li>
				<li><a href="https://cycu.top/labs/06-bayesian-optimization/" target="_blank" rel="noopener">哪些「更优选择」，其实无法被预判 · 贝叶斯优化</a></li>
				<li><a href="https://cycu.top/labs/07-smart-agri-insurance/" target="_blank" rel="noopener">把每一块地、每一张保单对上号 · 智慧农险数字化平台</a></li>
				<li><a href="https://cycu.top/labs/08-space-air-ground-sensing/" target="_blank" rel="noopener">看见之后，得有人管 · 空天地智能感知平台</a></li>
				<li><a href="https://cycu.top/labs/09-bajie-pig-platform/" target="_blank" rel="noopener">让风险在赔付之前就被处理 · 八戒安心生猪平台</a></li>
				<li><a href="https://cycu.top/labs/10-lac/" target="_blank" rel="noopener">图层即代码 · LAC 可运行参考实现</a></li>
			</ul>
			<ul class="actions">
					<li><a href="${P}index.html" class="button">浏览文章</a></li>
					<li><a href="${P}archive.html" class="button alt">查看归档</a></li>
				</ul>
			</div>
		</section>
` + footerClose(P)
  return html
}

function buildSearchPage(posts) {
  const P = './'
  let html = headOpen('搜索 — ' + SITE.nameZh, `搜索${SITE.nameZh}的全部文章——按标题、摘要、标签与日期快速查找 AI 研究与产业分析内容。`, P, true, null, {
    path: 'search.html',
    image: 'images/pic10.jpg',
    keywords: `${SITE.nameZh}, 搜索, 文章检索, AI, 研究, 标签`,
    extraHead: `\n\t\t<link rel="preload" as="fetch" href="${P}search-index.json" />`,
  })
  html += headerOpen(P)
  html += `
		<!-- Banner -->
		<section id="banner">
			<div class="inner">
				<header class="major">
					<h1>搜索文章</h1>
					<p>${escHtml(SITE.description)}</p>
				</header>
			</div>
		</section>

		<section>
			<div class="inner">
			<label class="sr-only" for="q">搜索关键词</label>
			<input type="search" id="q" class="text" placeholder="输入关键词…" aria-label="搜索关键词" autocomplete="off" enterkeyhint="search" style="width:100%;margin-bottom:1rem" />
			<div id="results" aria-live="polite"></div>
			</div>
		</section>
` + footerClose(P).replace('\t</body>\n</html>\n', '') + `
		<script>
		(function () {
			var P = '${P}posts/';
			var input = document.getElementById('q');
			var results = document.getElementById('results');
			var initial = new URLSearchParams(location.search).get('q') || '';
			input.value = initial;
			try { input.focus(); if (initial) input.setSelectionRange(initial.length, initial.length); } catch (e) {}
			function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;') }
			function hl(text, q) {
				var t = String(text), i = t.toLowerCase().indexOf(q);
				if (i < 0) return esc(t);
				return esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length));
			}
			// 索引外置为 search-index.json，异步加载；成功后缓存，失败可重试
			var DATA = null, pending = null;
			function load() {
				if (DATA) return Promise.resolve(DATA);
				if (pending) return pending;
				results.innerHTML = '<p>正在加载搜索索引…</p>';
				pending = fetch('${P}search-index.json')
					.then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
					.then(function (d) { DATA = d; return d; })
					.catch(function (err) {
						pending = null;
						results.innerHTML = '<p>无法加载搜索索引（' + esc(err.message) + '）。请通过 GitHub Pages 等 HTTP 服务访问本站后重试。</p>';
						throw err;
					});
				return pending;
			}
			var timer = null;
			function run() {
				var q = input.value.trim().toLowerCase();
				try { history.replaceState(null, '', q ? '${P}search.html?q=' + encodeURIComponent(q) : '${P}search.html'); } catch (e) {}
				if (!q) { results.innerHTML = '<p>输入至少 1 个字符开始搜索。</p>'; return }
				load().then(function () {
					// Relevance sort: title > excerpt > tags > domain > body
					var scored = DATA.map(function (p) {
						var s = 0;
						if (p.t.toLowerCase().includes(q)) s += 100;
						if (p.e.toLowerCase().includes(q)) s += 40;
						if (p.g.some(function (g) { return g.toLowerCase().includes(q) })) s += 20;
						if ((p.c || '').toLowerCase().includes(q)) s += 15;
						if ((p.o || []).some(function (o) { return o.toLowerCase().includes(q) })) s += 15;
						if (p.d.toLowerCase().includes(q)) s += 10;
						if (p.x && p.x.toLowerCase().includes(q)) s += 5;
						return { p: p, s: s };
					}).filter(function (x) { return x.s > 0 })
						.sort(function (a, b) { return b.s - a.s || (a.p.d < b.p.d ? 1 : -1); });
					var hits = scored.map(function (x) { return x.p });
					if (!hits.length) { results.innerHTML = '<p>没有匹配「' + esc(input.value.trim()) + '」的文章，试试其他关键词。</p>'; return }
					results.innerHTML = '<h2>' + hits.length + ' 条结果</h2>' + hits.map(function (p) {
						return '<article><h3><a href="' + P + p.s + '.html">' + hl(p.t, q) + '</a></h3><p>' + hl(p.e, q) + '</p><p><small>' + p.d + (p.c ? ' · ' + esc(p.c) : '') + (p.g.length ? ' · ' + esc(p.g.join(' / ')) : '') + '</small></p></article>';
					}).join('');
				}).catch(function () {});
			}
			input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 120); });
			run();
		})();
		</script>
	</body>
</html>
`
  return html
}

// 分类领域锚点：空格→连字符，不用百分号编码（浏览器会先解码 URL 片段再匹配 id）
function catAnchor(d) { return String(d).replace(/\s+/g, '-') }

function buildCategories(posts) {
  const P = './'
  const domains = {}
  for (const p of posts) (domains[p.domain] = domains[p.domain] || []).push(p)
  const totalTopics = new Set(posts.flatMap(p => p.topics)).size
  let html = headOpen('分类 — ' + SITE.nameZh, `按领域与主题浏览${SITE.nameZh}全部文章：${DOMAIN_ORDER.join('、')}，共 ${domains ? Object.keys(domains).length : 0} 个领域。`, P, true, null, {
    path: 'categories.html',
    image: 'images/pic10.jpg',
    keywords: `${SITE.nameZh}, 分类, 主题, 领域, 文章索引`,
  })
  html += headerOpen(P)
  html += `
		<!-- Banner -->
		<section id="banner">
			<div class="inner">
				<header class="major">
					<h1>分类浏览</h1>
					<p>${posts.length} 篇文章 · ${Object.keys(domains).length} 个领域 · ${totalTopics} 个细分主题</p>
				</header>
			</div>
		</section>

		<section>
			<div class="inner">
				<nav class="cat-quick" aria-label="领域快速跳转"><ul>
${DOMAIN_ORDER.filter(d => domains[d]).map(d => `<li><a href="#${catAnchor(d)}">${escHtml(d)} <small>${domains[d].length}</small></a></li>`).join('\n')}
				</ul></nav>
` + DOMAIN_ORDER.filter(d => domains[d]).map(d => {
    const list = domains[d].slice().sort((a, b) => b.date.localeCompare(a.date))
    // 按二级主题分组
    const byTopic = {}
    for (const p of list) for (const t of p.topics) (byTopic[t] = byTopic[t] || []).push(p)
    return `
			<div class="cat-domain" id="${catAnchor(d)}">
				<h2 class="cat-domain-label">${escHtml(d)} <small>${list.length} 篇</small></h2>
				<p class="cat-domain-desc">${escHtml(DOMAIN_META[d] || '')}</p>
` + Object.keys(byTopic).sort((a, b) => byTopic[b].length - byTopic[a].length).map(t => `
				<div class="cat-topic">
					<h3>${escHtml(t)} <small>${byTopic[t].length}</small></h3>
					<ul>
${byTopic[t].map(p => `\t\t\t\t\t\t<li><a href="${P}posts/${p.slug}.html">${escHtml(p.title)}</a> <small>${escHtml((p.date || '').slice(0, 10))}</small></li>`).join('\n')}
					</ul>
				</div>`).join('\n') + `
			</div>`
  }).join('\n') + `
			</div>
		</section>
` + footerClose(P)
  return html
}

function buildArchive(posts) {
  const P = './'
  const groups = {}
  for (const p of posts) {
    const y = (p.date || '未标注日期').slice(0, 4)
    ;(groups[y] = groups[y] || []).push(p)
  }
  let html = headOpen('归档 — ' + SITE.nameZh, `浏览${SITE.nameZh}全部 ${posts.length} 篇文章的按年份归档，涵盖 AI 研究、科技产业与经济观察。`, P, true, null, {
    path: 'archive.html',
    image: 'images/pic10.jpg',
    keywords: `${SITE.nameZh}, 归档, 文章列表, AI, 研究, 科技, 经济`,
  })
  html += headerOpen(P)
  html += `
		<!-- Banner -->
		<section id="banner">
			<div class="inner">
				<header class="major">
					<h1>全部文章（${posts.length} 篇）</h1>
					<p>${escHtml(SITE.description)}</p>
				</header>
			</div>
		</section>

		<section>
			<div class="inner">
` + Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0])).map(([year, list]) => `
			<div class="archive-year">
				<h2 class="archive-year-label">${escHtml(year)}</h2>
				<ul class="archive-list">
${list.map(p => `\t\t\t\t\t<li><a href="${P}posts/${p.slug}.html">${escHtml(p.title)}</a> <small>${escHtml((p.date || '').slice(0, 10))}</small></li>`).join('\n')}
				</ul>
			</div>`).join('\n') + `
			</div>
		</section>
` + footerClose(P)
  return html
}

// Labs 专题合集页：10 个研究项目 + 对应深度文章，指向 cycu.top/labs/
const LABS_PROJECTS = [
  { id: '01-high-dim-reliability', title: '让 AI 学会说「我不知道」', desc: '高维可靠性：把「不确定」变成可度量、可回退的显式信号' },
  { id: '02-meta-learning', title: '区分「想得更久」和「学会适应」', desc: '元学习：把「想得更久」和「学会适应」拆成两条不同的能力线' },
  { id: '03-agent-long-horizon', title: '长任务，为什么越走越难', desc: '长时程执行：为什么长任务越往后越容易走偏' },
  { id: '04-hybrid-ai-arch', title: '让不同模型协同，先立规矩再谈性能', desc: '混合 AI 架构：多模型协同的分层与约束，先立规矩再谈性能' },
  { id: '05-perception-programming', title: '安全保证的账，一分不多一分不少', desc: '感知编程：安全保证的边界与证书，不多给一分、不少算一分' },
  { id: '06-bayesian-optimization', title: '哪些「更优选择」，其实无法被预判', desc: '贝叶斯优化：预注册纪律下，哪些更优选择其实不可预判' },
  { id: '07-smart-agri-insurance', title: '把每一块地、每一张保单对上号', desc: '智慧农业保险：地块与保单的对应关系，把风险算清楚' },
  { id: '08-space-air-ground-sensing', title: '看见之后，得有人管', desc: '空天地感知：看见之后，谁来管、怎么管' },
  { id: '09-bajie-pig-platform', title: '让风险在赔付之前就被处理', desc: '八戒猪平台：让风险在赔付之前就被处理掉' },
  { id: '10-lac', title: '图层即代码：一份语义图的可审计编译', desc: 'LAC（Layers as Code）：一份语义图的可审计编译与运行' },
]

// 文章 slug -> Labs 项目 id（与文章页脚引流链接保持一致）
const LAB_ARTICLE_MAP = {
  'evidence-guard-citation-verification': '01-high-dim-reliability',
  'evidence-verification-basis': '01-high-dim-reliability',
  'publisher-at-least-once': '01-high-dim-reliability',
  'cognitive-retention-anti-dependence': '02-meta-learning',
  'shuangxian-dual-line-accessibility': '02-meta-learning',
  'decision-ledger-agent-governance': '04-hybrid-ai-arch',
  'hybrid-ai-v05-layered-architecture': '04-hybrid-ai-arch',
  'handoff-lossless-handoff': '04-hybrid-ai-arch',
  'product-mvp-definition-and-acceptance': '04-hybrid-ai-arch',
  'a-rsi-deliverables-version-discipline': '05-perception-programming',
  'compliance-layer-shadow-strategy': '05-perception-programming',
  'reproducibility-checklist-mechanical-audit': '05-perception-programming',
  'delta-v-diag-preregistration': '06-bayesian-optimization',
  'glm-rate-pricing-actuarial': '07-smart-agri-insurance',
  'llm-unit-economics-cost': '07-smart-agri-insurance',
  'glm-pricing-workbench-runtime-constraints': '07-smart-agri-insurance',
  'roi-takt-simulator-accounting-per-station': '07-smart-agri-insurance',
  'fewshot-changeover-offline-calibration': '08-space-air-ground-sensing',
  'code2video-as-code-rendering': '10-lac',
  'anime-avatar-deterministic-generation': '10-lac',
  'lac-reference-anti-false-green': '10-lac',
}

function buildLabs(posts) {
  const P = './'
  const bySlug = new Map(posts.map(p => [p.slug, p]))
  const labs = LABS_PROJECTS.map(lab => {
    const list = Object.keys(LAB_ARTICLE_MAP)
      .filter(s => LAB_ARTICLE_MAP[s] === lab.id && bySlug.has(s))
      .map(s => bySlug.get(s))
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    return { ...lab, list }
  })
  const totalArticles = labs.reduce((n, l) => n + l.list.length, 0)

  let html = headOpen('Labs 研究项目 — ' + SITE.nameZh, `Labs 研究项目专题合集：${labs.length} 个研究项目、${totalArticles} 篇深度文章，涵盖可靠性、元学习、混合 AI、感知编程、农业保险与图层即代码等方向。`, P, true, null, {
    path: 'labs.html',
    image: 'images/og-default.png',
    keywords: `${SITE.nameZh}, Labs, 研究项目, 可靠性, 元学习, 混合AI, 感知编程, 农业保险, LAC`,
  })
  html += headerOpen(P)
  html += `
		<!-- Banner -->
		<section id="banner">
			<div class="inner">
				<header class="major">
					<h1>Labs 研究项目</h1>
					<p>${labs.length} 个项目 · ${totalArticles} 篇深度文章</p>
				</header>
			</div>
		</section>

		<section>
			<div class="inner">
				<nav class="cat-quick" aria-label="项目快速跳转"><ul>
${labs.map(l => `<li><a href="#${l.id}">${escHtml(l.title)} <small>${l.list.length}</small></a></li>`).join('\n')}
				</ul></nav>
` + labs.map(lab => `
				<div class="cat-domain" id="${lab.id}">
					<h2 class="cat-domain-label">${escHtml(lab.title)} <small>${lab.list.length} 篇</small></h2>
					<p class="cat-domain-desc">${escHtml(lab.desc)} · <a href="https://cycu.top/labs/${lab.id}/" target="_blank" rel="noopener">项目详情 →</a></p>
${lab.list.length ? `					<ul class="cat-topic">
${lab.list.map(p => `\t\t\t\t\t\t<li><a href="${P}posts/${p.slug}.html">${escHtml(p.title)}</a> <small>${escHtml((p.date || '').slice(0, 10))}</small></li>`).join('\n')}
					</ul>` : `					<p class="cat-domain-desc">该项目暂无对应文章，<a href="https://cycu.top/labs/${lab.id}/" target="_blank" rel="noopener">直接查看项目 →</a></p>`}
				</div>`).join('\n') + `
			</div>
		</section>
` + footerClose(P)
  return html
}

// RSS 2.0 订阅源：最新 20 篇（posts 已按日期降序），供 RSS 阅读器/聚合器订阅
function buildFeed(posts) {
  const rfc822 = (d) => {
    const t = new Date(String(d || '').slice(0, 10) + 'T00:00:00Z')
    return isNaN(t) ? new Date().toUTCString() : t.toUTCString()
  }
  const items = posts.slice(0, 20).map(p => {
    // 全文输出（content:encoded）：RSS 阅读器与 AI 聚合器无需跳转即可获取正文；
    // 正文内相对链接（../ 前缀）转为站点绝对地址
    const full = (p.html || '')
      .replace(/(href|src)="\.\.\//g, `$1="${SITE.url}`)
      .replace(/<script[\s\S]*?<\/script>/g, '')
    return `
			<item>
				<title>${escHtml(p.title)}</title>
				<link>${SITE.url}posts/${p.slug}.html</link>
				<guid isPermaLink="true">${SITE.url}posts/${p.slug}.html</guid>
				<description>${escHtml(p.excerpt)}</description>
				<content:encoded><![CDATA[${full}]]></content:encoded>
				<pubDate>${rfc822(p.date)}</pubDate>
				<author>${escHtml(p.author)}</author>
				<category>${p.tags.map(t => escHtml(t)).join(',')}</category>
			</item>`
  }).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
	<channel>
		<title>${escHtml(SITE.nameZh)}</title>
		<link>${SITE.url}</link>
		<description>${escHtml(SITE.description)}</description>
		<language>zh-cn</language>
		<lastBuildDate>${rfc822(posts[0] ? posts[0].date : '')}</lastBuildDate>
		<atom:link href="${SITE.url}feed.xml" rel="self" type="application/rss+xml" />
${items}
	</channel>
</rss>
`
}

function buildSitemap(posts) {
  const latest = posts.reduce((m, p) => ((p.date || '') > m ? p.date : m), '')
  const t = latest || today()
  const urls = [
    { loc: 'index.html', lastmod: t, changefreq: 'daily', priority: '1.0' },
    { loc: 'about.html', lastmod: t, changefreq: 'monthly', priority: '0.5' },
    { loc: 'categories.html', lastmod: t, changefreq: 'weekly', priority: '0.8' },
    { loc: 'search.html', lastmod: t, changefreq: 'monthly', priority: '0.3' },
    { loc: 'archive.html', lastmod: t, changefreq: 'weekly', priority: '0.7' },
    { loc: 'labs.html', lastmod: t, changefreq: 'weekly', priority: '0.8' },
    ...posts.map(p => ({ loc: `posts/${p.slug}.html`, lastmod: p.date || t, changefreq: 'weekly', priority: '0.8', image: p.firstImage || '' })),
  ]
  const xmlLoc = loc => (SITE.url + loc).replace(/ /g, '%20').replace(/&/g, '&amp;')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(u => `  <url>
    <loc>${xmlLoc(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${u.image ? `\n    <image:image><image:loc>${xmlLoc(u.image)}</image:loc></image:image>` : ''}
  </url>`).join('\n')}
</urlset>`
}

// ---------- llms.txt / llms-full.txt（AI 可发现性） ----------
// 动态生成而非手维护：文章清单与站点元信息随构建自动更新，
// 链接一律用 SITE.url 绝对地址（GitHub Pages 子路径下根相对路径会 404）。
function buildLlms(posts) {
  const groups = DOMAIN_ORDER
    .map(d => ({ domain: d, items: posts.filter(p => p.domain === d) }))
    .filter(g => g.items.length)
  const grouped = groups
    .map(g => `## ${g.domain}\n\n` + g.items
      .map(p => `- [${p.title}](${SITE.url}posts/${p.slug}.html)：${(p.excerpt || '').slice(0, 100)}`)
      .join('\n'))
    .join('\n\n')
  return `# ${SITE.company}（${SITE.nameZh}）

> ${SITE.description} | ${SITE.url}

上海揽月界科技有限公司（简称"揽月界"）是一家专注于人工智能与风险控制的前沿科技企业，核心业务涵盖智能保险、畜牧业风险监测、农业标准化数据库。本博客沉淀 AI 领域的产业研究与技术深度文章，涵盖大模型、智能体、芯片算力、多模态、具身智能、AI for Science、治理安全与产业经济等方向。

## 联系方式

- 邮箱：${SITE.email}
- 公众号：尘渊文化

## 产品平台

- 生猪养殖风险监测：https://szxt.cycu.top
- 牦牛监测和智能保险：https://agri.cycu.top
- 农业标准化基础数据库：https://risk.cycu.top

## Labs 研究项目

- [Labs 项目索引](https://cycu.top/labs/) — 10 个研究项目的统一入口

## 全部研究文章（${posts.length} 篇，按领域分组）

${grouped}

## 可选：详细内容

- [llms-full.txt](${SITE.url}llms-full.txt) — 包含所有文章摘要、日期与关键词的完整版
`
}

function buildLlmsFull(posts) {
  const header = `# ${SITE.company}（${SITE.nameZh}）— 全部文章详细索引\n\n> ${SITE.description} | ${SITE.url}\n\n共 ${posts.length} 篇。每篇包含标题、链接、日期、领域、关键词与摘要。\n`
  const body = posts.map(p => `## ${p.title}\n\n- 链接：${SITE.url}posts/${p.slug}.html\n- 日期：${(p.date || '').slice(0, 10)}\n- 领域：${p.domain || ''}\n- 关键词：${(p.tags || []).join('、')}\n\n${p.excerpt || ''}\n`).join('\n---\n\n')
  return header + '\n' + body
}

function today() { return new Date().toISOString().slice(0, 10) }

// ---------- main ----------
// 安全网：把根绝对内链（/posts/…、/images/…、/assets/…、/index.html 等）转成相对路径。
// 站点部署在 GitHub Pages 项目子路径（如 /lanyuejie-blog/）下，根绝对内链会解析到站点根而 404。
function fixAbs(html, P) {
  // 仅匹配 href/src="/X"（X 不以 / 开头），不触碰协议相对 //、外部 https: 与锚点 #
  return html.replace(/(href|src)="\/(?=[^/])/g, `$1="${P}`)
}
// 对全部生成的 .html 统一应用 fixAbs：posts/ 下用 '../'，其余用 './'
function fixAllAbs() {
  for (const f of readdirSync(OUT)) {
    const fp = join(OUT, f)
    if (f === 'posts') {
      for (const pf of readdirSync(fp)) {
        if (!pf.endsWith('.html')) continue
        writeFileSync(join(fp, pf), fixAbs(readFileSync(join(fp, pf), 'utf8'), '../'))
      }
    } else if (f.endsWith('.html')) {
      writeFileSync(fp, fixAbs(readFileSync(fp, 'utf8'), './'))
    }
  }
}

// 规范化日期：YYYY-MM-DD 保持；ISO 时间戳取日期部分；YYYY-MM 取月初；否则尝试从 slug 前缀提取
function normDate(d, slug) {
  let s = String(d == null ? '' : d).trim().replace(/^["']|["']$/g, '')
  let m = s.match(/^(\d{4}-\d{2}-\d{2})T/)
  if (m) return m[1]
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s
  m = s.match(/^(\d{4}-\d{2})$/)
  if (m) return m[1] + '-01'
  m = String(slug || '').match(/^(\d{4}-\d{2}-\d{2})/)
  if (m) return m[1]
  return s
}
// 净化输出 slug：空格→连字符、小写、剔除非法字符（保证 URL 不含空格，GitHub Pages 项目页可用）
function normSlug(name) {
  return name.replace(/\.md$/, '').toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-_]/g, '')
}

function main() {
  const dir = POSTS
  if (!existsSync(dir)) { console.error('docs/posts/ 不存在'); process.exit(1) }
  const names = readdirSync(dir).filter(f => f.endsWith('.md'))
  const posts = names.map((f) => {
    const raw = readFileSync(join(dir, f), 'utf8')
    const { data, body } = frontMatter(raw)
    const slug = normSlug(f)
    // 无 front-matter 标题时用 slug 美化兼容
    let title = (data.title && String(data.title).trim()) || slug.replace(/^\d{4}-?\d{2}-?\d{2}-?/, '').replace(/-/g, ' ').trim() || slug
    if (!(data.title && String(data.title).trim())) console.log('  ! 无 title，用 slug:', f, '→', title)
    const tags = Array.isArray(data.tags) ? data.tags : (data.tags ? String(data.tags).split(',').map(s => s.trim()).filter(Boolean) : [])
    // 摘要优先级：显式 excerpt > description（块标量/行内均解析为文本）> 正文前 120 字降级
    // 修复：description 原先被忽略，正文以 HTML（阅读时间/目录块）开头时会产生带标记的劣质 meta
    const descVal = (data.description && typeof data.description === 'string' && data.description.trim())
      ? clipDesc(cleanMetaText(data.description)) : ''
    const excerpt = data.excerpt || descVal || stripMd(body).slice(0, 120) + '…'
    const readingTime = calcReading(body)
    // First image referenced in the body, used as the social share / structured-data image.
    // Charts are inlined SVGs, so pair them with a rasterized PNG when one exists: social
    // crawlers and most structured-data consumers do not render SVG.
    const firstImage = (() => {
      const m = body.match(/!\[[^\]]*\]\(([^)\s]+)/)
      if (!m) return ''
      const src = m[1].replace(/^(\.\.\/|\.\/|\/)+/, '')
      const name = src.replace(/^images\//, '')
      if (/^chart-[^.]+\.svg$/.test(name)) {
        const png = 'images/' + name.replace(/\.svg$/, '.png')
        return existsSync(join(DOCS, 'public', png)) ? png : ''
      }
      // Skip files excluded from the deploy (missing, or 1x1 placeholders filtered out by
      // isTinyImage) so og:image never points at a URL that 404s in production.
      if (!existsSync(join(DOCS, 'public', src)) || isTinyImage(src)) return ''
      return src
    })()
    return {
      slug,
      title,
      subtitle: data.subtitle || '',
      date: normDate(data.date, slug) || '',
      author: data.author || SITE.author,
      tags,
      excerpt,
      readingTime,
      firstImage,
      body,
    }
  }).filter(p => p.slug !== 'index')
  posts.sort((a, b) => b.date.localeCompare(a.date))

  // 精细分类：从受控分类表注入一级领域与二级主题（源 frontmatter 的 categories 保留不改动）
  for (const p of posts) {
    const t = TAXONOMY[p.slug]
    p.domain = t ? t.domain : '模型与算法'
    p.topics = t ? t.topics : ['综合']
  }

  for (const p of posts) {
    const r = mdToHtml(p.body, '../')
    p.html = r.html
    p.toc = r.toc || []
    // CJK-aware word count: each CJK char counts as one, Latin runs as one
    const plain = (p.body || '').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[[^\]]*\]\([^)]*\)/g, '$1').replace(/[#>*_`|\-]/g, ' ')
    const cjk = (plain.match(/[\u4e00-\u9fff]/g) || []).length
    const latin = (plain.match(/[A-Za-z0-9][A-Za-z0-9'\-]*/g) || []).length
    p.wordCount = cjk + latin
  }

  rmSync(OUT, { recursive: true, force: true })
  mkdirSync(join(OUT, 'posts'), { recursive: true })

  // 复制静态资源：
  // 1) static/assets（Editorial 模板 CSS/JS；排除 sass 源码与 webfonts——后者已由内联 SVG 替代）
  const assetsSrc = join(BLOG, 'assets')
  if (existsSync(assetsSrc)) {
    cpSync(assetsSrc, join(OUT, 'assets'), {
      recursive: true,
      filter: (src) => {
        const rel = src.replace(/\\/g, '/')
        return !/(^|\/)sass(\/|$)/.test(rel) && !/(^|\/)webfonts(\/|$)/.test(rel)
      },
    })
  }
  // 1.5) 压缩 assets 下的 CSS（零依赖，构建期；源文件保留未压缩便于开发）
  for (const f of ['assets/css/main.css', 'assets/css/post.css']) {
    const fp = join(OUT, f)
    if (existsSync(fp)) writeFileSync(fp, minifyCss(readFileSync(fp, 'utf8')))
  }
  // 2) docs/public/（images、md_assets、favicon.svg、chart-placeholder.svg 等，资源真实来源）
  //    排除两类死资源：① 已被占位块替代的 1×1 图（isTinyImage 从源检测，不受 dist 影响）
  //    ② 零引用的 agriculture.jpg。源文件保留，仅不进入部署产物。
  const pub = join(DOCS, 'public')
  if (existsSync(pub)) cpSync(pub, OUT, {
    recursive: true,
    force: true,
    filter: (src) => {
      const rel = relative(pub, src).replace(/\\/g, '/')
      if (rel === 'images/agriculture.jpg') return false
      if (isTinyImage(rel)) return false
      return true
    },
  })
  // 3) static/images（若单独维护了图片）
  if (existsSync(join(BLOG, 'images'))) cpSync(join(BLOG, 'images'), join(OUT, 'images'), { recursive: true, force: false })
  // 4) 复制 docs/public 里的 favicon.svg 到 images/ 供 <link rel=icon> 使用
  if (existsSync(join(pub, 'favicon.svg'))) copyFileSync(join(pub, 'favicon.svg'), join(OUT, 'images', 'favicon.svg'))

  for (const p of posts) writeFileSync(join(OUT, 'posts', p.slug + '.html'), buildPost(p, posts))
  writeFileSync(join(OUT, 'index.html'), buildHome(posts))
  writeFileSync(join(OUT, 'about.html'), buildAbout(posts))
  writeFileSync(join(OUT, 'search.html'), buildSearchPage(posts))
  // 搜索索引外置为独立 JSON，由 search.html 异步 fetch；减小页面首包、便于浏览器缓存
  // x 字段：正文纯文本前 200 字（去 HTML 标签），供搜索页全文匹配兜底
  writeFileSync(join(OUT, 'search-index.json'), JSON.stringify(posts.map(p => ({ s: p.slug, t: p.title, e: p.excerpt, g: p.tags, d: (p.date || '').slice(0, 10), c: p.domain, o: p.topics, x: (p.html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 200) }))))
  writeFileSync(join(OUT, 'categories.html'), buildCategories(posts))
  writeFileSync(join(OUT, 'archive.html'), buildArchive(posts))
  writeFileSync(join(OUT, 'labs.html'), buildLabs(posts))
  writeFileSync(join(OUT, 'feed.xml'), buildFeed(posts))
  writeFileSync(join(OUT, 'sitemap.xml'), buildSitemap(posts))
  // 404 页面：GitHub Pages 静态站对未知路径直接返回 dist/404.html
  writeFileSync(join(OUT, '404.html'), build404(posts))
  // robots.txt：显式放行主流 AI 搜索/训练爬虫（AI 引用与检索的入口），
  // 并向 AI 代理声明 llms.txt 与 sitemap 位置。
  const aiCrawlers = [
    'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot',
    'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'Amazonbot',
    'meta-externalagent', 'Bytespider', 'DuckAssistBot', 'YouBot', 'CCBot',
  ]
  const robotsTxt = [
    'User-agent: *', 'Allow: /', '',
    ...aiCrawlers.flatMap(ua => [`User-agent: ${ua}`, 'Allow: /', '']),
    `Sitemap: ${SITE.url}sitemap.xml`,
  ].join('\n')
  writeFileSync(join(OUT, 'robots.txt'), robotsTxt + '\n')
  // AI 可发现性：llms.txt（站点索引）/ llms-full.txt（全文摘要版）随构建动态生成
  writeFileSync(join(OUT, 'llms.txt'), buildLlms(posts))
  writeFileSync(join(OUT, 'llms-full.txt'), buildLlmsFull(posts))

  fixAllAbs()

  // ---------- 构建期质量门禁 ----------
  // 把隐性错误（taxonomy 缺失回退、占位图残留、重复 aria-label、SVG 内联失败）在构建期暴露出来，
  // 而不是等部署后在浏览器里才发现。失败不中断构建（避免误杀合法内容），只打印告警便于人工复核。
  const qaWarn = []
  for (const p of posts) {
    // 1) taxonomy 缺失：会静默回退到默认域「模型与算法」，掩盖分类错误
    if (!TAXONOMY[p.slug]) qaWarn.push(`taxonomy 缺失: ${p.slug}`)
    // 2) 占位图残留：源 markdown 里 chart-placeholder/photo-placeholder 会被渲染成
    //    与内容无关的通用横幅（如海浪图 pic11.jpg），而非真实数据图表——内容质量缺口
    const ph = (p.body || '').match(/(chart|photo)-placeholder/g)
    if (ph) qaWarn.push(`占位图残留 (${ph.length}): ${p.slug}`)
    // 3) 重复 aria-label：SVG 源文件自带 label + 构建期注入 = 非法重复属性
    if (/(aria-label="[^"]*")\s+aria-label=/.test(p.html || '')) qaWarn.push(`重复 aria-label: ${p.slug}`)
  }
  if (qaWarn.length) {
    console.warn(`\n⚠ 质量告警 ${qaWarn.length} 项（不阻断构建，请人工复核）：`)
    for (const w of qaWarn.slice(0, 30)) console.warn('  - ' + w)
    if (qaWarn.length > 30) console.warn(`  … 另有 ${qaWarn.length - 30} 项`)
  }

  console.log(`✓ 读取 ${posts.length} 篇文章（docs/posts/）`)
  console.log(`✓ 生成 ${posts.length} 个文章页 → ${OUT}`)
  console.log('✓ 完成：纯静态站点，可直接部署到 GitHub Pages / 任意静态托管')
}

// 辅助：去掉 markdown 标记取纯文本
function stripMd(s) {
  // 先剔除 HTML 标签/实体，再剔除 markdown 标点，避免正文以 HTML（阅读时间/目录块）开头时产出带标记的摘要
  return s
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]{1,200}>/g, ' ')
    .replace(/&#?\w+;/g, ' ')
    .replace(/[#>*`\-\[\]()|!]/g, ' ')
    .replace(/\s+/g, ' ').trim()
}
// 摘要/描述净化为可读纯文本：只去掉 markdown 标记噪声（** __ # ` > HTML/实体），
// 保留连字符、括号等合法散文，避免 stripMd 误伤 "Causal-Encoder-Decoder" 之类的术语
function cleanMetaText(s) {
  let t = String(s).trim()
    .replace(/<[^>]{1,200}>/g, ' ')
    .replace(/&#?\w+;/g, ' ')
    .replace(/\*\*|__/g, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/^\s*#{1,6}\s+/gm, '')
  // 引用标记 ">" 可能连续出现（"> > "），单次 g 替换会因 lastIndex 跳过重叠项，故循环至收敛
  let prev
  do { prev = t; t = t.replace(/(\s|^)>(\s|$)/g, ' ') } while (t !== prev)
  return t.replace(/\s+/g, ' ').trim()
}
// 描述长度封顶：搜索引擎摘要约 160 字，超长在句读边界截断，避免半句硬切
function clipDesc(s, max = 160) {
  const t = String(s || '').trim()
  if (t.length <= max) return t
  const head = t.slice(0, max)
  const cut = Math.max(head.lastIndexOf('。'), head.lastIndexOf('！'), head.lastIndexOf('？'), head.lastIndexOf('；'), head.lastIndexOf('，'))
  return (cut >= max * 0.6 ? head.slice(0, cut + 1) : head).replace(/[\s，、；：,;:]+$/, '') + '…'
}
function calcReading(body) {
  const cjk = (body.match(/[\u4e00-\u9fa5]/g) || []).length
  const words = body.replace(/[\u4e00-\u9fa5]/g, '').split(/\s+/).filter(Boolean).length
  const min = cjk / 400 + words / 200
  const m = Math.max(1, Math.round(min))
  return m + ' 分钟阅读'
}

main()
