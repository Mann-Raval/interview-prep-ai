import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { apiClient } from '../services/apiClient'
import { Download, ChevronDown, Code, Users, Calendar, Sparkles } from 'lucide-react'
import gsap from 'gsap'

function ReportPage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const { interviewId } = useParams()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('technical') // 'technical' | 'behavioral' | 'roadmap'
  const [expandedCards, setExpandedCards] = useState({})
  const containerRef = useRef(null)

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true })
      return
    }
    loadReport()
  }, [isAuthenticated, navigate, interviewId])

  const loadReport = async () => {
    try {
      const data = await apiClient.get(`/interview/report/${interviewId}`)
      setReport(data.interviewReport)
    } catch (err) {
      setError(err.data?.message || 'Failed to load report.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      gsap.from('.anim-content', {
        y: 20,
        opacity: 0,
        duration: 0.6,
        ease: 'power3.out',
      })
    }, containerRef)

    return () => ctx.revert()
  }, [activeTab, report])

  const toggleCard = (index) => {
    setExpandedCards((prev) => ({
      ...prev,
      [index]: !prev[index],
    }))
  }

  const severityColor = (severity) => {
    switch (severity) {
      case 'high': return 'text-danger bg-danger/10 border-danger/20'
      case 'medium': return 'text-accent bg-accent/10 border-accent/20'
      case 'low': return 'text-text-secondary bg-text-muted/10 border-text-muted/20'
      default: return 'text-text-secondary bg-text-muted/10 border-text-muted/20'
    }
  }

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[var(--bg-base)] text-[var(--text-primary)]">
        <div className="w-10 h-10 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-mono text-text-muted">Loading report...</p>
      </div>
    )
  }

  if (!report) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[var(--bg-base)] text-[var(--text-primary)] p-8">
        <div className="bg-[var(--bg-card)] border border-[var(--hairline)] rounded-xl p-8 text-center max-w-md w-full">
          <h2 className="text-xl font-semibold mb-2">{error || 'Report not found'}</h2>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 px-4 py-2 bg-[var(--accent)] text-[var(--bg-base)] rounded-lg font-medium text-sm"
          >
            Back to dashboard
          </button>
        </div>
      </div>
    )
  }

  const matchScore = report.matchScore ?? 82
  const technicalQuestions = report.technicalQuestions || []
  const behavioralQuestions = report.behavioralQuestions || []
  const roadmap = report.preparationPlan || []
  const skillGaps = report.skillGaps || []

  // Current active items count
  const activeCount =
    activeTab === 'technical'
      ? technicalQuestions.length
      : activeTab === 'behavioral'
      ? behavioralQuestions.length
      : roadmap.length

  return (
    <div
      ref={containerRef}
      className="h-screen w-screen overflow-hidden flex bg-[var(--bg-base)] text-[var(--text-primary)] font-sans"
    >
      {/* 1. Left Sidebar (~240px-260px fixed width) */}
      <aside className="w-[260px] h-full flex flex-col justify-between p-6 border-r border-[var(--hairline)] bg-[var(--bg-base)] shrink-0 select-none">
        <div>
          {/* Logo / Brand */}
          <div
            className="flex items-center space-x-3 cursor-pointer mb-8"
            onClick={() => navigate('/dashboard')}
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--accent)]/10 border border-[var(--accent)]/30 flex items-center justify-center text-[var(--accent)] font-bold text-xs">
              AI
            </div>
            <div className="flex flex-col">
              <span className="font-display font-semibold text-sm tracking-tight text-[var(--text-primary)]">
                Interview Prep AI
              </span>
              <span className="text-[10px] text-[var(--text-muted)] font-mono tracking-wider truncate max-w-[150px]">
                {report.title}
              </span>
            </div>
          </div>

          {/* Sections Header */}
          <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-3">
            SECTIONS
          </div>

          {/* Navigation Buttons */}
          <nav className="flex flex-col gap-2">
            <button
              onClick={() => setActiveTab('technical')}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                activeTab === 'technical'
                  ? 'bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <Code size={16} />
              <span>Technical Questions</span>
            </button>

            <button
              onClick={() => setActiveTab('behavioral')}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                activeTab === 'behavioral'
                  ? 'bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <Users size={16} />
              <span>Behavioral Questions</span>
            </button>

            <button
              onClick={() => setActiveTab('roadmap')}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                activeTab === 'roadmap'
                  ? 'bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <Calendar size={16} />
              <span>Road Map</span>
            </button>
          </nav>
        </div>

        {/* Bottom CTA */}
        <div>
          <button
            onClick={() => (window.location.href = `/api/interview/resume/pdf/${interviewId}`)}
            className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-full bg-[var(--accent)] text-[var(--bg-base)] font-medium text-sm hover:opacity-90 transition-opacity shadow-sm"
          >
            <Sparkles size={15} />
            <span>Download Resume</span>
          </button>
        </div>
      </aside>

      {/* 2. Center Main Content Area (flex: 1, independent vertical scrolling) */}
      <main className="flex-1 h-full overflow-y-auto px-10 py-8 bg-[var(--bg-base)]">
        <div className="max-w-3xl mx-auto anim-content">
          {/* Header Row */}
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-[var(--hairline)]">
            <div className="flex items-center space-x-3">
              <h1 className="text-xl font-display font-semibold tracking-tight capitalize">
                {activeTab === 'technical'
                  ? 'Technical Questions'
                  : activeTab === 'behavioral'
                  ? 'Behavioral Questions'
                  : 'Preparation Road Map'}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--hairline)]">
                {activeCount} {activeTab === 'roadmap' ? 'days' : 'questions'}
              </span>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              ← Dashboard
            </button>
          </div>

          {/* Content Views */}
          {activeTab === 'technical' && (
            <div className="flex flex-col gap-4">
              {technicalQuestions.map((q, i) => {
                const isExpanded = !!expandedCards[i]
                return (
                  <div
                    key={i}
                    onClick={() => toggleCard(i)}
                    className="bg-[var(--bg-card)] border border-[var(--hairline)] rounded-xl p-5 cursor-pointer transition-all hover:border-[var(--accent)]/40"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start space-x-3 flex-1">
                        <span className="px-2.5 py-1 rounded-md bg-[var(--accent)]/10 text-[var(--accent)] font-mono text-xs font-bold shrink-0 mt-0.5">
                          Q{i + 1}
                        </span>
                        <div className="flex-1">
                          <p className="font-medium text-[var(--text-primary)] leading-normal">
                            {q.question}
                          </p>
                          <p className="text-xs text-[var(--text-muted)] mt-1">
                            <strong className="font-mono uppercase tracking-wider text-[10px]">Intention:</strong> {q.intention}
                          </p>
                        </div>
                      </div>
                      <ChevronDown
                        size={18}
                        className={`text-[var(--text-muted)] transition-transform duration-300 shrink-0 mt-1 ${
                          isExpanded ? 'rotate-180 text-[var(--accent)]' : ''
                        }`}
                      />
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-[var(--hairline)] text-sm text-[var(--text-secondary)] font-light leading-relaxed animate-fade-in">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] mb-1">
                          Recommended Approach:
                        </p>
                        {q.answer}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {activeTab === 'behavioral' && (
            <div className="flex flex-col gap-4">
              {behavioralQuestions.map((q, i) => {
                const isExpanded = !!expandedCards[i]
                return (
                  <div
                    key={i}
                    onClick={() => toggleCard(i)}
                    className="bg-[var(--bg-card)] border border-[var(--hairline)] rounded-xl p-5 cursor-pointer transition-all hover:border-[var(--accent)]/40"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start space-x-3 flex-1">
                        <span className="px-2.5 py-1 rounded-md bg-[var(--bg-elevated)] text-[var(--text-secondary)] font-mono text-xs font-bold shrink-0 mt-0.5 border border-[var(--hairline)]">
                          B{i + 1}
                        </span>
                        <div className="flex-1">
                          <p className="font-medium text-[var(--text-primary)] leading-normal">
                            {q.question}
                          </p>
                          <p className="text-xs text-[var(--text-muted)] mt-1">
                            <strong className="font-mono uppercase tracking-wider text-[10px]">Intention:</strong> {q.intention}
                          </p>
                        </div>
                      </div>
                      <ChevronDown
                        size={18}
                        className={`text-[var(--text-muted)] transition-transform duration-300 shrink-0 mt-1 ${
                          isExpanded ? 'rotate-180 text-[var(--accent)]' : ''
                        }`}
                      />
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-[var(--hairline)] text-sm text-[var(--text-secondary)] font-light leading-relaxed animate-fade-in">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] mb-1">
                          Recommended Approach:
                        </p>
                        {q.answer}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {activeTab === 'roadmap' && (
            <div className="flex flex-col gap-4">
              {roadmap.map((day, i) => {
                const isExpanded = !!expandedCards[i]
                return (
                  <div
                    key={i}
                    onClick={() => toggleCard(i)}
                    className="bg-[var(--bg-card)] border border-[var(--hairline)] rounded-xl p-5 cursor-pointer transition-all hover:border-[var(--accent)]/40"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start space-x-3 flex-1">
                        <span className="px-2.5 py-1 rounded-md bg-[var(--accent)]/10 text-[var(--accent)] font-mono text-xs font-bold shrink-0 mt-0.5">
                          Day {day.day || i + 1}
                        </span>
                        <div className="flex-1">
                          <p className="font-medium text-[var(--text-primary)] leading-normal">
                            {day.focus}
                          </p>
                          <p className="text-xs text-[var(--text-muted)] mt-1">
                            {day.tasks?.length || 0} tasks planned
                          </p>
                        </div>
                      </div>
                      <ChevronDown
                        size={18}
                        className={`text-[var(--text-muted)] transition-transform duration-300 shrink-0 mt-1 ${
                          isExpanded ? 'rotate-180 text-[var(--accent)]' : ''
                        }`}
                      />
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-[var(--hairline)] space-y-2 animate-fade-in">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] mb-2">
                          Tasks for Today:
                        </p>
                        <ul className="list-disc list-inside space-y-1.5 text-sm text-[var(--text-secondary)] font-light">
                          {day.tasks?.map((task, ti) => (
                            <li key={ti}>{task}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </main>

      {/* 3. Right Sidebar (~280px-300px fixed width) */}
      <aside className="w-[300px] h-full flex flex-col p-6 border-l border-[var(--hairline)] bg-[var(--bg-base)] shrink-0 overflow-y-auto select-none">
        {/* Top Section: Match Score */}
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-4">
            MATCH SCORE
          </div>
          <div className="flex flex-col items-center justify-center py-4 bg-[var(--bg-card)] border border-[var(--hairline)] rounded-2xl">
            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="var(--hairline)"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="var(--accent)"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * matchScore) / 100}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-display font-bold text-[var(--text-primary)]">
                  {matchScore}
                </span>
                <span className="text-[10px] font-mono text-[var(--accent)] font-semibold">
                  %
                </span>
              </div>
            </div>
            <p className="text-xs text-[var(--text-secondary)] font-medium mt-3 text-center px-4">
              Strong match for this role
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="my-6 w-full h-[1px] bg-[var(--hairline)]" />

        {/* Bottom Section: Skill Gaps */}
        <div className="flex-1 overflow-y-auto">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-3">
            SKILL GAPS
          </div>
          <div className="flex flex-col gap-2.5">
            {skillGaps.map((gap, i) => (
              <div
                key={i}
                className="p-3 bg-[var(--bg-card)] border border-[var(--hairline)] rounded-lg flex items-center justify-between gap-2"
              >
                <span className="text-xs font-medium text-[var(--text-primary)] line-clamp-1">
                  {gap.skill}
                </span>
                <span
                  className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border shrink-0 ${severityColor(
                    gap.severity
                  )}`}
                >
                  {gap.severity}
                </span>
              </div>
            ))}
            {skillGaps.length === 0 && (
              <p className="text-xs text-[var(--text-muted)] italic">No significant skill gaps identified.</p>
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}

export default ReportPage
