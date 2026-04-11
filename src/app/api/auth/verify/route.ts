import { NextResponse } from 'next/server'
import { verifyAndIssueKey } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const { address, signature, nonce } = await req.json()
    if (!address || !signature || !nonce) {
      return NextResponse.json({ error: 'Missing address, signature, or nonce' }, { status: 400 })
    }

    const result = await verifyAndIssueKey(address, signature, nonce)
    if ('error' in result) {
      return NextResponse.json(result, { status: 403 })
    }

    return NextResponse.json(result)
  } catch (err) {
    console.error('auth error:', err)
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 })
  }
}
