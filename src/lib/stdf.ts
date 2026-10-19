export interface ParseResult {
  success: boolean
  error?: string
  record_count: number
  device_count: number
  pass_count: number
  fail_count: number
  yield_pct: number
  lot_id: string
  wafer_id: string
  csv: string
  warnings: string[]
}

export interface ProgressInfo {
  bytes_processed: number
  record_count: number
  device_count: number
  percent: number
}

type WasmModule = {
  parse_stdf: (data: Uint8Array) => string
  StdfStreamParser: new () => {
    feed: (chunk: Uint8Array) => string
    finish: () => string
    free: () => void
  }
}

// SRI hashes — regenerate after each wasm-pack build:
//   openssl dgst -sha384 -binary public/wasm/stdf_parser.js | openssl base64 -A
//   openssl dgst -sha384 -binary public/wasm/stdf_parser_bg.wasm | openssl base64 -A
const SRI_HASHES = {
  js: 'Gtec/ip+4oqJbKIdh4pfUQtoljUsNTMsy4I7JWIj25/Y+N8ilz8CPpgcy8RNzvt9',
  wasm: 'lc0ActZGKvaE30JsQ3HoxeUIASRwfzWAMsmIb0MkFfpZJbRaKMfTy155fj9T8VkD',
}

async function verifyIntegrity(url: string, expectedHash: string): Promise<ArrayBuffer> {
  const res = await fetch(url)
  const buffer = await res.arrayBuffer()
  const hash = await crypto.subtle.digest('SHA-384', buffer)
  const b64 = btoa(String.fromCharCode(...new Uint8Array(hash)))
  if (b64 !== expectedHash) {
    throw new Error(`SRI check failed for ${url}. Expected ${expectedHash}, got ${b64}`)
  }
  return buffer
}

let wasmModule: WasmModule | null = null

async function loadWasm(): Promise<WasmModule> {
  if (wasmModule) return wasmModule

  // Verify JS wrapper integrity, then load it
  await verifyIntegrity('/wasm/stdf_parser.js', SRI_HASHES.js)
  // @ts-expect-error loaded from public directory at runtime
  const mod = await import(/* webpackIgnore: true */ '/wasm/stdf_parser.js')

  // Verify WASM binary integrity, then init with it
  const wasmBuffer = await verifyIntegrity('/wasm/stdf_parser_bg.wasm', SRI_HASHES.wasm)
  await mod.default(new Response(wasmBuffer, { headers: { 'Content-Type': 'application/wasm' } }))

  wasmModule = mod
  return mod
}

const CHUNK_SIZE = 1024 * 1024
const STREAM_THRESHOLD = 10 * 1024 * 1024

export async function parseStdf(
  file: File,
  onProgress?: (info: ProgressInfo) => void
): Promise<ParseResult> {
  const wasm = await loadWasm()

  if (file.size < STREAM_THRESHOLD) {
    const buffer = await file.arrayBuffer()
    const data = new Uint8Array(buffer)
    const jsonStr = wasm.parse_stdf(data)
    return JSON.parse(jsonStr)
  }

  const parser = new wasm.StdfStreamParser()
  try {
    let offset = 0
    while (offset < file.size) {
      const end = Math.min(offset + CHUNK_SIZE, file.size)
      const slice = file.slice(offset, end)
      const buffer = await slice.arrayBuffer()
      const chunk = new Uint8Array(buffer)
      const progressJson = parser.feed(chunk)

      if (onProgress) {
        const info = JSON.parse(progressJson)
        onProgress({
          ...info,
          percent: Math.round((end / file.size) * 100),
        })
      }

      offset = end
    }

    const resultJson = parser.finish()
    return JSON.parse(resultJson)
  } finally {
    parser.free()
  }
}

export function downloadCsv(csv: string, filename: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

const TEST_FILE_EXT = /\.(stdf?|atdf?)(\.gz)?$/i

export const TEST_FILE_ACCEPT = '.stdf,.std,.atd,.atdf,.gz'

export function isTestDataFile(name: string): boolean {
  return TEST_FILE_EXT.test(name)
}

export function stripTestDataExt(name: string): string {
  return name.replace(TEST_FILE_EXT, '')
}
