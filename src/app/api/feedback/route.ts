import { Resend } from 'resend'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    const { feedback } = await req.json()
    if (!feedback || feedback.toLowerCase() === 'none') {
      return NextResponse.json({ ok: true })
    }

    await resend.emails.send({
      from: 'Oolong Feedback <onboarding@resend.dev>',
      to: process.env.FEEDBACK_EMAIL!,
      subject: 'STDF Converter Feedback',
      html: `<p><strong>User feedback:</strong></p><p>${feedback.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('feedback error:', err)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
