import { NextRequest, NextResponse } from 'next/server'
import { readToken, SESSION_COOKIE } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  let email: string | null = null
  try {
    email = readToken('session', req.cookies.get(SESSION_COOKIE)?.value)
  } catch {}
  return NextResponse.json({ email }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.delete(SESSION_COOKIE)
  return res
}
