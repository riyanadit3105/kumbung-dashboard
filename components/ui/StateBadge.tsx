'use client'
import { SystemState, STATE_LABELS, STATE_BG } from '@/lib/thingspeak'

export function StateBadge({ state }: { state: SystemState }) {
  const label = STATE_LABELS[state] ?? 'Unknown'
  const cls   = STATE_BG[state]    ?? 'bg-gray-900/20 text-gray-300 border-gray-700/30'

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-bold border ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-slow" />
      {label.toUpperCase()}
    </span>
  )
}
