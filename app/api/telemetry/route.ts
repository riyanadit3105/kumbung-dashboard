// app/api/telemetry/route.ts
// Server-side API route — API key tidak terekspos ke browser
import { NextRequest, NextResponse } from 'next/server'
import { fetchLatestFeeds } from '@/lib/thingspeak'

export const runtime = 'edge' // Deploy as Vercel Edge Function

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const results = Math.min(parseInt(searchParams.get('results') ?? '60', 10), 200)

    const data = await fetchLatestFeeds(results)

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
        'Content-Type':  'application/json',
      },
    })
  } catch (err) {
    console.error('[API/telemetry]', err)
    return NextResponse.json(
      { error: 'Gagal mengambil data dari ThingSpeak' },
      { status: 502 }
    )
  }
}
