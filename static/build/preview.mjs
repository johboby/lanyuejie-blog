// 本地预览：构建后在 dist/ 起一个零依赖静态服务（默认 http://localhost:8890/）
// 用法：node static/build/preview.mjs [端口]
import { createServer } from 'node:http'
import { existsSync, readFile } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const DIST = join(__dirname, '..', 'dist')
const PORT = Number(process.argv[2] || 8890)

// 若 dist 不存在，先构建
if (!existsSync(join(DIST, 'index.html'))) {
  console.log('dist 不存在，先构建…')
  execFileSync('node', [join(__dirname, 'build.mjs')], { stdio: 'inherit' })
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain',
  '.woff': 'font/woff',
}

createServer((req, res) => {
  let path = decodeURIComponent(req.url.split('?')[0])
  if (path.endsWith('/')) path += 'index.html'
  const file = join(DIST, path === '/' ? 'index.html' : path.slice(1))
  if (!file.startsWith(DIST)) { res.writeHead(403); return res.end('Forbidden') }
  readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('404 Not Found') }
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' })
    res.end(data)
  })
}).listen(PORT, () => {
  console.log(`静态预览：http://localhost:${PORT}/（服务目录 ${DIST}）`)
  console.log('Ctrl+C 停止')
})
