import React from 'react'
import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="border-t border-[var(--hairline)] py-8 mt-auto">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-[var(--text-muted)]">
        <p>© {new Date().getFullYear()} Interview Prep AI</p>
        <div className="flex gap-6">
          <Link to="/" className="hover:text-[var(--text-primary)]">Home</Link>
          <Link to="/login" className="hover:text-[var(--text-primary)]">Log in</Link>
          <Link to="/register" className="hover:text-[var(--text-primary)]">Create account</Link>
        </div>
      </div>
    </footer>
  )
}
