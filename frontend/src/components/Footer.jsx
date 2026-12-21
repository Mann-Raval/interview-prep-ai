import React from 'react'
import { Link } from 'react-router-dom'
import { BRAND_NAME } from '../config/brand'

export function Footer() {
  return (
    <footer className="border-t border-[var(--hairline)] bg-bg-base/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center space-x-3">
            <span className="font-display font-semibold tracking-tight text-sm text-[var(--text-primary)]">
              {BRAND_NAME}
            </span>
          </div>
          <div className="flex items-center space-x-5 text-[2xs] text-[var(--text-muted)] font-mono tracking-wider">
            <Link
              to="/"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Home
            </Link>
            <Link
              to="/login"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Create account
            </Link>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mt-8 pt-8">
          <p className="text-[2xs] text-[var(--text-muted)] font-mono tracking-wider">
            © {new Date().getFullYear()} {BRAND_NAME}. Built for interview preparation.
          </p>
        </div>
      </div>
    </footer>
  )
}
