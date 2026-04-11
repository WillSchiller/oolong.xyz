import { Resend } from 'resend'
import { NextResponse } from 'next/server'
import { validateApiKey, getKeyInfo } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    const { feedback } = await req.json()
    if (!feedback || feedback.toLowerCase() === 'none') {
      return NextResponse.json({ ok: true })
    }

    // Check for API key (required for programmatic access, optional from browser)
    const authHeader = req.headers.get('authorization')
    const apiKey = authHeader?.replace('Bearer ', '')
    const referer = req.headers.get('referer') || ''
    const isFromSite = referer.includes('oolong.xyz') || referer.includes('localhost')

    if (!isFromSite && (!apiKey || !validateApiKey(apiKey))) {
      return NextResponse.json({ error: 'API key required. See /api/auth/challenge' }, { status: 401 })
    }

    const keyInfo = apiKey ? getKeyInfo(apiKey) : null
    const source = keyInfo ? `Agent (${keyInfo.address})` : 'Website'

    await resend.emails.send({
      from: 'Oolong Feedback <onboarding@resend.dev>',
      to: process.env.FEEDBACK_EMAIL!,
      subject: `STDF Converter Feedback [${source}]`,
      html: `<p><strong>Source:</strong> ${source}</p><p><strong>Feedback:</strong></p><p>${feedback.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('feedback error:', err)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
