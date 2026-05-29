import Link from 'next/link'
import { Sprout, Activity, Shield, Wifi, ChevronRight, Thermometer, Droplets, Zap } from 'lucide-react'

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="orb w-[600px] h-[600px] bg-forest-800/30 top-[-200px] left-[-200px]" />
        <div className="orb w-[400px] h-[400px] bg-forest-700/20 bottom-[-100px] right-[-100px]" />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, rgba(45,158,45,0.08) 0%, transparent 60%),
                              radial-gradient(circle at 80% 20%, rgba(45,158,45,0.06) 0%, transparent 50%)`,
          }}
        />
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(var(--border) 1px, transparent 1px),
                              linear-gradient(90deg, var(--border) 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-forest-700 flex items-center justify-center">
            <Sprout className="w-4 h-4 text-forest-300" />
          </div>
          <span className="font-mono font-bold text-sm text-forest-300 tracking-wider">KUMBUNG<span className="text-forest-500">_</span>MONITOR</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/docs"    className="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">Dokumentasi</Link>
          <Link href="/dashboard" className="btn-primary flex items-center gap-1.5">
            Dashboard <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-8 pt-24 pb-32">
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono mb-8"
               style={{ borderColor: 'var(--border)', color: 'var(--text-muted)', background: 'rgba(15,39,16,0.6)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-forest-400 animate-pulse-slow" />
            ESP32 · ThingSpeak · Real-time Monitoring
          </div>

          <h1 className="font-display text-6xl md:text-7xl font-bold leading-tight mb-6"
              style={{ color: 'var(--text-primary)' }}>
            Pantau Kumbung<br />
            <span className="text-glow" style={{ color: 'var(--accent)' }}>Jamur Tiram</span><br />
            Dari Mana Saja
          </h1>

          <p className="text-lg max-w-2xl mb-12 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Dashboard IoT real-time berbasis ESP32. Kendalikan suhu 22–28°C, kelembapan &gt;80%,
            dan lindungi investasi budidaya Anda dengan sistem fail-safe otomatis.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link href="/dashboard" className="btn-primary text-base px-7 py-3.5 flex items-center gap-2">
              Buka Dashboard
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link href="/docs" className="flex items-center gap-2 text-sm px-7 py-3.5 rounded-xl border transition-all duration-200 hover:border-[var(--border-hover)]"
                  style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
              Lihat Dokumentasi
            </Link>
          </div>
        </div>

        {/* Floating metric cards */}
        <div className="absolute right-8 top-24 hidden lg:flex flex-col gap-4 w-64">
          {[
            { icon: Thermometer, label: 'Suhu Saat Ini',    value: '24.3°C', status: 'Normal', color: 'text-forest-400' },
            { icon: Droplets,    label: 'Kelembapan',        value: '84.1%',  status: 'Optimal', color: 'text-cyan-400' },
            { icon: Activity,    label: 'State Sistem',      value: 'NORMAL', status: 'All Clear', color: 'text-forest-400' },
          ].map((m, i) => (
            <div key={i} className="card p-4 animate-fade-up" style={{ animationDelay: `${i * 0.15}s`, opacity: 0 }}>
              <div className="flex items-center gap-2 mb-2">
                <m.icon className={`w-3.5 h-3.5 ${m.color}`} />
                <span className="section-label">{m.label}</span>
              </div>
              <div className="font-mono text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{m.value}</div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-dim)' }}>{m.status}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Divider */}
      <div className="divider max-w-7xl mx-auto" />

      {/* Features */}
      <section className="relative z-10 max-w-7xl mx-auto px-8 py-24">
        <div className="text-center mb-16">
          <p className="section-label mb-3">Fitur Sistem</p>
          <h2 className="font-display text-4xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Kontrol Penuh, Tanpa Batas Jarak
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Activity,
              title: 'State Machine 5 Mode',
              desc:  'FSM otomatis mengelola kondisi Normal, Cooling, Humidifying, Intrusion, dan Fault dengan logika prioritas.',
            },
            {
              icon: Shield,
              title: 'Fail-Safe Anti Dry-Running',
              desc:  'Sensor level air menonaktifkan humidifier secara paksa saat tangki kosong. Buzzer & LCD alarm aktif.',
            },
            {
              icon: Wifi,
              title: 'Logging Cloud Real-Time',
              desc:  'Data suhu, kelembapan, LDR, dan level air dikirim ke ThingSpeak setiap 15 detik dengan timestamp RTC.',
            },
            {
              icon: Thermometer,
              title: 'Grafik Historis',
              desc:  'Visualisasi tren suhu dan kelembapan hingga 200 titik data terakhir untuk analisis pola pertumbuhan.',
            },
            {
              icon: Droplets,
              title: 'Duty-Cycle Humidifier',
              desc:  'Algoritma ON/OFF otomatis mencegah overshoot kelembapan — nyala 5 detik, mati 10 detik.',
            },
            {
              icon: Zap,
              title: 'Alert & Notifikasi',
              desc:  'Status warna real-time untuk setiap kondisi anomali: cooling, fault, intrusion pintu kumbung.',
            },
          ].map((f, i) => (
            <div key={i} className="card p-6 group">
              <div className="w-10 h-10 rounded-xl bg-forest-900 flex items-center justify-center mb-4 group-hover:bg-forest-800 transition-colors"
                   style={{ border: '1px solid var(--border)' }}>
                <f.icon className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              </div>
              <h3 className="font-semibold text-base mb-2" style={{ color: 'var(--text-primary)' }}>{f.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t py-8 px-8 max-w-7xl mx-auto"
              style={{ borderColor: 'var(--border)' }}>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sprout className="w-4 h-4" style={{ color: 'var(--text-dim)' }} />
            <span className="font-mono text-xs" style={{ color: 'var(--text-dim)' }}>
              KUMBUNG_MONITOR · ESP32 IoT System
            </span>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-dim)' }}>
            Target spesimen: Oyster Mushroom (Pleurotus ostreatus) · Suhu 22–28°C · RH &gt;80%
          </p>
        </div>
      </footer>
    </main>
  )
}
