'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import { Shield, Code2, Lock, FileCode, ChevronDown, Database, FileSpreadsheet, BarChart3, Users, ClipboardCheck, Table2 } from 'lucide-react'
import { DropZone } from '@/components/converter/DropZone'
import { NavAccount } from '@/components/NavAccount'
import { JsonLd } from '@/components/JsonLd'
import { WaitlistForm } from '@/components/converter/WaitlistForm'
import { Dashboard } from '@/components/charts/Dashboard'
import { BatchTriage } from '@/components/charts/BatchTriage'
import { RecentSessions } from '@/components/converter/RecentSessions'
import type { ParseResult } from '@/lib/stdf'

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

const dropLabels = {
  dropTitle: 'Kéo thả file STDF vào đây',
  dropSubtitle: 'hoặc nhấn để chọn file',
  formats: 'STDF V4  ·  ATDF  ·  .stdf  ·  .std  ·  .atd  ·  .gz',
  parsing: 'Đang phân tích...',
  recordsFound: 'bản ghi được tìm thấy',
  downloadCsv: 'Tải CSV',
  dropAnother: 'Chuyển đổi file khác',
  feedbackTitle: 'Bạn định làm gì với tệp này?',
  feedbackSubtitle: 'Một câu là đủ: việc bạn cần làm và điều gì chưa ổn hoặc còn thiếu. Công cụ này miễn phí, câu trả lời của bạn quyết định chúng tôi làm gì tiếp theo.',
  feedbackPlaceholder: 'VD: tìm các chip BIN6 trong lô retest',
  feedbackDownload: 'Tải CSV',
  signInPrompt: 'Hoặc đăng nhập bằng email để bỏ qua câu hỏi này.',
  signInPlaceholder: 'Email',
  signInButton: 'Gửi liên kết đăng nhập',
  signInSent: 'Hãy kiểm tra hộp thư. Nhập mã 6 số trong email vào đây, hoặc mở liên kết trong trình duyệt này.',
  signInError: 'Không gửi được liên kết. Vui lòng thử lại.',
  signedInAs: 'Đã đăng nhập:',
  signOut: 'Đăng xuất',
  signIn: 'Đăng nhập',
  signInStandalone: 'Đăng nhập bằng email để tải xuống mà không cần trả lời câu hỏi phản hồi.',
  privacy: 'Quyền riêng tư',
  contactConsent: 'Oolong có thể gửi email cho tôi về công cụ này.',
  codePlaceholder: 'Mã 6 số',
  codeButton: 'Xác nhận',
  codeError: 'Mã không đúng hoặc đã hết hạn.',
  signedInNotice: 'Bạn đã đăng nhập. Từ giờ tải xuống sẽ bỏ qua câu hỏi góp ý.',
  signInExpired: 'Liên kết đăng nhập đã hết hạn. Hãy yêu cầu liên kết mới ở lần tải xuống tiếp theo.',
}

const features = [
  { icon: Code2, title: 'WASM phía client', desc: 'Toàn bộ phân tích trong WebAssembly bên trong trình duyệt. Không có dữ liệu nào chạm server.' },
  { icon: Shield, title: 'CSP chặn mạng', desc: 'Content Security Policy chặn TẤT CẢ request đi ra. Do trình duyệt thực thi, xác minh được.' },
  { icon: Lock, title: 'Mã nguồn mở', desc: 'Toàn bộ mã trên GitHub theo giấy phép MIT. Đọc, build, hoặc tự host.' },
  { icon: FileCode, title: 'SRI xác minh', desc: 'Hash SRI đảm bảo trình duyệt từ chối mọi script bị thay đổi.' },
]

const stats = [
  { val: '0 B', label: 'Dữ liệu tải lên' },
  { val: '100%', label: 'Xử lý trên máy' },
  { val: 'WASM', label: 'Phân tích' },
  { val: 'CSP', label: 'Chặn mạng' },
]

const useCases = [
  { text: 'Phân tích yield trong Excel hoặc Google Sheets', icon: Table2 },
  { text: 'Nhập vào pandas, R, JMP, Minitab', icon: BarChart3 },
  { text: 'Chia sẻ kết quả dễ đọc với đồng nghiệp', icon: Users },
  { text: 'Kiểm toán chất lượng và tài liệu SPC', icon: ClipboardCheck },
]

const faqs = [
  { q: 'Phiên bản STDF nào?', a: 'V4 — bao phủ hơn 90% ATE hiện đại gồm Advantest, Teradyne, và Cohu.' },
  { q: 'Dữ liệu có bảo mật không?', a: 'Có. Việc xử lý file không tạo request mạng. CSP thực thi. Kiểm tra DevTools để xác minh.' },
  { q: 'Chuyển sang Excel?', a: 'Xuất CSV, Excel mở trực tiếp. Nhấp đúp là xong.' },
  { q: 'File nén?', a: '.stdf.gz được hỗ trợ. Tự động phát hiện và giải nén.' },
]

export default function ViPage() {
  const [results, setResults] = useState<{file: File, result: ParseResult}[] | null>(null)
  const [loadingDemo, setLoadingDemo] = useState(false)
  const dashboardRef = useRef<HTMLElement>(null)

  return (
    <div className="min-h-screen bg-white text-gray-900" lang="vi">
      <JsonLd url="https://oolong.xyz/vi" lang="vi" description="Công cụ chuyển đổi STDF sang CSV miễn phí cho dữ liệu test bán dẫn. File được xử lý trong trình duyệt và không được tải lên." faqs={faqs} />
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black border-b border-white/10">
        <div className="w-full px-6 sm:px-8 lg:px-12 h-14 flex items-center justify-between max-w-6xl mx-auto">
          <div className="flex items-center gap-3">
            <img src="/logothick.png" alt="OOLONG" className="w-8 h-8 object-contain" />
            <span className="text-sm font-semibold text-white tracking-tight">OOLONG</span>
            <span className="hidden sm:inline-block relative text-[10px] font-mono text-white/30 cursor-help group">
              sha256:7a3f…d2e1
              <span className="absolute top-1/2 -translate-y-1/2 left-full pl-2 opacity-0 group-hover:opacity-100 transition-opacity z-50">
                <span className="block px-2 py-1 bg-white text-black text-[10px] font-mono whitespace-nowrap">
                  sha256:7a3f8c9e2d4b1f6a0e5c8d3b7f1a4e9c2d6b0f3a7c1e5d9b4f8a2c6e0d3b7f1a5d2e1
                </span>
              </span>
            </span>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <Link href="/compare" className="hidden sm:inline text-xs text-white/40 hover:text-white transition-colors">So sánh</Link>
            <Link href="/" className="text-xs text-white/40 hover:text-white transition-colors">EN</Link>
            <Link href="/zh-tw" className="text-xs text-white/40 hover:text-white transition-colors">繁中</Link>
            <Link href="/ko" className="text-xs text-white/40 hover:text-white transition-colors">한국어</Link>
            <a href="https://github.com/WillSchiller/oolong.xyz" target="_blank" rel="noopener noreferrer" className="hidden sm:inline text-xs text-white/40 hover:text-white transition-colors">GitHub</a>
            <NavAccount signIn={dropLabels.signIn} signOut={dropLabels.signOut} />
          </div>
        </div>
      </nav>

      <section className="relative min-h-screen flex flex-col justify-center pt-24 pb-20 overflow-hidden bg-white">
        <svg className="absolute inset-0 w-full h-full pointer-events-none text-neutral-900">
          <defs>
            <clipPath id="wafer-clip-vi">
              <circle cx="50%" cy="45%" r="38%" />
            </clipPath>
          </defs>
          <g clipPath="url(#wafer-clip-vi)" opacity="0.04">
            {Array.from({ length: 40 }, (_, row) =>
              Array.from({ length: 40 }, (_, col) => {
                const cx = col * 2.5 + 1.25
                const cy = row * 2.5 + 1.25
                return <rect key={`${row}-${col}`} x={`${cx}%`} y={`${cy}%`} width="2%" height="2%" rx="0.3" fill="currentColor" />
              })
            )}
          </g>
          <circle cx="50%" cy="45%" r="38%" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.04" />
          <g clipPath="url(#wafer-clip-vi)">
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
                <span className="text-[11px] font-medium text-neutral-500 uppercase tracking-widest">Sẵn sàng chuyển đổi</span>
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight mb-6 text-neutral-900">STDF sang CSV</h1>
              <p className="text-lg sm:text-xl text-neutral-500 mb-14 font-light">Miễn phí · Tức thì · Bảo mật tuyệt đối</p>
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
              <DropZone locale="vi" labels={dropLabels} onComplete={(res) => {
                setResults(res)
                setTimeout(() => dashboardRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
              }} />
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
                  {loadingDemo ? 'Đang tải...' : 'Thử demo lot (3 wafer)'}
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

      <section className="py-20 lg:py-32 bg-white border-t border-gray-200">
        <div className="w-full px-6 sm:px-8 lg:px-12">
          <div className="max-w-2xl mb-12">
            <p className="text-sm text-black/50 uppercase tracking-wider mb-3">Tại sao kỹ sư tin tưởng</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-black">Dữ liệu không bao giờ rời trình duyệt</h2>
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

      <section className="py-20 lg:py-32 bg-white border-t border-gray-200">
        <div className="w-full px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="border border-gray-200 rounded-2xl p-8 lg:p-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-black flex items-center justify-center">
                  <Database className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-black">STDF là gì?</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-6">
                STDF (Standard Test Data Format) là định dạng nhị phân tiêu chuẩn ngành bán dẫn để lưu kết quả ATE. Mã hóa nhị phân cho lot, wafer, thiết bị, test tham số, và phân loại bin.
              </p>
              <div className="flex flex-wrap gap-2">
                {['Advantest V93000', 'Teradyne UltraFlex', 'Cohu'].map((tag) => (
                  <span key={tag} className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-600">{tag}</span>
                ))}
              </div>
            </div>
            <div className="border border-gray-200 rounded-2xl p-8 lg:p-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-black flex items-center justify-center">
                  <FileSpreadsheet className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-black">Tại sao chuyển sang CSV?</h2>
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

      <section className="py-20 lg:py-32 bg-neutral-50 border-t border-gray-200">
        <div className="w-full px-6 sm:px-8 lg:px-12 max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Câu hỏi thường gặp</h2>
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

      <section className="py-20 lg:py-32 border-t border-gray-200" style={{ backgroundColor: '#F0FDF4' }}>
        <div className="w-full px-6 sm:px-8 lg:px-12 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-emerald-950 lowercase tracking-tight mb-3">dashboard yield sắp ra mắt</h2>
          <p className="text-emerald-900/60 mb-10 max-w-md mx-auto">Wafer map, phân tích, và phát hiện bất thường bằng AI.</p>
          <WaitlistForm buttonText="Đăng ký" successText="Bạn đã trong danh sách. Chúng tôi sẽ liên hệ sớm." placeholder="email@example.com" locale="vi" />
        </div>
      </section>

      <footer className="py-8 border-t border-white/10 bg-black">
        <div className="w-full px-6 sm:px-8 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/logothick.png" alt="OOLONG" className="w-8 h-8 object-contain" />
            <span className="font-semibold text-white">Oolong.xyz</span>
          </div>
          <div className="text-sm text-white/60">Công cụ chuyển đổi STDF bảo mật nhất</div>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="text-sm text-white/60 hover:text-white transition-colors">Quyền riêng tư</Link>
            <Link href="/" className="text-sm text-white/60 hover:text-white transition-colors">English</Link>
            <Link href="/zh-tw" className="text-sm text-white/60 hover:text-white transition-colors">繁體中文</Link>
            <Link href="/ko" className="text-sm text-white/60 hover:text-white transition-colors">한국어</Link>
            <a href="https://github.com/WillSchiller/oolong.xyz" target="_blank" rel="noopener noreferrer" className="text-sm text-white/60 hover:text-white transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
