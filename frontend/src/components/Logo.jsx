import React, { useId } from 'react'

/* The mark: a resume hanging from a thread. Same drawing as public/favicon.svg. */
export function LogoMark({ size = 32, className = '' }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-bg`} x1="8" y1="4" x2="58" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#a06c49" />
          <stop offset="1" stopColor="#7f5539" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#${id}-bg)`} />
      <path d="M32 0v14" stroke="#ede0d4" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <g transform="rotate(-7 32 15)">
        <rect x="17" y="15" width="30" height="38" rx="3.5" fill="#fffaf4" />
        <rect x="21.5" y="22" width="21" height="5.5" rx="2" fill="#e8b252" />
        <rect x="22" y="30.5" width="20" height="3" rx="1.5" fill="#cdb396" />
        <rect x="22" y="37" width="20" height="3" rx="1.5" fill="#cdb396" />
        <rect x="22" y="43.5" width="12" height="3" rx="1.5" fill="#cdb396" />
        <rect x="26" y="10.5" width="12" height="7.5" rx="2.2" fill="#3a2618" />
        <circle cx="32" cy="12.8" r="1.5" fill="#e6ccb2" />
      </g>
    </svg>
  )
}

/** Mark + name, for the header and footer. */
export function Logo({ size = 32, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      <span className="font-display text-lg font-semibold tracking-tight text-[var(--text-primary)]">
        Interview Prep AI
      </span>
    </span>
  )
}
