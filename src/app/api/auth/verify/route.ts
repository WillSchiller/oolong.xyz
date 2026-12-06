import { NextResponse } from 'next/server'
import { issueToken, readToken, LOCALE_PATHS, SESSION_COOKIE, SESSION_TTL } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const origin = process.env.SITE_URL || url.origin
  const path = LOCALE_PATHS[url.searchParams.get('locale') || 'en'] || '/'

  let email: string | null = null
  try {
    email = readToken('link', url.searchParams.get('token'))
  } catch (err) {
    console.error('auth verify error:', err)
  }
  if (!email) {
    return NextResponse.redirect(`${origin}${path}?signin=expired`)
  }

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
