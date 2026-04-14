'use client'

import { AlertTriangle, AlertCircle, Info } from 'lucide-react'
import type { Alert } from '@/lib/rules'

interface AlertPanelProps {
  alerts: Alert[]
}

const icons = {
  critical: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}

const colors = {
  critical: { bg: 'bg-red-50', border: 'border-red-200', icon: 'text-red-500', text: 'text-red-900', detail: 'text-red-700' },
  warning: { bg: 'bg-amber-50', border: 'border-amber-200', icon: 'text-amber-500', text: 'text-amber-900', detail: 'text-amber-700' },
  info: { bg: 'bg-blue-50', border: 'border-blue-200', icon: 'text-blue-500', text: 'text-blue-900', detail: 'text-blue-700' },
}

export function AlertPanel({ alerts }: AlertPanelProps) {
  if (alerts.length === 0) {
    return (
      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full" />
          <span className="text-sm font-medium text-emerald-900">All checks passed</span>
        </div>
        <p className="text-xs text-emerald-700 mt-1 ml-4">No anomalies detected in this dataset.</p>
      </div>
    )
  }

  const critical = alerts.filter(a => a.severity === 'critical').length
  const warning = alerts.filter(a => a.severity === 'warning').length

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <h3 className="text-sm font-semibold text-black">Alerts</h3>
        {critical > 0 && <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-semibold rounded-full">{critical} critical</span>}
        {warning > 0 && <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-semibold rounded-full">{warning} warning</span>}
      </div>
      <div className="space-y-2">
        {alerts.map((alert, i) => {
          const Icon = icons[alert.severity]
          const c = colors[alert.severity]
          return (
            <div key={i} className={`p-3 ${c.bg} border ${c.border} rounded-lg`}>
              <div className="flex items-start gap-2">
                <Icon className={`w-4 h-4 ${c.icon} mt-0.5 shrink-0`} />
                <div className="min-w-0">
                  <p className={`text-sm font-medium ${c.text}`}>{alert.title}</p>
                  <p className={`text-xs ${c.detail} mt-0.5`}>{alert.detail}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
