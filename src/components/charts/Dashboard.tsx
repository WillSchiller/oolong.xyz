'use client'

import { useState, useMemo } from 'react'
import { parseCSV } from '@/lib/csvparse'
import { WaferMap } from './WaferMap'
import { BinPareto } from './BinPareto'
import { Histogram } from './Histogram'

interface DashboardProps {
  csv: string
}

export function Dashboard({ csv }: DashboardProps) {
  const data = useMemo(() => parseCSV(csv), [csv])
  const [selectedTest, setSelectedTest] = useState('')
  const [waferColor, setWaferColor] = useState<'pass_fail' | 'hard_bin'>('pass_fail')

  const hasCoords = data.devices.some(d => d.x_coord !== -32768 && d.y_coord !== -32768)
  const testName = selectedTest || data.testNames[0] || ''

  if (data.devices.length === 0) return null

  return (
    <div className="space-y-8">
      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Devices', value: data.devices.length.toLocaleString() },
          { label: 'Yield', value: `${((data.devices.filter(d => d.pass_fail === 'P').length / data.devices.length) * 100).toFixed(1)}%` },
          { label: 'Tests', value: data.testNames.length.toLocaleString() },
          { label: 'Lot', value: data.devices[0]?.lot_id || '—' },
        ].map(s => (
          <div key={s.label} className="p-4 bg-black/5 rounded-lg">
            <p className="text-xs text-black/40 mb-1">{s.label}</p>
            <p className="text-lg font-bold font-mono text-black">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Wafer Map */}
        {hasCoords && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-black">Wafer Map</h3>
              <select
                value={waferColor}
                onChange={(e) => setWaferColor(e.target.value as 'pass_fail' | 'hard_bin')}
                className="text-xs border border-black/10 rounded px-2 py-1 bg-white"
              >
                <option value="pass_fail">Pass / Fail</option>
                <option value="hard_bin">Hard Bin</option>
                <option value="soft_bin">Soft Bin</option>
              </select>
            </div>
            <div className="border border-black/10 rounded-xl p-4 bg-white">
              <WaferMap devices={data.devices} colorBy={waferColor} />
            </div>
          </div>
        )}

        {/* Bin Pareto */}
        <div>
          <h3 className="text-sm font-semibold text-black mb-3">Bin Pareto</h3>
          <div className="border border-black/10 rounded-xl p-4 bg-white h-80">
            <BinPareto devices={data.devices} binType="hard_bin" />
          </div>
        </div>
      </div>

      {/* Histogram */}
      {data.testNames.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-black">Parameter Distribution</h3>
            <select
              value={testName}
              onChange={(e) => setSelectedTest(e.target.value)}
              className="text-xs border border-black/10 rounded px-2 py-1 bg-white max-w-xs truncate"
            >
              {data.testNames.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="border border-black/10 rounded-xl p-4 bg-white">
            <Histogram
              devices={data.devices}
              testName={testName}
              loLimit={data.loLimits[testName]}
              hiLimit={data.hiLimits[testName]}
              unit={data.units[testName]}
            />
          </div>
        </div>
      )}
    </div>
  )
}
