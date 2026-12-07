import type { Metadata } from 'next'
import Link from 'next/link'
import { controller } from '@/lib/controller'

export const metadata: Metadata = {
  title: 'Privacy - OOLONG',
  description: 'What the Oolong STDF converter collects, and what it does not.',
  alternates: { canonical: 'https://oolong.xyz/privacy' },
}

const sections: { title: string; items: string[] }[] = [
  {
    title: 'Your test data',
    items: [
      'The files you convert are parsed in your browser. They are not sent to our servers.',
      'Recent sessions are saved in your browser storage on your device. Clearing site data removes them.',
    ],
  },
  {
    title: 'Sign-in',
    items: [
      'If you sign in, we use your email address to send you one sign-in email. It holds a link and a 6-digit code.',
      'Unless you tick the box described below, we do not keep your email address. Our email provider keeps a delivery log of the message.',
      'While you wait for that email, one cookie (oolong_challenge) holds your email address in signed form for 15 minutes. It lets you type the code on the page.',
      'After you sign in, a second cookie (oolong_session) holds your email address in signed form for up to one year. It keeps you signed in on that browser. Sign out deletes it.',
      'If you tick "You can email me about this tool", we receive your email address and page language, and we may write to you about the tool. Tell us to stop at any time.',
      'If you do not tick it, we do not use your sign-in email to contact you.',
    ],
  },
  {
    title: 'Feedback',
    items: [
      'Text you type in the feedback box is emailed to us. It is not linked to your sign-in.',
      'Do not put personal or confidential information in the feedback box.',
    ],
  },
  {
    title: 'Waitlist',
    items: [
      'If you join the waitlist, we store your email address and page language with our email provider.',
      'We use them to tell you when early access is ready. Ask us to remove you at any time.',
    ],
  },
  {
    title: 'Technical data',
    items: [
      'Our servers use your IP address for up to one hour to limit abuse of the forms.',
      'Our hosting provider records standard request logs.',
      'We use no analytics, no advertising cookies and no tracking scripts.',
    ],
  },
  {
    title: 'Who processes it',
    items: [
      'Resend sends our email. Netlify hosts the site. Both are based in the United States.',
      'We do not sell or share your data with anyone else.',
    ],
  },
  {
    title: 'Why we are allowed to',
    items: [
      'Sign-in: to provide the feature you asked for.',
      'Contact about the tool: your consent, which you can withdraw.',
      'Feedback and abuse limits: our legitimate interest in improving and protecting the tool.',
      'Waitlist: your consent, which you can withdraw.',
    ],
  },
]

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white text-black">
      <div className="max-w-2xl mx-auto px-6 py-16">
        <Link href="/" className="text-sm text-black/50 hover:text-black transition-colors">Oolong.xyz</Link>
        <h1 className="text-3xl font-bold tracking-tight mt-6 mb-2">Privacy</h1>
        <p className="text-sm text-black/40 mb-10">Last updated {controller.updated}</p>

        <section className="mb-10">
          <h2 className="text-lg font-semibold mb-3">Who we are</h2>
          <p className="text-black/70 leading-relaxed">
            Oolong.xyz is run by {controller.name}, a company based in {controller.country}.
            We are the controller of the personal data described here.
            To reach us, use the <a className="underline" href={controller.contactUrl}>contact form</a>.
          </p>
        </section>

        {sections.map((s) => (
          <section key={s.title} className="mb-10">
            <h2 className="text-lg font-semibold mb-3">{s.title}</h2>
            <ul className="space-y-2">
              {s.items.map((item) => (
                <li key={item} className="text-black/70 leading-relaxed">{item}</li>
              ))}
            </ul>
          </section>
        ))}

        <section>
          <h2 className="text-lg font-semibold mb-3">Your rights</h2>
          <p className="text-black/70 leading-relaxed">
            You can ask us for a copy of your data, to correct it, or to delete it. Use the contact form above.
            You can also complain to your data protection authority. In the United Kingdom that is the Information Commissioner&apos;s Office.
          </p>
        </section>
      </div>
    </main>
  )
}
