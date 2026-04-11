import { Resend } from 'resend'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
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
