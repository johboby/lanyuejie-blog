// 后端 API 冒烟测试（无 curl 环境用 node 内置 fetch）
// 用法：node test/api-smoke.mjs  —— 自动拉起 server/index.js，退出时清理子进程
import { spawn } from 'child_process'
import path from 'path'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const PORT = process.env.PORT || 3099

const child = spawn('node', ['server/index.js'], {
  cwd: ROOT,
  env: { ...process.env, PORT: String(PORT) },
  stdio: 'ignore',
  detached: false,
})

function cleanup(code) {
  try { child.kill('SIGTERM') } catch {}
  process.exit(code)
}
child.on('exit', () => process.exit(1))
process.on('SIGINT', () => cleanup(1))
process.on('SIGTERM', () => cleanup(1))

// 等待服务就绪（最多 10 秒）
const BASE = `http://localhost:${PORT}/api`
async function waitForServer() {
  for (let i = 0; i < 100; i++) {
    try {
      const res = await fetch(`${BASE}/health`)
      if (res.ok) return true
    } catch {}
    await new Promise(r => setTimeout(r, 100))
  }
  return false
}

let ok = 0, fail = 0

async function req(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  })
  let data = null
  const text = await res.text()
  try { data = JSON.parse(text) } catch { data = text.slice(0, 200) }
  return { status: res.status, data }
}

function check(name, cond, extra = '') {
  if (cond) { ok++; console.log(`  ✓ ${name}`) }
  else { fail++; console.log(`  ✗ ${name} ${extra}`) }
}

const script = `内景 实验室 日

张教授
这项实验终于成功了。

李助手
是的，教授。数据非常理想。`

try {
  if (!(await waitForServer())) {
    console.log('✗ 服务器启动失败（等待 10s 未就绪）')
    cleanup(1)
  }
  console.log(`服务已就绪 (port ${PORT})\n`)

  console.log('1) 健康检查')
  let r = await req('GET', '/health')
  check('GET /health → 200', r.status === 200, JSON.stringify(r))

  console.log('2) 文章统计')
  r = await req('GET', '/stats')
  check('GET /stats → 200', r.status === 200 && typeof r.data.totalPosts === 'number', JSON.stringify(r).slice(0, 200))

  console.log('3) 文章列表')
  r = await req('GET', '/posts?pageSize=3')
  check('GET /posts → 200 有 total', r.status === 200 && typeof r.data.total === 'number', JSON.stringify(r).slice(0, 200))

  console.log('4) 搜索')
  r = await req('GET', '/search?q=AI')
  check('GET /search?q=AI → 200 数组', r.status === 200 && Array.isArray(r.data), JSON.stringify(r).slice(0, 200))

  console.log('5) 分类')
  r = await req('GET', '/categories')
  check('GET /categories → 200', r.status === 200, JSON.stringify(r).slice(0, 120))

  console.log('15) 订阅 / 退订流程')
  const testEmail = 'smoke-test@example.com'
  r = await req('POST', '/subscribe', { email: testEmail })
  check('POST /subscribe → 200', r.status === 200 && r.data?.ok === true, JSON.stringify(r).slice(0, 150))

  r = await req('POST', '/subscribe', { email: testEmail })
  check('重复订阅 → 409', r.status === 409 && r.data?.duplicate === true, JSON.stringify(r).slice(0, 150))

  r = await req('POST', '/subscribe', { email: 'not-an-email' })
  check('非法邮箱 → 400', r.status === 400, JSON.stringify(r).slice(0, 120))

  r = await req('GET', '/subscribe/count')
  check('GET /subscribe/count → 200 真实计数', r.status === 200 && typeof r.data?.count === 'number' && r.data.count >= 1, JSON.stringify(r).slice(0, 150))

  // 错误 token 被拒
  r = await req('GET', `/subscribe/unsubscribe?email=${encodeURIComponent(testEmail)}&token=bad`)
  check('错误 token → 403', r.status === 403, JSON.stringify(r).slice(0, 80))

  // 白盒：从订阅文件读 token（服务器与测试同仓库目录）
  const subsFile = path.resolve(ROOT, 'server/subscribers.json')
  let token = null
  try {
    const list = JSON.parse(readFileSync(subsFile, 'utf-8'))
    token = (Array.isArray(list) ? list : []).find(s => s?.email === testEmail)?.token || null
  } catch {}
  check('订阅记录含 token', !!token, '')

  if (token) {
    r = await req('GET', `/subscribe/unsubscribe?email=${encodeURIComponent(testEmail)}&token=${token}`)
    check('正确 token 退订 → HTML 确认页', r.status === 200 && String(r.data).includes('退订'), String(r.data).slice(0, 120))

    r = await req('POST', '/subscribe', { email: testEmail })
    check('退订后可重新订阅 → 200', r.status === 200, JSON.stringify(r).slice(0, 120))
    // 清理：再次退订
    try {
      const list = JSON.parse(readFileSync(subsFile, 'utf-8'))
      const t2 = (Array.isArray(list) ? list : []).find(s => s?.email === testEmail)?.token
      if (t2) await req('GET', `/subscribe/unsubscribe?email=${encodeURIComponent(testEmail)}&token=${t2}`)
    } catch {}
  }
} catch (err) {
  fail++
  console.log(`  ✗ 异常: ${err.message}`)
}

console.log(`\n==== 冒烟测试: 通过 ${ok}, 失败 ${fail} ====`)
cleanup(fail ? 1 : 0)
