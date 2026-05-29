'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { format } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import {
  Thermometer, Droplets, Lightbulb, Waves,
  RefreshCw, Wifi, WifiOff, AlertTriangle, CheckCircle2, Clock,
} from 'lucide-react'
import { MetricCard }      from '@/components/ui/MetricCard'
import { StateBadge }      from '@/components/ui/StateBadge'
import { TelemetryChart }  from '@/components/charts/TelemetryChart'
import type { TelemetryPoint, ChannelFeed, SystemState } from '@/lib/thingspeak'

const POLL_MS = parseInt(process.env.NEXT_PUBLIC_POLL_INTERVAL ?? '15000', 10)

// ── helpers ──────────────────────────────────────────────────────────────────
function tempStatus(v: number): 'ok' | 'warn' | 'critical' {
  if (v >= 22 && v <= 28) return 'ok'
  if (v > 28 && v <= 32)  return 'warn'
  return 'critical'
}
function humStatus(v: number): 'ok' | 'warn' | 'critical' {
  if (v >= 80)         return 'ok'
  if (v >= 70)         return 'warn'
  return 'critical'
}
function waterStatus(raw: number): 'ok' | 'warn' | 'critical' {
  const pct = (raw / 4095) * 100
  if (pct >= 30) return 'ok'
  if (pct >= 15) return 'warn'
  return 'critical'
}
function ldrStatus(raw: number): 'ok' | 'warn' {
  return raw > 2000 ? 'warn' : 'ok'
}
function waterPct(raw: number) { return Math.round((raw / 4095) * 100) }
function ldrPct(raw: number)   { return Math.round((raw / 4095) * 100) }

// ── Event Log ────────────────────────────────────────────────────────────────
interface LogEntry { time: string; msg: string; type: 'info' | 'warn' | 'error' }

function buildLog(feeds: TelemetryPoint[]): LogEntry[] {
  const events: LogEntry[] = []
  for (let i = 1; i < feeds.length; i++) {
    const prev = feeds[i - 1]
    const cur  = feeds[i]
    const t    = format(new Date(cur.created_at), 'HH:mm:ss', { locale: localeId })
    if (cur.state !== prev.state) {
      const labels = ['NORMAL','COOLING','HUMIDIFYING','INTRUSION','FAULT']
      const type   = cur.state === 4 ? 'error' : cur.state >= 3 ? 'warn' : 'info'
      events.push({ time: t, msg: `State berubah: ${labels[prev.state]} → ${labels[cur.state]}`, type })
    }
  }
  return events.slice(-20).reverse()
}

// ── State History Bar ─────────────────────────────────────────────────────────
function StateHistory({ feeds }: { feeds: TelemetryPoint[] }) {
  const colors: Record<number, string> = { 0:'#2d9e2d', 1:'#3b82f6', 2:'#06b6d4', 3:'#f59e0b', 4:'#ef4444' }
  const labels: Record<number, string> = { 0:'Normal', 1:'Cooling', 2:'Humidify', 3:'Intrusion', 4:'Fault' }
  if (!feeds.length) return null
  return (
    <div>
      <div className="flex h-6 rounded-full overflow-hidden w-full gap-0.5">
        {feeds.map((p, i) => (
          <div key={i} title={`${labels[p.state]} — ${format(new Date(p.created_at),'HH:mm')}`}
               className="flex-1 transition-all duration-200 cursor-default"
               style={{ background: colors[p.state] ?? '#2d9e2d', opacity: 0.85 }} />
        ))}
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-[10px] font-mono" style={{ color: 'var(--text-dim)' }}>
          {feeds[0] ? format(new Date(feeds[0].created_at), 'HH:mm') : '—'}
        </span>
        <span className="text-[10px] font-mono" style={{ color: 'var(--text-dim)' }}>
          {feeds.at(-1) ? format(new Date(feeds.at(-1)!.created_at), 'HH:mm') : '—'}
        </span>
      </div>
    </div>
  )
}

// ── Main Component ─────────────────────────────────────────────────────────────
export function DashboardClient({ initial }: { initial: ChannelFeed }) {
  const [feed,      setFeed]      = useState<ChannelFeed>(initial)
  const [loading,   setLoading]   = useState(false)
  const [online,    setOnline]    = useState(true)
  const [lastSync,  setLastSync]  = useState<Date>(new Date())
  const [countdown, setCountdown] = useState(POLL_MS / 1000)
  const timerRef = useRef<ReturnType<typeof setTimeout>>()

  const latest = feed.feeds.at(-1)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res  = await fetch(`/api/telemetry?results=80`)
      if (!res.ok) throw new Error(res.statusText)
      const data: ChannelFeed = await res.json()
      setFeed(data)
      setOnline(true)
      setLastSync(new Date())
      setCountdown(POLL_MS / 1000)
    } catch {
      setOnline(false)
    } finally {
      setLoading(false)
    }
  }, [])

  // Auto-poll
  useEffect(() => {
    timerRef.current = setTimeout(function tick() {
      fetchData().then(() => { timerRef.current = setTimeout(tick, POLL_MS) })
    }, POLL_MS)
    return () => clearTimeout(timerRef.current)
  }, [fetchData])

  // Countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(prev => prev <= 1 ? POLL_MS / 1000 : prev - 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const log = buildLog(feed.feeds)

  if (!latest) return (
    <div className="flex items-center justify-center h-64">
      <p className="font-mono text-sm" style={{ color: 'var(--text-dim)' }}>Menunggu data dari sensor...</p>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* ── Top bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {feed.channel.name || 'Kumbung Monitor'}
          </h1>
          {feed.channel.description && (
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {feed.channel.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Online status */}
          <div className="flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-lg border"
               style={{ borderColor: online ? 'rgba(45,158,45,0.3)' : 'rgba(239,68,68,0.3)',
                        background:  online ? 'rgba(15,39,16,0.6)' : 'rgba(60,10,10,0.6)',
                        color:       online ? '#4dba4d' : '#f87171' }}>
            {online ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            {online ? 'Online' : 'Offline'}
          </div>

          {/* Sync info */}
          <div className="flex items-center gap-1.5 text-xs font-mono" style={{ color: 'var(--text-dim)' }}>
            <Clock className="w-3.5 h-3.5" />
            Refresh dalam {countdown}s
          </div>

          {/* Manual refresh */}
          <button onClick={fetchData} disabled={loading}
                  className="flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-lg border transition-all"
                  style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* ── Fault Alert Banner ── */}
      {latest.state === 4 && (
        <div className="rounded-xl border border-red-700/50 bg-red-900/20 px-5 py-4 flex items-start gap-3 animate-fade-in">
          <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0 animate-pulse" />
          <div>
            <p className="font-mono font-bold text-red-300 text-sm">FAULT — AIR HABIS / DRY-RUNNING TERDETEKSI</p>
            <p className="text-xs text-red-400/80 mt-0.5">
              Humidifier dikunci mati secara otomatis. Segera isi ulang tangki air dan periksa sensor level.
            </p>
          </div>
        </div>
      )}

      {/* ── Intrusion Alert ── */}
      {latest.state === 3 && (
        <div className="rounded-xl border border-amber-700/50 bg-amber-900/20 px-5 py-4 flex items-start gap-3 animate-fade-in">
          <AlertTriangle className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-mono font-bold text-amber-300 text-sm">INTRUSION — PINTU KUMBUNG TERBUKA</p>
            <p className="text-xs text-amber-400/80 mt-0.5">
              Sensor LDR mendeteksi cahaya masuk. Humidifier dimatikan sementara demi keselamatan operator.
            </p>
          </div>
        </div>
      )}

      {/* ── Metric Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={Thermometer}
          label="Suhu Kumbung"
          value={latest.suhu.toFixed(1)}
          unit="°C"
          sub={`Target: 22–28°C`}
          status={tempStatus(latest.suhu)}
          animate
        />
        <MetricCard
          icon={Droplets}
          label="Kelembapan"
          value={latest.kelembapan.toFixed(1)}
          unit="%"
          sub="Target: > 80%"
          status={humStatus(latest.kelembapan)}
          animate
        />
        <MetricCard
          icon={Waves}
          label="Level Air"
          value={`${waterPct(latest.water_level)}`}
          unit="%"
          sub={`ADC: ${latest.water_level}`}
          status={waterStatus(latest.water_level)}
        />
        <MetricCard
          icon={Lightbulb}
          label="Cahaya (LDR)"
          value={`${ldrPct(latest.ldr)}`}
          unit="%"
          sub={latest.ldr > 2000 ? '⚠ Cahaya terdeteksi' : 'Gelap — normal'}
          status={ldrStatus(latest.ldr)}
        />
      </div>

      {/* ── State + Last Entry ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Current State */}
        <div className="card p-5 lg:col-span-1">
          <p className="section-label mb-4">State Sistem</p>
          <div className="flex flex-col gap-4">
            <StateBadge state={latest.state as SystemState} />
            <div className="space-y-1">
              {[
                { s: 0, label: 'Normal' },
                { s: 1, label: 'Cooling' },
                { s: 2, label: 'Humidifying' },
                { s: 3, label: 'Intrusion' },
                { s: 4, label: 'Fault' },
              ].map(({ s, label }) => (
                <div key={s} className="flex items-center gap-2 text-xs font-mono">
                  <div className={`w-2 h-2 rounded-full transition-all ${latest.state === s ? 'animate-pulse-slow' : 'opacity-20'}`}
                       style={{ background: ['#2d9e2d','#3b82f6','#06b6d4','#f59e0b','#ef4444'][s] }} />
                  <span style={{ color: latest.state === s ? 'var(--text-primary)' : 'var(--text-dim)' }}>
                    {label}
                  </span>
                  {latest.state === s && (
                    <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded"
                          style={{ background: 'rgba(45,158,45,0.2)', color: 'var(--accent)' }}>AKTIF</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Last sync info */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <p className="section-label">Pembacaan Terakhir</p>
            <CheckCircle2 className="w-4 h-4 text-forest-500" />
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3">
            {[
              { label: 'Waktu Sensor',  value: format(new Date(latest.created_at), 'dd MMM yyyy, HH:mm:ss', { locale: localeId }) },
              { label: 'Sinkronisasi', value: format(lastSync, 'HH:mm:ss') },
              { label: 'Entry ID',      value: `#${latest.entry_id}` },
              { label: 'Total Data',    value: `${feed.feeds.length} titik` },
              { label: 'Channel ID',   value: feed.channel.id ? `#${feed.channel.id}` : 'Demo' },
              { label: 'Interval',      value: `${POLL_MS / 1000}s polling` },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-[10px] font-mono mb-0.5" style={{ color: 'var(--text-dim)' }}>{label.toUpperCase()}</p>
                <p className="font-mono text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── State History Bar ── */}
      <div className="card p-5">
        <p className="section-label mb-4">Riwayat State (Terakhir {feed.feeds.length} Pembacaan)</p>
        <StateHistory feeds={feed.feeds} />
        <div className="flex flex-wrap gap-3 mt-4">
          {[
            { color: '#2d9e2d', label: 'Normal' },
            { color: '#3b82f6', label: 'Cooling' },
            { color: '#06b6d4', label: 'Humidify' },
            { color: '#f59e0b', label: 'Intrusion' },
            { color: '#ef4444', label: 'Fault' },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1.5 text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
              <div className="w-2.5 h-2.5 rounded-sm" style={{ background: color }} />
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* ── Charts ── */}
      <div className="card p-5">
        <p className="section-label mb-4">Grafik Suhu & Kelembapan</p>
        <TelemetryChart data={feed.feeds} type="climate" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <p className="section-label mb-4">Level Air Tangki</p>
          <TelemetryChart data={feed.feeds} type="water" />
        </div>
        <div className="card p-5">
          <p className="section-label mb-4">Intensitas Cahaya (LDR)</p>
          <TelemetryChart data={feed.feeds} type="ldr" />
        </div>
      </div>

      {/* ── Event Log ── */}
      <div className="card p-5">
        <p className="section-label mb-4">Log Kejadian State</p>
        {log.length === 0 ? (
          <p className="text-xs font-mono" style={{ color: 'var(--text-dim)' }}>
            Tidak ada perubahan state pada data yang dimuat.
          </p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {log.map((entry, i) => (
              <div key={i} className="flex items-start gap-3 text-xs font-mono border-b pb-2"
                   style={{ borderColor: 'var(--border)' }}>
                <span className="flex-shrink-0 pt-0.5" style={{ color: 'var(--text-dim)' }}>{entry.time}</span>
                <span className={entry.type === 'error' ? 'text-red-400' : entry.type === 'warn' ? 'text-amber-400' : 'text-forest-400'}>
                  {entry.type === 'error' ? '●' : entry.type === 'warn' ? '◐' : '○'}
                </span>
                <span style={{ color: 'var(--text-muted)' }}>{entry.msg}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
