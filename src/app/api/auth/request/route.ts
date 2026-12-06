import { Resend } from 'resend'
import { NextResponse } from 'next/server'
import { issueChallenge, issueToken, CHALLENGE_COOKIE, LINK_TTL, LOCALE_PATHS } from '@/lib/auth'

const hits = new Map<string, number>()
const LIMIT = 5
const WINDOW = 3600000

function checkRate(ip: string): boolean {
  const key = `${ip}:${Math.floor(Date.now() / WINDOW)}`
  if (hits.size > 1000) hits.clear()
  const count = hits.get(key) || 0
  if (count >= LIMIT) return false
  hits.set(key, count + 1)
  return true
}

const copy: Record<string, { subject: string; body: string; button: string; code: string; note: string }> = {
  en: {
    subject: 'Your Oolong sign-in link',
    body: 'Click the button to sign in to the Oolong STDF converter on this browser.',
    button: 'Sign in',
    code: 'Or enter this code on the page:',
    note: 'The link works for 15 minutes. If you did not ask for it, ignore this email.',
  },
  vi: {
    subject: 'Liên kết đăng nhập Oolong của bạn',
    body: 'Nhấn nút bên dưới để đăng nhập công cụ chuyển đổi STDF của Oolong trên trình duyệt này.',
    button: 'Đăng nhập',
    code: 'Hoặc nhập mã này trên trang:',
    note: 'Liên kết có hiệu lực trong 15 phút. Nếu bạn không yêu cầu, hãy bỏ qua email này.',
  },
  'zh-tw': {
    subject: '您的 Oolong 登入連結',
    body: '點擊按鈕，即可在此瀏覽器登入 Oolong STDF 轉換工具。',
    button: '登入',
    code: '或在頁面上輸入此驗證碼：',
    note: '連結 15 分鐘內有效。若這不是您本人的操作，請忽略此信。',
  },
  ko: {
    subject: 'Oolong 로그인 링크',
    body: '버튼을 클릭하면 이 브라우저에서 Oolong STDF 변환 도구에 로그인됩니다.',
    button: '로그인',
    code: '또는 페이지에 이 코드를 입력하세요:',
    note: '링크는 15분 동안 유효합니다. 요청하지 않으셨다면 이 메일을 무시하세요.',
  },
}

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (!checkRate(ip)) {
    return NextResponse.json({ error: 'Rate limited' }, { status: 429 })
  }

  try {
    const body = await req.json()
    const email = String(body.email || '').trim().toLowerCase()
    const locale = body.locale in LOCALE_PATHS ? String(body.locale) : 'en'
    const contact = body.contact === true
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
    }

    const origin = process.env.SITE_URL || new URL(req.url).origin
    const token = issueToken('link', email, LINK_TTL, contact)
    const link = `${origin}/api/auth/verify?token=${encodeURIComponent(token)}&locale=${locale}`
    const t = copy[locale]
    const challenge = issueChallenge(email, contact)

    const resend = new Resend(process.env.RESEND_API_KEY)
    const html = `
      <p>${t.body}</p>
      <p><a href="${link}" style="display:inline-block;padding:10px 20px;background:#000;color:#fff;text-decoration:none;border-radius:8px">${t.button}</a></p>
      <p>${t.code} <strong style="font-size:18px;letter-spacing:2px">${challenge.code}</strong></p>
      <p style="color:#666;font-size:13px">${t.note}</p>
    `
    // oolong.xyz first; oolong.finance covers the gap until the oolong.xyz domain is verified in Resend
    const senders = [process.env.AUTH_FROM, 'Oolong <login@oolong.xyz>', 'Oolong <login@oolong.finance>'].filter(Boolean) as string[]
    let error: unknown = null
    for (const from of senders) {
      const result = await resend.emails.send({ from, to: email, subject: t.subject, html })
      error = result.error
      if (!error) break
    }
    if (error) {
      console.error('auth request error:', error)
      return NextResponse.json({ error: 'Failed' }, { status: 500 })
    }

    const res = NextResponse.json({ ok: true })
    res.cookies.set(CHALLENGE_COOKIE, challenge.token, {
      httpOnly: true,
      secure: origin.startsWith('https://'),
      sameSite: 'lax',
      path: '/',
      maxAge: LINK_TTL,
    })
    return res
  } catch (err) {
    console.error('auth request error:', err)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
