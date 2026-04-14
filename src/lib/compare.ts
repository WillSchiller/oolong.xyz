import type { ParseResult } from './stdf'
import { parseCSV, type ParsedData } from './csvparse'

export interface ComparisonResult {
  a: FileSummary
  b: FileSummary
  yieldDelta: number
  binComparison: BinComparison[]
  parametricShifts: ParametricShift[]
}

export interface FileSummary {
  name: string
  devices: number
  pass: number
  fail: number
  yieldPct: number
  lotId: string
}

export interface BinComparison {
  bin: number
  countA: number
  countB: number
  pctA: number
  pctB: number
  delta: number
}

export interface ParametricShift {
  testName: string
  meanA: number
  meanB: number
  stdA: number
  stdB: number
  shift: number
  unit: string
}

function mean(arr: number[]): number {
  return arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0
}

function std(arr: number[]): number {
  if (arr.length < 2) return 0
  const m = mean(arr)
  return Math.sqrt(arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length)
}

export function compareFiles(
  fileA: { name: string; result: ParseResult },
  fileB: { name: string; result: ParseResult }
): ComparisonResult {
  const dataA = parseCSV(fileA.result.csv)
  const dataB = parseCSV(fileB.result.csv)

  const a: FileSummary = {
    name: fileA.name,
    devices: fileA.result.device_count,
    pass: fileA.result.pass_count,
    fail: fileA.result.fail_count,
    yieldPct: fileA.result.yield_pct,
    lotId: fileA.result.lot_id,
  }
  const b: FileSummary = {
    name: fileB.name,
    devices: fileB.result.device_count,
    pass: fileB.result.pass_count,
    fail: fileB.result.fail_count,
    yieldPct: fileB.result.yield_pct,
    lotId: fileB.result.lot_id,
  }

  // Bin comparison
  const binsA = new Map<number, number>()
  const binsB = new Map<number, number>()
  dataA.devices.forEach(d => binsA.set(d.hard_bin, (binsA.get(d.hard_bin) || 0) + 1))
  dataB.devices.forEach(d => binsB.set(d.hard_bin, (binsB.get(d.hard_bin) || 0) + 1))

  const allBins = new Set([...binsA.keys(), ...binsB.keys()])
  const binComparison: BinComparison[] = [...allBins].map(bin => {
    const countA = binsA.get(bin) || 0
    const countB = binsB.get(bin) || 0
    const pctA = a.devices > 0 ? (countA / a.devices) * 100 : 0
    const pctB = b.devices > 0 ? (countB / b.devices) * 100 : 0
    return { bin, countA, countB, pctA, pctB, delta: pctB - pctA }
  }).sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta))

  // Parametric shifts
  const allTests = new Set([...dataA.testNames, ...dataB.testNames])
  const parametricShifts: ParametricShift[] = [...allTests]
    .filter(t => dataA.testNames.includes(t) && dataB.testNames.includes(t))
    .map(testName => {
      const valsA = dataA.devices.map(d => d.tests[testName]).filter((v): v is number => v !== null && !isNaN(v))
      const valsB = dataB.devices.map(d => d.tests[testName]).filter((v): v is number => v !== null && !isNaN(v))
      const mA = mean(valsA)
      const mB = mean(valsB)
      const sA = std(valsA)
      const sB = std(valsB)
      const shift = sA > 0 ? Math.abs(mB - mA) / sA : 0
      const unit = dataA.units[testName] || dataB.units[testName] || ''
      return { testName, meanA: mA, meanB: mB, stdA: sA, stdB: sB, shift, unit }
    })
    .sort((x, y) => y.shift - x.shift)
    .slice(0, 20)

  return {
    a, b,
    yieldDelta: b.yieldPct - a.yieldPct,
    binComparison,
    parametricShifts,
  }
}
