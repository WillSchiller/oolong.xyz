'use client'

import { useEffect, useState } from 'react'

export function NavAccount({ signIn, signOut }: { signIn: string; signOut: string }) {
  const [account, setAccount] = useState<string | null>(null)

  useEffect(() => {
    const check = () => {
      fetch('/api/auth/me')
        .then(r => r.json())
        .then(d => setAccount(d.email || null))
        .catch(() => {})
    }
    const onAccount = (e: Event) => setAccount((e as CustomEvent<string | null>).detail)
    check()
    window.addEventListener('focus', check)
    window.addEventListener('oolong:account', onAccount)
    return () => {
      window.removeEventListener('focus', check)
      window.removeEventListener('oolong:account', onAccount)
    }
  }, [])

  if (!account) {
    return (
      <button
        onClick={() => window.dispatchEvent(new Event('oolong:signin'))}
        className="text-xs font-semibold text-black bg-white rounded-md px-3 py-1.5 hover:bg-white/85 transition-colors"
      >
        {signIn}
      </button>
    )
  }

  const out = () => {
    fetch('/api/auth/me', { method: 'DELETE' }).catch(() => {})
    window.dispatchEvent(new CustomEvent('oolong:account', { detail: null }))
  }

  return (
    <span className="flex items-center gap-3 text-xs">
      <span className="hidden md:inline max-w-[180px] truncate text-white/80">{account}</span>
      <button onClick={out} className="font-semibold text-white border border-white/40 rounded-md px-3 py-1.5 hover:border-white transition-colors">
        {signOut}
      </button>
    </span>
  )
}
