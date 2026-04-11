import { Resend } from 'resend'
import { NextResponse } from 'next/server'

const emails = {
  en: {
    subject: "You're on the waitlist",
    html: `
      <h2>Welcome to Oolong</h2>
      <p>Thanks for signing up. We're building yield dashboards, wafer map visualization, and AI-powered anomaly detection for semiconductor test data.</p>
      <p>We'll email you when early access is ready.</p>
      <p>In the meantime, our <a href="https://oolong.xyz">free STDF to CSV converter</a> is live — 100% client-side, provably private.</p>
      <p>— The Oolong team</p>
    `,
  },
  vi: {
    subject: 'Bạn đã trong danh sách chờ',
    html: `
      <h2>Chào mừng đến với Oolong</h2>
      <p>Cảm ơn bạn đã đăng ký. Chúng tôi đang xây dựng dashboard yield, trực quan hóa wafer map, và phát hiện bất thường bằng AI cho dữ liệu kiểm tra bán dẫn.</p>
      <p>Chúng tôi sẽ gửi email khi phiên bản truy cập sớm sẵn sàng.</p>
      <p>Trong lúc chờ đợi, <a href="https://oolong.xyz/vi">công cụ chuyển đổi STDF sang CSV miễn phí</a> đã hoạt động — 100% xử lý trên máy, bảo mật tuyệt đối.</p>
      <p>— Đội ngũ Oolong</p>
    `,
  },
}

export async function POST(req: Request) {
  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    const { email, locale = 'en' } = await req.json()
    if (!email) return NextResponse.json({ error: 'Email required' }, { status: 400 })

    let audienceId = process.env.RESEND_AUDIENCE_ID
    if (!audienceId) {
      const { data } = await resend.audiences.create({ name: 'Oolong Waitlist' })
      audienceId = data?.id
    }

    if (audienceId) {
      await resend.contacts.create({
        email,
        audienceId,
        firstName: locale,
      })
    }

    const lang = locale === 'vi' ? 'vi' : 'en'
    await resend.emails.send({
      from: 'Oolong <onboarding@resend.dev>',
      to: email,
      subject: emails[lang].subject,
      html: emails[lang].html,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('waitlist error:', err)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
