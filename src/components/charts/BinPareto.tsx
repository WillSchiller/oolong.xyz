'use client'

import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js'
import type { DeviceRow } from '@/lib/csvparse'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

interface BinParetoProps {
  devices: DeviceRow[]
  binType: 'hard_bin' | 'soft_bin'
}

export function BinPareto({ devices, binType }: BinParetoProps) {
  const counts = new Map<number, { total: number; fail: number }>()
  devices.forEach(d => {
    const bin = binType === 'hard_bin' ? d.hard_bin : d.soft_bin
    const entry = counts.get(bin) || { total: 0, fail: 0 }
    entry.total++
    if (d.pass_fail === 'F') entry.fail++
    counts.set(bin, entry)
  })

  const sorted = [...counts.entries()].sort((a, b) => b[1].total - a[1].total).slice(0, 15)

  return (
    <Bar
      data={{
        labels: sorted.map(([bin]) => `Bin ${bin}`),
        datasets: [
          {
            label: 'Pass',
            data: sorted.map(([, v]) => v.total - v.fail),
            backgroundColor: '#22c55e',
          },
          {
            label: 'Fail',
            data: sorted.map(([, v]) => v.fail),
            backgroundColor: '#ef4444',
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        scales: {
          x: { stacked: true, grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { font: { size: 11 } } },
          y: { stacked: true, grid: { display: false }, ticks: { font: { size: 11, family: 'monospace' } } },
        },
        plugins: {
          tooltip: {
            callbacks: {
              afterBody: (items) => {
                const idx = items[0]?.dataIndex
                if (idx === undefined) return ''
                const [, v] = sorted[idx]
                return `Total: ${v.total} (${((v.total / devices.length) * 100).toFixed(1)}%)`
              },
            },
          },
        },
      }}
    />
  )
}
