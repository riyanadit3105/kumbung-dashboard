import { Navbar }          from '@/components/layout/Navbar'
import { DashboardClient } from './DashboardClient'
import { fetchLatestFeeds } from '@/lib/thingspeak'

// Halaman ini di-render di server saat first load (SSR)
// Data awal sudah tersedia sebelum JavaScript di-hydrate
export const dynamic    = 'force-dynamic'
export const revalidate = 0

export default async function DashboardPage() {
  const initial = await fetchLatestFeeds(80)

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <DashboardClient initial={initial} />
      </main>
    </>
  )
}
