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
  dropTitle: '將 STDF 檔案拖放到此處',
  dropSubtitle: '或點擊選擇檔案',
  formats: 'STDF V4  ·  ATDF  ·  .stdf  ·  .std  ·  .atd  ·  .gz',
  parsing: '解析中...',
  recordsFound: '筆記錄',
  downloadCsv: '下載 CSV',
  dropAnother: '轉換其他檔案',
  feedbackTitle: '您想用這個檔案做什麼？',
  feedbackSubtitle: '一句話即可：您要完成的工作，以及哪裡出錯或缺少什麼。此工具完全免費，您的回答決定我們接下來開發什麼。',
  feedbackPlaceholder: '例如：找出重測批次中的 BIN6 晶粒',
  feedbackDownload: '下載 CSV',
  signInPrompt: '或使用 Email 登入，即可略過此問題。',
  signInPlaceholder: 'Email',
  signInButton: '寄送登入連結',
  signInSent: '請查看信箱。在此輸入信中的 6 位數驗證碼，或在此瀏覽器開啟連結。',
  signInError: '無法寄送連結，請再試一次。',
  signedInAs: '已登入：',
  signOut: '登出',
  signIn: '登入',
  signInStandalone: '使用 Email 登入，下載時即可略過意見問題。',
  privacy: '隱私權政策',
  contactConsent: '同意 Oolong 就此工具以 Email 與我聯絡。',
  codePlaceholder: '6 位數驗證碼',
  codeButton: '確認',
  codeError: '驗證碼錯誤或已過期。',
  signedInNotice: '您已登入，之後下載將略過意見問題。',
  signInExpired: '登入連結已過期，請在下次下載時重新索取。',
}

const features = [
  { icon: Code2, title: '瀏覽器端 WASM', desc: '所有解析皆在瀏覽器內的 WebAssembly 中完成，檔案資料絕不會傳送到任何伺服器。' },
  { icon: Shield, title: 'CSP 網路阻擋', desc: 'Content Security Policy 標頭封鎖所有對外請求，由瀏覽器強制執行，可自行驗證。' },
  { icon: Lock, title: '開放原始碼', desc: '完整解析器原始碼以 MIT 授權發佈於 GitHub，可閱讀、自行編譯或自行託管。' },
  { icon: FileCode, title: 'SRI 驗證', desc: 'Subresource Integrity 雜湊值確保瀏覽器拒絕執行任何被竄改的程式碼。' },
]

const stats = [
  { val: '0 B', label: '上傳資料量' },
  { val: '100%', label: '瀏覽器端處理' },
  { val: 'WASM', label: '解析引擎' },
  { val: 'CSP', label: '網路封鎖' },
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
  const [results, setResults] = useState<{file: File, result: ParseResult}[] | null>(null)
  const [loadingDemo, setLoadingDemo] = useState(false)
  const dashboardRef = useRef<HTMLElement>(null)

  return (
    <div className="min-h-screen bg-white text-gray-900" lang="zh-TW">
      <JsonLd url="https://oolong.xyz/zh-tw" lang="zh-TW" description="免費的 STDF 轉 CSV 轉換工具，適用於半導體測試資料。檔案在瀏覽器中解析，不會上傳。" faqs={faqs} />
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
            <Link href="/compare" className="hidden sm:inline text-xs text-white/40 hover:text-white transition-colors">比較</Link>
            <Link href="/" className="text-xs text-white/40 hover:text-white transition-colors">EN</Link>
            <Link href="/vi" className="text-xs text-white/40 hover:text-white transition-colors">VI</Link>
            <Link href="/ko" className="text-xs text-white/40 hover:text-white transition-colors">한국어</Link>
            <a href="https://github.com/WillSchiller/oolong.xyz" target="_blank" rel="noopener noreferrer" className="hidden sm:inline text-xs text-white/40 hover:text-white transition-colors">GitHub</a>
            <NavAccount signIn={dropLabels.signIn} signOut={dropLabels.signOut} />
          </div>
        </div>
      </nav>

      <section className="relative min-h-screen flex flex-col justify-center pt-24 pb-20 overflow-hidden bg-white">
        <svg className="absolute inset-0 w-full h-full pointer-events-none text-neutral-900">
          <defs>
            <clipPath id="wafer-clip-zh">
              <circle cx="50%" cy="45%" r="38%" />
            </clipPath>
          </defs>
          <g clipPath="url(#wafer-clip-zh)" opacity="0.04">
            {Array.from({ length: 40 }, (_, row) =>
              Array.from({ length: 40 }, (_, col) => {
                const cx = col * 2.5 + 1.25
                const cy = row * 2.5 + 1.25
                return <rect key={`${row}-${col}`} x={`${cx}%`} y={`${cy}%`} width="2%" height="2%" rx="0.3" fill="currentColor" />
              })
            )}
          </g>
          <circle cx="50%" cy="45%" r="38%" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.04" />
          <g clipPath="url(#wafer-clip-zh)">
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
                <span className="text-[11px] font-medium text-neutral-500 uppercase tracking-widest">準備轉換</span>
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight mb-6 text-neutral-900">STDF 轉 CSV</h1>
              <p className="text-lg sm:text-xl text-neutral-500 mb-14 font-light">免費 · 即時 · 可驗證的隱私保護</p>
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
              <DropZone locale="zh-tw" labels={dropLabels} onComplete={(res) => {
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
                  {loadingDemo ? '載入中...' : '試用示範批次 (3 片晶圓)'}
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
            <p className="text-sm text-black/50 uppercase tracking-wider mb-3">工程師信賴的原因</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-black">您的資料永遠不會離開瀏覽器</h2>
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
                <h2 className="text-2xl font-bold text-black">什麼是 STDF？</h2>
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
                <h2 className="text-2xl font-bold text-black">為什麼要轉換成 CSV？</h2>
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

      <section className="py-20 lg:py-32 border-t border-gray-200" style={{ backgroundColor: '#F0FDF4' }}>
        <div className="w-full px-6 sm:px-8 lg:px-12 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-emerald-950 tracking-tight mb-3">良率儀表板即將推出</h2>
          <p className="text-emerald-900/60 mb-10 max-w-md mx-auto">Wafer map、數據分析與 AI 異常偵測。</p>
          <WaitlistForm buttonText="加入候補名單" successText="您已加入名單，我們會盡快聯繫。" placeholder="your@email.com" locale="zh-tw" />
        </div>
      </section>

      <footer className="py-8 border-t border-white/10 bg-black">
        <div className="w-full px-6 sm:px-8 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/logothick.png" alt="OOLONG" className="w-8 h-8 object-contain" />
            <span className="font-semibold text-white">Oolong.xyz</span>
          </div>
          <div className="text-sm text-white/60">最注重隱私的 STDF 轉換工具</div>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="text-sm text-white/60 hover:text-white transition-colors">隱私權政策</Link>
            <Link href="/" className="text-sm text-white/60 hover:text-white transition-colors">English</Link>
            <Link href="/vi" className="text-sm text-white/60 hover:text-white transition-colors">Tiếng Việt</Link>
            <Link href="/ko" className="text-sm text-white/60 hover:text-white transition-colors">한국어</Link>
            <a href="https://github.com/WillSchiller/oolong.xyz" target="_blank" rel="noopener noreferrer" className="text-sm text-white/60 hover:text-white transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
