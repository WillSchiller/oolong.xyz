'use client'

import Link from 'next/link'
import { Shield, Code2, Lock, FileCode, ChevronDown, Globe, Database, FileSpreadsheet, BarChart3, Users, ClipboardCheck, Table2 } from 'lucide-react'

import { DropZone } from '@/components/converter/DropZone'
import { WaitlistForm } from '@/components/converter/WaitlistForm'

const dropLabels = {
  dropTitle: '將 STDF 檔案拖放到此處',
  dropSubtitle: '或點擊選擇檔案',
  formats: 'STDF V4  ·  .stdf  ·  .std  ·  .stdf.gz',
  parsing: '解析中...',
  recordsFound: '筆記錄',
  downloadCsv: '下載 CSV',
  dropAnother: '轉換其他檔案',
  feedbackTitle: '您希望增加什麼功能？',
  feedbackSubtitle: '此工具完全免費，您的意見能幫助我們打造工程師真正需要的工具。',
  feedbackPlaceholder: '例如：wafer map、良率圖表、ATDF 支援...',
  feedbackDownload: '下載 CSV',
  feedbackSkip: '略過',
}

const features = [
  { icon: Code2, title: '瀏覽器端 WASM', desc: '所有解析皆在瀏覽器內的 WebAssembly 中完成，檔案資料絕不會傳送到任何伺服器。' },
  { icon: Shield, title: 'CSP 網路阻擋', desc: 'Content Security Policy 標頭封鎖所有對外請求，由瀏覽器強制執行，可自行驗證。' },
  { icon: Lock, title: '開放原始碼', desc: '完整解析器原始碼以 MIT 授權發佈於 GitHub，可閱讀、自行編譯或自行託管。' },
  { icon: FileCode, title: 'SRI 驗證', desc: 'Subresource Integrity 雜湊值確保瀏覽器拒絕執行任何被竄改的程式碼。' },
]

const stats = [
  { val: '0', label: '網路請求' },
  { val: '100%', label: '瀏覽器端處理' },
  { val: 'WASM', label: '解析引擎' },
  { val: 'MIT', label: '開放原始碼' },
]

const useCases = [
  { text: '在 Excel 或 Google Sheets 中進行良率分析', icon: Table2 },
  { text: '匯入 pandas、R、JMP、Minitab', icon: BarChart3 },
  { text: '與團隊分享可讀的測試結果', icon: Users },
  { text: '品質稽核與 SPC 文件', icon: ClipboardCheck },
]

const faqs = [
  { q: '支援哪個 STDF 版本？', a: 'V4 — 涵蓋超過 90% 的現代 ATE 產出，包括 Advantest V93000、Teradyne UltraFlex 和 Cohu。' },
  { q: '資料真的安全嗎？', a: '是的。處理過程零網路請求，由 CSP 強制執行。您可在 DevTools 中自行驗證。' },
  { q: 'STDF 轉 Excel？', a: '我們輸出 CSV 格式，Excel 可直接開啟，雙擊即可。' },
  { q: '壓縮檔？', a: '支援 .stdf.gz，自動偵測並解壓縮。' },
]

export default function ZhTwPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900" lang="zh-TW">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black border-b border-white/10">
        <div className="w-full px-6 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logothick.png" alt="OOLONG" className="w-10 h-10 object-contain" />
            <span className="text-lg font-bold tracking-tight text-white">Oolong.xyz</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-1.5 text-sm text-white/60 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/10">
              <Globe className="w-4 h-4" /><span>English</span>
            </Link>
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
                <span className="text-xs font-medium text-black/50 uppercase tracking-wider">準備轉換</span>
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-black leading-none mb-4">STDF 轉 CSV</h1>
              <p className="text-lg sm:text-xl text-black/60 mb-10">免費 · 即時 · 可驗證的隱私保護</p>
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
              <DropZone labels={dropLabels} />
            </div>
          </div>
        </div>
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center gap-2 text-black/30">
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </div>
      </section>

      {/* Features */}
      <section className="py-20 lg:py-32 bg-neutral-50 border-t border-gray-200">
        <div className="w-full px-6 sm:px-8 lg:px-12">
          <div className="max-w-2xl mb-12">
            <p className="text-sm text-gray-500 uppercase tracking-wider mb-3">工程師信賴的原因</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">您的資料永遠不會離開瀏覽器</h2>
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
            <div className="border border-gray-200 rounded-2xl p-8 lg:p-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-black flex items-center justify-center">
                  <Database className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold">什麼是 STDF？</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-6">
                STDF（Standard Test Data Format）是半導體產業用於儲存自動測試設備（ATE）結果的標準二進位格式。包含批次、晶圓、元件、參數測試結果及分 bin 分類等資訊。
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
                <h2 className="text-2xl font-bold">為什麼要轉換成 CSV？</h2>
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
          <h2 className="text-3xl font-bold text-center mb-12">常見問題</h2>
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
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-black tracking-tight mb-3">良率儀表板即將推出</h2>
          <p className="text-black/60 mb-10 max-w-md mx-auto">Wafer map、數據分析與 AI 異常偵測。</p>
          <WaitlistForm buttonText="加入候補名單" successText="您已加入名單，我們會盡快聯繫。" placeholder="your@email.com" locale="zh-tw" />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-white/10 bg-black">
        <div className="w-full px-6 sm:px-8 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/logothick.png" alt="OOLONG" className="w-8 h-8 object-contain" />
            <span className="font-semibold text-white">Oolong.xyz</span>
          </div>
          <div className="text-sm text-white/60">最注重隱私的 STDF 轉換工具</div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm text-white/60 hover:text-white transition-colors flex items-center gap-1.5"><Globe className="w-4 h-4" /> English</Link>
            <Link href="/vi" className="text-sm text-white/60 hover:text-white transition-colors">Tiếng Việt</Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-sm text-white/60 hover:text-white transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
