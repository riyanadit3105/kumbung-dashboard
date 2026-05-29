import type { Metadata, Viewport } from 'next'
import { Playfair_Display, Space_Mono, DM_Sans } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({
  subsets:  ['latin'],
  variable: '--font-display',
  display:  'swap',
})

const spaceMono = Space_Mono({
  subsets:  ['latin'],
  weight:   ['400', '700'],
  variable: '--font-mono',
  display:  'swap',
})

const dmSans = DM_Sans({
  subsets:  ['latin'],
  variable: '--font-body',
  display:  'swap',
})

export const metadata: Metadata = {
  title:       'Kumbung Monitor — Sistem Kendali Jamur Tiram IoT',
  description: 'Dashboard pemantauan iklim mikro kumbung jamur tiram secara real-time berbasis ESP32 & ThingSpeak.',
  keywords:    ['jamur tiram', 'IoT', 'ESP32', 'smart farming', 'kumbung'],
  authors:     [{ name: 'Kumbung Monitor' }],
  openGraph: {
    title:       'Kumbung Monitor — IoT Dashboard',
    description: 'Pantau suhu, kelembapan, dan status sistem kumbung jamur tiram secara real-time.',
    type:        'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#0a2b0a',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${playfair.variable} ${spaceMono.variable} ${dmSans.variable}`}>
      <body className="font-body antialiased">{children}</body>
    </html>
  )
}
