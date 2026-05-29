'use client'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { TelemetryPoint } from '@/lib/thingspeak'
import { format } from 'date-fns'
import { id as localeId } from 'date-fns/locale'

interface TelemetryChartProps {
  data:  TelemetryPoint[]
  type:  'climate' | 'water' | 'ldr'
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border p-3 text-xs shadow-xl"
         style={{ background: '#0f2710', borderColor: 'rgba(45,158,45,0.3)' }}>
      <p className="font-mono text-[10px] mb-2" style={{ color: 'var(--text-dim)' }}>{label}</p>
      {payload.map((entry: { color: string; name: string; value: number }, i: number) => (
        <div key={i} className="flex items-center gap-2 mb-0.5">
          <span className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
          <span style={{ color: 'var(--text-muted)' }}>{entry.name}:</span>
          <span className="font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
            {entry.value?.toFixed(1)}
          </span>
        </div>
      ))}
    </div>
  )
}

export function TelemetryChart({ data, type }: TelemetryChartProps) {
  const chartData = data.map(p => ({
    time:        format(new Date(p.created_at), 'HH:mm', { locale: localeId }),
    suhu:        p.suhu,
    kelembapan:  p.kelembapan,
    water_level: Math.round((p.water_level / 4095) * 100),
    ldr:         Math.round((p.ldr / 4095) * 100),
  }))

  const GRID   = 'rgba(45,158,45,0.1)'
  const TICK   = { fill: 'rgba(122,173,122,0.6)', fontSize: 10, fontFamily: 'var(--font-mono)' }

  if (type === 'climate') {
    return (
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="gradSuhu" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"   stopColor="#4dba4d" stopOpacity={0.3} />
              <stop offset="95%"  stopColor="#4dba4d" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradHum" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"   stopColor="#06b6d4" stopOpacity={0.3} />
              <stop offset="95%"  stopColor="#06b6d4" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
          <XAxis dataKey="time" tick={TICK} interval="preserveStartEnd" />
          <YAxis tick={TICK} domain={['auto', 'auto']} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'var(--font-mono)' }} />
          <Area type="monotone" dataKey="suhu"       stroke="#4dba4d" fill="url(#gradSuhu)" name="Suhu (°C)"      strokeWidth={2} dot={false} />
          <Area type="monotone" dataKey="kelembapan" stroke="#06b6d4" fill="url(#gradHum)"  name="Kelembapan (%)" strokeWidth={2} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    )
  }

  if (type === 'water') {
    return (
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="gradWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
          <XAxis dataKey="time" tick={TICK} interval="preserveStartEnd" />
          <YAxis tick={TICK} domain={[0, 100]} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="water_level" stroke="#3b82f6" fill="url(#gradWater)" name="Level Air (%)" strokeWidth={2} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    )
  }

  // LDR
  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="gradLdr" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
        <XAxis dataKey="time" tick={TICK} interval="preserveStartEnd" />
        <YAxis tick={TICK} domain={[0, 100]} />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="ldr" stroke="#f59e0b" fill="url(#gradLdr)" name="Cahaya LDR (%)" strokeWidth={2} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
