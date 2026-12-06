import { Resend } from 'resend'

export async function notifyContact(email: string, locale: string): Promise<void> {
  if (!process.env.FEEDBACK_EMAIL) return
  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    await resend.emails.send({
      from: 'Oolong Feedback <onboarding@resend.dev>',
      to: process.env.FEEDBACK_EMAIL,
      subject: 'STDF Converter: user agreed to be contacted',
      text: `${email}\nPage language: ${locale}\nThey ticked "You can email me about this tool" when signing in.`,
    })
  } catch (err) {
    console.error('notify error:', err)
  }
}
