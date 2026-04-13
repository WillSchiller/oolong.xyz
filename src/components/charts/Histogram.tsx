'use client'

import { useRef, useEffect, useMemo } from 'react'
import * as d3 from 'd3'
import type { DeviceRow } from '@/lib/csvparse'

interface HistogramProps {
  datasets: { label: string; devices: DeviceRow[] }[]
  testName: string
  loLimit?: number
  hiLimit?: number
  unit?: string
}

const COLORS = ['#34d399', '#60a5fa', '#a78bfa', '#fb923c']
const FAIL_COLOR = '#f87171'

export function Histogram({ datasets, testName, loLimit, hiLimit, unit }: HistogramProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const dsValues = useMemo(() =>
    datasets.map(ds => ({
      label: ds.label,
      values: ds.devices.map(d => d.tests[testName]).filter((v): v is number => v !== null && !isNaN(v)),
    })),
    [datasets, testName]
  )

  const allValues = useMemo(() => dsValues.flatMap(ds => ds.values), [dsValues])

  const stats = useMemo(() =>
    dsValues.map(ds => {
      const n = ds.values.length
      if (n === 0) return { label: ds.label, n: 0, mean: 0, std: 0 }
      const mean = d3.mean(ds.values)!
      const std = d3.deviation(ds.values) || 0
      return { label: ds.label, n, mean, std }
    }),
    [dsValues]
  )

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container || allValues.length === 0) return

    const dpr = window.devicePixelRatio || 1
    const width = container.offsetWidth
    const height = 260
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`

    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)
    ctx.clearRect(0, 0, width, height)

    const margin = { top: 12, right: 16, bottom: 32, left: 48 }
    const w = width - margin.left - margin.right
    const h = height - margin.top - margin.bottom

    const extent = d3.extent(allValues) as [number, number]
    const binCount = 30

    const xScale = d3.scaleLinear().domain(extent).range([0, w]).nice()
    const thresholds = d3.range(binCount + 1).map(i => xScale.domain()[0] + (i / binCount) * (xScale.domain()[1] - xScale.domain()[0]))

    const allBinned = dsValues.map(ds =>
      d3.bin().domain(xScale.domain() as [number, number]).thresholds(thresholds)(ds.values)
    )

    const maxCount = d3.max(allBinned.flat(), b => b.length) || 1
    const yScale = d3.scaleLinear().domain([0, maxCount]).range([h, 0]).nice()

    ctx.save()
    ctx.translate(margin.left, margin.top)

    // Grid
    const yTicks = yScale.ticks(5)
    ctx.strokeStyle = 'rgba(0,0,0,0.06)'
    ctx.lineWidth = 1
    yTicks.forEach(t => {
      const yPos = Math.round(yScale(t)) + 0.5
      ctx.beginPath()
      ctx.moveTo(0, yPos)
      ctx.lineTo(w, yPos)
      ctx.stroke()
    })

    // Limit lines
    if (loLimit !== undefined) {
      const lx = xScale(loLimit)
      if (lx >= 0 && lx <= w) {
        ctx.strokeStyle = FAIL_COLOR
        ctx.lineWidth = 1.5
        ctx.setLineDash([4, 3])
        ctx.beginPath()
        ctx.moveTo(lx, 0)
        ctx.lineTo(lx, h)
        ctx.stroke()
        ctx.setLineDash([])
        ctx.fillStyle = FAIL_COLOR
        ctx.font = '9px system-ui'
        ctx.textAlign = 'center'
        ctx.fillText('LSL', lx, -3)
      }
    }
    if (hiLimit !== undefined) {
      const hx = xScale(hiLimit)
      if (hx >= 0 && hx <= w) {
        ctx.strokeStyle = FAIL_COLOR
        ctx.lineWidth = 1.5
        ctx.setLineDash([4, 3])
        ctx.beginPath()
        ctx.moveTo(hx, 0)
        ctx.lineTo(hx, h)
        ctx.stroke()
        ctx.setLineDash([])
        ctx.fillStyle = FAIL_COLOR
        ctx.font = '9px system-ui'
        ctx.textAlign = 'center'
        ctx.fillText('USL', hx, -3)
      }
    }

    // Bars
    const isMulti = datasets.length > 1
    const barGroupWidth = allBinned[0]?.[0] ? xScale(allBinned[0][0].x1!) - xScale(allBinned[0][0].x0!) : w / binCount
    const barWidth = isMulti ? (barGroupWidth * 0.85) / datasets.length : barGroupWidth * 0.85
    const barGap = isMulti ? barGroupWidth * 0.15 / (datasets.length + 1) : 0

    allBinned.forEach((bins, dsIdx) => {
      const baseColor = isMulti ? COLORS[dsIdx % COLORS.length] : COLORS[0]

      bins.forEach(bin => {
        if (bin.length === 0) return
        const bx = xScale(bin.x0!)
        const barX = isMulti ? bx + barGap + dsIdx * (barWidth + barGap) : bx + (barGroupWidth - barWidth) / 2
        const barY = yScale(bin.length)
        const barH = h - barY

        // Color: red if outside limits (single dataset only)
        let color = baseColor
        if (!isMulti) {
          const mid = ((bin.x0 || 0) + (bin.x1 || 0)) / 2
          if ((loLimit !== undefined && mid < loLimit) || (hiLimit !== undefined && mid > hiLimit)) {
            color = FAIL_COLOR
          }
        }

        ctx.fillStyle = color
        ctx.globalAlpha = isMulti ? 0.7 : 0.85
        ctx.beginPath()
        const r = Math.min(2, barWidth / 4)
        ctx.roundRect(barX, barY, barWidth, barH, [r, r, 0, 0])
        ctx.fill()
        ctx.globalAlpha = 1
      })
    })

    // Y axis
    ctx.fillStyle = '#9ca3af'
    ctx.font = '10px system-ui'
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    yTicks.forEach(t => ctx.fillText(String(t), -8, yScale(t)))

    // X axis
    const xTicks = xScale.ticks(6)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    xTicks.forEach(t => ctx.fillText(t.toPrecision(3), xScale(t), h + 8))

    // Axis lines
    ctx.strokeStyle = '#e5e7eb'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, h)
    ctx.lineTo(w, h)
    ctx.stroke()

    ctx.restore()
  }, [dsValues, allValues, loLimit, hiLimit, datasets.length])

  if (allValues.length === 0) return <p className="text-sm text-gray-400 text-center py-8">No data for this test</p>

  return (
    <div ref={containerRef}>
      <canvas ref={canvasRef} />
      <div className="mt-3 space-y-1">
        {stats.map((s, i) => (
          <div key={s.label} className="flex items-center gap-3 text-[11px] text-gray-500 font-mono">
            {datasets.length > 1 && (
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-gray-600 w-20 truncate">{s.label}</span>
              </div>
            )}
            <span>n={s.n.toLocaleString()}</span>
            <span>mean={s.mean.toPrecision(4)}</span>
            <span>std={s.std.toPrecision(3)}</span>
          </div>
        ))}
        <div className="flex gap-3 text-[11px] text-gray-400 font-mono">
          {loLimit !== undefined && <span>LSL={loLimit}</span>}
          {hiLimit !== undefined && <span>USL={hiLimit}</span>}
          {unit && <span>{unit}</span>}
        </div>
      </div>
    </div>
  )
}
