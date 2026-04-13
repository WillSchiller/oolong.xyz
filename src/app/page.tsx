'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import { Shield, Code2, Lock, FileCode, ChevronDown, Globe, Database, FileSpreadsheet, BarChart3, Users, ClipboardCheck, Table2 } from 'lucide-react'
import { DropZone } from '@/components/converter/DropZone'
import { WaitlistForm } from '@/components/converter/WaitlistForm'
import { Dashboard } from '@/components/charts/Dashboard'
import type { ParseResult } from '@/lib/stdf'

const dropLabels = {
  dropTitle: 'Drop your STDF file here',
  dropSubtitle: 'or click to browse',
  formats: 'STDF V4  ·  .stdf  ·  .std  ·  .stdf.gz',
  parsing: 'Parsing...',
  recordsFound: 'records found',
  downloadCsv: 'Download CSV',
  dropAnother: 'Convert another',
  feedbackTitle: 'What would make this more useful for you?',
  feedbackSubtitle: 'This tool is 100% free. Your input helps us build what engineers actually need.',
  feedbackPlaceholder: 'e.g. wafer maps, yield charts, ATDF support...',
  feedbackDownload: 'Download CSV',
  feedbackSkip: 'Skip',
}

const features = [
  { icon: Code2, title: 'Client-Side WASM', desc: 'All parsing happens in WebAssembly inside your browser. No file data ever touches a server.' },
  { icon: Shield, title: 'CSP Network Block', desc: 'Content Security Policy headers block ALL outbound requests. Browser-enforced, verifiable.' },
  { icon: Lock, title: 'Open Source', desc: 'Full parser source on GitHub under MIT license. Read it, build it, self-host it.' },
  { icon: FileCode, title: 'SRI Verified', desc: 'Subresource integrity hashes ensure the browser rejects any modified scripts.' },
]

const stats = [
  { val: '0', label: 'Network requests' },
  { val: '100%', label: 'Client-side' },
  { val: 'WASM', label: 'Parsing engine' },
  { val: 'MIT', label: 'Open source' },
]

const useCases = [
  { text: 'Yield analysis in Excel or Google Sheets', icon: Table2 },
  { text: 'Import into pandas, R, JMP, Minitab', icon: BarChart3 },
  { text: 'Share readable results with your team', icon: Users },
  { text: 'Quality audits and SPC documentation', icon: ClipboardCheck },
]

const faqs = [
  { q: 'What STDF version?', a: 'V4 — covers 90%+ of modern ATE output including Advantest, Teradyne, and Cohu.' },
  { q: 'Is my data private?', a: 'Yes. Zero network requests. CSP enforced. Check DevTools to verify yourself.' },
  { q: 'STDF to Excel?', a: 'We output CSV which Excel opens natively. Just double-click.' },
  { q: 'Compressed files?', a: '.stdf.gz supported. Auto-detected and decompressed.' },
]

export default function Home() {
  const [results, setResults] = useState<{file: File, result: ParseResult}[] | null>(null)
  const dashboardRef = useRef<HTMLElement>(null)

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Nav — always black */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black border-b border-white/10">
        <div className="w-full px-6 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logothick.png" alt="OOLONG" className="w-10 h-10 object-contain" />
            <span className="text-lg font-bold tracking-tight text-white">Oolong.xyz</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/compare" className="text-sm text-white/60 hover:text-white transition-colors">Compare</Link>
            <Link href="/vi" className="text-sm text-white/60 hover:text-white transition-colors">VI</Link>
            <Link href="/zh-tw" className="text-sm text-white/60 hover:text-white transition-colors">繁中</Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-white text-black rounded-lg font-semibold text-sm transition-all hover:scale-105">
              GitHub
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex flex-col justify-center pt-16 pb-16" style={{ backgroundColor: '#E8D5FF' }}>
        <div className="w-full px-6 sm:px-8 lg:px-12">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center max-w-7xl mx-auto">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-2 h-2 bg-green-600 rounded-full" />
                <span className="text-xs font-medium text-black/50 uppercase tracking-wider">Ready to convert</span>
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-black leading-none mb-4">STDF to CSV</h1>
              <p className="text-lg sm:text-xl text-black/60 mb-10">Free · Instant · Provably private</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t border-black/10">
                {stats.map((s) => (
                  <div key={s.label}>
                    <div className="text-2xl font-bold font-mono text-black">{s.val}</div>
                    <div className="text-xs text-black/50 mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:pl-8">
              <DropZone 
                labels={dropLabels} 
                onComplete={(res) => {
                  setResults(res)
                  setTimeout(() => dashboardRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
                }} 
              />
            </div>
          </div>
        </div>
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center gap-2 text-black/30">
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </div>
      </section>

      {results && results.length > 0 && (
        <section ref={dashboardRef} className="py-20 lg:py-32 bg-white border-t border-gray-200">
          <div className="w-full px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
            <Dashboard results={results} />
          </div>
        </section>
      )}

      {/* Features */}
      <section className="py-20 lg:py-32 bg-neutral-50 border-t border-gray-200">
        <div className="w-full px-6 sm:px-8 lg:px-12">
          <div className="max-w-2xl mb-12">
            <p className="text-sm text-gray-500 uppercase tracking-wider mb-3">Why engineers trust this</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Your data never leaves your browser</h2>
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
                <h2 className="text-2xl font-bold">What is STDF?</h2>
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
                <h2 className="text-2xl font-bold">Why convert to CSV?</h2>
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

      {/* CTA — always purple, always black text */}
      <section className="py-20 lg:py-32 border-t border-gray-200" style={{ backgroundColor: '#E8D5FF' }}>
        <div className="w-full px-6 sm:px-8 lg:px-12 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-black lowercase tracking-tight mb-3">yield dashboards coming soon</h2>
          <p className="text-black/60 mb-10 max-w-md mx-auto">Wafer maps, analytics, and AI-powered anomaly detection.</p>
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
            <Link href="/vi" className="text-sm text-white/60 hover:text-white transition-colors">Tiếng Việt</Link>
            <Link href="/zh-tw" className="text-sm text-white/60 hover:text-white transition-colors">繁體中文</Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-sm text-white/60 hover:text-white transition-colors">GitHub</a>
            <a href="#" className="text-sm text-white/60 hover:text-white transition-colors">Twitter</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
