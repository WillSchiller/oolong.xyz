'use client'

import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, LineElement, PointElement } from 'chart.js'
import type { DeviceRow } from '@/lib/csvparse'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, LineElement, PointElement)

interface HistogramProps {
  devices: DeviceRow[]
  testName: string
  loLimit?: number
  hiLimit?: number
  unit?: string
}

export function Histogram({ devices, testName, loLimit, hiLimit, unit }: HistogramProps) {
  const values = devices.map(d => d.tests[testName]).filter((v): v is number => v !== null && !isNaN(v))
  if (values.length === 0) return <p className="text-sm text-gray-400">No data for this test</p>

  const min = Math.min(...values)
  const max = Math.max(...values)
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const std = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length)

  const bins = 30
  const binWidth = (max - min) / bins || 1
  const buckets = new Array(bins).fill(0)
  values.forEach(v => {
    const idx = Math.min(Math.floor((v - min) / binWidth), bins - 1)
    buckets[idx]++
  })

  const labels = buckets.map((_, i) => {
    const val = min + (i + 0.5) * binWidth
    return val.toPrecision(3)
  })

  // Find limit positions in bin indices
  const loIdx = loLimit !== undefined ? Math.floor((loLimit - min) / binWidth) : null
  const hiIdx = hiLimit !== undefined ? Math.floor((hiLimit - min) / binWidth) : null

  const barColors = buckets.map((_, i) => {
    if (loIdx !== null && i < loIdx) return 'rgba(239, 68, 68, 0.7)'
    if (hiIdx !== null && i > hiIdx) return 'rgba(239, 68, 68, 0.7)'
    return 'rgba(34, 197, 94, 0.7)'
  })

  return (
    <div>
      <div className="h-64">
        <Bar
          data={{
            labels,
            datasets: [{
              data: buckets,
              backgroundColor: barColors,
              borderWidth: 0,
            }],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: { grid: { display: false }, ticks: { maxTicksLimit: 8, font: { size: 10 } } },
              y: { grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { font: { size: 10 } } },
            },
            plugins: { tooltip: { enabled: true } },
          }}
        />
      </div>
      <div className="flex gap-6 mt-3 text-xs text-gray-500 font-mono">
        <span>n={values.length}</span>
        <span>mean={mean.toPrecision(4)}</span>
        <span>std={std.toPrecision(3)}</span>
        {loLimit !== undefined && <span>lo={loLimit}</span>}
        {hiLimit !== undefined && <span>hi={hiLimit}</span>}
        {unit && <span>{unit}</span>}
      </div>
    </div>
  )
}
