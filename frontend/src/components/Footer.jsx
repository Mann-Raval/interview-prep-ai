import React from 'react'
import { Link } from 'react-router-dom'
import { BRAND_NAME } from '../config/brand'
import { ExternalLink, Mail, Globe } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-[var(--hairline)] bg-bg-base/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[var(--hairline)] pb-8">
          <div className="flex items-center space-x-3">
            <div className="w-7 h-7 hairline rounded-lg flex items-center justify-center text-accent font-bold text-xs bg-accent/10">
              {BRAND_NAME.charAt(0)}
            </div>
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
            <a
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Privacy
            </a>
            <a
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Terms
            </a>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mt-8 pt-8">
          <p className="text-[2xs] text-[var(--text-muted)] font-mono tracking-wider">
            © {new Date().getFullYear()} {BRAND_NAME}. Built for interview preparation.
          </p>
          <div className="flex space-x-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 hairline rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-bg-elevated transition-colors"
              aria-label="GitHub"
            >
              <ExternalLink size={18} />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 hairline rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-bg-elevated transition-colors"
              aria-label="LinkedIn"
            >
              <Linkedin size={18} />
            </a>
            <a
              href="mailto:hello@interviewprep.ai"
              className="p-2 hairline rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-bg-elevated transition-colors"
              aria-label="Email"
            >
              <Mail size={18} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
