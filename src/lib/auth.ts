import { createPublicClient, http, verifyMessage } from 'viem'
import { base } from 'viem/chains'
import crypto from 'crypto'

const MIN_BALANCE = BigInt(100_000_000_000_000) // 0.0001 ETH

const baseClient = createPublicClient({
  chain: base,
  transport: http(),
})

const challenges = new Map<string, { message: string; expires: number }>()
const apiKeys = new Map<string, { address: string; created: number }>()

export function createChallenge(): { message: string; nonce: string } {
  const nonce = crypto.randomBytes(16).toString('hex')
  const message = `Sign this message to authenticate with Oolong API.\n\nNonce: ${nonce}\nTimestamp: ${Date.now()}`
  challenges.set(nonce, { message, expires: Date.now() + 5 * 60 * 1000 })
  return { message, nonce }
}

export async function verifyAndIssueKey(
  address: string,
  signature: string,
  nonce: string
): Promise<{ key: string } | { error: string }> {
  const challenge = challenges.get(nonce)
  if (!challenge) return { error: 'Invalid or expired nonce' }
  if (Date.now() > challenge.expires) {
    challenges.delete(nonce)
    return { error: 'Challenge expired' }
  }

  const valid = await verifyMessage({
    address: address as `0x${string}`,
    message: challenge.message,
    signature: signature as `0x${string}`,
  })

  challenges.delete(nonce)
  if (!valid) return { error: 'Invalid signature' }

  const balance = await baseClient.getBalance({ address: address as `0x${string}` })
  if (balance < MIN_BALANCE) {
    return { error: `Insufficient Base ETH. Need ≥0.0001 ETH, have ${Number(balance) / 1e18}` }
  }

  const key = `ool_${crypto.randomBytes(24).toString('hex')}`
  apiKeys.set(key, { address, created: Date.now() })

  return { key }
}

export function validateApiKey(key: string): boolean {
  return apiKeys.has(key)
}

export function getKeyInfo(key: string) {
  return apiKeys.get(key)
}
