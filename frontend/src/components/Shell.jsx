// Shell.jsx = logged-in chrome
// niche icon navbar. phone e joto dhore sheta, baki More e.

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../auth'
import BrandLogo from './BrandLogo'
import ThemeToggle from './ThemeToggle'

// niche navbar er page list. profile alada, user id diye
const links = [
  { to: '/feed', label: 'Feed', icon: 'feed' },
  { to: '/developers', label: 'Developers', icon: 'people' },
  { to: '/projects', label: 'Projects', icon: 'grid' },
  { to: '/matcher', label: 'Matcher', icon: 'match' },
  { to: '/leaderboard', label: 'Board', icon: 'trophy' },
  { to: '/analytics', label: 'Stats', icon: 'chart' },
]

function Glyph({ name }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
  if (name === 'feed') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" {...common}>
        <path d="M4 11.5 12 4l8 7.5" />
        <path d="M6.5 10.5V20h11V10.5" />
      </svg>
    )
  }
  if (name === 'people') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" {...common}>
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 19c.6-2.6 2.7-4 5.5-4s4.9 1.4 5.5 4" />
        <circle cx="17" cy="9" r="2.2" />
        <path d="M16.2 15.2c1.8.3 3.2 1.4 3.8 3.3" />
      </svg>
    )
  }
  if (name === 'grid') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" {...common}>
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
      </svg>
    )
  }
  if (name === 'match') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" {...common}>
        <circle cx="8" cy="12" r="3.2" />
        <circle cx="16" cy="12" r="3.2" />
      </svg>
    )
  }
  if (name === 'trophy') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" {...common}>
        <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
        <path d="M8 6H5.5A2.5 2.5 0 0 0 8 10.5" />
        <path d="M16 6h2.5A2.5 2.5 0 0 1 16 10.5" />
        <path d="M12 13v3M9 20h6M10 16h4" />
      </svg>
    )
  }
  if (name === 'chart') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" {...common}>
        <path d="M4 19h16" />
        <path d="M7 16V10M12 16V6M17 16v-4" />
      </svg>
    )
  }
  if (name === 'more') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" {...common}>
        <circle cx="6" cy="12" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="18" cy="12" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" {...common}>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5 19c.8-3 3.2-4.5 7-4.5s6.2 1.5 7 4.5" />
    </svg>
  )
}

const itemClass = 'flex min-w-[4.5rem] flex-col items-center gap-1 rounded-xl px-2 py-2 text-xs font-semibold'

function NavItem({ link, pathname }) {
  const active = pathMatches(pathname, link.to)
  return (
    <NavLink
      to={link.to}
      aria-current={active ? 'page' : undefined}
      className={`${itemClass} flex-1 ${active ? 'bg-ink text-card' : 'text-muted'}`}
    >
      <Glyph name={link.icon} />
      {link.label}
    </NavLink>
  )
}

function pathMatches(pathname, to) {
  if (to.startsWith('/u/')) return pathname.startsWith('/u/')
  return pathname === to || pathname.startsWith(`${to}/`)
}

export default function Shell({ children }) {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const barRef = useRef(null)
  const measureRef = useRef(null)
  const [visibleCount, setVisibleCount] = useState(links.length + 1)
  const [moreOpen, setMoreOpen] = useState(false)

  const items = useMemo(() => [
    ...links,
    { to: `/u/${user?.user_id}`, label: 'Profile', icon: 'user' },
  ], [user?.user_id])

  useLayoutEffect(() => {
    const bar = barRef.current
    const row = measureRef.current
    if (!bar || !row) return

    // screen e koto gula label dhore, sesh slot More er jonno
    const fit = () => {
      const style = getComputedStyle(bar)
      const available = bar.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      const gap = parseFloat(getComputedStyle(row).columnGap) || 4
      const kids = [...row.children]
      const moreWidth = kids[kids.length - 1].getBoundingClientRect().width
      const widths = kids.slice(0, -1).map((el) => el.getBoundingClientRect().width)
      const all = widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, widths.length - 1)
      let count = widths.length
      if (all > available + 1) {
        let used = 0
        count = 0
        for (const width of widths) {
          const next = used + (count > 0 ? gap : 0) + width + gap + moreWidth
          if (next > available + 1) break
          used += (count > 0 ? gap : 0) + width
          count += 1
        }
      }
      setVisibleCount((current) => (current === count ? current : count))
    }

    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(bar)
    return () => observer.disconnect()
  }, [items])

  useEffect(() => {
    setMoreOpen(false)
  }, [pathname])

  const shown = items.slice(0, visibleCount)
  const extra = items.slice(visibleCount)
  const moreActive = extra.some((link) => pathMatches(pathname, link.to))

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-20 border-b border-line bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
          <Link to="/feed" className="shrink-0" aria-label="devBook feed">
            <BrandLogo className="h-10 w-auto" />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {user?.is_admin && (
              <Link to="/admin" className="text-sm font-semibold text-accent">
                Admin
              </Link>
            )}
            <button type="button" onClick={logout} className="text-sm font-semibold text-muted">
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <div key={pathname} className="page-enter">{children}</div>
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
        <div ref={barRef} className="relative mx-auto flex max-w-5xl gap-1 px-2 py-2">
          <div className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden>
          <div ref={measureRef} className="flex w-max gap-1">
            {items.map((link) => (
              <span key={link.to} className={itemClass}>
                <Glyph name={link.icon} />
                {link.label}
              </span>
            ))}
            <span className={itemClass}>
              <Glyph name="more" />
              More
            </span>
          </div>
          </div>
          {shown.map((link) => (
            <NavItem key={link.to} link={link} pathname={pathname} />
          ))}
          {extra.length > 0 && (
            <div className="relative flex-1">
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-label="More"
                onClick={() => setMoreOpen((open) => !open)}
                className={`${itemClass} w-full ${moreActive ? 'bg-ink text-card' : moreOpen ? 'text-accent' : 'text-muted'}`}
              >
                <Glyph name="more" />
                More
              </button>
              {moreOpen && (
                <div className="menu-pop absolute bottom-full right-0 z-40 mb-2 min-w-44 overflow-hidden rounded-2xl border border-line bg-card py-1 shadow-lg">
                  {extra.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      aria-current={pathMatches(pathname, link.to) ? 'page' : undefined}
                      className={`flex items-center gap-3 px-3 py-2.5 text-sm font-semibold ${
                        pathMatches(pathname, link.to) ? 'bg-ink text-card' : 'text-ink'
                      }`}
                    >
                      <Glyph name={link.icon} />
                      {link.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </nav>
      {moreOpen && (
        <button type="button" aria-label="Close menu" className="fixed inset-0 z-20" onClick={() => setMoreOpen(false)} />
      )}
    </div>
  )
}
