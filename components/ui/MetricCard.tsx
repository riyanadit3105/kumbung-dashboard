'use client'
import { LucideIcon } from 'lucide-react'
import { clsx } from 'clsx'

interface MetricCardProps {
  icon:     LucideIcon
  label:    string
  value:    string
  unit?:    string
  sub?:     string
  status?:  'ok' | 'warn' | 'critical' | 'info'
  animate?: boolean
}

const statusRing: Record<string, string> = {
  ok:       'shadow-[0_0_16px_rgba(45,158,45,0.25)]',
  warn:     'shadow-[0_0_16px_rgba(245,158,11,0.25)]',
  critical: 'shadow-[0_0_16px_rgba(239,68,68,0.3)]',
  info:     'shadow-[0_0_16px_rgba(6,182,212,0.25)]',
}

const iconColor: Record<string, string> = {
  ok:       'text-forest-400',
  warn:     'text-amber-400',
  critical: 'text-red-400',
  info:     'text-cyan-400',
}

export function MetricCard({ icon: Icon, label, value, unit, sub, status = 'ok', animate }: MetricCardProps) {
  return (
    <div className={clsx('card p-5 flex flex-col gap-3', statusRing[status])}>
      <div className="flex items-center justify-between">
        <span className="section-label">{label}</span>
        <Icon className={clsx('w-4 h-4', iconColor[status])} />
      </div>
      <div className="flex items-end gap-1.5">
        <span className={clsx('metric-value', animate && 'animate-breathe')}>{value}</span>
        {unit && (
          <span className="text-lg font-mono pb-0.5" style={{ color: 'var(--text-dim)' }}>{unit}</span>
        )}
      </div>
      {sub && (
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{sub}</p>
      )}
    </div>
  )
}
