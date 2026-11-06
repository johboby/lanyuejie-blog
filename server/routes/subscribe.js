import { Router } from 'express'
import { addSubscriber, sendConfirmation, removeSubscriber, countSubscribers } from '../utils/subscribe.js'

const router = Router()

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

// POST /api/subscribe  { email: string }
// 成功返回 { ok: true, message, emailSent }；
// 邮箱格式错误 400；已订阅 409（message 友好）；其余 500。
router.post('/', async (req, res) => {
  const email = (req.body && req.body.email) || ''
  let normalized
  try {
    normalized = await addSubscriber(email)
  } catch (err) {
    if (err.code === 'INVALID_EMAIL') {
      res.status(400).json({ ok: false, error: '邮箱格式不正确，请检查后重试' })
      return
    }
    if (err.code === 'DUPLICATE') {
      res.status(409).json({ ok: false, error: '该邮箱已订阅，无需重复操作', duplicate: true })
      return
    }
    res.status(500).json({ ok: false, error: err.message })
    return
  }

  let emailSent = false
  try {
    const r = await sendConfirmation(normalized)
    emailSent = !r.skipped
  } catch (err) {
    // 发信失败不阻塞订阅（已落盘），仅记录
    console.error('[subscribe] 发确认邮件失败:', err.message)
  }

  res.json({
    ok: true,
    email: normalized,
    emailSent,
    message: emailSent
      ? '订阅成功，确认邮件已发送至你的邮箱'
      : '订阅成功，感谢关注 · 未配置发信服务，仅登记订阅',
  })
})

// GET /api/subscribe/unsubscribe?email=xxx&token=yyy
// 邮件退订链接：校验 HMAC token 后移除订阅，返回轻量 HTML 确认页
router.get('/unsubscribe', async (req, res) => {
  const { email, token } = req.query || {}
  const html = (ok, msg) => `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>退订</title><body style="font-family:system-ui,sans-serif;max-width:420px;margin:80px auto;text-align:center;color:#333">
<h1 style="font-size:20px">${ok ? '已退订' : '退订失败'}</h1><p style="color:#666;font-size:14px">${msg}</p></body></html>`

  try {
    const normalized = await removeSubscriber(email, token)
    res.set('Content-Type', 'text/html; charset=utf-8')
      .send(html(true, `${escapeHtml(normalized)} 已成功退订，不会再收到更新邮件。`))
  } catch (err) {
    const status = err.code === 'INVALID_EMAIL' ? 400 : err.code === 'INVALID_TOKEN' ? 403 : 404
    res.status(status).set('Content-Type', 'text/html; charset=utf-8').send(html(false, escapeHtml(err.message)))
  }
})

// GET /api/subscribe/count  返回已订阅数量（仅用于管理后台展示，不对公众开放明细）
router.get('/count', async (_req, res) => {
  // 订阅数据保存在 server/subscribers.json（gitignored），此处不暴露明细，仅数量
  const count = await countSubscribers()
  res.json({ ok: true, count })
})

export default router
