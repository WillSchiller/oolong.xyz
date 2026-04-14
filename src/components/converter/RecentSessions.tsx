'use client'

import { useState, useEffect } from 'react'
import { Clock, Trash2, ChevronRight } from 'lucide-react'
import { getSessions, deleteSession, getSession } from '@/lib/db'
import type { ParseResult } from '@/lib/stdf'

interface Session {
  id: string
  name: string
  csv: string
  deviceCount: number
  passCount: number
  failCount: number
  yieldPct: number
  lotId: string
  createdAt: number
}

interface RecentSessionsProps {
  onRestore: (results: { file: File; result: ParseResult }[]) => void
}

export function RecentSessions({ onRestore }: RecentSessionsProps) {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getSessions().then(s => {
      setSessions(s as Session[])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const handleRestore = async (id: string) => {
    const session = await getSession(id)
    if (!session) return

    const fakeResult: ParseResult = {
      success: true,
      record_count: session.recordCount,
      device_count: session.deviceCount,
      pass_count: session.passCount,
      fail_count: session.failCount,
      yield_pct: session.yieldPct,
      lot_id: session.lotId,
      wafer_id: session.waferId,
      csv: session.csv,
      warnings: session.warnings,
    }

    const fakeFile = new File([], session.name)
    onRestore([{ file: fakeFile, result: fakeResult }])
  }

  const handleDelete = async (id: string) => {
    await deleteSession(id)
    setSessions(prev => prev.filter(s => s.id !== id))
  }

  if (loading || sessions.length === 0) return null

  const timeAgo = (ts: number) => {
    const diff = Date.now() - ts
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    const days = Math.floor(hrs / 24)
    return `${days}d ago`
  }

  return (
    <div className="mt-6 p-4 bg-white border border-neutral-200 rounded-xl">
      <div className="flex items-center gap-2 mb-3">
        <Clock className="w-3.5 h-3.5 text-neutral-500" />
        <span className="text-xs font-semibold text-neutral-600">Recent files</span>
      </div>
      <div className="space-y-1">
        {sessions.slice(0, 5).map(s => (
          <div
            key={s.id}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-neutral-50 group cursor-pointer transition-colors"
            onClick={() => handleRestore(s.id)}
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-neutral-800 truncate">{s.name}</p>
              <p className="text-xs text-neutral-500">
                {s.deviceCount.toLocaleString()} devices · {s.yieldPct.toFixed(1)}% yield · {timeAgo(s.createdAt)}
              </p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); handleDelete(s.id) }}
              className="opacity-0 group-hover:opacity-100 text-neutral-300 hover:text-red-400 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-300 group-hover:text-neutral-500 transition-colors" />
          </div>
        ))}
      </div>
    </div>
  )
}
