import { NextRequest, NextResponse } from 'next/server'
import { checkChallenge, issueToken, CHALLENGE_COOKIE, SESSION_COOKIE, SESSION_TTL } from '@/lib/auth'
import { notifyContact } from '@/lib/notify'

const hits = new Map<string, number>()
const LIMIT = 10
const WINDOW = 3600000

function checkRate(ip: string): boolean {
  const key = `${ip}:${Math.floor(Date.now() / WINDOW)}`
  if (hits.size > 1000) hits.clear()
  const count = hits.get(key) || 0
  if (count >= LIMIT) return false
  hits.set(key, count + 1)
  return true
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (!checkRate(ip)) {
    return NextResponse.json({ error: 'Rate limited' }, { status: 429 })
  }

  try {
    const { code, locale } = await req.json()
    const result = checkChallenge(req.cookies.get(CHALLENGE_COOKIE)?.value, String(code || '').trim())
    if (!result) {
      return NextResponse.json({ error: 'Invalid code' }, { status: 400 })
    }
    const { email } = result
    if (result.contact) await notifyContact(email, String(locale || 'en').slice(0, 10))

    const res = NextResponse.json({ email })
    res.cookies.set(SESSION_COOKIE, issueToken('session', email, SESSION_TTL), {
      httpOnly: true,
      secure: req.nextUrl.protocol === 'https:',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_TTL,
    })
    res.cookies.delete(CHALLENGE_COOKIE)
    return res
  } catch (err) {
    console.error('auth code error:', err)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
