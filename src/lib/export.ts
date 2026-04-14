import type { Alert } from './rules'
import type { ParsedData } from './csvparse'

interface ExportContext {
  fileName: string
  alerts: Alert[]
  data: ParsedData
}

function mean(arr: number[]): number {
  return arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0
}

function std(arr: number[]): number {
  if (arr.length < 2) return 0
  const m = mean(arr)
  return Math.sqrt(arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length)
}

function cpk(values: number[], lo?: number, hi?: number): string {
  if (values.length < 2 || (lo === undefined && hi === undefined)) return ''
  const m = mean(values)
  const s = std(values)
  if (s === 0) return ''
  const cpu = hi !== undefined ? (hi - m) / (3 * s) : Infinity
  const cpl = lo !== undefined ? (m - lo) / (3 * s) : Infinity
  return Math.min(cpu, cpl).toFixed(3)
}

export async function exportReport(ctx: ExportContext) {
  const XLSX = await import('xlsx')
  const wb = XLSX.utils.book_new()

  // Sheet 1: Summary
  const summaryRows = [
    ['STDF Diagnostic Report'],
    ['Generated', new Date().toISOString()],
    ['Source File', ctx.fileName],
    ['Lot ID', ctx.data.devices[0]?.lot_id || ''],
    ['Wafer ID', ctx.data.devices[0]?.wafer_id || ''],
    ['Total Devices', ctx.data.devices.length],
    ['Pass', ctx.data.devices.filter(d => d.pass_fail === 'P').length],
    ['Fail', ctx.data.devices.filter(d => d.pass_fail === 'F').length],
    ['Yield %', ctx.data.devices.length > 0
      ? ((ctx.data.devices.filter(d => d.pass_fail === 'P').length / ctx.data.devices.length) * 100).toFixed(2)
      : '0'],
    ['Total Tests', ctx.data.testNames.length],
    ['Alerts', ctx.alerts.length],
    ['Critical', ctx.alerts.filter(a => a.severity === 'critical').length],
    ['Warning', ctx.alerts.filter(a => a.severity === 'warning').length],
  ]
  const summarySheet = XLSX.utils.aoa_to_sheet(summaryRows)
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary')

  // Sheet 2: Alerts
  if (ctx.alerts.length > 0) {
    const alertHeaders = ['Severity', 'Category', 'Title', 'Detail', 'Test', 'Value', 'Limit']
    const alertRows = ctx.alerts.map(a => [
      a.severity.toUpperCase(),
      a.category,
      a.title,
      a.detail,
      a.test || '',
      a.value !== undefined ? a.value : '',
      a.limit !== undefined ? a.limit : '',
    ])
    const alertSheet = XLSX.utils.aoa_to_sheet([alertHeaders, ...alertRows])
    alertSheet['!cols'] = [{ wch: 10 }, { wch: 8 }, { wch: 40 }, { wch: 60 }, { wch: 25 }, { wch: 12 }, { wch: 12 }]
    XLSX.utils.book_append_sheet(wb, alertSheet, 'Alerts')
  }

  // Sheet 3: Failing Tests Detail
  const failDevices = ctx.data.devices.filter(d => d.pass_fail === 'F')
  if (failDevices.length > 0) {
    const failHeaders = ['Part_ID', 'X', 'Y', 'Hard_Bin', 'Soft_Bin', 'Site']
    const testsWithLimits = ctx.data.testNames.filter(t =>
      ctx.data.loLimits[t] !== undefined || ctx.data.hiLimits[t] !== undefined
    )
    testsWithLimits.forEach(t => failHeaders.push(t))

    const failRows = failDevices.map(d => {
      const row: (string | number)[] = [
        d.part_id, d.x_coord, d.y_coord, d.hard_bin, d.soft_bin, d.site_num,
      ]
      testsWithLimits.forEach(t => {
        const v = d.tests[t]
        row.push(v !== null && v !== undefined ? v : '')
      })
      return row
    })

    const failSheet = XLSX.utils.aoa_to_sheet([failHeaders, ...failRows])
    XLSX.utils.book_append_sheet(wb, failSheet, 'Failing Devices')
  }

  // Sheet 4: Test Statistics
  const statsHeaders = ['Test', 'Unit', 'N', 'Mean', 'Sigma', 'Mean-3σ', 'Mean+3σ', 'Min', 'Max', 'LO_LIMIT', 'HI_LIMIT', 'Cpk']
  const statsRows = ctx.data.testNames.map(t => {
    const values = ctx.data.devices.map(d => d.tests[t]).filter((v): v is number => v !== null && !isNaN(v))
    const lo = ctx.data.loLimits[t]
    const hi = ctx.data.hiLimits[t]
    const m = values.length > 0 ? mean(values) : 0
    const s = values.length > 1 ? std(values) : 0
    return [
      t,
      ctx.data.units[t] || '',
      values.length,
      values.length > 0 ? m.toPrecision(6) : '',
      values.length > 1 ? s.toPrecision(4) : '',
      values.length > 1 ? (m - 3 * s).toPrecision(6) : '',
      values.length > 1 ? (m + 3 * s).toPrecision(6) : '',
      values.length > 0 ? Math.min(...values) : '',
      values.length > 0 ? Math.max(...values) : '',
      lo !== undefined ? lo : '',
      hi !== undefined ? hi : '',
      cpk(values, lo, hi),
    ]
  })
  const statsSheet = XLSX.utils.aoa_to_sheet([statsHeaders, ...statsRows])
  statsSheet['!cols'] = [{ wch: 30 }, { wch: 8 }, { wch: 8 }, { wch: 14 }, { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 8 }]
  XLSX.utils.book_append_sheet(wb, statsSheet, 'Test Statistics')

  // Sheet 5: Bin Summary
  const binCounts = new Map<number, { pass: number; fail: number }>()
  ctx.data.devices.forEach(d => {
    const entry = binCounts.get(d.hard_bin) || { pass: 0, fail: 0 }
    if (d.pass_fail === 'P') entry.pass++
    else entry.fail++
    binCounts.set(d.hard_bin, entry)
  })
  const binHeaders = ['Hard_Bin', 'Pass', 'Fail', 'Total', 'Pct']
  const binRows = [...binCounts.entries()]
    .sort((a, b) => (b[1].pass + b[1].fail) - (a[1].pass + a[1].fail))
    .map(([bin, v]) => [
      bin, v.pass, v.fail, v.pass + v.fail,
      ((v.pass + v.fail) / ctx.data.devices.length * 100).toFixed(2) + '%',
    ])
  const binSheet = XLSX.utils.aoa_to_sheet([binHeaders, ...binRows])
  XLSX.utils.book_append_sheet(wb, binSheet, 'Bin Summary')

  const lotId = ctx.data.devices[0]?.lot_id || 'unknown'
  const filename = `diagnostic_report_${lotId}_${new Date().toISOString().slice(0, 10)}.xlsx`
  XLSX.writeFile(wb, filename)
}
