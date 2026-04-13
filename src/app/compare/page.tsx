'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FolderOpen, Cloud, ArrowRight, Loader2, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { parseFolder, type FolderResult } from '@/lib/folder'
import { parseS3Folder, type S3Config } from '@/lib/s3client'
import { compareFolders, type ComparisonResult } from '@/lib/compare'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

type Source = 'folder' | 's3'
type Side = 'a' | 'b'

interface SideState {
  source: Source
  folder?: FolderResult
  loading: boolean
  progress: string
  s3Config: S3Config
}

const defaultS3: S3Config = { bucket: '', region: 'ap-southeast-1', accessKeyId: '', secretAccessKey: '', prefix: '' }

function DeltaBadge({ value, suffix = '%' }: { value: number; suffix?: string }) {
  if (Math.abs(value) < 0.01) return <span className="text-xs text-gray-400">—</span>
  const positive = value > 0
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-mono ${positive ? 'text-green-600' : 'text-red-500'}`}>
      {positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
      {positive ? '+' : ''}{value.toFixed(1)}{suffix}
    </span>
  )
}

export default function ComparePage() {
  const [sideA, setSideA] = useState<SideState>({ source: 'folder', loading: false, progress: '', s3Config: { ...defaultS3 } })
  const [sideB, setSideB] = useState<SideState>({ source: 'folder', loading: false, progress: '', s3Config: { ...defaultS3 } })
  const [result, setResult] = useState<ComparisonResult | null>(null)
  const [comparing, setComparing] = useState(false)

  const pickFolder = async (side: Side) => {
    const setter = side === 'a' ? setSideA : setSideB
    try {
      // @ts-expect-error File System Access API — Chrome/Edge only
      const handle = await window.showDirectoryPicker()
      setter(s => ({ ...s, loading: true, progress: 'Scanning...' }))
      const folder = await parseFolder(handle, (n, name) => {
        setter(s => ({ ...s, progress: `Parsing ${name} (${n} files done)` }))
      })
      setter(s => ({ ...s, folder, loading: false, progress: '' }))
    } catch {
      setter(s => ({ ...s, loading: false, progress: '' }))
    }
  }

  const loadS3 = async (side: Side) => {
    const state = side === 'a' ? sideA : sideB
    const setter = side === 'a' ? setSideA : setSideB
    if (!state.s3Config.bucket || !state.s3Config.accessKeyId) return
    setter(s => ({ ...s, loading: true, progress: 'Connecting to S3...' }))
    try {
      const folder = await parseS3Folder(state.s3Config, (n, name) => {
        setter(s => ({ ...s, progress: `Parsing ${name} (${n} files done)` }))
      })
      setter(s => ({ ...s, folder, loading: false, progress: '' }))
    } catch (err) {
      setter(s => ({ ...s, loading: false, progress: `Error: ${err instanceof Error ? err.message : 'Failed'}` }))
    }
  }

  const runCompare = () => {
    if (!sideA.folder || !sideB.folder) return
    setComparing(true)
    setTimeout(() => {
      const r = compareFolders(sideA.folder!, sideB.folder!)
      setResult(r)
      setComparing(false)
    }, 0)
  }

  const renderSide = (side: Side, state: SideState, setter: React.Dispatch<React.SetStateAction<SideState>>) => (
    <div className="border border-gray-200 rounded-xl p-6">
      <h3 className="text-sm font-semibold mb-4">{side === 'a' ? 'Folder A (Baseline)' : 'Folder B (Compare)'}</h3>

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setter(s => ({ ...s, source: 'folder' }))}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border ${state.source === 'folder' ? 'border-black bg-black text-white' : 'border-gray-200 text-gray-500'}`}
        >
          <FolderOpen className="w-3.5 h-3.5" /> Local Folder
        </button>
        <button
          onClick={() => setter(s => ({ ...s, source: 's3' }))}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border ${state.source === 's3' ? 'border-black bg-black text-white' : 'border-gray-200 text-gray-500'}`}
        >
          <Cloud className="w-3.5 h-3.5" /> S3 Bucket
        </button>
      </div>

      {state.source === 'folder' && (
        <button
          onClick={() => pickFolder(side)}
          disabled={state.loading}
          className="w-full py-8 border-2 border-dashed border-gray-200 rounded-lg text-sm text-gray-400 hover:border-gray-300 hover:text-gray-600 transition-colors disabled:opacity-50"
        >
          {state.loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Choose folder...'}
        </button>
      )}

      {state.source === 's3' && (
        <div className="space-y-2">
          {(['bucket', 'region', 'prefix', 'accessKeyId', 'secretAccessKey'] as const).map(field => (
            <input
              key={field}
              type={field === 'secretAccessKey' ? 'password' : 'text'}
              placeholder={field === 'bucket' ? 'my-stdf-bucket' : field === 'region' ? 'ap-southeast-1' : field === 'prefix' ? 'lot-data/ (optional)' : field === 'accessKeyId' ? 'Access Key ID' : 'Secret Access Key'}
              value={state.s3Config[field] || ''}
              onChange={(e) => setter(s => ({ ...s, s3Config: { ...s.s3Config, [field]: e.target.value } }))}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-gray-300 placeholder:text-gray-300"
            />
          ))}
          <button
            onClick={() => loadS3(side)}
            disabled={state.loading}
            className="w-full px-4 py-2 bg-black text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50"
          >
            {state.loading ? 'Loading...' : 'Connect & Parse'}
          </button>
        </div>
      )}

      {state.progress && <p className="text-xs text-gray-400 mt-2">{state.progress}</p>}

      {state.folder && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm font-medium">{state.folder.name}</p>
          <div className="flex gap-4 mt-1 text-xs text-gray-500">
            <span>{state.folder.files.length} files</span>
            <span>{state.folder.totalDevices.toLocaleString()} devices</span>
            <span>{state.folder.yieldPct.toFixed(1)}% yield</span>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black border-b border-white/10">
        <div className="w-full px-6 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <img src="/logothick.png" alt="OOLONG" className="w-10 h-10 object-contain" />
            <span className="text-lg font-bold tracking-tight text-white">Oolong.xyz</span>
          </Link>
          <Link href="/" className="text-sm text-white/60 hover:text-white transition-colors">
            ← Converter
          </Link>
        </div>
      </nav>

      <div className="pt-24 pb-16 px-6 sm:px-8 lg:px-12">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Compare Batches</h1>
          <p className="text-gray-500 mb-8">Select two folders or S3 paths. All processing happens in your browser.</p>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {renderSide('a', sideA, setSideA)}
            {renderSide('b', sideB, setSideB)}
          </div>

          {sideA.folder && sideB.folder && !result && (
            <button
              onClick={runCompare}
              disabled={comparing}
              className="w-full py-3 bg-black text-white font-semibold text-sm rounded-lg hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {comparing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
              {comparing ? 'Comparing...' : 'Compare'}
            </button>
          )}

          {result && (
            <div className="space-y-8 mt-8">
              {/* Summary */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <p className="text-xs text-gray-400 mb-1">Folder A Yield</p>
                  <p className="text-2xl font-bold font-mono">{result.folderA.yieldPct.toFixed(1)}%</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <p className="text-xs text-gray-400 mb-1">Yield Delta</p>
                  <p className="text-2xl font-bold font-mono"><DeltaBadge value={result.yieldDelta} /></p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg text-center">
                  <p className="text-xs text-gray-400 mb-1">Folder B Yield</p>
                  <p className="text-2xl font-bold font-mono">{result.folderB.yieldPct.toFixed(1)}%</p>
                </div>
              </div>

              {/* Bin Comparison */}
              {result.binComparison.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-3">Bin Distribution Change</h3>
                  <div className="border border-gray-200 rounded-xl p-4 h-72">
                    <Bar
                      data={{
                        labels: result.binComparison.slice(0, 12).map(b => `Bin ${b.bin}`),
                        datasets: [
                          { label: 'Folder A %', data: result.binComparison.slice(0, 12).map(b => b.pctA), backgroundColor: '#3b82f6' },
                          { label: 'Folder B %', data: result.binComparison.slice(0, 12).map(b => b.pctB), backgroundColor: '#f59e0b' },
                        ],
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                          x: { grid: { display: false }, ticks: { font: { size: 10, family: 'monospace' } } },
                          y: { grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { font: { size: 10 } } },
                        },
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Parametric Shifts */}
              {result.parametricShifts.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-3">Top Parametric Shifts</h3>
                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left px-4 py-2 text-xs font-medium text-gray-500">Test</th>
                          <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">Mean A</th>
                          <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">Mean B</th>
                          <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">Shift (σ)</th>
                          <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">Unit</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.parametricShifts.slice(0, 10).map(s => (
                          <tr key={s.testName} className="border-t border-gray-100">
                            <td className="px-4 py-2 font-mono text-xs truncate max-w-[200px]">{s.testName}</td>
                            <td className="px-4 py-2 text-right font-mono text-xs">{s.meanA.toPrecision(4)}</td>
                            <td className="px-4 py-2 text-right font-mono text-xs">{s.meanB.toPrecision(4)}</td>
                            <td className="px-4 py-2 text-right">
                              <span className={`font-mono text-xs ${s.shift > 2 ? 'text-red-500 font-bold' : s.shift > 1 ? 'text-amber-500' : 'text-gray-500'}`}>
                                {s.shift.toFixed(2)}σ
                              </span>
                            </td>
                            <td className="px-4 py-2 text-right text-xs text-gray-400">{s.unit}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* File-level comparison */}
              <div>
                <h3 className="text-sm font-semibold mb-3">File Comparison</h3>
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left px-4 py-2 text-xs font-medium text-gray-500">File</th>
                        <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">Yield A</th>
                        <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">Yield B</th>
                        <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">Delta</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.fileComparisons.slice(0, 20).map(f => (
                        <tr key={f.name} className="border-t border-gray-100">
                          <td className="px-4 py-2 font-mono text-xs">{f.name}</td>
                          <td className="px-4 py-2 text-right font-mono text-xs">{f.yieldA?.toFixed(1) ?? '—'}%</td>
                          <td className="px-4 py-2 text-right font-mono text-xs">{f.yieldB?.toFixed(1) ?? '—'}%</td>
                          <td className="px-4 py-2 text-right">
                            {f.yieldDelta !== undefined ? <DeltaBadge value={f.yieldDelta} /> : <span className="text-xs text-gray-300">only in {f.inA ? 'A' : 'B'}</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <button
                onClick={() => setResult(null)}
                className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
              >
                Reset comparison
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
