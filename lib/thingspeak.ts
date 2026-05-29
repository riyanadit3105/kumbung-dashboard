// ============================================================
// lib/thingspeak.ts
// ThingSpeak REST API client
// Docs: https://www.mathworks.com/help/thingspeak/rest-api.html
// ============================================================

export type SystemState = 0 | 1 | 2 | 3 | 4

export interface TelemetryPoint {
  created_at: string   // ISO 8601 timestamp dari ThingSpeak
  entry_id:   number
  suhu:        number  // field1 — °C
  kelembapan:  number  // field2 — %
  ldr:         number  // field3 — ADC raw 0-4095
  water_level: number  // field4 — ADC raw 0-4095
  state:       SystemState // field5
}

export interface ChannelFeed {
  channel: {
    id:          number
    name:        string
    description: string
    created_at:  string
    updated_at:  string
    last_entry_id: number
  }
  feeds: TelemetryPoint[]
}

// State label mapping
export const STATE_LABELS: Record<SystemState, string> = {
  0: 'Normal',
  1: 'Cooling',
  2: 'Humidifying',
  3: 'Intrusion',
  4: 'Fault — Air Habis',
}

export const STATE_COLORS: Record<SystemState, string> = {
  0: '#2d9e2d',  // forest green
  1: '#3b82f6',  // blue
  2: '#06b6d4',  // cyan
  3: '#f59e0b',  // amber
  4: '#ef4444',  // red
}

export const STATE_BG: Record<SystemState, string> = {
  0: 'bg-forest-700/20 text-forest-300 border-forest-600/30',
  1: 'bg-blue-900/20 text-blue-300 border-blue-700/30',
  2: 'bg-cyan-900/20 text-cyan-300 border-cyan-700/30',
  3: 'bg-amber-900/20 text-amber-300 border-amber-700/30',
  4: 'bg-red-900/20 text-red-300 border-red-700/30',
}

// ---- API helpers ----

const BASE = 'https://api.thingspeak.com'

function parsePoint(raw: Record<string, string>): TelemetryPoint {
  return {
    created_at:  raw.created_at,
    entry_id:    Number(raw.entry_id),
    suhu:        parseFloat(raw.field1 ?? '0'),
    kelembapan:  parseFloat(raw.field2 ?? '0'),
    ldr:         parseInt(raw.field3   ?? '0', 10),
    water_level: parseInt(raw.field4   ?? '0', 10),
    state:       (parseInt(raw.field5  ?? '0', 10) as SystemState),
  }
}

/**
 * Ambil N data terbaru dari ThingSpeak channel
 * Dipanggil dari API Route (server-side) — API key aman
 */
export async function fetchLatestFeeds(results = 60): Promise<ChannelFeed> {
  const channelId = process.env.NEXT_PUBLIC_THINGSPEAK_CHANNEL_ID
  const apiKey    = process.env.THINGSPEAK_READ_API_KEY

  if (!channelId || !apiKey) {
    // Kembalikan data demo jika env belum diisi
    return buildDemoData(results)
  }

  const url = `${BASE}/channels/${channelId}/feeds.json?api_key=${apiKey}&results=${results}`

  const res = await fetch(url, {
    next: { revalidate: 0 }, // selalu ambil fresh
  })

  if (!res.ok) throw new Error(`ThingSpeak error: ${res.status}`)

  const json = await res.json()
  return {
    channel: json.channel,
    feeds:   (json.feeds as Record<string, string>[]).map(parsePoint),
  }
}

/**
 * Data demo untuk development / preview tanpa ThingSpeak
 */
function buildDemoData(results: number): ChannelFeed {
  const now   = new Date()
  const feeds: TelemetryPoint[] = []

  for (let i = results - 1; i >= 0; i--) {
    const t        = new Date(now.getTime() - i * 15_000)
    const base_t   = 24 + Math.sin(i / 10) * 3
    const base_h   = 82 + Math.sin(i / 8 + 1) * 6
    const water    = 2800 + Math.floor(Math.random() * 400)
    const ldr      = i > results - 5 && i < results - 2 ? 2500 : 400

    let state: SystemState = 0
    if (base_t > 28)  state = 1
    else if (base_h < 80) state = 2
    else if (ldr > 2000)  state = 3
    else if (water < 500) state = 4

    feeds.push({
      created_at:  t.toISOString(),
      entry_id:    results - i,
      suhu:         Math.round(base_t * 10) / 10,
      kelembapan:   Math.round(base_h * 10) / 10,
      ldr,
      water_level:  water,
      state,
    })
  }

  return {
    channel: {
      id:            0,
      name:          'Demo — Kumbung Jamur Tiram',
      description:   'Data simulasi. Isi env THINGSPEAK_* untuk data nyata.',
      created_at:    now.toISOString(),
      updated_at:    now.toISOString(),
      last_entry_id: results,
    },
    feeds,
  }
}
