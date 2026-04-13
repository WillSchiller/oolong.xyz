'use client'

import { useState, useCallback, useRef } from 'react'
import { Upload, Check, Loader2, AlertTriangle } from 'lucide-react'
import { parseStdf, downloadCsv, type ParseResult, type ProgressInfo } from '@/lib/stdf'
import { Dashboard } from '@/components/charts/Dashboard'

interface DropZoneProps {
  onComplete?: (results: { file: File, result: ParseResult }[]) => void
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

export function DropZone({ labels, onComplete }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [status, setStatus] = useState<'idle' | 'parsing' | 'done' | 'error'>('idle')
  const [results, setResults] = useState<{file: File, result: ParseResult}[]>([])
  const [errorMsg, setErrorMsg] = useState('')
  const [progress, setProgress] = useState<ProgressInfo | null>(null)
  const [currentFileIdx, setCurrentFileIdx] = useState(0)
  const [showFeedback, setShowFeedback] = useState(false)
  const [feedback, setFeedback] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const folderRef = useRef<HTMLInputElement>(null)

  const handleFiles = useCallback(async (incomingFiles: File[]) => {
    setFiles(incomingFiles)
    setStatus('parsing')
    setErrorMsg('')
    setProgress(null)
    setResults([])

    const parsedResults: {file: File, result: ParseResult}[] = []

    try {
      for (let i = 0; i < incomingFiles.length; i++) {
        setCurrentFileIdx(i)
        const f = incomingFiles[i]
        const res = await parseStdf(f, (info) => setProgress(info))
        if (!res.success) {
          throw new Error(res.error || `Parse failed on file ${f.name}`)
        }
        parsedResults.push({ file: f, result: res })
      }
      setResults(parsedResults)
      setStatus('done')
      if (onComplete) onComplete(parsedResults)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unknown error')
      setStatus('error')
    }
  }, [onComplete])

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const items = Array.from(e.dataTransfer.items)
    const stdfFiles: File[] = []

    async function walkEntry(entry: FileSystemEntry) {
      if (entry.isFile) {
        const file = await new Promise<File>((resolve) =>
          (entry as FileSystemFileEntry).file(resolve)
        )
        const lower = file.name.toLowerCase()
        if (lower.endsWith('.stdf') || lower.endsWith('.std') || lower.endsWith('.stdf.gz')) {
          stdfFiles.push(file)
        }
      } else if (entry.isDirectory) {
        const reader = (entry as FileSystemDirectoryEntry).createReader()
        const entries = await new Promise<FileSystemEntry[]>((resolve) =>
          reader.readEntries(resolve)
        )
        for (const child of entries) await walkEntry(child)
      }
    }

    for (const item of items) {
      const entry = item.webkitGetAsEntry?.()
      if (entry) {
        await walkEntry(entry)
      } else if (item.kind === 'file') {
        const file = item.getAsFile()
        if (file) {
          const lower = file.name.toLowerCase()
          if (lower.endsWith('.stdf') || lower.endsWith('.std') || lower.endsWith('.stdf.gz')) {
            stdfFiles.push(file)
          }
        }
      }
    }

    if (stdfFiles.length > 0) handleFiles(stdfFiles)
  }, [handleFiles])

  const handleDownload = () => {
    if (results.length === 0) return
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
    
    results.forEach(({ file, result }) => {
      const name = file.name.replace(/\.(stdf|std)(\.gz)?$/i, '') + '_converted.csv'
      downloadCsv(result.csv, name)
    })
    setFeedback('')
  }

  const reset = () => {
    setFiles([])
    setStatus('idle')
    setResults([])
    setErrorMsg('')
  }

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl transition-all duration-200 p-10 md:p-14 text-center ${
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
          multiple
          className="hidden"
          onChange={(e) => {
            const uploadedFiles = Array.from(e.target.files || [])
            if (uploadedFiles.length > 0) handleFiles(uploadedFiles)
          }}
        />
        <input
          ref={folderRef}
          type="file"
          // @ts-expect-error webkitdirectory is non-standard but works in Chrome/Edge
          webkitdirectory=""
          className="hidden"
          onChange={(e) => {
            const allFiles = Array.from(e.target.files || [])
            const stdfFiles = allFiles.filter(f => {
              const lower = f.name.toLowerCase()
              return lower.endsWith('.stdf') || lower.endsWith('.std') || lower.endsWith('.stdf.gz')
            })
            if (stdfFiles.length > 0) handleFiles(stdfFiles)
          }}
        />

        {status === 'idle' && (
          <>
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-black/10 flex items-center justify-center">
              <Upload className="w-6 h-6 text-black/70" />
            </div>
            <p className="text-lg font-semibold text-black mb-2">{labels.dropTitle}</p>
            <p className="text-sm text-black/50 mb-4">Drop files or a folder here, or</p>
            <div className="flex items-center justify-center gap-3">
              <button onClick={() => inputRef.current?.click()} className="px-4 py-2 text-sm font-medium text-black/70 border border-black/15 rounded-lg hover:border-black/30 transition-colors">
                Browse files
              </button>
              <button onClick={() => folderRef.current?.click()} className="px-4 py-2 text-sm font-medium text-black/70 border border-black/15 rounded-lg hover:border-black/30 transition-colors">
                Browse folder
              </button>
            </div>
            <p className="text-xs text-black/30 font-mono tracking-wide mt-4">{labels.formats}</p>
          </>
        )}

        {status === 'parsing' && (
          <>
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-black/10 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-black/70 animate-spin" />
            </div>
            <p className="text-lg font-semibold text-black mb-2">{labels.parsing} {files.length > 1 ? `(${currentFileIdx + 1}/${files.length})` : ''}</p>
            <p className="text-sm text-black/50 font-mono">{files[currentFileIdx]?.name}</p>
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

        {status === 'done' && results.length > 0 && (
          <>
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-green-500/10 flex items-center justify-center">
              <Check className="w-6 h-6 text-green-500" />
            </div>
            <p className="text-lg font-semibold text-black mb-1">
              {results.reduce((acc, r) => acc + r.result.device_count, 0).toLocaleString()} {labels.recordsFound}
            </p>
            <p className="text-sm text-black/50 font-mono mb-3">
              {results.length === 1 ? files[0]?.name : `${results.length} files parsed`}
            </p>
            {results.length === 1 && (
              <div className="flex items-center justify-center gap-6 text-xs text-black/50">
                <span>{results[0].result.pass_count.toLocaleString()} pass</span>
                <span>{results[0].result.fail_count.toLocaleString()} fail</span>
                <span>{results[0].result.yield_pct.toFixed(1)}% yield</span>
                {results[0].result.lot_id && <span>Lot: {results[0].result.lot_id}</span>}
              </div>
            )}
            {results.some(r => r.result.warnings.length > 0) && (
              <p className="text-xs text-yellow-500 mt-2">Some files had warnings</p>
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

      {status === 'done' && results.length > 0 && (
        <div className="mt-8">
          <Dashboard results={results} />
        </div>
      )}
    </div>
  )
}
