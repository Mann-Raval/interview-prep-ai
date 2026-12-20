import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { BRAND_NAME } from '../config/brand'
import { Menu, X, Moon, Sun } from 'lucide-react'
import gsap from 'gsap'

function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

const THEME_KEY = 'interview-prep-theme'

function getSystemTheme() {
  if (typeof window === 'undefined') return 'dark'
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

function getSavedTheme() {
  if (typeof window === 'undefined') return null
  try { return localStorage.getItem(THEME_KEY) } catch { return null }
}

function setTheme(theme) {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-theme', theme)
  try { localStorage.setItem(THEME_KEY, theme) } catch { /* ignore */ }
}

export function Header() {
  const { user, logout, isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [theme, setThemeState] = useState(getSystemTheme())
  const [mounted, setMounted] = useState(false)
  const menuRef = useRef(null)
  const triggerRef = useRef(null)

  useEffect(() => {
    setMounted(true)
    const saved = getSavedTheme()
    const resolved = saved || getSystemTheme()
    setThemeState(resolved)
    setTheme(resolved)
  }, [])

  useEffect(() => {
    if (!mounted) return
    const media = window.matchMedia('(prefers-color-scheme: light)')
    const handler = () => {
      const saved = getSavedTheme()
      if (!saved) {
        const resolved = media.matches ? 'light' : 'dark'
        setThemeState(resolved)
        setTheme(resolved)
      }
    }
    media.addEventListener('change', handler)
    return () => media.removeEventListener('change', handler)
  }, [mounted])

  const toggleTheme = useCallback(() => {
    const next = theme === 'light' ? 'dark' : 'light'
    setThemeState(next)
    setTheme(next)
  }, [theme])

  const handleLogout = async () => {
    try { await logout(); navigate('/', { replace: true }) } catch { /* ignore */ }
  }

  const closeMenu = useCallback(() => setIsMenuOpen(false), [])

  useEffect(() => {
    if (!isMenuOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        closeMenu()
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isMenuOpen, closeMenu])

  const focusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

  const handleMenuKeyDown = (e) => {
    if (!isMenuOpen) return
    const focusable = menuRef.current
      ? Array.from(menuRef.current.querySelectorAll(focusableSelector))
      : []
    if (focusable.length === 0) return
    const currentIndex = focusable.indexOf(document.activeElement)
    if (e.key === 'Tab') {
      if (e.shiftKey) {
        e.preventDefault()
        focusable[currentIndex <= 0 ? focusable.length - 1 : currentIndex - 1]?.focus()
      } else {
        e.preventDefault()
        focusable[(currentIndex + 1) % focusable.length]?.focus()
      }
    }
  }

  useEffect(() => {
    document.addEventListener('keydown', handleMenuKeyDown)
    return () => document.removeEventListener('keydown', handleMenuKeyDown)
  }, [isMenuOpen])

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return
    let lastScrollY = window.scrollY
    const header = document.querySelector('[data-header]')
    if (!header) return
    const ctx = gsap.context(() => {
      const onScroll = () => {
        const currentScrollY = window.scrollY
        const diff = currentScrollY - lastScrollY
        if (Math.abs(diff) < 10) return
        if (diff > 0 && currentScrollY > 60) {
          gsap.to(header, { y: -100, duration: 0.25, ease: 'power2.out' })
        } else if (diff < 0) {
          gsap.to(header, { y: 0, duration: 0.25, ease: 'power2.out' })
        }
        lastScrollY = currentScrollY
      }
      window.addEventListener('scroll', onScroll, { passive: true })
      return () => window.removeEventListener('scroll', onScroll)
    })
    return () => ctx.revert()
  }, [])

  const hideOnLanding = location.pathname === '/' && !isAuthenticated
  const navClassName = cn(
    'fixed top-0 left-0 right-0 z-50 h-20 border-b border-[var(--hairline)] bg-bg-base/80 backdrop-blur-md transition-colors duration-300',
    hideOnLanding ? 'hidden' : '',
  )

  return (
    <>
      {mounted && (
        <>
          <nav data-header className={navClassName}>
            <div className="max-w-7xl mx-auto px-8 h-full flex items-center justify-between">
              <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => navigate('/')}>
                <div className="w-8 h-8 hairline rounded-lg flex items-center justify-center text-accent font-bold text-sm group-hover:border-accent transition-colors bg-accent/10">
                  {BRAND_NAME.charAt(0)}
                </div>
                <div className="flex flex-col">
                  <span className="font-display font-semibold tracking-tight text-sm text-[var(--text-primary)]">
                    {BRAND_NAME}
                  </span>
                </div>
              </div>

              <div className="hidden md:flex items-center space-x-6">
                {isAuthenticated ? (
                  <>
                    <Link to="/profile" className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                      Profile
                    </Link>
                    <button onClick={handleLogout} className="text-sm font-medium text-danger hover:text-danger transition-colors">
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                      Log in
                    </Link>
                    <button onClick={() => navigate('/register')} className="text-sm font-medium text-[var(--text-primary)] bg-accent/10 border border-accent/20 hover:bg-accent/20 transition-colors">
                      Create account
                    </button>
                  </>
                )}
                <button onClick={toggleTheme} className="p-2 hairline rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-bg-elevated transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
                  {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                </button>
              </div>

              <div className="md:hidden flex items-center">
                <button onClick={() => setIsMenuOpen((prev) => !prev)} className="p-2 hairline rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-bg-elevated transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-expanded={isMenuOpen} aria-label="Toggle menu">
                  {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </div>
            </div>
          </nav>

          <div className="fixed inset-0 z-[60] flex flex-col bg-bg-base text-[var(--text-primary)] md:hidden" role="menu" aria-label="Main navigation" ref={(el) => (menuRef.current = el)}>
            <div className="flex items-center justify-between px-8 py-6 border-b border-[var(--hairline)]">
              <span className="font-display font-semibold tracking-tight text-sm text-[var(--text-primary)]">
                {BRAND_NAME}
              </span>
              <button onClick={closeMenu} className="p-2 hairline rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-label="Close menu">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
              {isAuthenticated ? (
                <>
                  <Link to="/profile" onClick={closeMenu} className="block px-4 py-3 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-bg-elevated transition-colors">
                    Profile
                  </Link>
                  <button onClick={handleLogout} className="block px-4 py-3 rounded-xl text-sm font-medium text-danger hover:text-danger hover:bg-danger/10 transition-colors">
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={closeMenu} className="block px-4 py-3 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-bg-elevated transition-colors">
                    Log in
                  </Link>
                  <Link to="/register" onClick={closeMenu} className="block px-4 py-3 rounded-xl text-sm font-medium text-[var(--text-primary)] bg-accent/10 border border-accent/20 hover:bg-accent/20 transition-colors">
                    Create account
                  </Link>
                </>
              )}

              <div className="pt-4 border-t border-[var(--hairline)]">
                <button onClick={closeMenu} className="flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-bg-elevated transition-colors">
                  {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                  <span>Switch to {theme === 'light' ? 'dark' : 'light'} mode</span>
                </button>
              </div>
            </div>

            <div className="px-8 py-6 border-t border-[var(--hairline)] text-[2xs] text-[var(--text-muted)] font-mono tracking-wider">
              © 2026 {BRAND_NAME}
            </div>
          </div>
        </>
      )}
    </>
  )
}
