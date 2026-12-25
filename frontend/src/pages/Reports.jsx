import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { apiClient, getErrorMessage } from '../services/apiClient'
import { Trash2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'

export default function ReportsPage() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiClient.get('/interview/')
        setReports(data.interviewReports || [])
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const confirmDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await apiClient.delete(`/interview/report/${toDelete._id}`)
      setReports((prev) => prev.filter((r) => r._id !== toDelete._id))
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setDeleting(false)
      setToDelete(null)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 md:py-14">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-medium text-[var(--text-primary)]">All reports</h1>
        <Button onClick={() => window.location.href = '/interview'} variant="primary">Create report</Button>
      </div>

      {loading && <p className="text-[var(--text-muted)]">Loading reports…</p>}
      {error && <p className="text-[var(--danger)]">{error}</p>}

      <div className="space-y-4">
        {!loading && reports.length === 0 && !error && (
          <div className="card p-16 text-center">
            <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">No reports yet</h3>
            <p className="text-sm text-[var(--text-secondary)] max-w-xs mx-auto mt-2">Generate your first interview report to see it here.</p>
            <Button onClick={() => window.location.href = '/interview'} variant="primary" className="mt-6">Create report</Button>
          </div>
        )}

        {reports.map((report) => {
          const hasScore = typeof report.matchScore === 'number' && report.matchScore > 0;
          const inProgress = report.status === 'queued' || report.status === 'processing';
          const failed = report.status === 'failed';
          return (
            <div key={report._id} className="group card flex items-center hover:border-accent transition-colors">
            <Link
              to={`/report/${report._id}`}
              className="flex-1 min-w-0 p-5 flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{report.title || 'Untitled Report'}</p>
                <p className="text-sm text-[var(--text-muted)]">
                  {new Date(report.createdAt).toLocaleDateString()}
                </p>
              </div>
              {inProgress ? (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--accent-dim)] text-[var(--accent)] animate-pulse">Writing…</span>
              ) : failed ? (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--danger-dim)] text-[var(--danger)]">Failed</span>
              ) : (
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${hasScore ? (report.matchScore >= 70 ? 'bg-[var(--success-dim)] text-[var(--success)]' : report.matchScore >= 40 ? 'bg-[var(--warning-dim)] text-[var(--warning)]' : 'bg-[var(--danger-dim)] text-[var(--danger)]') : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--hairline)]'}`}>
                  {hasScore ? `${report.matchScore}%` : 'No score'}
                </span>
              )}
            </Link>
            <button
              type="button"
              aria-label={`Delete ${report.title || 'report'}`}
              onClick={() => setToDelete(report)}
              className="mr-3 p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-dim)] md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition"
            >
              <Trash2 size={18} />
            </button>
            </div>
          );
        })}
      </div>
      <ConfirmDialog
        open={!!toDelete}
        title="Delete this report?"
        message={`“${toDelete?.title || 'Untitled report'}” and its questions, skill gaps and plan will be removed. This can't be undone.`}
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}
