'use client'

import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, LineElement, PointElement, Legend } from 'chart.js'
import type { DeviceRow } from '@/lib/csvparse'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, LineElement, PointElement, Legend)

interface HistogramProps {
  datasets: { label: string; devices: DeviceRow[] }[]
  testName: string
  loLimit?: number
  hiLimit?: number
  unit?: string
}

const BASE_COLORS = [
  'rgba(34, 197, 94, 0.7)', // Green
  'rgba(59, 130, 246, 0.7)', // Blue
  'rgba(168, 85, 247, 0.7)', // Purple
  'rgba(249, 115, 22, 0.7)', // Orange
]
const ERROR_COLOR = 'rgba(239, 68, 68, 0.7)' // Red

export function Histogram({ datasets, testName, loLimit, hiLimit, unit }: HistogramProps) {
  const datasetsValues = datasets.map(ds => ({
    label: ds.label,
    values: ds.devices.map(d => d.tests[testName]).filter((v): v is number => v !== null && !isNaN(v)),
  }))

  const allValues = datasetsValues.flatMap(ds => ds.values)
  if (allValues.length === 0) return <p className="text-sm text-gray-400">No data for this test</p>

  const min = Math.min(...allValues)
  const max = Math.max(...allValues)

  const bins = 30
  const binWidth = (max - min) / bins || 1
  const labels = new Array(bins).fill(0).map((_, i) => {
    const val = min + (i + 0.5) * binWidth
    return val.toPrecision(3)
  })

  const loIdx = loLimit !== undefined ? Math.floor((loLimit - min) / binWidth) : null
  const hiIdx = hiLimit !== undefined ? Math.floor((hiLimit - min) / binWidth) : null

  const chartDatasets = datasetsValues.map((ds, dsIdx) => {
    const buckets = new Array(bins).fill(0)
    ds.values.forEach(v => {
      const idx = Math.min(Math.floor((v - min) / binWidth), bins - 1)
      buckets[idx]++
    })

    const isMultiMode = datasets.length > 1
    const baseColor = isMultiMode ? BASE_COLORS[dsIdx % BASE_COLORS.length] : BASE_COLORS[0]

    const bgColors = buckets.map((_, i) => {
      if (!isMultiMode && loIdx !== null && i < loIdx) return ERROR_COLOR
      if (!isMultiMode && hiIdx !== null && i > hiIdx) return ERROR_COLOR
      return baseColor
    })

    return {
      label: ds.label,
      data: buckets,
      backgroundColor: bgColors,
      borderWidth: 0,
      grouped: !isMultiMode,
    }
  })

  return (
    <div>
      <div className="h-64">
        <Bar
          data={{ labels, datasets: chartDatasets }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: { grid: { display: false }, ticks: { maxTicksLimit: 8, font: { size: 10 } } },
              y: { grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { font: { size: 10 } } },
            },
            plugins: {
              tooltip: { enabled: true },
              legend: { display: datasets.length > 1, position: 'top', labels: { boxWidth: 12, font: { size: 10 } } },
            },
          }}
        />
      </div>
      <div className="mt-3 space-y-1">
        {datasetsValues.map((ds, i) => {
          if (ds.values.length === 0) return null
          const mean = ds.values.reduce((a, b) => a + b, 0) / ds.values.length
          const std = Math.sqrt(ds.values.reduce((a, b) => a + (b - mean) ** 2, 0) / ds.values.length)
          return (
            <div key={ds.label} className="flex gap-4 text-[11px] text-gray-500 font-mono">
              <span className="font-semibold text-gray-700 w-16 truncate" title={ds.label}>
                {datasets.length > 1 ? ds.label.slice(0, 10) : 'Stats'}
              </span>
              <span>n={ds.values.length}</span>
              <span>mean={mean.toPrecision(4)}</span>
              <span>std={std.toPrecision(3)}</span>
            </div>
          )
        })}
        <div className="flex gap-4 text-[11px] text-gray-500 font-mono pt-1">
          <span className="font-semibold text-gray-700 w-16">Limits</span>
          {loLimit !== undefined && <span>lo={loLimit}</span>}
          {hiLimit !== undefined && <span>hi={hiLimit}</span>}
          {unit && <span>unit={unit}</span>}
        </div>
      </div>
    </div>
  )
}
