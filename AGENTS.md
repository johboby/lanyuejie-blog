# AGENTS.md — Project Context & Operating Rules

Authoritative context for AI agents working in this repo. Read this before
touching any file. Design framework reference: `design.md` (AI Vibe Coding
Design System v3).

## Project Overview

- **Site**: 揽月界博客 / lanyuejie-blog (research / AI knowledge blog)
- **Stack**: 纯静态、零运行时依赖。HTML5UP Editorial 模板 + 自定义 Node 构建脚本
  （无 VitePress、无 Express admin backend — 已整体迁移，旧 VitePress/server 说明作废）。
- **Base path**: `/lanyuejie-blog/` (GitHub Pages subpath)
- **Live URL**: https://johboby.github.io/lanyuejie-blog/
- **Deploy**: GitHub Actions `.github/workflows/static-blog.yml` — push `main`
  （触发路径 `docs/posts/**`、`static/**`）→ `node static/build/build.mjs` →
  deploy-pages → IndexNow + Baidu/Sogou ping。

## Repository Layout

| Path | Purpose |
| --- | --- |
| `docs/posts/*.md` | 文章源（218 篇在构建中被读取）：frontmatter（title/date/domain/tags/topics/description 等）+ Markdown 正文 |
| `static/build/build.mjs` | 唯一构建入口：读 posts → 生成全部 HTML（home/posts/archive/about/categories/search/404）+ feed.xml + sitemap.xml + robots.txt + llms.txt + search-index.json → `static/dist/` |
| `static/build/taxonomy.mjs` | 领域/主题分类法：`TAXONOMY`、`DOMAIN_ORDER`、`DOMAIN_META` — 分类页、首页领域网格、文章侧栏的唯一来源 |
| `static/build/preview.mjs` | 本地预览（端口 8890） |
| `static/assets/css/main.css` | 全局样式 + 设计令牌（顶部 `:root` `--accent` 等 CSS 变量） |
| `static/assets/css/post.css` | 文章页样式（仅文章页引入） |
| `static/assets/js/main.js` | 站点公共 JS：移动端导航、TOC 折叠、字体调节、代码复制、滚动入场（reveal）、键盘快捷键；全部页内联为外链引用（不重复内联） |
| `static/images/` | 图片资源（favicon.svg、pic01.. 等），构建时复制到 dist |
| `scripts/submit-indexnow.mjs`、`deserve-sitemap-ping.mjs`、`fix-dead-links.js` | 部署辅助脚本 |
| `.github/workflows/static-blog.yml` | Pages 部署 + IndexNow 通知流水线 |

## Build & Verify

- `npm run build`（= `node static/build/build.mjs`）→ 产物 `static/dist/`，可直接部署。
- `npm run preview` → 本地 HTTP 预览（GitHub Pages 相对链接必须走 HTTP，文件协议下 fetch 失败）。
- `npm run build:all` → build + IndexNow + sitemap ping（本地一般只跑 build）。
- 改 frontmatter/构建逻辑后：build → 检查 `static/dist` 关键产物（index.html、
  抽查 2-3 个 posts/*.html、search-index.json、sitemap.xml、feed.xml）。
- 内联脚本校验：构建脚本会把 JS 模板写进 HTML，改完建议用
  `new vm.Script(...)` 对产物里的每个 `<script>` 块做语法检查。
- 资源版本：`assetVer()` 按内容 md5 生成 `?v=xxxx` query，资源内容变化自动换 URL。

## Design Conventions

- Editorial（HTML5UP, CCA 3.0）模板风格，浅色系默认 + **暗色主题**（`prefers-color-scheme: dark` 自动跟随，`#theme-toggle` 手动切换并存，手动优先；主题写入 `html[data-theme]`，`localStorage` 记忆 `lanyuejie-theme`）。
- 所有颜色/圆角/阴影必须用 `main.css` 顶部 `:root` 的 CSS 变量（`--accent`、
  `--accent-soft`、`--accent-hover`、`--bg`、`--bg-card`、`--text`、`--text-muted`、
  `--table-border` 等）；禁止硬编码品牌色。暗色主题只覆盖这些变量，不重写组件规则。
- **数据图表**：用 `docs/public/images/chart-*.svg`（内联 SVG，`var()` 引用设计令牌）。
  构建时 `inlineChartSvg()` 会把 `![](...chart-*.svg)` 内联进正文并作用域隔离 `<style>`；
  外链 `<img>` 加载的 SVG 无法继承宿主 CSS 变量，暗色下会不可读——**勿改为外链**。
  - SVG 源自带 `aria-label`/`role` 会被 `inlineChartSvg()` 移除后重设为文章 alt（避免重复属性）。
  - 正文/标注文字用 `var(--text, #47465c)`，**不要用 `--text-muted`**（浅色下 12px 仅 4.27:1，<AA）；`--text` 浅色 9.14:1、暗色 8.8:1。
- **占位图**：`chart-placeholder.svg`/`photo-placeholder.svg` 是「尚无内容」的标记，构建时渲染成诚实的
  `.img-placeholder` 占位块（虚线边框+对角条纹+▧+原 alt），**不要替换成通用照片**（如 pic11.jpg 海浪图）。
  早期版本误把占位图替换成无关照片，读者会误以为它是真实配图——已修复，勿回归。
  2026-12 已为 8 篇产业长文（epu/人形机器人/能源框架/知识自动化/未来技术/价值链/技术成本/制造业PMI）
  补齐首处真实数据图表，随后继续逐处补齐剩余章节末尾占位图：energy-climate（6处）、energy-manufacturing（7处）、
  global-tech-breakthrough（3处）、market-trends（4处）、global-industry-outlook（3处）、global-value-chain-resilience（4处）、
  economic-policy（3处）、llm-knowledge（5处），共 35 处，全部替换为真实数据图表。
  「关于我们」章节的 `photo-placeholder` 保留为诚实占位块（作者信息配图，非内容配图）。
  **图表对比度**：所有 chart-*.svg 的 `.t-sub` 用 `var(--text)`（不用 `--text-muted`），
  `.bar2` 用 `var(--accent-hover)`（不用 `--accent-soft`，浅色下对比度不足），
  `.bar3` 用 `var(--accent-active)`（补充缺失规则，避免默认黑色）。
- 图标一律内联 SVG（`build.mjs` 内 `ICONS` map + `svgIcon()`），**不用 emoji 当图标**；
  **不用 Google Fonts**（大陆访问不可靠，CJK 会回退到粗重黑体）。
- 数字/装饰性元素可用 Georgia serif（编辑感）；正文 sans。
- 动效需尊重 `prefers-reduced-motion`：`body.reveal-js` 滚动入场由 main.js
  在「支持 IntersectionObserver 且未关闭动效」时才启用，CSS 只在该 class 下隐藏 `.reveal`。

## Search Architecture

- 搜索索引外置为 `search-index.json`（dist 根，~219 KB / 218 篇），**不要内联回 HTML**。
- 字段：`s` slug、`t` 标题、`e` 摘要、`g` tags、`d` 日期、`c` 领域、`o` 子主题。
- 两处消费方：`search.html`（全字段、大小写归一）与首页「站内搜索」联想下拉
  （t/g/c/o、键盘 ↑↓/Esc、ARIA listbox/activedescendant）。改字段名要同步两处。

## Content Gotchas（文章 Markdown）

- **表格内不写 LaTeX**：静态构建不做 MathJax 渲染，`$...$` 在表格里是裸文本 →
  用 Unicode 数学符号（λ·‖W‖²、O(N³) 等）或移出表格。
- frontmatter 坏日期/缺字段要修正源文件，不要让构建静默掩盖。
- `description` 用于 meta/og/搜索索引摘录；缺省回退正文摘录。
- 标题 slug 已规范化（小写、连字符）；文章内锚点 id 由构建生成，TOC/目录链接
  走同一套锚点（`catAnchor`：空格→连字符，不做百分号编码，浏览器会先解码再匹配）。

## Git / Deploy

- 远端 SSH（`git@github.com:johboby/lanyuejie-blog.git`）；本机无 GitHub https 出站，
  ssh(22) 通。`git config core.sshCommand` 已配 accept-new，直接 `git push` 即可。
- PowerShell 会把 git 输出包成 CLIXML：`git --no-pager push origin main > push.log 2>&1; echo $LASTEXITCODE` 验证。
- `package.json` `"type":"module"`；临时脚本用 `.mjs` 或 import 语法。
- Windows 换行：仓库 LF，工作区偶发 CRLF warning，无害。
- `.gitignore`：`static/dist/`（构建产物）、`*.log`、本地调试脚本（`_*.mjs` 等）不入库。

## Online 404 triage order

Before changing code, fetch the live URL to confirm the real status.
User-reported "404" is often a hard browser cache; the live page is usually fine.

## mailto console noise

`Launched external handler for 'mailto:...'` on click is normal, not an error.

## Legacy notes（历史，当前不再适用）

仓库曾是 VitePress 1.6.4 + Express admin 架构（`server/`、`docs/.vitepress/`、
`patches/vitepress+1.6.4.patch`、gray-matter frontmatter 解析、`_render` 搜索截断、
SVG upload XSS 门禁等）。迁移为纯静态后这些文件已删除，相关经验仅存于 git 历史。
`CLAUDE.md` 只写「见 AGENTS.md」。
