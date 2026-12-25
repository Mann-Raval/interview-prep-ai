import React, { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { apiClient } from '../services/apiClient'
import { Button } from '../components/ui/Button'
import { SkillGaps } from '../components/ui/SkillGaps'

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [reports, setReports] = useState([])
  const [latestReport, setLatestReport] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadReports = async () => {
      try {
        const data = await apiClient.get('/interview/')
        const allReports = data.interviewReports || []
        setReports(allReports)
        if (allReports.length > 0) {
          const newest = [...allReports]
            .filter((r) => !r.status || r.status === 'completed')
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]
          if (!newest) return
          const detailed = await apiClient.get(`/interview/report/${newest._id}`)
          setLatestReport(detailed.interviewReport || detailed)
        }
      } catch (err) {
        setReports([])
      } finally {
        setLoading(false)
      }
    }
    loadReports()
  }, [])

  const scoredReports = reports.filter((r) => typeof r.matchScore === 'number' && r.matchScore > 0)
  const avgScore = scoredReports.length > 0
    ? Math.round(scoredReports.reduce((a, b) => a + b.matchScore, 0) / scoredReports.length)
    : '—'

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 md:py-14">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-display font-medium text-[var(--text-primary)]">Welcome back, {user?.username}</h1>
          <p className="text-[var(--text-secondary)]">Manage your interview preparation reports.</p>
        </div>
        <Button onClick={() => navigate('/interview')} variant="primary">New report</Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <div className="card p-6">
          <p className="text-sm text-[var(--text-muted)]">Reports generated</p>
          <p className="text-3xl font-bold">{reports.length}</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-[var(--text-muted)]">Average match score</p>
          <p className="text-3xl font-bold">{avgScore}{typeof avgScore === 'number' ? '%' : ''}</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-[var(--text-muted)]">Latest report date</p>
          <p className="text-3xl font-bold">{reports.length > 0 ? new Date(reports[0].createdAt).toLocaleDateString() : '—'}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-display font-medium mb-4">Skill gaps</h2>
          {latestReport && latestReport.skillGaps?.length > 0 ? (
            <div className="card p-6">
              <SkillGaps gaps={latestReport.skillGaps} columns={2} />
              <p className="mt-4 border-t border-[var(--hairline)] pt-4 text-xs text-[var(--text-muted)]">
                From your latest report{latestReport.title ? `: ${latestReport.title}` : ''}
              </p>
            </div>
          ) : (
            <div className="card p-6 text-[var(--text-muted)]">No skill gaps identified yet.</div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-display font-medium mb-4">Recent reports</h2>
          <div className="space-y-4">
            {reports.slice(0, 5).map((r) => (
              <div key={r._id} className="card p-4 flex justify-between items-center">
                <div>
                  <p className="font-medium text-[var(--text-primary)]">{r.title || 'Untitled'}</p>
                  <p className="text-sm text-[var(--text-muted)]">{new Date(r.createdAt).toLocaleDateString()}</p>
                </div>
                <Button as={Link} to={`/report/${r._id}`} variant="ghost" size="sm">View</Button>
              </div>
            ))}
            {reports.length === 0 && (
              <div className="card p-6 text-center">
                <p className="text-[var(--text-muted)] mb-4">No reports yet.</p>
                <Button onClick={() => navigate('/interview')} variant="primary" size="sm">Create your first report</Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
