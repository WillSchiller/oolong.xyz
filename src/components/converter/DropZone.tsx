'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { Upload, Check, Loader2, AlertTriangle } from 'lucide-react'
import { parseStdf, downloadCsv, isTestDataFile, stripTestDataExt, TEST_FILE_ACCEPT, type ParseResult, type ProgressInfo } from '@/lib/stdf'
import { saveSession } from '@/lib/db'

interface DropZoneProps {
  locale?: string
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
    signInPrompt: string
    signInPlaceholder: string
    signInButton: string
    signInSent: string
    signInError: string
    signedInAs: string
    signOut: string
    signIn: string
    signInStandalone: string
    privacy: string
    contactConsent: string
    codePlaceholder: string
    codeButton: string
    codeError: string
    signedInNotice: string
    signInExpired: string
  }
}

export function DropZone({ labels, onComplete, locale = 'en' }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [status, setStatus] = useState<'idle' | 'parsing' | 'done' | 'error'>('idle')
  const [results, setResults] = useState<{file: File, result: ParseResult}[]>([])
  const [errorMsg, setErrorMsg] = useState('')
  const [progress, setProgress] = useState<ProgressInfo | null>(null)
  const [currentFileIdx, setCurrentFileIdx] = useState(0)
  const [showFeedback, setShowFeedback] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [account, setAccount] = useState<string | null>(null)
  const [signInEmail, setSignInEmail] = useState('')
  const [signInStatus, setSignInStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [contactOk, setContactOk] = useState(false)
  const [code, setCode] = useState('')
  const [codeStatus, setCodeStatus] = useState<'idle' | 'checking' | 'error'>('idle')
  const [showSignIn, setShowSignIn] = useState(false)
  const [notice, setNotice] = useState<'ok' | 'expired' | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const folderRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const check = () => {
      fetch('/api/auth/me')
        .then(r => r.json())
        .then(d => setAccount(d.email || null))
        .catch(() => {})
    }
    check()
    const params = new URLSearchParams(window.location.search)
    const signin = params.get('signin')
    if (signin === 'ok' || signin === 'expired') {
      setNotice(signin)
      window.history.replaceState(null, '', window.location.pathname)
    }
    // the sign-in link opens in another tab, so re-check when this one regains focus
    const onAccount = (e: Event) => {
      const email = (e as CustomEvent<string | null>).detail
      setAccount(email)
      if (!email) {
        setNotice(null)
        setSignInStatus('idle')
        setCode('')
      }
    }
    const onSignIn = () => {
      setShowSignIn(true)
      setTimeout(() => {
        const field = rootRef.current?.querySelector<HTMLInputElement>('input[type=email], input[inputmode=numeric]')
        field?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        field?.focus()
      }, 50)
    }
    window.addEventListener('focus', check)
    window.addEventListener('oolong:account', onAccount)
    window.addEventListener('oolong:signin', onSignIn)
    return () => {
      window.removeEventListener('focus', check)
      window.removeEventListener('oolong:account', onAccount)
      window.removeEventListener('oolong:signin', onSignIn)
    }
  }, [])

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
        saveSession(f.name, res.csv, res).catch(() => {})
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
    const collected: File[] = []
    async function walkEntry(entry: FileSystemEntry) {
      if (entry.isFile) {
        const file = await new Promise<File>(r => (entry as FileSystemFileEntry).file(r))
        const n = file.name.toLowerCase()
        if (isTestDataFile(n)) collected.push(file)
      } else if (entry.isDirectory) {
        const reader = (entry as FileSystemDirectoryEntry).createReader()
        const entries = await new Promise<FileSystemEntry[]>(r => reader.readEntries(r))
        for (const child of entries) await walkEntry(child)
      }
    }
    for (const item of items) {
      const entry = item.webkitGetAsEntry?.()
      if (entry) {
        await walkEntry(entry)
      } else if (item.kind === 'file') {
        const f = item.getAsFile()
        if (f) {
          const n = f.name.toLowerCase()
          if (isTestDataFile(n)) collected.push(f)
        }
      }
    }
    if (collected.length > 0) handleFiles(collected)
  }, [handleFiles])

  const download = () => {
    results.forEach(({ file, result }) => {
      const name = stripTestDataExt(file.name) + '_converted.csv'
      downloadCsv(result.csv, name)
    })
  }

  const handleDownload = () => {
    if (results.length === 0) return
    if (account) download()
    else setShowFeedback(true)
  }

  const requestSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!signInEmail) return
    setSignInStatus('sending')
    try {
      const res = await fetch('/api/auth/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: signInEmail, locale, contact: contactOk }),
      })
      setSignInStatus(res.ok ? 'sent' : 'error')
    } catch {
      setSignInStatus('error')
    }
  }

  const confirmCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setCodeStatus('checking')
    try {
      const res = await fetch('/api/auth/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, locale }),
      })
      if (!res.ok) return setCodeStatus('error')
      const d = await res.json()
      setAccount(d.email)
      window.dispatchEvent(new CustomEvent('oolong:account', { detail: d.email }))
      setNotice('ok')
      setCodeStatus('idle')
      setShowFeedback(false)
      setShowSignIn(false)
      download()
    } catch {
      setCodeStatus('error')
    }
  }

  const signOut = () => {
    fetch('/api/auth/me', { method: 'DELETE' }).catch(() => {})
    window.dispatchEvent(new CustomEvent('oolong:account', { detail: null }))
  }

  const canSubmit = feedback.trim().length >= 3

  const submitFeedback = () => {
    if (!canSubmit) return
    if (feedback.toLowerCase() !== 'none') {
      fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback }),
      }).catch(() => {})
    }
    setShowFeedback(false)
    download()
    setFeedback('')
  }

  const reset = () => {
    setFiles([])
    setStatus('idle')
    setResults([])
    setErrorMsg('')
  }

  const signInBlock = (prompt: string) =>
    signInStatus === 'sent' ? (
      <>
        <p className="text-xs text-black/60 mb-2">{labels.signInSent}</p>
        <form onSubmit={confirmCode} className="flex gap-3">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder={labels.codePlaceholder}
            className="flex-1 px-4 py-2 text-sm font-mono tracking-widest bg-white border border-black/10 text-black placeholder:text-black/30 placeholder:tracking-normal placeholder:font-sans rounded-lg focus:outline-none focus:border-black/30"
            autoFocus
          />
          <button
            type="submit"
            disabled={codeStatus === 'checking' || code.length !== 6}
            className="px-4 py-2 text-sm font-medium text-black/70 border border-black/15 rounded-lg hover:border-black/30 transition-colors shrink-0 disabled:opacity-50"
          >
            {codeStatus === 'checking' ? '...' : labels.codeButton}
          </button>
        </form>
        {codeStatus === 'error' && <p className="text-xs text-red-400 mt-2">{labels.codeError}</p>}
      </>
    ) : (
      <>
        <p className="text-sm text-black/70 mb-2">
          {prompt}{' '}
          <a href="/privacy" target="_blank" className="underline hover:text-black/60 transition-colors">{labels.privacy}</a>
        </p>
        <form onSubmit={requestSignIn} className="flex gap-3">
          <input
            type="email"
            required
            value={signInEmail}
            onChange={(e) => setSignInEmail(e.target.value)}
            placeholder={labels.signInPlaceholder}
            className="flex-1 px-4 py-2 text-sm bg-white border border-black/10 text-black placeholder:text-black/30 rounded-lg focus:outline-none focus:border-black/30"
          />
          <button
            type="submit"
            disabled={signInStatus === 'sending'}
            className="px-4 py-2 text-sm font-medium text-black/70 border border-black/15 rounded-lg hover:border-black/30 transition-colors shrink-0 disabled:opacity-50"
          >
            {signInStatus === 'sending' ? '...' : labels.signInButton}
          </button>
        </form>
        <label className="flex items-center gap-2 text-xs text-black/50 mt-2 cursor-pointer">
          <input type="checkbox" checked={contactOk} onChange={(e) => setContactOk(e.target.checked)} />
          {labels.contactConsent}
        </label>
        {signInStatus === 'error' && <p className="text-xs text-red-400 mt-2">{labels.signInError}</p>}
      </>
    )

  return (
    <div ref={rootRef}>
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`border rounded-xl transition-all duration-200 p-10 md:p-14 text-center backdrop-blur-sm ${
          isDragging
            ? 'border-neutral-300 bg-neutral-100'
            : status === 'done'
              ? 'border-emerald-200 bg-emerald-50'
              : status === 'error'
                ? 'border-red-200 bg-red-50'
                : 'border-neutral-200 hover:border-neutral-300 bg-white'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={TEST_FILE_ACCEPT}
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
          // @ts-expect-error webkitdirectory non-standard
          webkitdirectory=""
          className="hidden"
          onChange={(e) => {
            const allFiles = Array.from(e.target.files || [])
            const stdf = allFiles.filter(f => {
              const n = f.name.toLowerCase()
              return isTestDataFile(n)
            })
            if (stdf.length > 0) handleFiles(stdf)
          }}
        />

        {status === 'idle' && (
          <>
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-black/10 flex items-center justify-center">
              <Upload className="w-6 h-6 text-black/70" />
            </div>
            <p className="text-lg font-semibold text-black mb-2">{labels.dropTitle}</p>
            <p className="text-sm text-black/50 mb-4">{labels.dropSubtitle}</p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <button onClick={() => inputRef.current?.click()} className="px-4 py-2 text-sm font-medium text-black/70 border border-black/15 rounded-lg hover:border-black/30 transition-colors">
                Files
              </button>
              <button onClick={() => folderRef.current?.click()} className="px-4 py-2 text-sm font-medium text-black/70 border border-black/15 rounded-lg hover:border-black/30 transition-colors">
                Folder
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

      {notice === 'ok' && account && (
        <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5 mt-3">{labels.signedInNotice}</p>
      )}
      {notice === 'expired' && !account && (
        <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 mt-3">{labels.signInExpired}</p>
      )}

      {account && (
        <p className="flex items-center gap-2 text-sm text-black/80 mt-3">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>{labels.signedInAs} {account}</span>
          <button onClick={signOut} className="text-black/60 hover:text-black transition-colors underline">{labels.signOut}</button>
        </p>
      )}

      {!account && !showFeedback && showSignIn && (
        <div className="mt-4 p-5 bg-black/5 rounded-xl">{signInBlock(labels.signInStandalone)}</div>
      )}

      {showFeedback && !account && (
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
              disabled={!canSubmit}
              className="px-5 py-2.5 bg-black text-white font-semibold text-sm rounded-lg transition-all hover:scale-105 shrink-0 disabled:opacity-40 disabled:hover:scale-100"
            >
              {labels.feedbackDownload}
            </button>
          </div>
          <div className="mt-4 pt-4 border-t border-black/10">
            {signInBlock(labels.signInPrompt)}
          </div>
        </div>
      )}

    </div>
  )
}
