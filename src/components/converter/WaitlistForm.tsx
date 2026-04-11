'use client'

import { useState } from 'react'

interface WaitlistFormProps {
  buttonText: string
  successText: string
  placeholder: string
  locale?: string
}

export function WaitlistForm({ buttonText, successText, placeholder, locale = 'en' }: WaitlistFormProps) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setStatus('loading')
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale }),
      })
      setStatus(res.ok ? 'done' : 'error')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'done') {
    return <p className="text-sm font-medium text-black/70">{successText}</p>
  }

  return (
    <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={placeholder}
        required
        className="flex-1 px-4 py-3 text-sm bg-black/10 border border-black/10 text-black placeholder:text-black/40 rounded-lg focus:outline-none focus:border-black/30"
      />
      <button
        type="submit"
        disabled={status === 'loading'}
        className="px-6 py-3 bg-black text-white font-semibold text-sm rounded-lg transition-all hover:scale-105 shadow-lg disabled:opacity-50"
      >
        {status === 'loading' ? '...' : buttonText}
      </button>
    </form>
  )
}
