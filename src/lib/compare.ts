import type { FolderResult } from './folder'
import { parseCSV } from './csvparse'

export interface ComparisonResult {
  folderA: FolderSummary
  folderB: FolderSummary
  yieldDelta: number
  fileComparisons: FileComparison[]
  binComparison: BinComparison[]
  parametricShifts: ParametricShift[]
}

export interface FolderSummary {
  name: string
  fileCount: number
  totalDevices: number
  yieldPct: number
  passCount: number
  failCount: number
}

export interface FileComparison {
  name: string
  inA: boolean
  inB: boolean
  yieldA?: number
  yieldB?: number
  yieldDelta?: number
  devicesA?: number
  devicesB?: number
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

function getBinCounts(folder: FolderResult): Map<number, number> {
  const bins = new Map<number, number>()
  for (const f of folder.files) {
    const data = parseCSV(f.result.csv)
    for (const d of data.devices) {
      bins.set(d.hard_bin, (bins.get(d.hard_bin) || 0) + 1)
    }
  }
  return bins
}

function getParametricStats(folder: FolderResult): Map<string, { values: number[]; unit: string }> {
  const stats = new Map<string, { values: number[]; unit: string }>()
  for (const f of folder.files) {
    const data = parseCSV(f.result.csv)
    for (const testName of data.testNames) {
      if (!stats.has(testName)) {
        stats.set(testName, { values: [], unit: data.units[testName] || '' })
      }
      const entry = stats.get(testName)!
      for (const d of data.devices) {
        const v = d.tests[testName]
        if (v !== null && v !== undefined && !isNaN(v)) {
          entry.values.push(v)
        }
      }
    }
  }
  return stats
}

function mean(arr: number[]): number {
  return arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0
}

function std(arr: number[]): number {
  if (arr.length < 2) return 0
  const m = mean(arr)
  return Math.sqrt(arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length)
}

export function compareFolders(a: FolderResult, b: FolderResult): ComparisonResult {
  const folderA: FolderSummary = {
    name: a.name, fileCount: a.files.length, totalDevices: a.totalDevices,
    yieldPct: a.yieldPct, passCount: a.totalPass, failCount: a.totalFail,
  }
  const folderB: FolderSummary = {
    name: b.name, fileCount: b.files.length, totalDevices: b.totalDevices,
    yieldPct: b.yieldPct, passCount: b.totalPass, failCount: b.totalFail,
  }

  // File-level comparison
  const allNames = new Set([...a.files.map(f => f.name), ...b.files.map(f => f.name)])
  const aMap = new Map(a.files.map(f => [f.name, f]))
  const bMap = new Map(b.files.map(f => [f.name, f]))

  const fileComparisons: FileComparison[] = [...allNames].map(name => {
    const fa = aMap.get(name)
    const fb = bMap.get(name)
    const yieldA = fa && fa.result.device_count > 0 ? (fa.result.pass_count / fa.result.device_count) * 100 : undefined
    const yieldB = fb && fb.result.device_count > 0 ? (fb.result.pass_count / fb.result.device_count) * 100 : undefined
    return {
      name,
      inA: !!fa,
      inB: !!fb,
      yieldA,
      yieldB,
      yieldDelta: yieldA !== undefined && yieldB !== undefined ? yieldB - yieldA : undefined,
      devicesA: fa?.result.device_count,
      devicesB: fb?.result.device_count,
    }
  }).sort((x, y) => Math.abs(y.yieldDelta || 0) - Math.abs(x.yieldDelta || 0))

  // Bin comparison
  const binsA = getBinCounts(a)
  const binsB = getBinCounts(b)
  const allBins = new Set([...binsA.keys(), ...binsB.keys()])
  const binComparison: BinComparison[] = [...allBins].map(bin => {
    const countA = binsA.get(bin) || 0
    const countB = binsB.get(bin) || 0
    const pctA = a.totalDevices > 0 ? (countA / a.totalDevices) * 100 : 0
    const pctB = b.totalDevices > 0 ? (countB / b.totalDevices) * 100 : 0
    return { bin, countA, countB, pctA, pctB, delta: pctB - pctA }
  }).sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta))

  // Parametric shifts
  const statsA = getParametricStats(a)
  const statsB = getParametricStats(b)
  const allTests = new Set([...statsA.keys(), ...statsB.keys()])
  const parametricShifts: ParametricShift[] = [...allTests]
    .filter(t => statsA.has(t) && statsB.has(t))
    .map(testName => {
      const vA = statsA.get(testName)!
      const vB = statsB.get(testName)!
      const mA = mean(vA.values)
      const mB = mean(vB.values)
      const sA = std(vA.values)
      const sB = std(vB.values)
      const shift = sA > 0 ? Math.abs(mB - mA) / sA : 0
      return { testName, meanA: mA, meanB: mB, stdA: sA, stdB: sB, shift, unit: vA.unit }
    })
    .sort((x, y) => y.shift - x.shift)
    .slice(0, 20)

  return {
    folderA, folderB,
    yieldDelta: b.yieldPct - a.yieldPct,
    fileComparisons, binComparison, parametricShifts,
  }
}
