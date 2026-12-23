import React, { useState, useEffect, useCallback, useLayoutEffect, useRef } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Moon, Sun, X, Menu } from 'lucide-react'
import { Button } from './ui/Button'
import { cn } from '../lib/utils'

const APP_LINKS = [
  { to: '/dashboard', label: 'Dashboard', match: (p) => p === '/dashboard' },
  { to: '/reports', label: 'Reports', match: (p) => p === '/reports' || p.startsWith('/report/') },
  { to: '/profile', label: 'Profile', match: (p) => p === '/profile' },
]

export function Header() {
  const { isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [theme, setThemeState] = useState('dark')
  const [mounted, setMounted] = useState(false)
  const [pill, setPill] = useState(null)
  const navRef = useRef(null)
  const itemRefs = useRef({})

  useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem('interview-prep-theme')
    const system = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
    const resolved = saved || system
    setThemeState(resolved)
    document.documentElement.setAttribute('data-theme', resolved)
  }, [])

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setThemeState(next)
    document.documentElement.setAttribute('data-theme', next)
    localStorage.setItem('interview-prep-theme', next)
  }

  const handleLogout = async () => {
    try { await logout(); navigate('/', { replace: true }) } catch { /* ignore */ }
  }

  const closeMenu = useCallback(() => setIsMenuOpen(false), [])

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : ''
    if (!isMenuOpen) return
    const onKey = (e) => { if (e.key === 'Escape') closeMenu() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isMenuOpen, closeMenu])

  // the white pill that slides under the active link
  const active = isAuthenticated ? APP_LINKS.find((l) => l.match(location.pathname)) : null
  useLayoutEffect(() => {
    const measure = () => {
      const el = active && itemRefs.current[active.to]
      setPill(el ? { left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight } : null)
    }
    measure()
    if (!navRef.current) return
    const ro = new ResizeObserver(measure)
    ro.observe(navRef.current)
    return () => ro.disconnect()
  }, [active?.to, mounted, isAuthenticated])

  const themeButton = (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--glass-active)] hover:text-[var(--text-primary)]"
    >
      {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  )

  if (!mounted) return null

  return (
    <>
      <header className="pointer-events-none sticky top-0 z-40 pt-4">
        {/* soft fade so content never runs under the bare logo */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-24"
          style={{ background: 'linear-gradient(to bottom, var(--bg-base) 25%, transparent)' }}
        />
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between px-6">
          <Link
            to="/"
            className="pointer-events-auto font-display text-lg font-semibold tracking-tight text-[var(--text-primary)]"
          >
            Interview Prep AI
          </Link>

          <nav
            ref={navRef}
            aria-label="Main"
            className="glass pointer-events-auto relative hidden items-center gap-1 rounded-full p-1.5 md:flex"
          >
            {pill && (
              <span
                aria-hidden="true"
                className="absolute rounded-full bg-[var(--glass-active)] shadow-[var(--glass-active-shadow)] transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)]"
                style={pill}
              />
            )}
            {isAuthenticated ? (
              <>
                {APP_LINKS.map((l) => {
                  const isActive = active?.to === l.to
                  return (
                    <Link
                      key={l.to}
                      to={l.to}
                      ref={(el) => { itemRefs.current[l.to] = el }}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'relative z-10 inline-flex h-9 items-center rounded-full px-4 text-sm font-medium transition-colors',
                        isActive
                          ? 'text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      )}
                    >
                      {l.label}
                    </Link>
                  )
                })}
                <Button onClick={handleLogout} variant="ghost" size="sm">Log out</Button>
              </>
            ) : (
              <>
                <Button as={Link} to="/login" variant="ghost" size="sm">Log in</Button>
                <Button as={Link} to="/register" variant="primary" size="sm">Create account</Button>
              </>
            )}
            {themeButton}
          </nav>

          <div className="pointer-events-auto flex items-center gap-1 md:hidden">
            {themeButton}
            <button
              type="button"
              onClick={() => setIsMenuOpen((v) => !v)}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              className="glass inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-primary)]"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {isMenuOpen && (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-50 flex flex-col bg-[var(--bg-base)]/95 px-6 pt-4 backdrop-blur-xl md:hidden"
        >
          <div className="flex h-12 items-center justify-between">
            <span className="font-display text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              Interview Prep AI
            </span>
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              className="glass inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-primary)]"
            >
              <X size={20} />
            </button>
          </div>
          <div className="mt-10 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                {APP_LINKS.map((l) => (
                  <Button key={l.to} as={Link} to={l.to} onClick={closeMenu} variant="ghost" size="lg" className="justify-start text-2xl font-display">
                    {l.label}
                  </Button>
                ))}
                <Button onClick={() => { handleLogout(); closeMenu() }} variant="ghost" size="lg" className="justify-start text-[var(--danger)]">
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Button as={Link} to="/login" onClick={closeMenu} variant="ghost" size="lg" className="justify-start">Log in</Button>
                <Button as={Link} to="/register" onClick={closeMenu} variant="primary" size="lg">Create account</Button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
