import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { apiClient } from '../services/apiClient'
import { ArrowRight, Download, RefreshCw, ChevronRight } from 'lucide-react'
import gsap from 'gsap'
import { Button } from '../components/ui/Button'
import { ScrollReveal } from '../components/ui/ScrollReveal'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { Card } from '../components/ui/Card'

function ReportPage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const { interviewId } = useParams()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const containerRef = useRef(null)
  const gaugeRef = useRef(null)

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
      gsap.from('.anim-section', {
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
      })

      // Animate the gauge needle
      if (report && gaugeRef.current) {
        const score = report.matchScore || 0
        const angle = -130 + (score / 100) * 270
        gsap.to(gaugeRef.current, {
          rotate: angle,
          duration: 1.2,
          ease: 'power3.out',
          delay: 0.5,
          transformOrigin: 'center center',
        })
      }
    }, containerRef)

    return () => ctx.revert()
  }, [report])

  const severityColor = (severity) => {
    switch (severity) {
      case 'high': return 'text-danger bg-danger/10 border-danger/20'
      case 'medium': return 'text-accent bg-accent/10 border-accent/20'
      case 'low': return 'text-text-secondary bg-text-muted/10 border-text-muted/20'
      default: return 'text-text-secondary'
    }
  }

  const getGaugeColor = (score) => {
    if (score >= 80) return 'text-accent'
    if (score >= 60) return 'text-text-secondary'
    return 'text-danger'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-base)] text-[var(--text-primary)] grid-bg">
        <div className="w-10 h-10 hairline border-[var(--accent)] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-mono text-text-muted">Loading report…</p>
      </div>
    )
  }

  if (!report) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-base)] text-[var(--text-primary)] grid-bg p-8">
        <Card className="p-10 text-center max-w-md w-full">
          <div className="w-12 h-12 rounded-lg bg-danger/10 flex items-center justify-center text-danger mb-4">
            <RefreshCw size={20} />
          </div>
          <h2 className="text-xl font-medium mb-2">{error || 'Report not found'}</h2>
          <Button onClick={() => navigate('/dashboard')} variant="primary">
            Back to dashboard
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="min-h-screen flex flex-col bg-[var(--bg-base)] text-[var(--text-primary)] font-sans grid-bg">
      {/* Navigation */}
      <nav className="relative z-10 max-w-7xl mx-auto px-8 h-20 flex items-center justify-between hairline border-b border-[var(--hairline)]">
        <div
          className="flex items-center space-x-4 cursor-pointer group"
          onClick={() => navigate('/dashboard')}
        >
          <div className="w-9 h-9 hairline rounded-lg flex items-center justify-center text-accent font-bold text-sm group-hover:border-accent transition-colors bg-accent/10">
            SGA
          </div>
          <div className="flex flex-col">
            <span className="font-display font-semibold tracking-tight text-sm text-text-primary">
              Skill Gap Analyzer
            </span>
            <span className="text-[2xs] text-text-muted font-mono tracking-wider">
              Report · {report.title}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() =>
              window.location.href = `/api/interview/resume/pdf/${interviewId}`
            }
            className="btn btn-outline text-sm"
          >
            <Download size={14} /> Download resume PDF
          </button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
            Back to dashboard
          </Button>
        </div>
      </nav>

      <main className="relative z-10 flex-1 max-w-7xl mx-auto px-8 py-10">
        <div className="anim-section mb-10">
          <SectionHeader title="Interview report" description={report.title} />
        </div>

        {/* Match Score Gauge (3D) */}
        <ScrollReveal variant="fade-up" className="anim-section mb-14">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div className="relative">
              <div className="flex justify-center">
                <div
                  ref={gaugeRef}
                  className="relative w-48 h-24 mx-auto transition-transform duration-1000"
                  style={{ transformOrigin: 'center center' }}
                >
                  {/* Gauge arc */}
                  <svg
                    className="w-full h-full"
                    viewBox="0 0 120 60"
                    style={{ transform: 'rotateX(60deg)' }}
                  >
                    <path
                      d="M 15 50 A 35 35 0 0 1 105 50"
                      stroke="var(--hairline)"
                      strokeWidth="10"
                      fill="none"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M 15 50 A 35 35 0 0 ${report.matchScore >= 50 ? 1 : 0} 105 50`}
                      stroke="var(--accent)"
                      strokeWidth="10"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray="220"
                      strokeDashoffset={220 - (220 * (report.matchScore || 0)) / 100}
                      className="transition-all duration-1000 ease-out"
                    />
                    <circle cx="60" cy="50" r="4" fill="var(--accent)" />
                  </svg>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2">
                    <span
                      className={cn(
                        'text-4xl font-display font-bold',
                        getGaugeColor(report.matchScore || 0),
                      )}
                    >
                      {report.matchScore ?? '--'}
                    </span>
                    <span className="text-[2xs] font-mono uppercase tracking-wider text-text-muted mt-1 block">
                      Match score
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex justify-between mt-6 text-[2xs] font-mono text-text-muted">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>

            <div className="space-y-6">
              <div className="p-6 rounded-xl hairline border-[var(--hairline)] bg-bg-card">
                <p className="text-[2xs] font-mono uppercase tracking-wider text-text-muted mb-1">Overall match</p>
                <p className="text-2xl font-display font-bold text-text-primary">
                  {report.matchScore ?? '--'}%
                </p>
                <p className="text-sm text-text-secondary mt-2 font-light">
                  Your profile aligns with {report.matchScore >= 70
                    ? 'most of the requirements'
                    : report.matchScore >= 40
                      ? 'a good portion of the requirements'
                      : 'some of the requirements'}
                    . There is room to close the gap.
                </p>
              </div>

              <div className="flex items-center space-x-2 p-4 rounded-lg bg-bg-elevated hairline border-hairline">
                <Download size={16} className="text-accent" />
                <span className="text-sm font-medium text-text-primary">
                  Download tailored resume
                </span>
              </div>
            </div>
          </div>
        </ScrollReveal>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Skill Gaps */}
          <div className="lg:col-span-2 space-y-8">
            <ScrollReveal variant="fade-up" className="anim-section">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-display text-lg font-semibold tracking-tight">Skill gaps</h3>
                    <p className="text-[2xs] text-text-muted font-mono uppercase tracking-wider">
                      Focus areas to close
                    </p>
                  </div>
                  <span
                    className={cn(
                      'text-xs font-mono font-bold px-2 py-1 rounded hairline',
                      report.skillGaps.some((g) => g.severity === 'high')
                        ? 'border-danger text-danger bg-danger/10'
                        : report.skillGaps.some((g) => g.severity === 'medium')
                          ? 'border-accent text-accent bg-accent/10'
                          : 'border-text-muted text-text-secondary bg-text-muted/10',
                    )}
                  >
                    {report.skillGaps.length} gap{report.skillGaps.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <div className="space-y-3">
                  {report.skillGaps.map((gap, i) => (
                    <TiltCard key={gap.skill} padding="p-4" maxTilt={5} className="group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded flex items-center justify-center text-[10px] font-bold font-mono shadow-sm">
                            {i + 1}
                          </div>
                          <span className="font-medium text-text-primary">{gap.skill}</span>
                        </div>
                        <span className={cn('text-xs font-bold font-mono uppercase tracking-wider', severityColor(gap.severity))}>
                          {gap.severity}
                        </span>
                      </div>
                      <div className="mt-3 h-1.5 bg-hairline rounded-full overflow-hidden">
                        <div
                          className="h-full transition-all duration-1000 ease-out"
                          style={{
                            width:
                              gap.severity === 'high' ? '100%' : gap.severity === 'medium' ? '65%' : '35%',
                            backgroundColor:
                              gap.severity === 'high'
                                ? 'var(--danger)'
                                : gap.severity === 'medium'
                                  ? 'var(--accent)'
                                  : 'var(--text-muted)',
                          }}
                        />
                      </div>
                    </TiltCard>
                  ))}
                </div>
              </Card>
            </ScrollReveal>

            {/* Technical Questions */}
            <ScrollReveal variant="fade-up" className="anim-section mt-8">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-display text-lg font-semibold tracking-tight">Technical questions</h3>
                  <span className="text-xs font-mono font-bold text-text-muted uppercase tracking-wider">
                    {report.technicalQuestions?.length} questions
                  </span>
                </div>

                <div className="space-y-4">
                  {report.technicalQuestions?.map((q, i) => (
                    <TiltCard key={i} padding="p-5" maxTilt={4}>
                      <div className="flex items-start space-x-3 mb-3">
                        <div className="w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center text-accent text-xs font-bold shrink-0">
                          {i + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-text-primary">{q.question}</p>
                          <p className="text-[2xs] text-text-muted font-mono uppercase tracking-wider mt-1">
                            Why this is asked
                          </p>
                        </div>
                      </div>
                      <div className="bg-bg-elevated rounded-lg p-4 hairline border-hairline">
                        <p className="text-sm text-text-secondary font-light leading-relaxed">
                          {q.answer}
                        </p>
                        <p className="mt-3 text-[2xs] font-mono uppercase tracking-wider text-text-muted">
                          Intention: {q.intention}
                        </p>
                      </div>
                    </TiltCard>
                  ))}
                </div>
              </Card>
            </ScrollReveal>
          </div>

          {/* Right: Behavioral + Prep Plan */}
          <div className="lg:col-span-1 space-y-8">
            <ScrollReveal variant="fade-up" className="anim-section">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-display text-lg font-semibold tracking-tight">Behavioral questions</h3>
                  <span className="text-xs font-mono font-bold text-text-muted uppercase tracking-wider">
                    {report.behavioralQuestions?.length} questions
                  </span>
                </div>
                <div className="space-y-4">
                  {report.behavioralQuestions?.map((q, i) => (
                    <TiltCard key={i} padding="p-5" maxTilt={4}>
                      <div className="flex items-start space-x-3 mb-3">
                        <div className="w-6 h-6 rounded-full bg-text-muted/20 flex items-center justify-center text-text-secondary text-xs font-bold shrink-0">
                          {i + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-text-primary">{q.question}</p>
                          <div className="bg-bg-elevated rounded-lg p-3 hairline border-hairline mt-2">
                            <p className="text-sm text-text-secondary font-light leading-relaxed">
                              {q.answer}
                            </p>
                            <p className="mt-1.5 text-[2xs] font-mono uppercase tracking-wider text-text-muted">
                              Intention: {q.intention}
                            </p>
                          </div>
                        </div>
                      </div>
                    </TiltCard>
                  ))}
                </div>
              </Card>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" className="anim-section">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-display text-lg font-semibold tracking-tight">Prep plan</h3>
                  <span className="text-xs font-mono font-bold text-text-muted uppercase tracking-wider">
                    {report.preparationPlan?.length} days
                  </span>
                </div>
                <div className="space-y-4">
                  {report.preparationPlan?.map((day) => (
                    <TiltCard key={day.day} padding="p-4" maxTilt={4}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono font-bold text-accent uppercase tracking-wider">
                          Day {day.day}
                        </span>
                        <span className="text-xs font-medium text-text-primary">{day.focus}</span>
                      </div>
                      <div className="space-y-1">
                        {day.tasks?.map((task, ti) => (
                          <div key={ti} className="flex items-start space-x-2">
                            <span className="mt-0.5 text-accent">▹</span>
                            <p className="text-sm text-text-secondary font-light leading-relaxed">
                              {task}
                            </p>
                          </div>
                        ))}
                      </div>
                    </TiltCard>
                  ))}
                </div>
              </Card>
            </ScrollReveal>
          </div>
        </div>
      </main>
    </div>
  )
}

function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

export default ReportPage
