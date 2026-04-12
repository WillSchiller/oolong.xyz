'use client'

import { useRef, useEffect, useState } from 'react'
import type { DeviceRow } from '@/lib/csvparse'

interface WaferMapProps {
  devices: DeviceRow[]
  colorBy: 'pass_fail' | 'hard_bin' | 'soft_bin'
}

const BIN_COLORS = [
  '#22c55e', '#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6',
  '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16',
  '#06b6d4', '#e11d48', '#a855f7', '#10b981', '#d946ef',
]

export function WaferMap({ devices, colorBy }: WaferMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [tooltip, setTooltip] = useState<{ x: number; y: number; text: string } | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || devices.length === 0) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const size = canvas.offsetWidth
    canvas.width = size * dpr
    canvas.height = size * dpr
    ctx.scale(dpr, dpr)

    const xs = devices.map(d => d.x_coord).filter(x => x !== -32768)
    const ys = devices.map(d => d.y_coord).filter(y => y !== -32768)
    if (xs.length === 0 || ys.length === 0) return

    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)
    const rangeX = maxX - minX || 1
    const rangeY = maxY - minY || 1
    const range = Math.max(rangeX, rangeY)

    const pad = 20
    const drawSize = size - pad * 2
    const dieSize = Math.max(2, Math.min(12, drawSize / (range + 1)))
    const cx = size / 2
    const cy = size / 2
    const radius = drawSize / 2

    // Wafer outline
    ctx.clearRect(0, 0, size, size)
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.strokeStyle = '#e5e7eb'
    ctx.lineWidth = 1
    ctx.stroke()

    // Flat (notch)
    ctx.beginPath()
    ctx.moveTo(cx - radius * 0.15, cy + radius)
    ctx.lineTo(cx + radius * 0.15, cy + radius)
    ctx.strokeStyle = '#d1d5db'
    ctx.lineWidth = 2
    ctx.stroke()

    // Get unique bins for color mapping
    const bins = new Set<number>()
    devices.forEach(d => bins.add(colorBy === 'hard_bin' ? d.hard_bin : colorBy === 'soft_bin' ? d.soft_bin : 0))
    const binList = [...bins].sort((a, b) => a - b)
    const binColorMap = new Map<number, string>()
    binList.forEach((b, i) => binColorMap.set(b, BIN_COLORS[i % BIN_COLORS.length]))

    // Draw dice
    const centerX = (minX + maxX) / 2
    const centerY = (minY + maxY) / 2

    devices.forEach(d => {
      if (d.x_coord === -32768 || d.y_coord === -32768) return
      const px = cx + ((d.x_coord - centerX) / (range / 2)) * (radius - dieSize)
      const py = cy + ((d.y_coord - centerY) / (range / 2)) * (radius - dieSize)

      let color: string
      if (colorBy === 'pass_fail') {
        color = d.pass_fail === 'P' ? '#22c55e' : '#ef4444'
      } else {
        const bin = colorBy === 'hard_bin' ? d.hard_bin : d.soft_bin
        color = binColorMap.get(bin) || '#9ca3af'
      }

      ctx.fillStyle = color
      ctx.fillRect(px - dieSize / 2, py - dieSize / 2, dieSize, dieSize)
    })
  }, [devices, colorBy])

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas || devices.length === 0) return
    const rect = canvas.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top

    const size = canvas.offsetWidth
    const xs = devices.map(d => d.x_coord).filter(x => x !== -32768)
    const ys = devices.map(d => d.y_coord).filter(y => y !== -32768)
    if (xs.length === 0) return

    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)
    const range = Math.max(maxX - minX, maxY - minY) || 1
    const centerX = (minX + maxX) / 2
    const centerY = (minY + maxY) / 2
    const pad = 20
    const radius = (size - pad * 2) / 2
    const dieSize = Math.max(2, Math.min(12, (size - pad * 2) / (range + 1)))
    const cx = size / 2
    const cy = size / 2

    for (const d of devices) {
      if (d.x_coord === -32768 || d.y_coord === -32768) continue
      const px = cx + ((d.x_coord - centerX) / (range / 2)) * (radius - dieSize)
      const py = cy + ((d.y_coord - centerY) / (range / 2)) * (radius - dieSize)
      if (Math.abs(mx - px) < dieSize && Math.abs(my - py) < dieSize) {
        setTooltip({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          text: `(${d.x_coord}, ${d.y_coord}) Bin ${d.hard_bin} ${d.pass_fail === 'P' ? 'Pass' : 'Fail'}`,
        })
        return
      }
    }
    setTooltip(null)
  }

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        className="w-full aspect-square"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
      />
      {tooltip && (
        <div
          className="absolute pointer-events-none bg-black text-white text-xs px-2 py-1 rounded"
          style={{ left: tooltip.x + 10, top: tooltip.y - 30 }}
        >
          {tooltip.text}
        </div>
      )}
    </div>
  )
}
