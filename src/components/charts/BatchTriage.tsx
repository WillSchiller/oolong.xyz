'use client'

import { useState, useMemo } from 'react'
import { AlertCircle, AlertTriangle, CheckCircle2, Download, Loader2, FileDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { parseCSV } from '@/lib/csvparse'
import { runSingleFileRules, type Alert } from '@/lib/rules'
import type { ParseResult } from '@/lib/stdf'
import { Dashboard } from './Dashboard'
import { YieldTrend } from './YieldTrend'

interface BatchTriageProps {
  results: { file: File, result: ParseResult }[]
}

interface TriageRow {
  idx: number
  name: string
  lot: string
  wafer: string
  devices: number
  yieldPct: number
  critical: number
  warning: number
  alerts: Alert[]
  csv: string
}

export function BatchTriage({ results }: BatchTriageProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null)
  const [sortBy, setSortBy] = useState<'severity' | 'yield' | 'name'>('severity')
  const [exporting, setExporting] = useState(false)
  const [targetYield, setTargetYield] = useState<number | undefined>(undefined)
  const [targetInput, setTargetInput] = useState('')

  const rows = useMemo(() => {
    return results.map((r, idx): TriageRow => {
      const data = parseCSV(r.result.csv)
      const alerts = runSingleFileRules(data)
      return {
        idx,
        name: r.file.name,
        lot: r.result.lot_id || '—',
        wafer: r.result.wafer_id || '—',
        devices: r.result.device_count,
        yieldPct: r.result.yield_pct,
        critical: alerts.filter(a => a.severity === 'critical').length,
        warning: alerts.filter(a => a.severity === 'warning').length,
        alerts,
        csv: r.result.csv,
      }
    })
  }, [results])

  const sortedRows = useMemo(() => {
    const sorted = [...rows]
    if (sortBy === 'severity') {
      sorted.sort((a, b) => {
        if (b.critical !== a.critical) return b.critical - a.critical
        if (b.warning !== a.warning) return b.warning - a.warning
        return a.yieldPct - b.yieldPct
      })
    } else if (sortBy === 'yield') {
      sorted.sort((a, b) => a.yieldPct - b.yieldPct)
    } else {
      sorted.sort((a, b) => a.name.localeCompare(b.name))
    }
    return sorted
  }, [rows, sortBy])

  const summary = useMemo(() => {
    const totalDevices = rows.reduce((s, r) => s + r.devices, 0)
    const totalPass = rows.reduce((s, r) => s + Math.round(r.devices * r.yieldPct / 100), 0)
    const avgYield = totalDevices > 0 ? (totalPass / totalDevices) * 100 : 0
    const withCritical = rows.filter(r => r.critical > 0).length
    const worstYield = Math.min(...rows.map(r => r.yieldPct))
    return { totalDevices, avgYield, withCritical, worstYield, total: rows.length }
  }, [rows])

  const exportYieldCsv = () => {
    const allBins = new Set<number>()
    const parsed = rows.map(row => {
      const data = parseCSV(row.csv)
      const binMap = new Map<number, number>()
      for (const d of data.devices) {
        binMap.set(d.hard_bin, (binMap.get(d.hard_bin) || 0) + 1)
        allBins.add(d.hard_bin)
      }
      return { row, binMap }
    })
    const binList = Array.from(allBins).sort((a, b) => a - b)
    const headers = ['Lot', 'Wafer', 'File', 'Devices', 'Pass', 'Fail', 'Yield %', ...binList.map(b => `Bin${b}_Count`), ...binList.map(b => `Bin${b}_Pct`)]
    const dataRows = parsed.map(({ row, binMap }) => {
      const pass = Math.round(row.devices * row.yieldPct / 100)
      const fail = row.devices - pass
      return [row.lot, row.wafer, row.name, row.devices, pass, fail, row.yieldPct.toFixed(2), ...binList.map(b => binMap.get(b) || 0), ...binList.map(b => row.devices > 0 ? (((binMap.get(b) || 0) / row.devices) * 100).toFixed(2) : '0.00')]
    })
    const csv = [headers, ...dataRows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `yield_summary_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportAll = async () => {
    setExporting(true)
    try {
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      for (const row of sortedRows) {
        const XLSX = await import('xlsx')
        const data = parseCSV(row.csv)
        const wb = XLSX.utils.book_new()
        const summaryRows = [['File', row.name], ['Lot', row.lot], ['Wafer', row.wafer], ['Devices', row.devices], ['Yield %', row.yieldPct.toFixed(2)], ['Critical', row.critical], ['Warning', row.warning]]
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summaryRows), 'Summary')
        if (row.alerts.length > 0) {
          const alertRows = row.alerts.map(a => [a.severity.toUpperCase(), a.category, a.title, a.detail, a.test || ''])
          XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Severity', 'Category', 'Title', 'Detail', 'Test'], ...alertRows]), 'Alerts')
        }
        zip.file(`${row.name.replace(/\.(stdf|std)(\.gz)?$/i, '')}_report.xlsx`, XLSX.write(wb, { type: 'array', bookType: 'xlsx' }))
      }
      const XLSX = await import('xlsx')
      const topWb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(topWb, XLSX.utils.aoa_to_sheet([['File', 'Lot', 'Wafer', 'Devices', 'Yield %', 'Critical', 'Warning'], ...sortedRows.map(r => [r.name, r.lot, r.wafer, r.devices, r.yieldPct.toFixed(2), r.critical, r.warning])]), 'Batch Triage')
      zip.file('BATCH_SUMMARY.xlsx', XLSX.write(topWb, { type: 'array', bookType: 'xlsx' }))
      const blob = await zip.generateAsync({ type: 'blob' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `oolong_batch_${new Date().toISOString().slice(0, 10)}.zip`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setExporting(false)
    }
  }

  // --- Drilldown view ---
  if (selectedIdx !== null) {
    const selectedRow = rows[selectedIdx]
    const sortedIdx = sortedRows.findIndex(r => r.idx === selectedIdx)
    const prevRow = sortedIdx > 0 ? sortedRows[sortedIdx - 1] : null
    const nextRow = sortedIdx < sortedRows.length - 1 ? sortedRows[sortedIdx + 1] : null

    return (
      <div className="space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <button
              onClick={() => setSelectedIdx(null)}
              className="flex items-center gap-1.5 text-neutral-500 hover:text-black transition-colors font-medium"
            >
              <ChevronLeft className="w-4 h-4" />
              Lot overview
              <span className="text-neutral-300">({rows.length} wafers)</span>
            </button>
            <span className="text-neutral-300">/</span>
            <span className="text-black font-semibold truncate max-w-xs">
              {selectedRow.wafer !== '—' ? selectedRow.wafer : selectedRow.name.replace(/\.(stdf|std)(\.gz)?$/i, '')}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => prevRow && setSelectedIdx(prevRow.idx)}
              disabled={!prevRow}
              className="p-1.5 rounded hover:bg-neutral-100 disabled:opacity-30 transition-colors"
              title="Previous wafer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs text-neutral-400 font-mono px-1">{sortedIdx + 1} / {sortedRows.length}</span>
            <button
              onClick={() => nextRow && setSelectedIdx(nextRow.idx)}
              disabled={!nextRow}
              className="p-1.5 rounded hover:bg-neutral-100 disabled:opacity-30 transition-colors"
              title="Next wafer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <Dashboard key={selectedIdx} results={[results[selectedIdx]]} />
      </div>
    )
  }

  // --- Lot overview ---
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-black">Lot Overview</h2>
          <p className="text-xs text-black/40">{rows.length} wafers · {summary.totalDevices.toLocaleString()} devices total</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportYieldCsv} className="flex items-center gap-2 px-3 py-1.5 border border-black/15 text-black text-xs font-semibold rounded-lg hover:border-black/30 transition-all">
            <FileDown className="w-3.5 h-3.5" />
            Yield CSV
          </button>
          <button onClick={exportAll} disabled={exporting} className="flex items-center gap-2 px-3 py-1.5 bg-black text-white text-xs font-semibold rounded-lg hover:scale-105 transition-all disabled:opacity-50">
            {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            {exporting ? 'Zipping...' : 'Export All'}
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-neutral-50 rounded-lg">
          <p className="text-xs text-neutral-500 mb-1">Wafers</p>
          <p className="text-2xl font-bold font-mono">{summary.total}</p>
        </div>
        <div className="p-4 bg-neutral-50 rounded-lg">
          <p className="text-xs text-neutral-500 mb-1">Avg Yield</p>
          <p className="text-2xl font-bold font-mono">{summary.avgYield.toFixed(1)}%</p>
        </div>
        <div className="p-4 bg-neutral-50 rounded-lg">
          <p className="text-xs text-neutral-500 mb-1">Worst Yield</p>
          <p className={`text-2xl font-bold font-mono ${summary.worstYield < 80 ? 'text-red-500' : 'text-neutral-900'}`}>
            {summary.worstYield.toFixed(1)}%
          </p>
        </div>
        <div className="p-4 bg-neutral-50 rounded-lg">
          <p className="text-xs text-neutral-500 mb-1">Critical alerts</p>
          <p className={`text-2xl font-bold font-mono ${summary.withCritical > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
            {summary.withCritical} / {summary.total}
          </p>
        </div>
      </div>

      {/* Yield trend */}
      {rows.length >= 2 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-neutral-800">Yield Trend</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-400">Target:</span>
              <input
                type="number"
                min={0}
                max={100}
                placeholder="e.g. 90"
                value={targetInput}
                onChange={e => {
                  setTargetInput(e.target.value)
                  const v = parseFloat(e.target.value)
                  setTargetYield(isNaN(v) ? undefined : v)
                }}
                className="w-20 text-xs border border-neutral-200 rounded px-2 py-1 font-mono"
              />
              <span className="text-xs text-neutral-400">%</span>
            </div>
          </div>
          <div className="border border-neutral-200 rounded-xl p-4 bg-white">
            <YieldTrend
              data={rows.map(r => ({ label: r.wafer !== '—' ? r.wafer : r.name, yieldPct: r.yieldPct }))}
              targetYield={targetYield}
            />
          </div>
        </div>
      )}

      {/* Sort controls */}
      <div className="flex items-center gap-2 text-xs">
        <span className="text-neutral-400 uppercase tracking-wider">Sort:</span>
        {(['severity', 'yield', 'name'] as const).map(key => (
          <button
            key={key}
            onClick={() => setSortBy(key)}
            className={`px-2 py-1 rounded transition-colors ${sortBy === key ? 'bg-black text-white' : 'text-neutral-500 hover:text-neutral-700'}`}
          >
            {key === 'severity' ? 'Severity' : key === 'yield' ? 'Yield' : 'Name'}
          </button>
        ))}
      </div>

      {/* Triage table */}
      <div className="border border-neutral-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 border-b border-neutral-200">
            <tr>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-neutral-500">Status</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-neutral-500">Wafer</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-neutral-500">Lot</th>
              <th className="text-right px-4 py-2.5 text-xs font-medium text-neutral-500">Devices</th>
              <th className="text-right px-4 py-2.5 text-xs font-medium text-neutral-500">Yield</th>
              <th className="text-center px-4 py-2.5 text-xs font-medium text-neutral-500">Alerts</th>
              <th className="w-10 px-2"></th>
            </tr>
          </thead>
          <tbody>
            {sortedRows.map(row => {
              const statusColor = row.critical > 0 ? 'text-red-500' : row.warning > 0 ? 'text-amber-500' : 'text-emerald-500'
              const StatusIcon = row.critical > 0 ? AlertCircle : row.warning > 0 ? AlertTriangle : CheckCircle2
              const yieldColor = row.yieldPct < 80 ? 'text-red-500' : row.yieldPct < 90 ? 'text-amber-600' : 'text-neutral-900'
              return (
                <tr
                  key={row.idx}
                  onClick={() => setSelectedIdx(row.idx)}
                  className="border-b border-neutral-100 last:border-0 cursor-pointer hover:bg-neutral-50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <StatusIcon className={`w-4 h-4 ${statusColor}`} />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {row.wafer !== '—' ? row.wafer : <span className="text-neutral-400 truncate block max-w-[180px]">{row.name}</span>}
                  </td>
                  <td className="px-4 py-3 text-neutral-500 text-xs font-mono">{row.lot}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs">{row.devices.toLocaleString()}</td>
                  <td className={`px-4 py-3 text-right font-mono font-semibold ${yieldColor}`}>{row.yieldPct.toFixed(1)}%</td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      {row.critical > 0 && <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-red-100 text-red-700 rounded">{row.critical}</span>}
                      {row.warning > 0 && <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-amber-100 text-amber-700 rounded">{row.warning}</span>}
                      {row.critical === 0 && row.warning === 0 && <span className="text-[10px] text-emerald-600">—</span>}
                    </div>
                  </td>
                  <td className="px-2">
                    <ChevronRight className="w-4 h-4 text-neutral-300" />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
