'use client'

import { useRef, useEffect, useMemo } from 'react'
import * as d3 from 'd3'
import type { DeviceRow } from '@/lib/csvparse'

interface BinParetoProps {
  devices: DeviceRow[]
  binType: 'hard_bin' | 'soft_bin'
}

const PASS_COLOR = '#34d399'
const FAIL_COLOR = '#f87171'

export function BinPareto({ devices, binType }: BinParetoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const data = useMemo(() => {
    const counts = new Map<number, { total: number; pass: number; fail: number }>()
    devices.forEach(d => {
      const bin = binType === 'hard_bin' ? d.hard_bin : d.soft_bin
      const entry = counts.get(bin) || { total: 0, pass: 0, fail: 0 }
      entry.total++
      if (d.pass_fail === 'P') entry.pass++
      else entry.fail++
      counts.set(bin, entry)
    })
    return [...counts.entries()]
      .sort((a, b) => b[1].total - a[1].total)
      .slice(0, 12)
      .map(([bin, v]) => ({ bin, ...v, pct: (v.total / devices.length) * 100 }))
  }, [devices, binType])

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container || data.length === 0) return

    const dpr = window.devicePixelRatio || 1
    const width = container.offsetWidth
    const height = 280
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`

    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)
    ctx.clearRect(0, 0, width, height)

    const margin = { top: 12, right: 16, bottom: 28, left: 56 }
    const w = width - margin.left - margin.right
    const h = height - margin.top - margin.bottom

    const y = d3.scaleBand()
      .domain(data.map(d => `Bin ${d.bin}`))
      .range([0, h])
      .padding(0.3)

    const x = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.total) || 1])
      .range([0, w])

    ctx.save()
    ctx.translate(margin.left, margin.top)

    // Grid lines
    const ticks = x.ticks(5)
    ctx.strokeStyle = 'rgba(0,0,0,0.06)'
    ctx.lineWidth = 1
    ticks.forEach(t => {
      const xPos = Math.round(x(t)) + 0.5
      ctx.beginPath()
      ctx.moveTo(xPos, 0)
      ctx.lineTo(xPos, h)
      ctx.stroke()
    })

    // Bars
    const barH = y.bandwidth()
    const radius = Math.min(4, barH / 3)

    data.forEach(d => {
      const yPos = y(`Bin ${d.bin}`)!
      const passW = x(d.pass)
      const failW = x(d.fail)

      // Pass bar
      if (passW > 0) {
        ctx.fillStyle = PASS_COLOR
        ctx.beginPath()
        if (failW > 0) {
          ctx.rect(0, yPos, passW, barH)
        } else {
          ctx.roundRect(0, yPos, passW, barH, [radius, radius, radius, radius])
        }
        ctx.fill()
      }

      // Fail bar
      if (failW > 0) {
        ctx.fillStyle = FAIL_COLOR
        ctx.beginPath()
        ctx.roundRect(passW, yPos, failW, barH, [0, radius, radius, 0])
        ctx.fill()
      }

      // Percentage label
      ctx.fillStyle = '#9ca3af'
      ctx.font = '10px system-ui'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      const totalW = x(d.total)
      if (totalW + 40 < w) {
        ctx.fillText(`${d.pct.toFixed(1)}%`, totalW + 6, yPos + barH / 2)
      }
    })

    // Y axis labels
    ctx.fillStyle = '#6b7280'
    ctx.font = '11px ui-monospace, monospace'
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    data.forEach(d => {
      const yPos = y(`Bin ${d.bin}`)! + barH / 2
      ctx.fillText(`Bin ${d.bin}`, -8, yPos)
    })

    // X axis labels
    ctx.fillStyle = '#9ca3af'
    ctx.font = '10px system-ui'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ticks.forEach(t => {
      ctx.fillText(t.toLocaleString(), x(t), h + 8)
    })

    ctx.restore()
  }, [data])

  if (data.length === 0) return <p className="text-sm text-gray-400 text-center py-8">No bin data</p>

  return (
    <div ref={containerRef}>
      <canvas ref={canvasRef} />
      <div className="flex items-center gap-4 mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: PASS_COLOR }} />
          <span className="text-[10px] text-gray-500">Pass</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: FAIL_COLOR }} />
          <span className="text-[10px] text-gray-500">Fail</span>
        </div>
        <span className="text-[10px] text-gray-400 ml-auto">{devices.length.toLocaleString()} devices</span>
      </div>
    </div>
  )
}
