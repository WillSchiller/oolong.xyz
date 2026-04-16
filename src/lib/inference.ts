import type { DeviceRow } from './csvparse'

export const LABELS = ['Normal', 'Center', 'Donut', 'Edge-Loc', 'Edge-Ring', 'Loc', 'Near-full', 'Random', 'Scratch'] as const
export type DefectClass = typeof LABELS[number]
export const CONFIDENCE_THRESHOLD = 0.6

export interface InferenceResult {
  prediction: DefectClass
  confidence: number
  matrix: Record<DefectClass, number>
}

let session: { run: (feeds: Record<string, unknown>) => Promise<{ output: { data: Float32Array } }> } | null = null

async function getSession() {
  if (session) return session
  const ort = await import('onnxruntime-web')
  ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web/dist/'
  ort.env.wasm.numThreads = 1
  const sess = await ort.InferenceSession.create('/wasm/wafer_model.onnx', {
    executionProviders: ['wasm'],
  })
  session = sess as unknown as typeof session
  return session!
}

export function buildTensor(devices: DeviceRow[]): Float32Array {
  const size = 96
  const tensor = new Float32Array(3 * size * size)

  const valid = devices.filter(d => d.x_coord !== -32768 && d.y_coord !== -32768)
  if (valid.length === 0) return tensor

  const xs = valid.map(d => d.x_coord)
  const ys = valid.map(d => d.y_coord)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const rangeX = maxX - minX || 1
  const rangeY = maxY - minY || 1

  for (const d of valid) {
    const px = Math.floor(((d.x_coord - minX) / rangeX) * (size - 1))
    const py = Math.floor(((d.y_coord - minY) / rangeY) * (size - 1))
    const idx = py * size + px

    // Channel 0: die exists
    tensor[idx] = 1.0
    // Channel 1: pass
    tensor[size * size + idx] = d.pass_fail === 'P' ? 1.0 : 0.0
    // Channel 2: fail
    tensor[2 * size * size + idx] = d.pass_fail === 'F' ? 1.0 : 0.0
  }

  return tensor
}

export async function classifyWaferPattern(devices: DeviceRow[]): Promise<InferenceResult | null> {
  const valid = devices.filter(d => d.x_coord !== -32768 && d.y_coord !== -32768)
  if (valid.length < 10) return null

  try {
    const sess = await getSession()
    const ort = await import('onnxruntime-web')
    const tensorData = buildTensor(valid)
    const inputTensor = new ort.Tensor('float32', tensorData, [1, 3, 96, 96])
    const results = await sess.run({ input: inputTensor })
    const logits = Array.from((results as Record<string, { data: Float32Array }>).output.data)

    // Softmax
    const maxLogit = Math.max(...logits)
    const exps = logits.map(l => Math.exp(l - maxLogit))
    const sumExp = exps.reduce((a, b) => a + b, 0)
    const probs = exps.map(e => e / sumExp)

    const topIdx = probs.indexOf(Math.max(...probs))
    const matrix = {} as Record<DefectClass, number>
    LABELS.forEach((label, i) => { matrix[label] = Math.round(probs[i] * 1000) / 1000 })

    return {
      prediction: LABELS[topIdx],
      confidence: probs[topIdx],
      matrix,
    }
  } catch (err) {
    console.error('Inference failed:', err)
    return null
  }
}
