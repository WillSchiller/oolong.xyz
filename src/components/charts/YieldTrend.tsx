'use client'

import { useRef, useEffect } from 'react'
import * as d3 from 'd3'

interface YieldPoint {
  label: string
  yieldPct: number
}

interface YieldTrendProps {
  data: YieldPoint[]
  targetYield?: number
}

export function YieldTrend({ data, targetYield }: YieldTrendProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container || data.length === 0) return

    const dpr = window.devicePixelRatio || 1
    const width = container.offsetWidth
    const height = 200
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`

    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)
    ctx.clearRect(0, 0, width, height)

    const margin = { top: 16, right: 16, bottom: 28, left: 44 }
    const w = width - margin.left - margin.right
    const h = height - margin.top - margin.bottom

    const yMin = Math.max(0, Math.min(...data.map(d => d.yieldPct)) - 5)
    const yMax = Math.min(100, Math.max(...data.map(d => d.yieldPct)) + 5)

    const x = d3.scalePoint()
      .domain(data.map((_, i) => String(i)))
      .range([0, w])

    const y = d3.scaleLinear()
      .domain([yMin, yMax])
      .range([h, 0])

    ctx.save()
    ctx.translate(margin.left, margin.top)

    // Grid lines
    const yTicks = y.ticks(4)
    ctx.strokeStyle = 'rgba(0,0,0,0.06)'
    ctx.lineWidth = 1
    yTicks.forEach(t => {
      const yPos = Math.round(y(t)) + 0.5
      ctx.beginPath()
      ctx.moveTo(0, yPos)
      ctx.lineTo(w, yPos)
      ctx.stroke()
    })

    // Y axis labels
    ctx.fillStyle = 'rgba(0,0,0,0.35)'
    ctx.font = `${10 * dpr / dpr}px monospace`
    ctx.textAlign = 'right'
    yTicks.forEach(t => {
      ctx.fillText(`${t.toFixed(0)}%`, -6, y(t) + 4)
    })

    // Target yield line
    if (targetYield !== undefined && targetYield >= yMin && targetYield <= yMax) {
      const ty = y(targetYield)
      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 1.5
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.moveTo(0, ty)
      ctx.lineTo(w, ty)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = '#f59e0b'
      ctx.textAlign = 'left'
      ctx.fillText(`Target ${targetYield}%`, 4, ty - 4)
    }

    // Line
    ctx.strokeStyle = '#34d399'
    ctx.lineWidth = 2
    ctx.lineJoin = 'round'
    ctx.beginPath()
    data.forEach((d, i) => {
      const xPos = x(String(i))!
      const yPos = y(d.yieldPct)
      if (i === 0) ctx.moveTo(xPos, yPos)
      else ctx.lineTo(xPos, yPos)
    })
    ctx.stroke()

    // Dots
    data.forEach((d, i) => {
      const xPos = x(String(i))!
      const yPos = y(d.yieldPct)
      const below = targetYield !== undefined && d.yieldPct < targetYield
      ctx.beginPath()
      ctx.arc(xPos, yPos, 3.5, 0, Math.PI * 2)
      ctx.fillStyle = below ? '#f87171' : '#34d399'
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 1.5
      ctx.stroke()
    })

    // X axis labels — show subset if too many
    ctx.fillStyle = 'rgba(0,0,0,0.35)'
    ctx.textAlign = 'center'
    ctx.font = `${9 * dpr / dpr}px monospace`
    const step = Math.ceil(data.length / 12)
    data.forEach((d, i) => {
      if (i % step !== 0 && i !== data.length - 1) return
      const xPos = x(String(i))!
      const label = d.label.length > 8 ? d.label.slice(-6) : d.label
      ctx.fillText(label, xPos, h + 16)
    })

    ctx.restore()
  }, [data, targetYield])

  if (data.length < 2) return null

  return (
    <div ref={containerRef} className="w-full">
      <canvas ref={canvasRef} className="w-full" />
    </div>
  )
}
