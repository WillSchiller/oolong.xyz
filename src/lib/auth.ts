import { createHmac, randomInt, timingSafeEqual } from 'crypto'

export const SESSION_COOKIE = 'oolong_session'
export const CHALLENGE_COOKIE = 'oolong_challenge'
export const LINK_TTL = 15 * 60
export const SESSION_TTL = 365 * 24 * 3600

export const LOCALE_PATHS: Record<string, string> = {
  en: '/',
  vi: '/vi',
  'zh-tw': '/zh-tw',
  ko: '/ko',
}

type Kind = 'link' | 'session' | 'challenge'

// Falls back to a key derived from the Resend key so the login works without a new env var.
function secret(): string {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET
  const base = process.env.RESEND_API_KEY
  if (!base) throw new Error('AUTH_SECRET not set')
  return createHmac('sha256', base).update('oolong-auth-v1').digest('hex')
}

function sign(body: string): string {
  return createHmac('sha256', secret()).update(body).digest('base64url')
}

export function issueToken(kind: Kind, email: string, ttlSeconds: number, contact = false): string {
  const payload = { k: kind, e: email, x: Math.floor(Date.now() / 1000) + ttlSeconds, c: contact ? 1 : 0 }
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${body}.${sign(body)}`
}

export function readToken(kind: Kind, token: string | undefined | null): string | null {
  return readPayload(kind, token)?.email ?? null
}

export function readPayload(kind: Kind, token: string | undefined | null): { email: string; contact: boolean } | null {
  if (!token) return null
  const [body, mac] = token.split('.')
  if (!body || !mac) return null
  try {
    const given = Buffer.from(mac)
    const expected = Buffer.from(sign(body))
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString())
    if (payload.k !== kind || typeof payload.e !== 'string') return null
    if (payload.x < Math.floor(Date.now() / 1000)) return null
    return { email: payload.e, contact: payload.c === 1 }
  } catch {
    return null
  }
}

function same(a: string, b: string): boolean {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export function issueChallenge(email: string, contact = false): { code: string; token: string } {
  const code = String(randomInt(0, 1000000)).padStart(6, '0')
  const token = issueToken('challenge', `${email}\n${sign(`code:${code}:${email}`)}`, LINK_TTL, contact)
  return { code, token }
}

export function checkChallenge(token: string | undefined | null, code: string): { email: string; contact: boolean } | null {
  const payload = readPayload('challenge', token)
  if (!payload || !/^\d{6}$/.test(code)) return null
  const [email, mac] = payload.email.split('\n')
  if (!email || !mac) return null
  return same(mac, sign(`code:${code}:${email}`)) ? { email, contact: payload.contact } : null
}
