import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { event, data } = await req.json()
    console.log(JSON.stringify({ ts: new Date().toISOString(), event, ...data }))
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: true })
  }
}
