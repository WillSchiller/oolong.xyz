import { Resend } from 'resend'
import { NextResponse } from 'next/server'

const hits = new Map<string, number>()
const LIMIT = 50
const WINDOW = 3600000 // 1 hour

function checkRate(ip: string): boolean {
  const now = Date.now()
  const key = `${ip}:${Math.floor(now / WINDOW)}`
  // clean old keys (keep map small)
  if (hits.size > 1000) hits.clear()
  const count = hits.get(key) || 0
  if (count >= LIMIT) return false
  hits.set(key, count + 1)
  return true
}

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (!checkRate(ip)) {
    return NextResponse.json({ error: 'Rate limited' }, { status: 429 })
  }

  try {
    const { feedback } = await req.json()
    if (!feedback || feedback.toLowerCase() === 'none') {
      return NextResponse.json({ ok: true })
    }

    const resend = new Resend(process.env.RESEND_API_KEY)
    await resend.emails.send({
      from: 'Oolong Feedback <onboarding@resend.dev>',
      to: process.env.FEEDBACK_EMAIL!,
      subject: 'STDF Converter Feedback',
      html: `<p>${feedback.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`,
    })

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
