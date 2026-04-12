export interface DeviceRow {
  lot_id: string
  wafer_id: string
  part_id: string
  x_coord: number
  y_coord: number
  hard_bin: number
  soft_bin: number
  pass_fail: string
  site_num: number
  test_time_ms: number
  tests: Record<string, number | null>
}

export interface ParsedData {
  headers: string[]
  testNames: string[]
  devices: DeviceRow[]
  units: Record<string, string>
  loLimits: Record<string, number>
  hiLimits: Record<string, number>
}

export function parseCSV(csv: string): ParsedData {
  const lines = csv.split('\n').filter(l => l.length > 0)
  if (lines.length === 0) return { headers: [], testNames: [], devices: [], units: {}, loLimits: {}, hiLimits: {} }

  const headers = parseCsvLine(lines[0])
  const testNames = headers.slice(10)

  let dataStart = 1
  const units: Record<string, string> = {}
  const loLimits: Record<string, number> = {}
  const hiLimits: Record<string, number> = {}

  // Check for UNITS/LO_LIMIT/HI_LIMIT summary rows
  for (let i = 1; i < Math.min(4, lines.length); i++) {
    const cols = parseCsvLine(lines[i])
    const marker = cols[9]?.trim()
    if (marker === 'UNITS') {
      testNames.forEach((name, j) => { if (cols[10 + j]) units[name] = cols[10 + j] })
      dataStart = i + 1
    } else if (marker === 'LO_LIMIT') {
      testNames.forEach((name, j) => { if (cols[10 + j]) loLimits[name] = parseFloat(cols[10 + j]) })
      dataStart = i + 1
    } else if (marker === 'HI_LIMIT') {
      testNames.forEach((name, j) => { if (cols[10 + j]) hiLimits[name] = parseFloat(cols[10 + j]) })
      dataStart = i + 1
    }
  }

  const devices: DeviceRow[] = []
  for (let i = dataStart; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i])
    if (cols.length < 10) continue
    const tests: Record<string, number | null> = {}
    testNames.forEach((name, j) => {
      const val = cols[10 + j]
      tests[name] = val && val !== '' ? parseFloat(val) : null
    })
    devices.push({
      lot_id: cols[0],
      wafer_id: cols[1],
      part_id: cols[2],
      x_coord: parseInt(cols[3]) || 0,
      y_coord: parseInt(cols[4]) || 0,
      hard_bin: parseInt(cols[5]) || 0,
      soft_bin: parseInt(cols[6]) || 0,
      pass_fail: cols[7],
      site_num: parseInt(cols[8]) || 0,
      test_time_ms: parseFloat(cols[9]) || 0,
      tests,
    })
  }

  return { headers, testNames, devices, units, loLimits, hiLimits }
}

function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        current += ch
      }
    } else {
      if (ch === '"') {
        inQuotes = true
      } else if (ch === ',') {
        result.push(current)
        current = ''
      } else {
        current += ch
      }
    }
  }
  result.push(current)
  return result
}
