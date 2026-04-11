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

let wasmModule: WasmModule | null = null

async function loadWasm(): Promise<WasmModule> {
  if (wasmModule) return wasmModule
  // @ts-expect-error loaded from public directory at runtime
  const mod = await import(/* webpackIgnore: true */ '/wasm/stdf_parser.js')
  await mod.default(new URL('/wasm/stdf_parser_bg.wasm', window.location.origin))
  wasmModule = mod
  return mod
}

const CHUNK_SIZE = 1024 * 1024 // 1MB chunks
const STREAM_THRESHOLD = 10 * 1024 * 1024 // 10MB — use streaming above this

export async function parseStdf(
  file: File,
  onProgress?: (info: ProgressInfo) => void
): Promise<ParseResult> {
  const wasm = await loadWasm()

  if (file.size < STREAM_THRESHOLD) {
    const buffer = await file.arrayBuffer()
    const data = new Uint8Array(buffer)
    console.log('[stdf] single-shot parse, bytes:', data.length, 'first4:', data[0], data[1], data[2], data[3])
    const jsonStr = wasm.parse_stdf(data)
    const result = JSON.parse(jsonStr)
    console.log('[stdf] result:', result.success, 'records:', result.record_count, 'devices:', result.device_count)
    return result
  }

  // Streaming parse for large files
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
