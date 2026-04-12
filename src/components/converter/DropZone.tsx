'use client'

import { useState, useCallback, useRef } from 'react'
import { Upload, Check, Loader2, AlertTriangle } from 'lucide-react'
import { parseStdf, downloadCsv, type ParseResult, type ProgressInfo } from '@/lib/stdf'
import { Dashboard } from '@/components/charts/Dashboard'

interface DropZoneProps {
  labels: {
    dropTitle: string
    dropSubtitle: string
    formats: string
    parsing: string
    recordsFound: string
    downloadCsv: string
    dropAnother: string
    feedbackTitle: string
    feedbackSubtitle: string
    feedbackPlaceholder: string
    feedbackDownload: string
    feedbackSkip: string
  }
}

export function DropZone({ labels }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [status, setStatus] = useState<'idle' | 'parsing' | 'done' | 'error'>('idle')
  const [result, setResult] = useState<ParseResult | null>(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [progress, setProgress] = useState<ProgressInfo | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [showDashboard, setShowDashboard] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(async (f: File) => {
    setFile(f)
    setStatus('parsing')
    setErrorMsg('')
    setProgress(null)
    try {
      const res = await parseStdf(f, (info) => setProgress(info))
      if (!res.success) {
        setErrorMsg(res.error || 'Parse failed')
        setStatus('error')
        return
      }
      setResult(res)
      setStatus('done')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unknown error')
      setStatus('error')
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }, [handleFile])

  const handleDownload = () => {
    if (!result || !file) return
    setShowFeedback(true)
  }

  const submitFeedback = () => {
    if (feedback && feedback.toLowerCase() !== 'none') {
      fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback }),
      }).catch(() => {})
    }
    setShowFeedback(false)
    const name = file!.name.replace(/\.(stdf|std)(\.gz)?$/i, '') + '_converted.csv'
    downloadCsv(result!.csv, name)
    setFeedback('')
  }

  const reset = () => {
    setFile(null)
    setStatus('idle')
    setResult(null)
    setErrorMsg('')
    setShowDashboard(false)
  }

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => (status === 'idle' || status === 'error') && inputRef.current?.click()}
        className={`cursor-pointer border-2 border-dashed rounded-xl transition-all duration-200 p-10 md:p-14 text-center ${
          isDragging
            ? 'border-black/40 bg-black/10'
            : status === 'done'
              ? 'border-green-700/30 bg-green-900/10'
              : status === 'error'
                ? 'border-red-700/30 bg-red-900/10'
                : 'border-black/15 hover:border-black/30 bg-black/5'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".stdf,.std,.gz"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />

        {status === 'idle' && (
          <>
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-black/10 flex items-center justify-center">
              <Upload className="w-6 h-6 text-black/70" />
            </div>
            <p className="text-lg font-semibold text-black mb-2">{labels.dropTitle}</p>
            <p className="text-sm text-black/50 mb-4">{labels.dropSubtitle}</p>
            <p className="text-xs text-black/50/60 font-mono tracking-wide">{labels.formats}</p>
          </>
        )}

        {status === 'parsing' && (
          <>
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-black/10 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-black/70 animate-spin" />
            </div>
            <p className="text-lg font-semibold text-black mb-2">{labels.parsing}</p>
            <p className="text-sm text-black/50 font-mono">{file?.name}</p>
            {progress && progress.percent > 0 && (
              <div className="w-48 h-1 bg-black/10 mx-auto mt-4 rounded-full overflow-hidden">
                <div
                  className="h-full bg-black/70 transition-all duration-150"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            )}
            {progress && progress.device_count > 0 && (
              <p className="text-xs text-black/50 mt-2">
                {progress.device_count.toLocaleString()} devices found...
              </p>
            )}
          </>
        )}

        {status === 'done' && result && (
          <>
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-green-500/10 flex items-center justify-center">
              <Check className="w-6 h-6 text-green-500" />
            </div>
            <p className="text-lg font-semibold text-black mb-1">
              {result.device_count.toLocaleString()} {labels.recordsFound}
            </p>
            <p className="text-sm text-black/50 font-mono mb-3">{file?.name}</p>
            <div className="flex items-center justify-center gap-6 text-xs text-black/50">
              <span>{result.pass_count.toLocaleString()} pass</span>
              <span>{result.fail_count.toLocaleString()} fail</span>
              <span>{result.yield_pct.toFixed(1)}% yield</span>
              {result.lot_id && <span>Lot: {result.lot_id}</span>}
            </div>
            {result.warnings.length > 0 && (
              <p className="text-xs text-yellow-500 mt-2">{result.warnings.join(', ')}</p>
            )}
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-red-500/10 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
            <p className="text-lg font-semibold text-black mb-1">Error</p>
            <p className="text-sm text-red-400 mb-2">{errorMsg}</p>
            <p className="text-xs text-black/50">Click to try another file</p>
          </>
        )}
      </div>

      {status === 'done' && !showFeedback && (
        <div className="flex items-center gap-4 mt-4">
          <button
            onClick={handleDownload}
            className="flex-1 px-6 py-2.5 bg-black text-white font-semibold text-sm rounded-lg transition-all hover:scale-105"
          >
            {labels.downloadCsv}
          </button>
          <button
            onClick={reset}
            className="px-4 py-2.5 text-sm text-black/50 hover:text-black transition-colors"
          >
            {labels.dropAnother}
          </button>
        </div>
      )}

      {status === 'done' && !showFeedback && !showDashboard && (
        <button
          onClick={() => setShowDashboard(true)}
          className="mt-3 text-[13px] text-black/40 hover:text-black/70 transition-colors"
        >
          View dashboard →
        </button>
      )}

      {showDashboard && result && (
        <div className="mt-8">
          <Dashboard csv={result.csv} />
        </div>
      )}

      {showFeedback && (
        <div className="mt-4 p-5 bg-black/5 rounded-xl">
          <p className="text-sm font-medium text-black mb-1">{labels.feedbackTitle}</p>
          <p className="text-xs text-black/40 mb-3">{labels.feedbackSubtitle}</p>
          <div className="flex gap-3">
            <input
              type="text"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitFeedback()}
              placeholder={labels.feedbackPlaceholder}
              className="flex-1 px-4 py-2.5 text-sm bg-white border border-black/10 text-black placeholder:text-black/30 rounded-lg focus:outline-none focus:border-black/30"
              autoFocus
            />
            <button
              onClick={submitFeedback}
              className="px-5 py-2.5 bg-black text-white font-semibold text-sm rounded-lg transition-all hover:scale-105 shrink-0"
            >
              {labels.feedbackDownload}
            </button>
          </div>
          <button onClick={submitFeedback} className="text-xs text-black/30 hover:text-black/50 transition-colors mt-2">
            {labels.feedbackSkip}
          </button>
        </div>
      )}
    </div>
  )
}
