'use client'

import Link from 'next/link'
import { Shield, Code2, Lock, FileCode, ChevronDown, Globe, Database, FileSpreadsheet, BarChart3, Users, ClipboardCheck, Table2 } from 'lucide-react'

import { DropZone } from '@/components/converter/DropZone'

const dropLabels = {
  dropTitle: 'Kéo thả file STDF vào đây',
  dropSubtitle: 'hoặc nhấn để chọn file',
  formats: 'STDF V4  ·  .stdf  ·  .std  ·  .stdf.gz',
  parsing: 'Đang phân tích...',
  recordsFound: 'bản ghi được tìm thấy',
  downloadCsv: 'Tải CSV',
  dropAnother: 'Chuyển đổi file khác',
  feedbackTitle: 'Bạn cần thêm tính năng gì?',
  feedbackSubtitle: 'Công cụ này hoàn toàn miễn phí. Góp ý của bạn giúp chúng tôi xây dựng đúng thứ kỹ sư cần.',
  feedbackPlaceholder: 'VD: wafer map, biểu đồ yield, hỗ trợ ATDF...',
  feedbackDownload: 'Tải CSV',
  feedbackSkip: 'Bỏ qua',
}

const features = [
  { 
    icon: Code2,
    title: 'WASM phía client', 
    desc: 'Toàn bộ phân tích trong WebAssembly bên trong trình duyệt. Không có dữ liệu nào chạm server.' 
  },
  { 
    icon: Shield,
    title: 'CSP chặn mạng', 
    desc: 'Content Security Policy chặn TẤT CẢ request đi ra. Do trình duyệt thực thi, xác minh được.' 
  },
  { 
    icon: Lock,
    title: 'Mã nguồn mở', 
    desc: 'Toàn bộ mã trên GitHub theo giấy phép MIT. Đọc, build, hoặc tự host.' 
  },
  { 
    icon: FileCode,
    title: 'SRI xác minh', 
    desc: 'Hash SRI đảm bảo trình duyệt từ chối mọi script bị thay đổi.' 
  },
]

const stats = [
  { val: '0', label: 'Yêu cầu mạng' },
  { val: '100%', label: 'Xử lý trên máy' },
  { val: 'WASM', label: 'Phân tích' },
  { val: 'MIT', label: 'Mã nguồn mở' },
]

const useCases = [
  { text: 'Phân tích yield trong Excel hoặc Google Sheets', icon: Table2 },
  { text: 'Nhập vào pandas, R, JMP, Minitab', icon: BarChart3 },
  { text: 'Chia sẻ kết quả dễ đọc với đồng nghiệp', icon: Users },
  { text: 'Kiểm toán chất lượng và tài liệu SPC', icon: ClipboardCheck },
]

const faqs = [
  { q: 'Phiên bản STDF nào?', a: 'V4 — bao phủ hơn 90% ATE hiện đại gồm Advantest, Teradyne, và Cohu.' },
  { q: 'Dữ liệu có bảo mật không?', a: 'Có. Không có request mạng. CSP thực thi. Kiểm tra DevTools để xác minh.' },
  { q: 'Chuyển sang Excel?', a: 'Xuất CSV, Excel mở trực tiếp. Nhấp đúp là xong.' },
  { q: 'File nén?', a: '.stdf.gz được hỗ trợ. Tự động phát hiện và giải nén.' },
]



export default function ViPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900" lang="vi">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black border-b border-white/10">
        <div className="w-full px-6 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logothick.png" alt="OOLONG" className="w-10 h-10 object-contain" />
            <span className="text-lg font-bold tracking-tight text-white">Oolong.xyz</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-sm text-white/60 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/10"
            >
              <Globe className="w-4 h-4" />
              <span>English</span>
            </Link>
            <a
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="px-4 py-2 bg-white text-black rounded-lg font-semibold text-sm transition-all hover:scale-105"
            >
              GitHub
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative h-screen flex flex-col justify-center pt-16" style={{ backgroundColor: '#E8D5FF' }}>
        <div className="w-full px-6 sm:px-8 lg:px-12">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center max-w-7xl mx-auto">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-2 h-2 bg-green-600 rounded-full" />
                <span className="text-xs font-medium text-black/50 uppercase tracking-wider">Sẵn sàng chuyển đổi</span>
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-black leading-none mb-4">STDF sang CSV</h1>
              <p className="text-lg sm:text-xl text-black/60 mb-10">Miễn phí · Tức thì · Bảo mật tuyệt đối</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t border-black/10">
                {stats.map((s) => (
                  <div key={s.label}>
                    <div className="text-2xl font-bold font-mono text-black">{s.val}</div>
                    <div className="text-xs text-black/50 mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: DropZone */}
            <div className="lg:pl-8">
              <DropZone labels={dropLabels} />
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center gap-2 text-black/30">
          <span className="text-xs uppercase tracking-widest">Cuộn</span>
          <ChevronDown className="w-4 h-4 animate-bounce" />
        </div>
      </section>

      {/* Features */}
      <section className="py-20 lg:py-32 bg-neutral-50 border-t border-gray-200">
        <div className="w-full px-6 sm:px-8 lg:px-12">
          <div className="max-w-2xl mb-12">
            <p className="text-sm text-gray-500 uppercase tracking-wider mb-3">Tại sao kỹ sư tin tưởng</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Dữ liệu không bao giờ rồi trình duyệt</h2>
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
                <h2 className="text-2xl font-bold">STDF là gì?</h2>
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

            {/* Why convert */}
            <div className="border border-gray-200 rounded-2xl p-8 lg:p-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-black flex items-center justify-center">
                  <FileSpreadsheet className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold">Tại sao chuyển sang CSV?</h2>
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

      {/* CTA */}
      <section className="py-20 lg:py-32 border-t border-gray-200" style={{ backgroundColor: '#E8D5FF' }}>
        <div className="w-full px-6 sm:px-8 lg:px-12 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-black lowercase tracking-tight mb-3">
            dashboard yield sắp ra mắt
          </h2>
          <p className="text-black/60 mb-10 max-w-md mx-auto">
            Wafer map, phân tích, và phát hiện bất thường bằng AI.
          </p>
          <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input 
              type="email" 
              placeholder="email@example.com" 
              className="flex-1 px-4 py-3 text-sm bg-black/10 border border-black/10 text-black placeholder:text-black/40 rounded-lg focus:outline-none focus:border-black/30 transition-colors" 
            />
            <button 
              type="submit"
              className="px-6 py-3 bg-black text-white font-semibold text-sm rounded-lg transition-all hover:scale-105 shadow-lg"
            >
              Đăng ký
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-white/10 bg-black">
        <div className="w-full px-6 sm:px-8 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/logothick.png" alt="OOLONG" className="w-8 h-8 object-contain" />
            <span className="font-semibold text-white">Oolong.xyz</span>
          </div>
          <div className="text-sm text-white/60">Công cụ chuyển đổi STDF bảo mật nhất</div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm text-white/60 hover:text-white transition-colors flex items-center gap-1.5"><Globe className="w-4 h-4" /> English</Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-sm text-white/60 hover:text-white transition-colors">GitHub</a>
            <a href="#" className="text-sm text-white/60 hover:text-white transition-colors">Twitter</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
