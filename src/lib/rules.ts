import type { ParsedData } from './csvparse'

export interface Alert {
  severity: 'critical' | 'warning' | 'info'
  category: 'yield' | 'spc' | 'header' | 'bin' | 'test'
  title: string
  detail: string
  test?: string
  value?: number
  limit?: number
}

function mean(arr: number[]): number {
  return arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0
}

function std(arr: number[]): number {
  if (arr.length < 2) return 0
  const m = mean(arr)
  return Math.sqrt(arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length)
}

function cpk(values: number[], lo?: number, hi?: number): number | null {
  if (values.length < 2 || (lo === undefined && hi === undefined)) return null
  const m = mean(values)
  const s = std(values)
  if (s === 0) return null
  const cpuVal = hi !== undefined ? (hi - m) / (3 * s) : Infinity
  const cplVal = lo !== undefined ? (m - lo) / (3 * s) : Infinity
  return Math.min(cpuVal, cplVal)
}

export function runSingleFileRules(data: ParsedData): Alert[] {
  const alerts: Alert[] = []
  const devices = data.devices

  if (devices.length === 0) return alerts

  // Yield check
  const passCount = devices.filter(d => d.pass_fail === 'P').length
  const yieldPct = (passCount / devices.length) * 100

  if (yieldPct < 80) {
    alerts.push({
      severity: 'critical', category: 'yield',
      title: `Low yield: ${yieldPct.toFixed(1)}%`,
      detail: `${devices.length - passCount} of ${devices.length} devices failed.`,
      value: yieldPct,
    })
  } else if (yieldPct < 90) {
    alerts.push({
      severity: 'warning', category: 'yield',
      title: `Yield below target: ${yieldPct.toFixed(1)}%`,
      detail: `${devices.length - passCount} devices failed out of ${devices.length}.`,
      value: yieldPct,
    })
  }

  // Cpk checks per test
  for (const testName of data.testNames) {
    const values = devices.map(d => d.tests[testName]).filter((v): v is number => v !== null && !isNaN(v))
    if (values.length < 10) continue

    const lo = data.loLimits[testName]
    const hi = data.hiLimits[testName]
    const cpkVal = cpk(values, lo, hi)

    if (cpkVal !== null && cpkVal < 1.0) {
      alerts.push({
        severity: 'critical', category: 'spc',
        title: `Cpk ${cpkVal.toFixed(2)} — ${testName}`,
        detail: `Process capability below 1.0. Mean=${mean(values).toPrecision(4)}, Std=${std(values).toPrecision(3)}.`,
        test: testName, value: cpkVal, limit: 1.33,
      })
    } else if (cpkVal !== null && cpkVal < 1.33) {
      alerts.push({
        severity: 'warning', category: 'spc',
        title: `Cpk ${cpkVal.toFixed(2)} — ${testName}`,
        detail: `Below 1.33 target. Mean=${mean(values).toPrecision(4)}, Std=${std(values).toPrecision(3)}.`,
        test: testName, value: cpkVal, limit: 1.33,
      })
    }

    // Outlier check: any value >4σ from mean
    const m = mean(values)
    const s = std(values)
    if (s > 0) {
      const outliers = values.filter(v => Math.abs(v - m) > 4 * s).length
      if (outliers > 0) {
        alerts.push({
          severity: 'warning', category: 'test',
          title: `${outliers} outlier${outliers > 1 ? 's' : ''} (>4σ) — ${testName}`,
          detail: `Mean=${m.toPrecision(4)}, Std=${s.toPrecision(3)}. ${outliers} values exceed 4 standard deviations.`,
          test: testName, value: outliers,
        })
      }
    }
  }

  // Bin concentration: any single fail bin >20% of total
  const binCounts = new Map<number, number>()
  devices.filter(d => d.pass_fail === 'F').forEach(d => {
    binCounts.set(d.hard_bin, (binCounts.get(d.hard_bin) || 0) + 1)
  })
  for (const [bin, count] of binCounts) {
    const pct = (count / devices.length) * 100
    if (pct > 20) {
      alerts.push({
        severity: 'critical', category: 'bin',
        title: `Bin ${bin} concentration: ${pct.toFixed(1)}%`,
        detail: `${count} devices (${pct.toFixed(1)}% of total) falling into hard bin ${bin}.`,
        value: pct,
      })
    } else if (pct > 10) {
      alerts.push({
        severity: 'warning', category: 'bin',
        title: `Bin ${bin} elevated: ${pct.toFixed(1)}%`,
        detail: `${count} devices in hard bin ${bin}.`,
        value: pct,
      })
    }
  }

  return alerts.sort((a, b) => {
    const sev = { critical: 0, warning: 1, info: 2 }
    return sev[a.severity] - sev[b.severity]
  })
}

export function runComparisonRules(dataA: ParsedData, dataB: ParsedData, nameA: string, nameB: string): Alert[] {
  const alerts: Alert[] = []

  // Header mismatch
  const lotA = dataA.devices[0]?.lot_id
  const lotB = dataB.devices[0]?.lot_id
  if (lotA && lotB && lotA !== lotB) {
    alerts.push({
      severity: 'info', category: 'header',
      title: `Different lots: ${lotA} vs ${lotB}`,
      detail: `Files are from different lots. Comparison may reflect lot-to-lot variation.`,
    })
  }

  // Yield excursion
  const yieldA = dataA.devices.length > 0 ? (dataA.devices.filter(d => d.pass_fail === 'P').length / dataA.devices.length) * 100 : 0
  const yieldB = dataB.devices.length > 0 ? (dataB.devices.filter(d => d.pass_fail === 'P').length / dataB.devices.length) * 100 : 0
  const yieldDelta = yieldB - yieldA

  if (Math.abs(yieldDelta) > 5) {
    alerts.push({
      severity: yieldDelta < -5 ? 'critical' : 'warning',
      category: 'yield',
      title: `Yield ${yieldDelta > 0 ? 'improvement' : 'drop'}: ${yieldDelta > 0 ? '+' : ''}${yieldDelta.toFixed(1)}%`,
      detail: `${nameA}: ${yieldA.toFixed(1)}% → ${nameB}: ${yieldB.toFixed(1)}%.`,
      value: yieldDelta,
    })
  }

  // Mean shift per test
  const commonTests = dataA.testNames.filter(t => dataB.testNames.includes(t))
  for (const testName of commonTests) {
    const valsA = dataA.devices.map(d => d.tests[testName]).filter((v): v is number => v !== null && !isNaN(v))
    const valsB = dataB.devices.map(d => d.tests[testName]).filter((v): v is number => v !== null && !isNaN(v))
    if (valsA.length < 10 || valsB.length < 10) continue

    const mA = mean(valsA)
    const sA = std(valsA)
    if (sA === 0) continue

    const shift = Math.abs(mean(valsB) - mA) / sA

    if (shift > 3) {
      alerts.push({
        severity: 'critical', category: 'spc',
        title: `${shift.toFixed(1)}σ mean shift — ${testName}`,
        detail: `Mean moved from ${mA.toPrecision(4)} to ${mean(valsB).toPrecision(4)} (${shift.toFixed(1)}σ).`,
        test: testName, value: shift,
      })
    } else if (shift > 2) {
      alerts.push({
        severity: 'warning', category: 'spc',
        title: `${shift.toFixed(1)}σ mean shift — ${testName}`,
        detail: `Mean moved from ${mA.toPrecision(4)} to ${mean(valsB).toPrecision(4)}.`,
        test: testName, value: shift,
      })
    }
  }

  // Bin distribution shift
  const binsA = new Map<number, number>()
  const binsB = new Map<number, number>()
  dataA.devices.forEach(d => binsA.set(d.hard_bin, (binsA.get(d.hard_bin) || 0) + 1))
  dataB.devices.forEach(d => binsB.set(d.hard_bin, (binsB.get(d.hard_bin) || 0) + 1))

  const allBins = new Set([...binsA.keys(), ...binsB.keys()])
  for (const bin of allBins) {
    const pctA = dataA.devices.length > 0 ? ((binsA.get(bin) || 0) / dataA.devices.length) * 100 : 0
    const pctB = dataB.devices.length > 0 ? ((binsB.get(bin) || 0) / dataB.devices.length) * 100 : 0
    const delta = pctB - pctA

    if (Math.abs(delta) > 10) {
      alerts.push({
        severity: 'warning', category: 'bin',
        title: `Bin ${bin} shifted ${delta > 0 ? '+' : ''}${delta.toFixed(1)}%`,
        detail: `${nameA}: ${pctA.toFixed(1)}% → ${nameB}: ${pctB.toFixed(1)}%.`,
        value: delta,
      })
    }
  }

  return alerts.sort((a, b) => {
    const sev = { critical: 0, warning: 1, info: 2 }
    return sev[a.severity] - sev[b.severity]
  })
}
