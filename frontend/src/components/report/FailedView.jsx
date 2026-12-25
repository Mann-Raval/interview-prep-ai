import React from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '../ui/Button'

/** Shown when generation failed. The reason is already written for users by the server. */
export function FailedView({ report, onRetry, retrying, retryError }) {
  return (
    <div className="mx-auto flex max-w-7xl justify-center px-6 py-16">
      <div className="card w-full max-w-md space-y-4 p-8 text-center" role="alert">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--danger-dim)] text-[var(--danger)]">
          <AlertCircle size={24} />
        </div>
        <h1 className="font-display text-xl font-medium text-[var(--text-primary)]">We couldn't finish this report</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {report.error?.message || 'Something went wrong while generating the report.'}
        </p>
        {retryError && <p className="text-sm text-[var(--danger)]">{retryError}</p>}
        <p className="text-xs text-[var(--text-muted)]">Failed reports don't count towards your daily limit.</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button onClick={onRetry} disabled={retrying} variant="primary">
            {retrying ? (<><Loader2 className="h-4 w-4 animate-spin" /> Trying again…</>) : 'Try again'}
          </Button>
          <Button as={Link} to="/reports" variant="glass">Back to reports</Button>
        </div>
      </div>
    </div>
  )
}
