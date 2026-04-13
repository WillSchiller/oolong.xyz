'use client'

import { useState, useEffect } from 'react'

const EXPECTED_WASM_HASH = 'M3iEc+UrcltTMy9hsaknm56/axaJgnUJN7RDwIRbCYMpug+H10W0jvKT4rqnJOGo'

type Status = 'checking' | 'verified' | 'failed'

export function IntegrityBadge() {
  const [status, setStatus] = useState<Status>('checking')
  const [hash, setHash] = useState('')

  useEffect(() => {
    async function verify() {
      try {
        const res = await fetch('/wasm/stdf_parser_bg.wasm')
        const buffer = await res.arrayBuffer()
        const digest = await crypto.subtle.digest('SHA-384', buffer)
        const b64 = btoa(String.fromCharCode(...new Uint8Array(digest)))
        setHash(b64.slice(0, 12) + '...')
        setStatus(b64 === EXPECTED_WASM_HASH ? 'verified' : 'failed')
      } catch {
        setStatus('failed')
      }
    }
    verify()
  }, [])

  return (
    <span
      className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 border border-white/10 text-[10px] font-mono tracking-wider cursor-default"
      title={status === 'verified' ? `WASM integrity verified: sha384-${hash}` : status === 'checking' ? 'Verifying WASM binary...' : 'WASM integrity check failed'}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${
        status === 'verified' ? 'bg-emerald-400' : status === 'checking' ? 'bg-amber-400 animate-pulse' : 'bg-red-400'
      }`} />
      <span className="text-white/40">
        {status === 'checking' ? 'SRI...' : status === 'verified' ? `SRI ✓ ${hash}` : 'SRI ✗'}
      </span>
    </span>
  )
}
