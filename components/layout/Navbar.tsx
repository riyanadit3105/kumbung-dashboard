'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Sprout, LayoutDashboard, BookOpen } from 'lucide-react'
import { clsx } from 'clsx'

const NAV_LINKS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/docs',      label: 'Dokumentasi', icon: BookOpen },
]

export function Navbar() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 border-b backdrop-blur-md"
            style={{ borderColor: 'var(--border)', background: 'rgba(5,15,5,0.85)' }}>
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-7 h-7 rounded-lg bg-forest-800 flex items-center justify-center border"
               style={{ borderColor: 'var(--border)' }}>
            <Sprout className="w-3.5 h-3.5 text-forest-400 group-hover:text-forest-300 transition-colors" />
          </div>
          <span className="font-mono text-xs font-bold tracking-widest text-forest-500 group-hover:text-forest-400 transition-colors">
            KUMBUNG_MONITOR
          </span>
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-1">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  'flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150',
                  active
                    ? 'bg-forest-800 text-forest-300'
                    : 'text-[var(--text-dim)] hover:text-[var(--text-muted)] hover:bg-forest-900/50'
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
