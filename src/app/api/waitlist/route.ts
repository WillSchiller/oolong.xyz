import { Resend } from 'resend'
import { NextResponse } from 'next/server'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(req: Request) {
  try {
    const { email } = await req.json()
    if (!email) return NextResponse.json({ error: 'Email required' }, { status: 400 })

    // Add to Resend audience
    let audienceId = process.env.RESEND_AUDIENCE_ID
    if (!audienceId) {
      const { data } = await resend.audiences.create({ name: 'Oolong Waitlist' })
      audienceId = data?.id
    }

    if (audienceId) {
      await resend.contacts.create({ email, audienceId })
    }

    // Send welcome email
    await resend.emails.send({
      from: 'Oolong <onboarding@resend.dev>',
      to: email,
      subject: "You're on the waitlist",
      html: `
        <h2>Welcome to Oolong</h2>
        <p>Thanks for signing up. We're building yield dashboards, wafer map visualization, and AI-powered anomaly detection for semiconductor test data.</p>
        <p>We'll email you when early access is ready.</p>
        <p>In the meantime, our <a href="https://oolong.xyz">free STDF to CSV converter</a> is live — 100% client-side, provably private.</p>
        <p>— The Oolong team</p>
      `,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('waitlist error:', err)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
