'use client'

import { useState, useCallback, useRef } from 'react'
import Link from 'next/link'
import { Upload, Loader2, Check } from 'lucide-react'
import { parseStdf, type ParseResult } from '@/lib/stdf'
import { Dashboard } from '@/components/charts/Dashboard'
import { S3Picker } from '@/components/converter/S3Picker'

interface ParsedFile {
  file: File
  result: ParseResult
}

export default function ComparePage() {
  const [files, setFiles] = useState<ParsedFile[]>([])
  const [parsing, setParsing] = useState(false)
  const [parsingStatus, setParsingStatus] = useState('')
  const [selected, setSelected] = useState<number[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const folderRef = useRef<HTMLInputElement>(null)

  const filterStdf = (f: File) => {
    const n = f.name.toLowerCase()
    return n.endsWith('.stdf') || n.endsWith('.std') || n.endsWith('.stdf.gz')
  }

  const handleIncoming = useCallback(async (incoming: File[]) => {
    const stdf = incoming.filter(filterStdf)
    if (stdf.length === 0) return
    setParsing(true)
    const newFiles: ParsedFile[] = []
    for (let i = 0; i < stdf.length; i++) {
      setParsingStatus(`Parsing ${stdf[i].name} (${i + 1}/${stdf.length})`)
      const result = await parseStdf(stdf[i])
      if (result.success) newFiles.push({ file: stdf[i], result })
    }
    setFiles(prev => [...prev, ...newFiles])
    setParsing(false)
    setParsingStatus('')
  }, [])

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    const items = Array.from(e.dataTransfer.items)
    const collected: File[] = []

    async function walkEntry(entry: FileSystemEntry) {
      if (entry.isFile) {
        const file = await new Promise<File>(resolve =>
          (entry as FileSystemFileEntry).file(resolve)
        )
        collected.push(file)
      } else if (entry.isDirectory) {
        const reader = (entry as FileSystemDirectoryEntry).createReader()
        const entries = await new Promise<FileSystemEntry[]>(resolve =>
          reader.readEntries(resolve)
        )
        for (const child of entries) await walkEntry(child)
      }
    }

    for (const item of items) {
      const entry = item.webkitGetAsEntry?.()
      if (entry) await walkEntry(entry)
      else if (item.kind === 'file') {
        const f = item.getAsFile()
        if (f) collected.push(f)
      }
    }

    handleIncoming(collected)
  }, [handleIncoming])

  const toggleSelect = (idx: number) => {
    setSelected(prev => {
      if (prev.includes(idx)) return prev.filter(i => i !== idx)
      if (prev.length >= 2) return [prev[1], idx]
      return [...prev, idx]
    })
  }

  const removeFile = (idx: number) => {
    setFiles(prev => prev.filter((_, i) => i !== idx))
    setSelected(prev => prev.filter(i => i !== idx).map(i => i > idx ? i - 1 : i))
  }

  const selectedResults = selected.map(i => files[i]).filter(Boolean)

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

      <div className="pt-24 pb-16 px-6 sm:px-8 lg:px-12 max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Compare</h1>
        <p className="text-gray-500 mb-8">Drop files or folders. Select up to two to compare. Everything stays in your browser.</p>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-gray-300 transition-colors mb-8"
        >
          <input ref={inputRef} type="file" accept=".stdf,.std,.gz" multiple className="hidden"
            onChange={(e) => handleIncoming(Array.from(e.target.files || []))} />
          <input ref={folderRef} type="file"
            // @ts-expect-error webkitdirectory
            webkitdirectory="" className="hidden"
            onChange={(e) => handleIncoming(Array.from(e.target.files || []))} />

          {parsing ? (
            <>
              <Loader2 className="w-5 h-5 text-gray-400 mx-auto mb-3 animate-spin" />
              <p className="text-sm text-gray-500">{parsingStatus}</p>
            </>
          ) : (
            <>
              <Upload className="w-5 h-5 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-600 mb-3">Drop STDF files or folders here</p>
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <button onClick={() => inputRef.current?.click()} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
                  Browse files
                </button>
                <button onClick={() => folderRef.current?.click()} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
                  Browse folder
                </button>
                <S3Picker multiple onFile={() => {}} onFiles={(fs) => handleIncoming(fs)} />
              </div>
            </>
          )}
        </div>

        {files.length > 0 && (
          <div className="mb-8">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-3">
              {files.length} file{files.length > 1 ? 's' : ''} · {selected.length === 0 ? 'Select one or two to view' : selected.length === 1 ? 'Select one more to compare' : ''}
            </p>
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="w-10 px-4 py-2"></th>
                    <th className="text-left px-4 py-2 text-xs font-medium text-gray-500">File</th>
                    <th className="text-left px-4 py-2 text-xs font-medium text-gray-500">Lot</th>
                    <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">Devices</th>
                    <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">Yield</th>
                    <th className="w-10 px-4 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {files.map((f, i) => {
                    const isSelected = selected.includes(i)
                    const yld = f.result.device_count > 0
                      ? ((f.result.pass_count / f.result.device_count) * 100).toFixed(1)
                      : '—'
                    return (
                      <tr
                        key={`${f.file.name}-${i}`}
                        onClick={() => toggleSelect(i)}
                        className={`border-t border-gray-100 cursor-pointer transition-colors ${isSelected ? 'bg-purple-50' : 'hover:bg-gray-50'}`}
                      >
                        <td className="px-4 py-3 text-center">
                          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${isSelected ? 'border-purple-500 bg-purple-500' : 'border-gray-300'}`}>
                            {isSelected && <Check className="w-3 h-3 text-white" />}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs truncate max-w-[200px]">{f.file.name}</td>
                        <td className="px-4 py-3 text-gray-500">{f.result.lot_id || '—'}</td>
                        <td className="px-4 py-3 text-right font-mono">{f.result.device_count.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right font-mono font-semibold">{yld}%</td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={(e) => { e.stopPropagation(); removeFile(i) }}
                            className="text-gray-300 hover:text-red-400 transition-colors text-xs"
                          >
                            ×
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedResults.length > 0 && (
          <Dashboard results={selectedResults} />
        )}
      </div>
    </div>
  )
}
