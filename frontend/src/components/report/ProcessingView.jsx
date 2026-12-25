import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Loader2, Circle } from 'lucide-react'
import { ErrorBoundary } from '../ErrorBoundary'
import { HangingResume } from '../ui/HangingResume'
import { Button } from '../ui/Button'

function Step({ state, children }) {
  return (
    <li className="flex items-center gap-3 text-sm">
      <span className="flex h-5 w-5 items-center justify-center">
        {state === 'done' && <Check size={16} className="text-[var(--success)]" />}
        {state === 'active' && <Loader2 size={16} className="animate-spin text-[var(--accent)]" />}
        {state === 'todo' && <Circle size={10} className="text-[var(--text-muted)]" />}
      </span>
      <span className={state === 'todo' ? 'text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}>{children}</span>
    </li>
  )
}

const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** Shown while a report is queued or being written. The page updates itself when it is done. */
export function ProcessingView({ report, notice }) {
  const queued = report.status === 'queued'
  const since = new Date(report.createdAt || Date.now()).getTime()
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  const seconds = Math.max(0, Math.round((now - since) / 1000))

  return (
    <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-10 lg:grid-cols-2 md:py-16">
      <div role="status" aria-live="polite">
        <p className="eyebrow">Working on it</p>
        <h1 className="mt-5 font-display text-4xl font-medium leading-[1.05] tracking-[-0.04em] text-[var(--text-primary)] md:text-5xl">
          Writing your interview report
        </h1>
        <p className="mt-5 max-w-md leading-relaxed text-[var(--text-secondary)]">
          This usually takes under a minute. You can leave this page: the report will be waiting in your reports list.
        </p>
        {notice}

        <ul className="mt-8 space-y-3">
          <Step state="done">Request received</Step>
          <Step state={queued ? 'active' : 'done'}>{queued ? 'Waiting for a free worker' : 'Picked up by a worker'}</Step>
          <Step state={queued ? 'todo' : 'active'}>Reading your resume and writing the report</Step>
        </ul>

        <p className="mt-6 font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
          Elapsed {mmss(seconds)}
        </p>
        <div className="mt-8">
          <Button as={Link} to="/reports" variant="glass">Go to my reports</Button>
        </div>
      </div>

      <ErrorBoundary>
        <HangingResume />
      </ErrorBoundary>
    </div>
  )
}
