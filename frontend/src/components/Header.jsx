import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { BRAND_NAME } from '../config/brand'
import { Moon, Sun, X, Menu } from 'lucide-react'
import { Button } from './ui/Button'

export function Header() {
  const { logout, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [theme, setThemeState] = useState('dark')
  const [mounted, setMounted] = useState(false)
  const menuRef = useRef(null)
  const triggerRef = useRef(null)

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
    if (isMenuOpen) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
  }, [isMenuOpen])

  return (
    <>
      {mounted && (
        <header className="sticky top-0 z-40 h-16 bg-[var(--bg-base)] border-b border-[var(--hairline)]">
          <div className="max-w-6xl mx-auto px-6 h-full flex items-center justify-between">
            <Link to="/" className="font-display font-semibold text-lg text-[var(--text-primary)]">
              Interview Prep AI
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className={`text-sm font-medium ${location.pathname === '/dashboard' ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`} aria-current={location.pathname === '/dashboard' ? 'page' : undefined}>Dashboard</Link>
                  <Link to="/reports" className={`text-sm font-medium ${location.pathname === '/reports' ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`} aria-current={location.pathname === '/reports' ? 'page' : undefined}>Reports</Link>
                  <Link to="/profile" className={`text-sm font-medium ${location.pathname === '/profile' ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`} aria-current={location.pathname === '/profile' ? 'page' : undefined}>Profile</Link>
                  <Button onClick={handleLogout} variant="ghost" size="sm">Log out</Button>
                </>
              ) : (
                <>
                  <Button as={Link} to="/login" variant="ghost" size="sm">Log in</Button>
                  <Button as={Link} to="/register" variant="primary" size="sm">Create account</Button>
                </>
              )}
              <button onClick={toggleTheme} className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]" aria-label="Toggle theme">
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
              </button>
            </nav>

            <button onClick={() => setIsMenuOpen(true)} className="md:hidden p-2 rounded-lg text-[var(--text-secondary)]" aria-label="Open menu">
              <Menu size={24} />
            </button>
          </div>
        </header>
      )}

      {isMenuOpen && (
        <div className="fixed inset-0 z-50 bg-[var(--bg-base)] p-6 md:hidden">
          <div className="flex items-center justify-between mb-8">
            <span className="font-display font-semibold text-lg">Interview Prep AI</span>
            <button onClick={closeMenu} className="p-2 rounded-lg" aria-label="Close menu"><X size={24} /></button>
          </div>
          <nav className="flex flex-col gap-4">
            {isAuthenticated ? (
              <>
                <Button as={Link} to="/dashboard" onClick={closeMenu} variant="ghost" className="justify-start">Dashboard</Button>
                <Button as={Link} to="/reports" onClick={closeMenu} variant="ghost" className="justify-start">Reports</Button>
                <Button as={Link} to="/profile" onClick={closeMenu} variant="ghost" className="justify-start">Profile</Button>
                <Button onClick={() => { handleLogout(); closeMenu() }} variant="ghost" className="justify-start text-[var(--danger)]">Log out</Button>
              </>
            ) : (
              <>
                <Button as={Link} to="/login" onClick={closeMenu} variant="ghost" className="justify-start">Log in</Button>
                <Button as={Link} to="/register" onClick={closeMenu} variant="primary">Create account</Button>
              </>
            )}
          </nav>
        </div>
      )}
    </>
  )
}
