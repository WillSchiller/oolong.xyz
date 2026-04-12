'use client'

import Link from 'next/link'
import { Globe } from 'lucide-react'
import { DropZone } from '@/components/converter/DropZone'
import { WaitlistForm } from '@/components/converter/WaitlistForm'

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

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-[#111] antialiased">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <img src="/logothick.png" alt="Oolong" className="w-7 h-7 object-contain" />
            <span className="text-sm font-semibold">Oolong</span>
          </Link>
          <div className="flex items-center gap-5">
            <Link href="/vi" className="text-[13px] text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-1">
              <Globe className="w-3.5 h-3.5" />
              VI
            </Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-[13px] text-gray-400 hover:text-gray-600 transition-colors">
              GitHub
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6">
          <div className="max-w-2xl">
            <p className="text-[13px] text-gray-400 mb-4">Free &middot; Client-side &middot; Open source</p>
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.1] mb-4">
              Convert STDF to CSV
            </h1>
            <p className="text-lg text-gray-500 leading-relaxed mb-12">
              Semiconductor test data parsed instantly in your browser. Your files never leave your machine. Verified by Content Security Policy.
            </p>
          </div>
          <div className="max-w-xl">
            <DropZone labels={dropLabels} />
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="py-16 border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Processing', value: 'Client-side WASM' },
              { label: 'Network', value: 'CSP blocks all requests' },
              { label: 'Source', value: 'MIT licensed' },
              { label: 'Integrity', value: 'SRI hash verified' },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-[13px] text-gray-400 mb-1">{item.label}</p>
                <p className="text-sm font-medium">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-20 border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16">
            <div>
              <h2 className="text-lg font-semibold mb-4">What is STDF?</h2>
              <p className="text-[15px] text-gray-500 leading-relaxed">
                Standard Test Data Format — the semiconductor industry binary format for storing automated test equipment results. Used by Advantest V93000, Teradyne UltraFlex, and Cohu. Contains lot info, wafer data, device results, parametric measurements, and bin classifications.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold mb-4">Why convert?</h2>
              <ul className="space-y-3 text-[15px] text-gray-500">
                <li>Yield analysis in Excel or Google Sheets</li>
                <li>Import into pandas, R, JMP, Minitab</li>
                <li>Share readable results with your team</li>
                <li>Quality audits and SPC documentation</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Output format */}
      <section className="py-20 border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-lg font-semibold mb-6">CSV output</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2 pr-6 font-medium text-gray-400">Column</th>
                  <th className="text-left py-2 font-medium text-gray-400">Source</th>
                </tr>
              </thead>
              <tbody className="font-mono text-gray-600">
                {[
                  ['LOT_ID', 'MIR'],
                  ['WAFER_ID', 'WIR'],
                  ['PART_ID, X_COORD, Y_COORD', 'PRR'],
                  ['HARD_BIN, SOFT_BIN, PASS_FAIL', 'PRR'],
                  ['SITE_NUM, TEST_TIME_MS', 'PRR'],
                  ['UNITS, LO_LIMIT, HI_LIMIT', 'PTR (summary rows)'],
                  ['[Parametric tests...]', 'PTR / MPR — one column per test'],
                ].map(([col, src]) => (
                  <tr key={col} className="border-b border-gray-50">
                    <td className="py-2 pr-6">{col}</td>
                    <td className="py-2 text-gray-400">{src}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-lg font-semibold mb-8">FAQ</h2>
          <div className="grid md:grid-cols-2 gap-x-16 gap-y-8">
            {[
              { q: 'What STDF version?', a: 'V4 — covers 90%+ of modern ATE output including Advantest, Teradyne, and Cohu.' },
              { q: 'Is my data private?', a: 'Yes. CSP headers block all outbound requests. Check DevTools → Network to verify.' },
              { q: 'STDF to Excel?', a: 'We output CSV which Excel opens natively.' },
              { q: 'Compressed files?', a: '.stdf.gz auto-detected and decompressed.' },
              { q: 'File size limit?', a: 'No hard limit. Files over 10MB stream in chunks. Tested up to 50MB.' },
              { q: 'MPR records?', a: 'Supported. Multi-parametric results are expanded as individual columns.' },
            ].map((faq, i) => (
              <div key={i}>
                <h4 className="text-sm font-medium mb-1">{faq.q}</h4>
                <p className="text-[15px] text-gray-500">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-semibold mb-2">Yield dashboards coming soon</h2>
          <p className="text-gray-500 mb-8">Wafer maps, analytics, and AI-powered anomaly detection.</p>
          <WaitlistForm buttonText="Join waitlist" successText="You're on the list." placeholder="your@email.com" />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-[13px] text-gray-300">Oolong</span>
          <div className="flex items-center gap-5 text-[13px] text-gray-300">
            <Link href="/vi" className="hover:text-gray-500 transition-colors">Tiếng Việt</Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-gray-500 transition-colors">GitHub</a>
            <a href="#" className="hover:text-gray-500 transition-colors">Twitter</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
