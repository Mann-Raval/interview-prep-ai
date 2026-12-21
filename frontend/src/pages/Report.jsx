import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { apiClient, getErrorMessage } from '../services/apiClient'
import { Button } from '../components/ui/Button'
import { ChevronDown, ArrowLeft, Download, FileText, AlertCircle, Loader2 } from 'lucide-react'

export default function ReportPage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const { interviewId } = useParams()

  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [downloading, setDownloading] = useState(false)
  const [pdfError, setPdfError] = useState('')

  const [expandedTech, setExpandedTech] = useState({})
  const [expandedBehavioral, setExpandedBehavioral] = useState({})
  const [expandedPlan, setExpandedPlan] = useState({})

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true })
      return
    }
    const loadReport = async () => {
      try {
        const data = await apiClient.get(`/interview/report/${interviewId}`)
        setReport(data.interviewReport || data)
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    }
    loadReport()
  }, [isAuthenticated, navigate, interviewId])

  const downloadPdf = async () => {
    setDownloading(true)
    setPdfError('')
    try {
      const res = await apiClient.postBlob(`/interview/resume/pdf/${interviewId}`)
      const blob = await res.blob()
      if (!blob || blob.size === 0) throw new Error('The file was empty.')
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `resume-${interviewId}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      setPdfError(getErrorMessage(err))
    } finally {
      setDownloading(false)
    }
  }

  const toggleTech = (i) => {
    setExpandedTech((prev) => ({ ...prev, [i]: !prev[i] }))
  }

  const toggleBehavioral = (i) => {
    setExpandedBehavioral((prev) => ({ ...prev, [i]: !prev[i] }))
  }

  const togglePlan = (i) => {
    setExpandedPlan((prev) => ({ ...prev, [i]: !prev[i] }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 min-h-[60vh]">
        <div className="flex flex-col items-center space-y-3">
          <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" />
          <p className="text-sm text-[var(--text-muted)]">Loading report…</p>
        </div>
      </div>
    )
  }

  if (error || !report) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 flex justify-center">
        <div className="card p-8 max-w-md w-full text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-full bg-[var(--danger-dim)] flex items-center justify-center text-[var(--danger)]">
            <AlertCircle size={24} />
          </div>
          <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">Report not found</h2>
          <p className="text-sm text-[var(--text-secondary)] break-words" role="alert">
            {error || 'The requested interview report could not be found.'}
          </p>
          <div className="pt-2">
            <Button variant="primary" onClick={() => navigate('/reports')}>
              Back to reports
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const matchScore = typeof report.matchScore === 'number' ? report.matchScore : null
  const technicalQuestions = report.technicalQuestions || []
  const behavioralQuestions = report.behavioralQuestions || []
  const preparationPlan = report.preparationPlan || report.roadmap || []
  const skillGaps = report.skillGaps || []

  const isEmpty = matchScore === null && technicalQuestions.length === 0 && behavioralQuestions.length === 0 && skillGaps.length === 0 && preparationPlan.length === 0

  if (isEmpty) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-10 md:py-14">
        <div className="card p-8 sm:p-10 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-full bg-[var(--bg-elevated)] border border-[var(--hairline)] flex items-center justify-center text-[var(--text-muted)]">
            <FileText size={24} />
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--text-primary)]">
            This report came back empty
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto break-words">
            The AI service didn't return any content for it.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button variant="primary" onClick={() => navigate('/interview')}>
              Create a new report
            </Button>
            <Button variant="secondary" onClick={() => navigate('/reports')}>
              Back to reports
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const getSeverityColor = (severity) => {
    const s = String(severity || '').toLowerCase()
    if (s === 'high') return 'bg-[var(--danger-dim)] text-[var(--danger)] border-[var(--danger)]'
    if (s === 'medium') return 'bg-[var(--warning-dim)] text-[var(--warning)] border-[var(--warning)]'
    if (s === 'low') return 'bg-[var(--success-dim)] text-[var(--success)] border-[var(--success)]'
    return 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--hairline)]'
  }

  const formattedDate = report.createdAt ? new Date(report.createdAt).toLocaleDateString() : ''

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 md:py-14">
      {/* Top block */}
      <div className="mb-8">
        <div className="mb-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/reports')} className="gap-2 text-[var(--text-secondary)]">
            <ArrowLeft size={16} />
            Back to all reports
          </Button>
        </div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-[var(--text-primary)]">
          {report.title || 'Interview Analysis Report'}
        </h1>
        {formattedDate && (
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Generated on {formattedDate}
          </p>
        )}
      </div>

      {/* Main layout */}
      <div className="mt-8 grid lg:grid-cols-[280px_1fr] gap-8 items-start">
        {/* Left aside */}
        <aside className="lg:sticky lg:top-24 space-y-6">
          <div className="card p-6 space-y-6">
            <div>
              <p className="text-sm text-[var(--text-muted)]">Match score</p>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-4xl font-display font-bold text-[var(--text-primary)]">
                  {matchScore !== null ? matchScore : '—'}
                </span>
                {matchScore !== null && (
                  <span className="text-2xl font-display font-bold text-[var(--accent)]">%</span>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-3">Skill gaps</h3>
              {skillGaps.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">No significant skill gaps identified.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {skillGaps.map((gap, index) => {
                    const sev = String(gap.severity || 'low').toLowerCase()
                    const sevClass = getSeverityColor(sev)
                    return (
                      <span
                        key={index}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium flex items-center gap-1.5 ${sevClass}`}
                      >
                        <span>{gap.skill}</span>
                        <span className="text-[var(--text-muted)] font-normal">· {gap.severity}</span>
                      </span>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="pt-2">
              <Button
                variant="primary"
                className="w-full gap-2"
                onClick={downloadPdf}
                disabled={downloading}
              >
                {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                <span>{downloading ? 'Preparing PDF…' : 'Download resume PDF'}</span>
              </Button>
              {pdfError && (
                <div className="mt-3 text-xs text-[var(--danger)] bg-[var(--danger-dim)] p-2.5 rounded-lg border border-[var(--danger)] break-words" role="alert">
                  {pdfError}
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Main column */}
        <div className="card p-6 sm:p-8 space-y-10">
          {/* Technical questions section */}
          <section>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)] mb-4">
              Technical questions
            </h2>
            {technicalQuestions.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No technical questions available.</p>
            ) : (
              <div className="space-y-3">
                {technicalQuestions.map((q, i) => {
                  const isExpanded = !!expandedTech[i]
                  return (
                    <div key={i} className="border border-[var(--hairline)] rounded-xl overflow-hidden">
                      <button
                        type="button"
                        className="w-full flex items-start justify-between gap-4 text-left p-4 bg-[var(--bg-card)] hover:bg-[var(--bg-elevated)] transition-colors"
                        aria-expanded={isExpanded}
                        aria-controls={`tech-panel-${i}`}
                        onClick={() => toggleTech(i)}
                      >
                        <div className="flex items-start gap-3">
                          <span className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--hairline)] text-xs font-medium text-[var(--text-secondary)] shrink-0">
                            T{i + 1}
                          </span>
                          <span className="font-medium text-sm text-[var(--text-primary)]">
                            {q.question}
                          </span>
                        </div>
                        <ChevronDown
                          size={18}
                          className={`text-[var(--text-muted)] transition-transform duration-200 shrink-0 mt-0.5 ${
                            isExpanded ? 'rotate-180 text-[var(--accent)]' : ''
                          }`}
                        />
                      </button>
                      {isExpanded && (
                        <div
                          id={`tech-panel-${i}`}
                          className="px-4 pb-4 pt-2 border-t border-[var(--hairline)] space-y-3 bg-[var(--bg-base)]"
                        >
                          {q.intention && (
                            <div>
                              <p className="text-xs font-medium text-[var(--text-muted)] mb-0.5">Intention</p>
                              <p className="text-sm text-[var(--text-secondary)]">{q.intention}</p>
                            </div>
                          )}
                          <div>
                            <p className="text-xs font-medium text-[var(--text-muted)] mb-0.5">Recommended Answer</p>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{q.answer || '—'}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Behavioral questions section */}
          <section>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)] mb-4">
              Behavioral questions
            </h2>
            {behavioralQuestions.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No behavioral questions available.</p>
            ) : (
              <div className="space-y-3">
                {behavioralQuestions.map((q, i) => {
                  const isExpanded = !!expandedBehavioral[i]
                  return (
                    <div key={i} className="border border-[var(--hairline)] rounded-xl overflow-hidden">
                      <button
                        type="button"
                        className="w-full flex items-start justify-between gap-4 text-left p-4 bg-[var(--bg-card)] hover:bg-[var(--bg-elevated)] transition-colors"
                        aria-expanded={isExpanded}
                        aria-controls={`behavioral-panel-${i}`}
                        onClick={() => toggleBehavioral(i)}
                      >
                        <div className="flex items-start gap-3">
                          <span className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--hairline)] text-xs font-medium text-[var(--text-secondary)] shrink-0">
                            B{i + 1}
                          </span>
                          <span className="font-medium text-sm text-[var(--text-primary)]">
                            {q.question}
                          </span>
                        </div>
                        <ChevronDown
                          size={18}
                          className={`text-[var(--text-muted)] transition-transform duration-200 shrink-0 mt-0.5 ${
                            isExpanded ? 'rotate-180 text-[var(--accent)]' : ''
                          }`}
                        />
                      </button>
                      {isExpanded && (
                        <div
                          id={`behavioral-panel-${i}`}
                          className="px-4 pb-4 pt-2 border-t border-[var(--hairline)] space-y-3 bg-[var(--bg-base)]"
                        >
                          {q.intention && (
                            <div>
                              <p className="text-xs font-medium text-[var(--text-muted)] mb-0.5">Intention</p>
                              <p className="text-sm text-[var(--text-secondary)]">{q.intention}</p>
                            </div>
                          )}
                          <div>
                            <p className="text-xs font-medium text-[var(--text-muted)] mb-0.5">Recommended Answer</p>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{q.answer || '—'}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Preparation plan section */}
          <section>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)] mb-4">
              Preparation plan
            </h2>
            {preparationPlan.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No preparation plan available.</p>
            ) : (
              <div className="space-y-4">
                {preparationPlan.map((day, i) => {
                  const dayNum = day.day || i + 1
                  const isExpanded = !!expandedPlan[i]
                  const tasks = day.tasks || []
                  return (
                    <div key={i} className="border border-[var(--hairline)] rounded-xl p-5 space-y-3 bg-[var(--bg-card)]">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <span className="text-xs font-medium text-[var(--text-muted)]">
                            Day {dayNum}
                          </span>
                          <p className="font-medium text-sm text-[var(--text-primary)]">
                            {day.focus || 'Focus Area'}
                          </p>
                        </div>
                        {tasks.length > 0 && (
                          <button
                            type="button"
                            onClick={() => togglePlan(i)}
                            className="text-xs text-[var(--accent)] font-medium hover:underline flex items-center gap-1 shrink-0"
                            aria-expanded={isExpanded}
                            aria-controls={`plan-panel-${i}`}
                          >
                            <span>{isExpanded ? 'Hide tasks' : `View ${tasks.length} tasks`}</span>
                            <ChevronDown size={14} className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                          </button>
                        )}
                      </div>

                      {tasks.length === 0 ? (
                        <p className="text-sm text-[var(--text-muted)] italic">No tasks listed for this day.</p>
                      ) : (
                        isExpanded && (
                          <div id={`plan-panel-${i}`} className="pt-3 border-t border-[var(--hairline)]">
                            <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--text-secondary)]">
                              {tasks.map((task, ti) => (
                                <li key={ti}>{task}</li>
                              ))}
                            </ul>
                          </div>
                        )
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
