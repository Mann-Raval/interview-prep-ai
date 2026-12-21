import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export function Footer() {
  const { isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (err) {
      console.error('Logout failed', err)
    }
  }

  return (
    <footer className="border-t border-[var(--hairline)] py-12 mt-auto bg-[var(--bg-base)] text-[var(--text-secondary)]">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-[var(--hairline)]">
        <div className="md:col-span-2 space-y-3">
          <Link to="/" className="font-display font-bold text-lg text-[var(--text-primary)]">
            Interview Prep AI
          </Link>
          <p className="text-sm text-[var(--text-secondary)] max-w-sm leading-relaxed">
            Interview prep built from your resume and the job description.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">Product</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline">
                Home
              </Link>
            </li>
            {isAuthenticated && (
              <>
                <li>
                  <Link to="/interview" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline">
                    New report
                  </Link>
                </li>
                <li>
                  <Link to="/reports" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline">
                    Reports
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">Account</h3>
          <ul className="space-y-2 text-sm">
            {!isAuthenticated ? (
              <>
                <li>
                  <Link to="/login" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline">
                    Log in
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline">
                    Create account
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/dashboard" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/profile" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline">
                    Profile
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-left text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline p-0 bg-transparent border-none cursor-pointer text-sm font-normal"
                  >
                    Log out
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-[var(--text-muted)] gap-4">
        <p>© {new Date().getFullYear()} Interview Prep AI. All rights reserved.</p>
      </div>
    </footer>
  )
}
