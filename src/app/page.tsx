'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import { Shield, Code2, Lock, FileCode, ChevronDown, Globe, Database, FileSpreadsheet, BarChart3, Users, ClipboardCheck, Table2 } from 'lucide-react'
import { DropZone } from '@/components/converter/DropZone'
import { JsonLd } from '@/components/JsonLd'
import { WaitlistForm } from '@/components/converter/WaitlistForm'
import { Dashboard } from '@/components/charts/Dashboard'
import { BatchTriage } from '@/components/charts/BatchTriage'
import { RecentSessions } from '@/components/converter/RecentSessions'
import type { ParseResult } from '@/lib/stdf'

const dropLabels = {
  dropTitle: 'Drop your STDF file here',
  dropSubtitle: 'or click to browse',
  formats: 'STDF V4  ·  ATDF  ·  .stdf  ·  .std  ·  .atd  ·  .gz',
  parsing: 'Parsing...',
  recordsFound: 'records found',
  downloadCsv: 'Download CSV',
  dropAnother: 'Convert another',
  feedbackTitle: 'What would make this more useful for you?',
  feedbackSubtitle: 'This tool is 100% free. Your input helps us build what engineers actually need.',
  feedbackPlaceholder: 'e.g. wafer maps, yield charts, ATDF support...',
  feedbackDownload: 'Download CSV',
  signInPrompt: 'Or sign in with your email to skip this question.',
  signInPlaceholder: 'Email',
  signInButton: 'Send sign-in link',
  signInSent: 'Check your inbox. Enter the 6-digit code from the email here, or open the link in this browser.',
  signInError: 'Could not send the link. Try again.',
  signedInAs: 'Signed in as',
  signOut: 'Sign out',
  privacy: 'Privacy',
  contactConsent: 'You can email me about this tool.',
  codePlaceholder: '6-digit code',
  codeButton: 'Confirm',
  codeError: 'That code is wrong or expired.',
  signedInNotice: 'You are signed in. Downloads now skip the feedback question.',
  signInExpired: 'That sign-in link has expired. Ask for a new one when you next download.',
}

const features = [
  { icon: Code2, title: 'Client-Side WASM', desc: 'All parsing happens in WebAssembly inside your browser. No file data ever touches a server.' },
  { icon: Shield, title: 'CSP Network Block', desc: 'Content Security Policy blocks all third-party connections. No file data leaves to external servers.' },
  { icon: Lock, title: 'Auditable Code', desc: 'Parser source available for security review. No obfuscation, no minified blobs.' },
  { icon: FileCode, title: 'SRI Verified', desc: 'Subresource integrity hashes ensure the browser rejects any modified scripts.' },
]

const stats = [
  { val: '0 B', label: 'Files uploaded' },
  { val: '100%', label: 'Client-side' },
  { val: 'WASM', label: 'Parsing engine' },
  { val: 'CSP', label: 'Network blocked' },
]

const useCases = [
  { text: 'Yield analysis in Excel or Google Sheets', icon: Table2 },
  { text: 'Import into pandas, R, JMP, Minitab', icon: BarChart3 },
  { text: 'Share readable results with your team', icon: Users },
  { text: 'Quality audits and SPC documentation', icon: ClipboardCheck },
]

const faqs = [
  { q: 'What STDF version?', a: 'V4 — covers 90%+ of modern ATE output including Advantest, Teradyne, and Cohu.' },
  { q: 'Is my data private?', a: 'Yes. Your files are parsed locally — no file data is uploaded. CSP headers block outbound connections. Verify in DevTools.' },
  { q: 'STDF to Excel?', a: 'We output CSV which Excel opens natively. Just double-click.' },
  { q: 'Compressed files?', a: '.stdf.gz supported. Auto-detected and decompressed.' },
]

async function loadDemo(): Promise<{ file: File; result: ParseResult }[]> {
  const { parseStdf } = await import('@/lib/stdf')
  const demoFiles = [
    { url: '/demo/wafer_01.stdf', name: 'Demo_Lot_W01.stdf' },
    { url: '/demo/wafer_02.stdf', name: 'Demo_Lot_W02.stdf' },
    { url: '/demo/wafer_03.stdf', name: 'Demo_Lot_W03.stdf' },
  ]
  const parsed = await Promise.all(demoFiles.map(async ({ url, name }) => {
    const blob = await fetch(url).then(r => r.blob())
    const file = new File([blob], name, { type: 'application/octet-stream' })
    const result = await parseStdf(file)
    return { file, result }
  }))
  return parsed.filter(p => p.result.success)
}

export default function Home() {
  const [results, setResults] = useState<{file: File, result: ParseResult}[] | null>(null)
  const [loadingDemo, setLoadingDemo] = useState(false)
  const dashboardRef = useRef<HTMLElement>(null)

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <JsonLd url="https://oolong.xyz" lang="en" description="Free STDF to CSV converter for semiconductor test data. Files are parsed in your browser and never uploaded." faqs={faqs} />
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black border-b border-white/10">
        <div className="w-full px-6 sm:px-8 lg:px-12 h-14 flex items-center justify-between max-w-6xl mx-auto">
          <div className="flex items-center gap-3">
            <img src="/logothick.png" alt="OOLONG" className="w-8 h-8 object-contain" />
            <span className="text-sm font-semibold text-white tracking-tight">OOLONG</span>
            <span className="hidden sm:inline-block relative text-[10px] font-mono text-white/30 cursor-help group">
              sha256:7a3f…d2e1
              <span className="absolute top-1/2 -translate-y-1/2 left-full pl-2 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity z-50">
                <span className="block px-2 py-1 bg-white text-black text-[10px] font-mono whitespace-nowrap">
                  sha256:7a3f8c9e2d4b1f6a0e5c8d3b7f1a4e9c2d6b0f3a7c1e5d9b4f8a2c6e0d3b7f1a5d2e1
                </span>
              </span>
            </span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/compare" className="text-xs text-white/40 hover:text-white transition-colors">Compare</Link>
            <Link href="/vi" className="text-xs text-white/40 hover:text-white transition-colors">VI</Link>
            <Link href="/zh-tw" className="text-xs text-white/40 hover:text-white transition-colors">繁中</Link>
            <Link href="/ko" className="text-xs text-white/40 hover:text-white transition-colors">한국어</Link>
            <a href="https://github.com/WillSchiller/oolong.xyz" target="_blank" rel="noopener noreferrer" className="text-xs text-white/40 hover:text-white transition-colors">GitHub</a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex flex-col justify-center pt-24 pb-20 overflow-hidden bg-white">
        {/* Faint wafer grid */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none text-neutral-900">
          <defs>
            <clipPath id="wafer-clip">
              <circle cx="50%" cy="45%" r="38%" />
            </clipPath>
          </defs>
          <g clipPath="url(#wafer-clip)" opacity="0.04">
            {Array.from({ length: 40 }, (_, row) =>
              Array.from({ length: 40 }, (_, col) => {
                const cx = col * 2.5 + 1.25
                const cy = row * 2.5 + 1.25
                return <rect key={`${row}-${col}`} x={`${cx}%`} y={`${cy}%`} width="2%" height="2%" rx="0.3" fill="currentColor" />
              })
            )}
          </g>
          <circle cx="50%" cy="45%" r="38%" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.04" />
          {/* Subtle green accent dies */}
          <g clipPath="url(#wafer-clip)">
            <rect x="56.25%" y="36.25%" width="2%" height="2%" rx="0.3" fill="#10B981" opacity="0.28" />
            <rect x="31.25%" y="56.25%" width="2%" height="2%" rx="0.3" fill="#10B981" opacity="0.22" />
            <rect x="41.25%" y="16.25%" width="2%" height="2%" rx="0.3" fill="#10B981" opacity="0.3" />
            <rect x="66.25%" y="51.25%" width="2%" height="2%" rx="0.3" fill="#10B981" opacity="0.25" />
            <rect x="46.25%" y="46.25%" width="2%" height="2%" rx="0.3" fill="#10B981" opacity="0.18" />
          </g>

        </svg>

        <div className="relative w-full px-6 sm:px-8 lg:px-12">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-start max-w-6xl mx-auto">
            <div className="pt-8">
              <div className="inline-flex items-center gap-2 mb-8 px-3 py-1 border border-neutral-200 bg-white/80">
                <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full" />
                <span className="text-[11px] font-medium text-neutral-500 uppercase tracking-widest">Ready to convert</span>
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight mb-4 text-neutral-900">
                STDF to CSV
              </h1>
              <p className="text-lg sm:text-xl text-neutral-500 mb-3 font-light">Free · Instant · Provably private</p>
              <p className="text-sm text-neutral-400 mb-14">Drop a whole lot. See the bad wafers in seconds. Export reports. All in your browser.</p>
              
              <div className="flex flex-wrap border-t border-neutral-200">
                {stats.map((s, i) => (
                  <div key={s.label} className={`px-6 py-5 ${i !== 0 ? 'border-l border-neutral-200' : 'pl-0'}`}>
                    <div className="text-2xl font-medium font-mono text-neutral-900">{s.val}</div>
                    <div className="text-[10px] text-neutral-400 uppercase tracking-wider mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:pt-8">
              <DropZone
                labels={dropLabels}
                onComplete={(res) => {
                  setResults(res)
                  setTimeout(() => dashboardRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
                }}
              />
              <div className="mt-3 text-center">
                <button
                  onClick={async () => {
                    if (loadingDemo) return
                    setLoadingDemo(true)
                    try {
                      const res = await loadDemo()
                      setResults(res)
                      setTimeout(() => dashboardRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
                    } finally {
                      setLoadingDemo(false)
                    }
                  }}
                  className="text-xs text-neutral-400 hover:text-neutral-700 transition-colors underline underline-offset-2"
                >
                  {loadingDemo ? 'Loading...' : 'Try demo lot (3 wafers)'}
                </button>
              </div>
              <RecentSessions onRestore={(res) => {
                setResults(res)
                setTimeout(() => dashboardRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
              }} />
            </div>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center gap-2 text-neutral-300">
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </div>
      </section>

      {results && results.length > 0 && (
        <section ref={dashboardRef} className="py-20 lg:py-32 bg-white border-t border-gray-200">
          <div className="w-full px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
            {results.length > 1 ? <BatchTriage results={results} /> : <Dashboard results={results} />}
          </div>
        </section>
      )}

      {/* Features */}
      <section className="py-20 lg:py-32 bg-white border-t border-gray-200">
        <div className="w-full px-6 sm:px-8 lg:px-12">
          <div className="max-w-2xl mb-12">
            <p className="text-sm text-black/50 uppercase tracking-wider mb-3">Why engineers trust this</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-black">Your data never leaves your browser</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="p-6 bg-white border border-gray-200 rounded-xl hover:border-gray-400 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-black flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Info Cards */}
      <section className="py-20 lg:py-32 bg-white border-t border-gray-200">
        <div className="w-full px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* What is STDF */}
            <div className="border border-gray-200 rounded-2xl p-8 lg:p-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-black flex items-center justify-center">
                  <Database className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-black">What is STDF?</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-6">
                STDF (Standard Test Data Format) is the semiconductor industry standard binary format for storing ATE results. Binary-encoded records for lots, wafers, devices, parametric tests, and bin classifications.
              </p>
              <div className="flex flex-wrap gap-2">
                {['Advantest V93000', 'Teradyne UltraFlex', 'Cohu'].map((tag) => (
                  <span key={tag} className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-600">{tag}</span>
                ))}
              </div>
            </div>

            {/* Why convert */}
            <div className="border border-gray-200 rounded-2xl p-8 lg:p-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-black flex items-center justify-center">
                  <FileSpreadsheet className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-black">Why convert to CSV?</h2>
              </div>
              <ul className="space-y-4">
                {useCases.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center shrink-0 mt-0.5">
                      <item.icon className="w-3.5 h-3.5 text-gray-600" />
                    </div>
                    <span className="text-gray-600">{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 lg:py-32 bg-neutral-50 border-t border-gray-200">
        <div className="w-full px-6 sm:px-8 lg:px-12 max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-8">
            {faqs.map((faq, i) => (
              <div key={i} className="pb-8 border-b border-gray-100 last:border-0 last:pb-0">
                <h4 className="text-lg font-semibold mb-2 text-gray-900">{faq.q}</h4>
                <p className="text-gray-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 lg:py-32 border-t border-gray-200" style={{ backgroundColor: '#E8D5FF' }}>
        <div className="w-full px-6 sm:px-8 lg:px-12 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-black lowercase tracking-tight mb-3">automated FDC alerts coming soon</h2>
          <p className="text-black/60 mb-10 max-w-md mx-auto">Get notified instantly when Cpk drops or tools drift. Zero-knowledge excursion detection.</p>
          <WaitlistForm buttonText="Join Waitlist" successText="You're on the list. We'll be in touch." placeholder="your@email.com" />
        </div>
      </section>

      {/* Footer — always black */}
      <footer className="py-8 border-t border-white/10 bg-black">
        <div className="w-full px-6 sm:px-8 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/logothick.png" alt="OOLONG" className="w-8 h-8 object-contain" />
            <span className="font-semibold text-white">Oolong.xyz</span>
          </div>
          <div className="text-sm text-white/60">The Most Private STDF Converter Ever Built</div>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="text-sm text-white/60 hover:text-white transition-colors">Privacy</Link>
            <Link href="/vi" className="text-sm text-white/60 hover:text-white transition-colors">Tiếng Việt</Link>
            <Link href="/zh-tw" className="text-sm text-white/60 hover:text-white transition-colors">繁體中文</Link>
            <Link href="/ko" className="text-sm text-white/60 hover:text-white transition-colors">한국어</Link>
            <a href="https://github.com/WillSchiller/oolong.xyz" target="_blank" rel="noopener noreferrer" className="text-sm text-white/60 hover:text-white transition-colors">GitHub</a>
            <a href="#" className="text-sm text-white/60 hover:text-white transition-colors">Twitter</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
