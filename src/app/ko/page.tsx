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
  dropTitle: 'STDF 파일을 여기에 드래그하세요',
  dropSubtitle: '또는 클릭하여 파일 선택',
  formats: 'STDF V4  ·  ATDF  ·  .stdf  ·  .std  ·  .atd  ·  .gz',
  parsing: '분석 중...',
  recordsFound: '개 레코드 발견',
  downloadCsv: 'CSV 다운로드',
  dropAnother: '다른 파일 변환',
  feedbackTitle: '이 파일로 무엇을 하려고 하셨나요?',
  feedbackSubtitle: '한 문장이면 됩니다. 하려던 작업과 잘못되었거나 부족한 점을 알려주세요. 이 도구는 무료이며, 답변이 다음 개발 내용을 결정합니다.',
  feedbackPlaceholder: '예: 재테스트 로트에서 BIN6 부품 찾기',
  feedbackDownload: 'CSV 다운로드',
  signInPrompt: '또는 이메일로 로그인하면 이 질문을 건너뜁니다.',
  signInPlaceholder: '이메일',
  signInButton: '로그인 링크 보내기',
  signInSent: '받은편지함을 확인하세요. 메일에 있는 6자리 코드를 여기에 입력하거나, 이 브라우저에서 링크를 여세요.',
  signInError: '링크를 보내지 못했습니다. 다시 시도해 주세요.',
  signedInAs: '로그인:',
  signOut: '로그아웃',
  signIn: '로그인',
  signInStandalone: '이메일로 로그인하면 피드백 질문 없이 다운로드할 수 있습니다.',
  privacy: '개인정보 처리방침',
  contactConsent: 'Oolong이 이 도구에 관해 저에게 이메일을 보내도 됩니다.',
  codePlaceholder: '6자리 코드',
  codeButton: '확인',
  codeError: '코드가 올바르지 않거나 만료되었습니다.',
  signedInNotice: '로그인되었습니다. 이제 다운로드 시 의견 질문을 건너뜁니다.',
  signInExpired: '로그인 링크가 만료되었습니다. 다음 다운로드 때 새 링크를 요청하세요.',
}

const features = [
  { icon: Code2, title: '클라이언트 WASM', desc: '모든 분석이 브라우저 내 WebAssembly에서 실행됩니다. 파일 데이터가 서버에 전송되지 않습니다.' },
  { icon: Shield, title: 'CSP 네트워크 차단', desc: 'Content Security Policy가 모든 외부 요청을 차단합니다. 브라우저가 강제 적용하며 직접 확인할 수 있습니다.' },
  { icon: Lock, title: '오픈 소스', desc: '전체 파서 소스 코드가 MIT 라이선스로 GitHub에 공개되어 있습니다. 읽고, 빌드하거나 직접 호스팅하세요.' },
  { icon: FileCode, title: 'SRI 검증', desc: 'Subresource Integrity 해시로 브라우저가 변조된 스크립트 실행을 거부합니다.' },
]

const stats = [
  { val: '0 B', label: '업로드 데이터' },
  { val: '100%', label: '클라이언트 처리' },
  { val: 'WASM', label: '파싱 엔진' },
  { val: 'CSP', label: '네트워크 차단' },
]

const useCases = [
  { text: 'Excel 또는 Google Sheets에서 수율 분석', icon: Table2 },
  { text: 'pandas, R, JMP, Minitab으로 가져오기', icon: BarChart3 },
  { text: '팀원과 읽기 쉬운 결과 공유', icon: Users },
  { text: '품질 감사 및 SPC 문서화', icon: ClipboardCheck },
]

const faqs = [
  { q: '어떤 STDF 버전을 지원하나요?', a: 'V4 — Advantest V93000, Teradyne UltraFlex, Cohu를 포함한 최신 ATE 출력의 90% 이상을 커버합니다.' },
  { q: '데이터가 안전한가요?', a: '네. 파일 처리 중에는 네트워크 요청이 없으며 CSP가 강제 적용됩니다. DevTools에서 직접 확인하세요.' },
  { q: 'STDF를 Excel로 변환하려면?', a: 'CSV를 내보내면 Excel에서 바로 열 수 있습니다. 더블클릭하면 됩니다.' },
  { q: '압축 파일도 지원하나요?', a: '.stdf.gz를 지원합니다. 자동으로 감지하여 압축 해제합니다.' },
]

export default function KoPage() {
  const [results, setResults] = useState<{file: File, result: ParseResult}[] | null>(null)
  const [loadingDemo, setLoadingDemo] = useState(false)
  const dashboardRef = useRef<HTMLElement>(null)

  return (
    <div className="min-h-screen bg-white text-gray-900" lang="ko">
      <JsonLd url="https://oolong.xyz/ko" lang="ko" description="반도체 테스트 데이터를 위한 무료 STDF CSV 변환기. 파일은 브라우저에서 분석되며 업로드되지 않습니다." faqs={faqs} />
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
            <Link href="/compare" className="hidden sm:inline text-xs text-white/40 hover:text-white transition-colors">비교</Link>
            <Link href="/" className="text-xs text-white/40 hover:text-white transition-colors">EN</Link>
            <Link href="/vi" className="text-xs text-white/40 hover:text-white transition-colors">VI</Link>
            <Link href="/zh-tw" className="text-xs text-white/40 hover:text-white transition-colors">繁中</Link>
            <a href="https://github.com/WillSchiller/oolong.xyz" target="_blank" rel="noopener noreferrer" className="hidden sm:inline text-xs text-white/40 hover:text-white transition-colors">GitHub</a>
            <NavAccount signIn={dropLabels.signIn} signOut={dropLabels.signOut} />
          </div>
        </div>
      </nav>

      <section className="relative min-h-screen flex flex-col justify-center pt-24 pb-20 overflow-hidden bg-white">
        <svg className="absolute inset-0 w-full h-full pointer-events-none text-neutral-900">
          <defs>
            <clipPath id="wafer-clip-ko">
              <circle cx="50%" cy="45%" r="38%" />
            </clipPath>
          </defs>
          <g clipPath="url(#wafer-clip-ko)" opacity="0.04">
            {Array.from({ length: 40 }, (_, row) =>
              Array.from({ length: 40 }, (_, col) => {
                const cx = col * 2.5 + 1.25
                const cy = row * 2.5 + 1.25
                return <rect key={`${row}-${col}`} x={`${cx}%`} y={`${cy}%`} width="2%" height="2%" rx="0.3" fill="currentColor" />
              })
            )}
          </g>
          <circle cx="50%" cy="45%" r="38%" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.04" />
          <g clipPath="url(#wafer-clip-ko)">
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
                <span className="text-[11px] font-medium text-neutral-500 uppercase tracking-widest">변환 준비 완료</span>
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight mb-4 text-neutral-900">STDF → CSV</h1>
              <p className="text-lg sm:text-xl text-neutral-500 mb-3 font-light">무료 · 즉시 · 완전한 프라이버시</p>
              <p className="text-sm text-neutral-400 mb-14">전체 로트를 드롭하세요. 몇 초 안에 불량 웨이퍼를 확인하고 보고서를 내보내세요. 모두 브라우저에서 실행됩니다.</p>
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
                locale="ko"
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
                  {loadingDemo ? '로딩 중...' : '데모 로트 체험 (웨이퍼 3개)'}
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
            <p className="text-sm text-black/50 uppercase tracking-wider mb-3">엔지니어가 신뢰하는 이유</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-black">데이터가 브라우저를 절대 벗어나지 않습니다</h2>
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
                <h2 className="text-2xl font-bold text-black">STDF란 무엇인가요?</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-6">
                STDF(Standard Test Data Format)는 ATE 결과를 저장하기 위한 반도체 업계 표준 바이너리 형식입니다. 로트, 웨이퍼, 디바이스, 파라메트릭 테스트 및 빈 분류를 이진 형식으로 인코딩합니다.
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
                <h2 className="text-2xl font-bold text-black">왜 CSV로 변환하나요?</h2>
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
          <h2 className="text-3xl font-bold text-center mb-12">자주 묻는 질문</h2>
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
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-emerald-950 tracking-tight mb-3">수율 대시보드 출시 예정</h2>
          <p className="text-emerald-900/60 mb-10 max-w-md mx-auto">웨이퍼 맵, 데이터 분석, AI 기반 이상 감지.</p>
          <WaitlistForm buttonText="대기자 등록" successText="등록되었습니다. 곧 연락드리겠습니다." placeholder="이메일@example.com" locale="ko" />
        </div>
      </section>

      <footer className="py-8 border-t border-white/10 bg-black">
        <div className="w-full px-6 sm:px-8 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/logothick.png" alt="OOLONG" className="w-8 h-8 object-contain" />
            <span className="font-semibold text-white">Oolong.xyz</span>
          </div>
          <div className="text-sm text-white/60">가장 안전한 STDF 변환 도구</div>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="text-sm text-white/60 hover:text-white transition-colors">개인정보 처리방침</Link>
            <Link href="/" className="text-sm text-white/60 hover:text-white transition-colors">English</Link>
            <Link href="/vi" className="text-sm text-white/60 hover:text-white transition-colors">Tiếng Việt</Link>
            <Link href="/zh-tw" className="text-sm text-white/60 hover:text-white transition-colors">繁體中文</Link>
            <a href="https://github.com/WillSchiller/oolong.xyz" target="_blank" rel="noopener noreferrer" className="text-sm text-white/60 hover:text-white transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
