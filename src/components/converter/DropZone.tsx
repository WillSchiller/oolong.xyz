'use client'

import { useState, useCallback, useRef } from 'react'
import { Upload, Check, Loader2, AlertTriangle } from 'lucide-react'
import { parseStdf, downloadCsv, type ParseResult, type ProgressInfo } from '@/lib/stdf'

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
  }

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => (status === 'idle' || status === 'error') && inputRef.current?.click()}
        className={`cursor-pointer rounded-lg border transition-all duration-150 p-8 md:p-10 text-center ${
          isDragging
            ? 'border-gray-300 bg-gray-50'
            : status === 'done'
              ? 'border-green-200 bg-green-50/50'
              : status === 'error'
                ? 'border-red-200 bg-red-50/50'
                : 'border-gray-200 hover:border-gray-300 bg-gray-50/50'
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
            <Upload className="w-5 h-5 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-medium mb-1">{labels.dropTitle}</p>
            <p className="text-[13px] text-gray-400 mb-3">{labels.dropSubtitle}</p>
            <p className="text-xs text-gray-300 font-mono">{labels.formats}</p>
          </>
        )}

        {status === 'parsing' && (
          <>
            <Loader2 className="w-5 h-5 text-gray-400 mx-auto mb-3 animate-spin" />
            <p className="text-sm font-medium mb-1">{labels.parsing}</p>
            <p className="text-[13px] text-gray-400 font-mono">{file?.name}</p>
            {progress && progress.percent > 0 && (
              <div className="w-32 h-0.5 bg-gray-200 mx-auto mt-3 rounded-full overflow-hidden">
                <div className="h-full bg-gray-400 transition-all duration-150" style={{ width: `${progress.percent}%` }} />
              </div>
            )}
            {progress && progress.device_count > 0 && (
              <p className="text-xs text-gray-400 mt-2">{progress.device_count.toLocaleString()} devices...</p>
            )}
          </>
        )}

        {status === 'done' && result && (
          <>
            <Check className="w-5 h-5 text-green-500 mx-auto mb-3" />
            <p className="text-sm font-medium mb-1">
              {result.device_count.toLocaleString()} {labels.recordsFound}
            </p>
            <p className="text-[13px] text-gray-400 font-mono mb-2">{file?.name}</p>
            <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
              <span>{result.pass_count.toLocaleString()} pass</span>
              <span>{result.fail_count.toLocaleString()} fail</span>
              <span>{result.yield_pct.toFixed(1)}% yield</span>
              {result.lot_id && <span className="font-mono">Lot {result.lot_id}</span>}
            </div>
            {result.warnings.length > 0 && (
              <p className="text-xs text-amber-500 mt-2">{result.warnings.join(', ')}</p>
            )}
          </>
        )}

        {status === 'error' && (
          <>
            <AlertTriangle className="w-5 h-5 text-red-400 mx-auto mb-3" />
            <p className="text-sm font-medium mb-1">Error</p>
            <p className="text-[13px] text-red-400 mb-1">{errorMsg}</p>
            <p className="text-xs text-gray-400">Click to try another file</p>
          </>
        )}
      </div>

      {status === 'done' && !showFeedback && (
        <div className="flex items-center gap-3 mt-3">
          <button
            onClick={handleDownload}
            className="px-4 py-2 bg-[#111] text-white text-sm font-medium rounded-lg hover:bg-black transition-colors"
          >
            {labels.downloadCsv}
          </button>
          <button onClick={reset} className="text-[13px] text-gray-400 hover:text-gray-600 transition-colors">
            {labels.dropAnother}
          </button>
        </div>
      )}

      {showFeedback && (
        <div className="mt-3 p-4 bg-gray-50 rounded-lg border border-gray-100">
          <p className="text-sm font-medium mb-0.5">{labels.feedbackTitle}</p>
          <p className="text-xs text-gray-400 mb-3">{labels.feedbackSubtitle}</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitFeedback()}
              placeholder={labels.feedbackPlaceholder}
              className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-gray-300 placeholder:text-gray-300"
              autoFocus
            />
            <button
              onClick={submitFeedback}
              className="px-4 py-2 bg-[#111] text-white text-sm font-medium rounded-lg hover:bg-black transition-colors shrink-0"
            >
              {labels.feedbackDownload}
            </button>
          </div>
          <button onClick={submitFeedback} className="text-xs text-gray-300 hover:text-gray-500 transition-colors mt-2">
            {labels.feedbackSkip}
          </button>
        </div>
      )}
    </div>
  )
}
