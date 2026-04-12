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
    return <p className="text-sm text-gray-500">{successText}</p>
  }

  return (
    <form onSubmit={submit} className="flex gap-2 max-w-sm mx-auto">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={placeholder}
        required
        className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-gray-300 placeholder:text-gray-300"
      />
      <button
        type="submit"
        disabled={status === 'loading'}
        className="px-4 py-2 bg-[#111] text-white text-sm font-medium rounded-lg hover:bg-black transition-colors disabled:opacity-50"
      >
        {status === 'loading' ? '...' : buttonText}
      </button>
    </form>
  )
}
