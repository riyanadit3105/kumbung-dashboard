import { Navbar }         from '@/components/layout/Navbar'
import { BookOpen, Cpu, GitBranch, Wifi, Terminal, AlertTriangle, Plug } from 'lucide-react'

function Section({ id, icon: Icon, title, children }: {
  id: string; icon: React.ComponentType<{ className?: string }>; title: string; children: React.ReactNode
}) {
  return (
    <section id={id} className="card p-7 scroll-mt-20">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-xl bg-forest-900 flex items-center justify-center"
             style={{ border: '1px solid var(--border)' }}>
          <Icon className="w-4.5 h-4.5 text-forest-400" />
        </div>
        <h2 className="font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{title}</h2>
      </div>
      <div className="space-y-4 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
        {children}
      </div>
    </section>
  )
}

function Code({ children }: { children: string }) {
  return (
    <pre className="rounded-xl border p-4 text-xs font-mono overflow-x-auto"
         style={{ borderColor: 'var(--border)', background: '#071007', color: '#7aad7a' }}>
      <code>{children}</code>
    </pre>
  )
}

function Table({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--border)' }}>
      <table className="w-full text-xs font-mono">
        <thead>
          <tr style={{ background: 'rgba(15,39,16,0.8)' }}>
            {headers.map(h => (
              <th key={h} className="text-left px-4 py-2.5 font-bold uppercase tracking-wider"
                  style={{ color: 'var(--text-dim)', borderBottom: '1px solid var(--border)' }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} style={{ borderBottom: i < rows.length - 1 ? '1px solid var(--border)' : 'none' }}>
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-2.5" style={{ color: j === 0 ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function DocsPage() {
  return (
    <>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-5 h-5 text-forest-500" />
            <span className="section-label">Dokumentasi Teknis</span>
          </div>
          <h1 className="font-display text-4xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
            Sistem Kendali Iklim Mikro<br />Kumbung Jamur Tiram
          </h1>
          <p className="text-base" style={{ color: 'var(--text-muted)' }}>
            Panduan lengkap hardware, firmware Arduino IDE, dan integrasi IoT untuk sistem berbasis ESP32.
          </p>
        </div>

        {/* TOC */}
        <nav className="card p-5 mb-8">
          <p className="section-label mb-3">Daftar Isi</p>
          <ol className="space-y-1.5 text-sm font-mono">
            {[
              ['#bom',      '1. Bill of Materials (B.O.M)'],
              ['#wiring',   '2. Pemetaan Pin & Wiring'],
              ['#fsm',      '3. Arsitektur FSM (5 State)'],
              ['#firmware', '4. Panduan Firmware Arduino IDE'],
              ['#iot',      '5. Setup ThingSpeak IoT'],
              ['#website',  '6. Deploy Website ke Vercel'],
              ['#faq',      '7. Troubleshooting & FAQ'],
            ].map(([href, label]) => (
              <li key={href}>
                <a href={href} className="hover:text-forest-400 transition-colors"
                   style={{ color: 'var(--text-dim)' }}>
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="space-y-6">
          {/* ── BOM ── */}
          <Section id="bom" icon={Cpu} title="Bill of Materials">
            <Table
              headers={['Komponen', 'Spesifikasi', 'Fungsi']}
              rows={[
                ['NodeMCU ESP32',        '30-pin, dual-core, WiFi built-in',         'Mikrokontroler utama + transmitter WiFi'],
                ['Sensor DHT11',         'Digital, 1-wire, 3.3V',                    'Baca suhu & kelembapan'],
                ['LDR + Resistor 10kΩ',  'Photoresistor voltage divider',            'Deteksi cahaya (pintu terbuka)'],
                ['Water Level Sensor',   'Analog, kapasitif/resistif',               'Deteksi level air tangki humidifier'],
                ['Relay 2-Channel 5V',   'ACTIVE LOW, optocoupler isolated',         'Kontrol Mist Maker & Kipas DC'],
                ['Ultrasonic Mist Maker','USB 5V, ≤1A',                              'Humidifier (Relay 1)'],
                ['Kipas DC 5V',          'Exhaust fan, ≤500mA',                      'Pendingin / exhaust (Relay 2)'],
                ['LCD 1602 I2C',         'PCF8574 backpack, addr 0x27 atau 0x3F',    'Tampilkan suhu, hum, state, waktu'],
                ['RTC DS3231',           'I2C, presisi ±2ppm, baterai CR2032',       'Timestamp log data'],
                ['Buzzer 5V Aktif',      'Piezo aktif, 3–5V',                        'Alarm state intrusion & fault'],
                ['Adaptor 5V 2A',        'Minimal 2A untuk stabilitas relay',        'Sumber daya seluruh sistem'],
              ]}
            />
            <div className="rounded-xl border border-amber-700/30 bg-amber-900/10 p-4 flex gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs">
                <strong style={{ color: 'var(--text-primary)' }}>Penting:</strong> Gunakan adaptor eksternal 5V 2A
                untuk menyuplai relay, mist maker, dan kipas. Jangan ambil daya dari pin 3.3V ESP32 untuk beban
                induktif — akan menyebabkan voltage drop dan reset.
              </p>
            </div>
          </Section>

          {/* ── WIRING ── */}
          <Section id="wiring" icon={Plug} title="Pemetaan Pin & Wiring">
            <Table
              headers={['Komponen', 'Pin ESP32', 'Tipe', 'Catatan']}
              rows={[
                ['DHT11 Data',        'GPIO 4',        'Digital Input',    'Pull-up 10kΩ ke 3.3V'],
                ['LDR Analog Out',    'GPIO 34 (ADC1)','Analog Input',     'Voltage divider dengan 10kΩ'],
                ['Water Level ADC',   'GPIO 35 (ADC1)','Analog Input',     'Input only — tidak bisa output'],
                ['Water Level VCC',   'GPIO 19',       'Digital Output',   'Intermittent: HIGH hanya saat baca'],
                ['Relay 1 (Mist)',    'GPIO 25',       'Digital Output',   'ACTIVE LOW — IN1 modul relay'],
                ['Relay 2 (Kipas)',   'GPIO 26',       'Digital Output',   'ACTIVE LOW — IN2 modul relay'],
                ['Buzzer',            'GPIO 27',       'Digital Output',   'ACTIVE HIGH — buzzer aktif 5V'],
                ['LCD SDA',           'GPIO 21',       'I2C SDA',          'Paralel dengan DS3231'],
                ['LCD SCL',           'GPIO 22',       'I2C SCL',          'Paralel dengan DS3231'],
              ]}
            />
            <p className="text-xs mt-3">
              <strong style={{ color: 'var(--text-primary)' }}>ADC Note:</strong> GPIO 34 & 35 adalah
              input-only (ADC1). ADC2 tidak digunakan karena konflik dengan WiFi driver ESP32.
              Semua GND komponen wajib disatukan (Common Ground).
            </p>
          </Section>

          {/* ── FSM ── */}
          <Section id="fsm" icon={GitBranch} title="Arsitektur FSM (Finite State Machine)">
            <Table
              headers={['State', 'ID', 'Kondisi Trigger', 'Output Aktuator']}
              rows={[
                ['NORMAL',    '0', 'Suhu 22–28°C DAN Hum ≥ 80%',           'Semua relay MATI, buzzer MATI'],
                ['COOLING',   '1', 'Suhu > 28°C (Prioritas 3)',             'Kipas ON, Humidifier PAKSA MATI'],
                ['HUMIDIFY',  '2', 'Suhu ≤ 28°C DAN Hum < 80% (Prior. 4)', 'Humidifier duty-cycle 5s ON / 10s OFF'],
                ['INTRUSION', '3', 'LDR raw > 2000 (Prioritas 2)',          'Humidifier MATI, Buzzer intermiten 200/800ms'],
                ['FAULT',     '4', 'Water ADC < 500 (Prioritas 1 — OVERRIDE)', 'Humidifier DIKUNCI MATI, Buzzer KONSTAN, LCD "AIR HABIS"'],
              ]}
            />
            <p className="mt-2">
              Urutan evaluasi prioritas: <code style={{ color: 'var(--accent)' }}>FAULT &gt; INTRUSION &gt; COOLING &gt; HUMIDIFY &gt; NORMAL</code>.
              State dengan prioritas lebih tinggi selalu mengoverride state di bawahnya.
              Kode menggunakan arsitektur <strong style={{ color: 'var(--text-primary)' }}>Non-Blocking</strong> — 
              semua timing menggunakan <code style={{ color: 'var(--accent)' }}>millis()</code>,
              tidak ada <code>delay()</code> dalam loop utama.
            </p>
          </Section>

          {/* ── FIRMWARE ── */}
          <Section id="firmware" icon={Terminal} title="Panduan Firmware Arduino IDE">
            <p>Langkah instalasi dan konfigurasi firmware di Arduino IDE:</p>
            <div className="space-y-4">
              <div>
                <p className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>1. Tambah Board ESP32</p>
                <p>Buka <em>File → Preferences</em>, tambahkan URL berikut ke Additional Board Manager URLs:</p>
                <Code>{`https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json`}</Code>
                <p className="mt-2">Lalu buka <em>Tools → Board → Boards Manager</em>, cari "esp32" dan install.</p>
              </div>
              <div>
                <p className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>2. Install Library</p>
                <p>Buka <em>Tools → Manage Libraries</em> dan install:</p>
                <Table
                  headers={['Library', 'Author', 'Versi']}
                  rows={[
                    ['DHT sensor library',    'Adafruit',        '≥ 1.4.4'],
                    ['Adafruit Unified Sensor','Adafruit',        '≥ 1.1.9'],
                    ['LiquidCrystal I2C',      'Frank de Brabander','≥ 1.1.2'],
                    ['RTClib',                 'Adafruit',        '≥ 2.1.3'],
                  ]}
                />
              </div>
              <div>
                <p className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>3. Konfigurasi Board</p>
                <Table
                  headers={['Setting', 'Nilai']}
                  rows={[
                    ['Board',            'ESP32 Dev Module'],
                    ['Upload Speed',     '921600'],
                    ['CPU Frequency',    '240MHz (WiFi/BT)'],
                    ['Flash Frequency',  '80MHz'],
                    ['Partition Scheme', 'Default 4MB with spiffs'],
                  ]}
                />
              </div>
              <div>
                <p className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>4. Isi Konfigurasi di Kode</p>
                <p>Edit bagian berikut di file <code style={{ color: 'var(--accent)' }}>KumbungJamur_IoT.ino</code>:</p>
                <Code>{`// Kredensial WiFi
const char* WIFI_SSID     = "NAMA_WIFI_ANDA";
const char* WIFI_PASSWORD = "PASSWORD_WIFI_ANDA";

// ThingSpeak Write API Key
const char* THINGSPEAK_API_KEY = "XXXXXXXXXXXXXX";`}</Code>
              </div>
            </div>
          </Section>

          {/* ── IOT ── */}
          <Section id="iot" icon={Wifi} title="Setup ThingSpeak IoT">
            <div className="space-y-4">
              <ol className="space-y-3 list-decimal list-inside">
                {[
                  'Daftar akun gratis di https://thingspeak.mathworks.com',
                  'Buat channel baru: Channels → New Channel',
                  'Isi nama channel (mis: "Kumbung Jamur Saya")',
                  'Aktifkan 5 field: Field 1–5',
                  'Klik Save Channel',
                  'Salin Write API Key dari tab API Keys',
                  'Tempel Write API Key ke kode firmware',
                  'Catat Channel ID (angka di URL) untuk website',
                ].map((step, i) => (
                  <li key={i} className="pl-1">{step}</li>
                ))}
              </ol>

              <Table
                headers={['Field ThingSpeak', 'Label', 'Satuan', 'Deskripsi']}
                rows={[
                  ['field1', 'Suhu',        '°C',      'Pembacaan DHT11'],
                  ['field2', 'Kelembapan',  '%',       'Pembacaan DHT11'],
                  ['field3', 'LDR',         'ADC raw', 'Intensitas cahaya 0–4095'],
                  ['field4', 'Level Air',   'ADC raw', 'Level air tangki 0–4095'],
                  ['field5', 'State',       '0–4',     '0=Normal 1=Cooling 2=Humidify 3=Intrusion 4=Fault'],
                ]}
              />
            </div>
          </Section>

          {/* ── VERCEL ── */}
          <Section id="website" icon={Wifi} title="Deploy Website ke Vercel">
            <div className="space-y-4">
              <div>
                <p className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>1. Push ke GitHub</p>
                <Code>{`git init
git add .
git commit -m "feat: kumbung monitor dashboard"
git remote add origin https://github.com/username/kumbung-dashboard.git
git push -u origin main`}</Code>
              </div>
              <div>
                <p className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>2. Import di Vercel</p>
                <p>Buka vercel.com → Add New Project → Import repository dari GitHub. Framework akan terdeteksi otomatis sebagai Next.js.</p>
              </div>
              <div>
                <p className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>3. Environment Variables</p>
                <p>Di Vercel dashboard → Settings → Environment Variables, tambahkan:</p>
                <Table
                  headers={['Key', 'Value', 'Scope']}
                  rows={[
                    ['NEXT_PUBLIC_THINGSPEAK_CHANNEL_ID', 'ID angka channel ThingSpeak',  'Production, Preview'],
                    ['THINGSPEAK_READ_API_KEY',           'Read API Key dari ThingSpeak', 'Production, Preview'],
                    ['NEXT_PUBLIC_POLL_INTERVAL',         '15000',                         'Production, Preview'],
                  ]}
                />
              </div>
              <div>
                <p className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>4. Deploy</p>
                <p>Klik Deploy. Setiap push ke branch <code style={{ color: 'var(--accent)' }}>main</code> akan otomatis trigger re-deploy.</p>
              </div>
            </div>
          </Section>

          {/* ── FAQ ── */}
          <Section id="faq" icon={AlertTriangle} title="Troubleshooting & FAQ">
            <div className="space-y-5">
              {[
                {
                  q: 'DHT11 selalu return NaN / gagal baca',
                  a: 'Tambah resistor pull-up 10kΩ antara data pin dan 3.3V. Pastikan delay minimal 2 detik antar pembacaan. DHT11 sensitif terhadap interferensi elektromagnetik dari relay.',
                },
                {
                  q: 'LCD tidak menampilkan teks, hanya garis hitam',
                  a: 'Putar potensiometer di bagian belakang modul I2C untuk mengatur kontras. Coba alamat 0x3F jika 0x27 tidak bekerja (scan I2C dengan contoh Wire/Scanner).',
                },
                {
                  q: 'WiFi terus connect/disconnect (disconnect loop)',
                  a: 'Periksa kualitas sinyal. Pastikan adaptor 5V cukup kuat — relay switching menyebabkan voltage spike yang bisa trigger brownout. Tambah kapasitor 100µF pada jalur power.',
                },
                {
                  q: 'Data ThingSpeak tidak terupdate',
                  a: 'ThingSpeak free plan memiliki rate limit: minimal 15 detik per update per channel. Periksa Write API Key sudah benar. Gunakan Serial Monitor untuk debug respons HTTP.',
                },
                {
                  q: 'Water Level Sensor cepat korosi',
                  a: 'Sistem sudah mengimplementasikan Intermittent Power — sensor hanya dialiri arus 500ms setiap 10 detik. Pastikan GPIO 19 benar-benar mengontrol VCC sensor.',
                },
                {
                  q: 'Dashboard menampilkan data Demo, bukan data nyata',
                  a: 'Isi environment variable NEXT_PUBLIC_THINGSPEAK_CHANNEL_ID dan THINGSPEAK_READ_API_KEY di Vercel (Settings → Environment Variables), lalu redeploy.',
                },
              ].map(({ q, a }, i) => (
                <div key={i} className="border-l-2 pl-4" style={{ borderColor: 'var(--border)' }}>
                  <p className="font-semibold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>Q: {q}</p>
                  <p className="text-sm">{a}</p>
                </div>
              ))}
            </div>
          </Section>
        </div>
      </div>
    </>
  )
}
