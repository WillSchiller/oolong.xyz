'use client'

import { useRef, useEffect, useState, useMemo } from 'react'
import * as d3 from 'd3'
import type { DeviceRow } from '@/lib/csvparse'

interface WaferMapProps {
  devices: DeviceRow[]
  colorBy: 'pass_fail' | 'hard_bin' | 'soft_bin'
}

const PASS_COLOR = '#34d399'
const FAIL_COLOR = '#f87171'
const BIN_PALETTE = [
  '#34d399', '#f87171', '#60a5fa', '#fbbf24', '#a78bfa',
  '#f472b6', '#2dd4bf', '#fb923c', '#818cf8', '#a3e635',
  '#22d3ee', '#e879f9', '#4ade80', '#f97316', '#c084fc',
]

export function WaferMap({ devices, colorBy }: WaferMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [tooltip, setTooltip] = useState<{ x: number; y: number; device: DeviceRow } | null>(null)

  const validDevices = useMemo(() =>
    devices.filter(d => d.x_coord !== -32768 && d.y_coord !== -32768),
    [devices]
  )

  const layout = useMemo(() => {
    if (validDevices.length === 0) return null

    const xs = validDevices.map(d => d.x_coord)
    const ys = validDevices.map(d => d.y_coord)
    const minX = d3.min(xs)!
    const maxX = d3.max(xs)!
    const minY = d3.min(ys)!
    const maxY = d3.max(ys)!
    const rangeX = maxX - minX || 1
    const rangeY = maxY - minY || 1

    const bins = new Map<number, number>()
    let binIdx = 0
    validDevices.forEach(d => {
      const key = colorBy === 'hard_bin' ? d.hard_bin : colorBy === 'soft_bin' ? d.soft_bin : 0
      if (!bins.has(key)) bins.set(key, binIdx++)
    })

    return { minX, maxX, minY, maxY, rangeX, rangeY, bins }
  }, [validDevices, colorBy])

  // Spatial index for fast tooltip lookup
  const spatialIndex = useMemo(() => {
    const map = new Map<string, DeviceRow>()
    validDevices.forEach(d => map.set(`${d.x_coord},${d.y_coord}`, d))
    return map
  }, [validDevices])

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container || !layout || validDevices.length === 0) return

    const dpr = window.devicePixelRatio || 1
    const size = container.offsetWidth
    canvas.width = size * dpr
    canvas.height = size * dpr
    canvas.style.width = `${size}px`
    canvas.style.height = `${size}px`

    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)

    const margin = 24
    const drawSize = size - margin * 2
    const cx = size / 2
    const cy = size / 2
    const waferRadius = drawSize / 2

    // Uniform scale — fit the larger axis to the wafer, center the smaller
    const maxRange = Math.max(layout.rangeX, layout.rangeY) + 1
    const pixelsPerDie = (waferRadius * 1.84) / maxRange

    const scaleX = d3.scaleLinear()
      .domain([layout.minX - 0.5, layout.maxX + 0.5])
      .range([cx - (layout.rangeX + 1) * pixelsPerDie / 2, cx + (layout.rangeX + 1) * pixelsPerDie / 2])

    const scaleY = d3.scaleLinear()
      .domain([layout.minY - 0.5, layout.maxY + 0.5])
      .range([cy - (layout.rangeY + 1) * pixelsPerDie / 2, cy + (layout.rangeY + 1) * pixelsPerDie / 2])

    const dieSize = Math.max(1.5, pixelsPerDie * 0.88)

    // Clear
    ctx.clearRect(0, 0, size, size)

    // Wafer background
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, waferRadius, 0, Math.PI * 2)
    ctx.fillStyle = '#f8f9fa'
    ctx.fill()
    ctx.restore()

    // Clip to wafer circle
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, waferRadius - 1, 0, Math.PI * 2)
    ctx.clip()

    // Draw dice
    validDevices.forEach(d => {
      const px = scaleX(d.x_coord)
      const py = scaleY(d.y_coord)

      let color: string
      if (colorBy === 'pass_fail') {
        color = d.pass_fail === 'P' ? PASS_COLOR : FAIL_COLOR
      } else {
        const key = colorBy === 'hard_bin' ? d.hard_bin : d.soft_bin
        const idx = layout.bins.get(key) ?? 0
        color = BIN_PALETTE[idx % BIN_PALETTE.length]
      }

      ctx.fillStyle = color
      if (dieSize > 3) {
        ctx.beginPath()
        ctx.roundRect(px - dieSize / 2, py - dieSize / 2, dieSize, dieSize, 1)
        ctx.fill()
      } else {
        ctx.fillRect(px - dieSize / 2, py - dieSize / 2, dieSize, dieSize)
      }
    })

    ctx.restore()

    // Wafer outline
    ctx.beginPath()
    ctx.arc(cx, cy, waferRadius, 0, Math.PI * 2)
    ctx.strokeStyle = '#d1d5db'
    ctx.lineWidth = 1.5
    ctx.stroke()

    // Notch
    const notchW = waferRadius * 0.08
    ctx.beginPath()
    ctx.moveTo(cx - notchW, cy + waferRadius)
    ctx.lineTo(cx, cy + waferRadius - notchW * 0.8)
    ctx.lineTo(cx + notchW, cy + waferRadius)
    ctx.strokeStyle = '#9ca3af'
    ctx.lineWidth = 1.5
    ctx.stroke()

    // Store scale info for tooltip
    canvas.dataset.scaleInfo = JSON.stringify({
      cx, cy, waferRadius, dieSize,
      domainX: [layout.minX - 0.5, layout.maxX + 0.5],
      domainY: [layout.minY - 0.5, layout.maxY + 0.5],
      rangeX: [cx - waferRadius * 0.92, cx + waferRadius * 0.92],
      rangeY: [cy - waferRadius * 0.92, cy + waferRadius * 0.92],
    })
  }, [validDevices, colorBy, layout])

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas || !layout) return

    const rect = canvas.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top

    try {
      const info = JSON.parse(canvas.dataset.scaleInfo || '{}')
      const invX = d3.scaleLinear().domain(info.rangeX).range(info.domainX)
      const invY = d3.scaleLinear().domain(info.rangeY).range(info.domainY)

      const dieX = Math.round(invX(mx))
      const dieY = Math.round(invY(my))

      const device = spatialIndex.get(`${dieX},${dieY}`)
      if (device) {
        setTooltip({ x: e.clientX - rect.left, y: e.clientY - rect.top, device })
      } else {
        setTooltip(null)
      }
    } catch {
      setTooltip(null)
    }
  }

  // Legend
  const legendItems = useMemo(() => {
    if (colorBy === 'pass_fail') {
      const pass = validDevices.filter(d => d.pass_fail === 'P').length
      const fail = validDevices.length - pass
      return [
        { color: PASS_COLOR, label: `Pass (${pass.toLocaleString()})` },
        { color: FAIL_COLOR, label: `Fail (${fail.toLocaleString()})` },
      ]
    }
    const counts = new Map<number, number>()
    validDevices.forEach(d => {
      const key = colorBy === 'hard_bin' ? d.hard_bin : d.soft_bin
      counts.set(key, (counts.get(key) || 0) + 1)
    })
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([bin, count]) => ({
        color: BIN_PALETTE[(layout?.bins.get(bin) ?? 0) % BIN_PALETTE.length],
        label: `Bin ${bin} (${count})`,
      }))
  }, [validDevices, colorBy, layout])

  if (validDevices.length === 0) {
    return <p className="text-sm text-gray-400 text-center py-8">No coordinate data available</p>
  }

  return (
    <div ref={containerRef} className="relative">
      <canvas
        ref={canvasRef}
        className="w-full aspect-square cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
      />

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
        {legendItems.map(item => (
          <div key={item.label} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
            <span className="text-[10px] text-gray-500">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="absolute pointer-events-none z-10 bg-gray-900 text-white text-xs px-3 py-2 rounded-lg shadow-lg"
          style={{ left: tooltip.x + 12, top: tooltip.y - 40 }}
        >
          <div className="font-mono font-semibold">({tooltip.device.x_coord}, {tooltip.device.y_coord})</div>
          <div className="flex gap-3 mt-1 text-gray-300">
            <span>HBin {tooltip.device.hard_bin}</span>
            <span>SBin {tooltip.device.soft_bin}</span>
            <span className={tooltip.device.pass_fail === 'P' ? 'text-emerald-400' : 'text-red-400'}>
              {tooltip.device.pass_fail === 'P' ? 'Pass' : 'Fail'}
            </span>
          </div>
          {tooltip.device.part_id && (
            <div className="text-gray-400 mt-0.5">ID: {tooltip.device.part_id}</div>
          )}
        </div>
      )}
    </div>
  )
}
