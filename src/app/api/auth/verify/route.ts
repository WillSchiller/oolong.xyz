import { NextResponse } from 'next/server'
import { issueToken, readPayload, LOCALE_PATHS, SESSION_COOKIE, SESSION_TTL } from '@/lib/auth'
import { notifyContact } from '@/lib/notify'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const origin = process.env.SITE_URL || url.origin
  const asked = url.searchParams.get('locale') || 'en'
  const locale = asked in LOCALE_PATHS ? asked : 'en'
  const path = LOCALE_PATHS[locale]

  let payload: { email: string; contact: boolean } | null = null
  try {
    payload = readPayload('link', url.searchParams.get('token'))
  } catch (err) {
    console.error('auth verify error:', err)
  }
  if (!payload) {
    return NextResponse.redirect(`${origin}${path}?signin=expired`)
  }
  const { email } = payload
  if (payload.contact) await notifyContact(email, locale)

  const res = NextResponse.redirect(`${origin}${path}?signin=ok`)
  res.cookies.set(SESSION_COOKIE, issueToken('session', email, SESSION_TTL), {
    httpOnly: true,
    secure: origin.startsWith('https://'),
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL,
  })
  return res
}
