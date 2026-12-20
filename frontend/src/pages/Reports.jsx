import React, { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { apiClient } from '../services/apiClient'
import { ArrowRight, BarChart3, ChevronRight } from 'lucide-react'
import gsap from 'gsap'
import { Button } from '../components/ui/Button'
import { ScrollReveal } from '../components/ui/ScrollReveal'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { Card } from '../components/ui/Card'

function ReportsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const containerRef = useRef(null)

  useEffect(() => {
    const loadReports = async () => {
      try {
        const data = await apiClient.get('/interview/')
        setReports(data.interviewReports || [])
      } catch (err) {
        setReports([])
      } finally {
        setLoading(false)
      }
    }
    loadReports()
  }, [])

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      gsap.from('.anim-report', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.reports-list',
          start: 'top 85%',
        },
      })
    }, containerRef)

    return () => ctx.revert()
  }, [reports.length])

  return (
    <div ref={containerRef} className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] font-sans grid-bg">
      <nav className="relative z-10 max-w-7xl mx-auto px-8 h-20 flex items-center justify-between hairline border-b border-[var(--hairline)]">
        <div
          className="flex items-center space-x-4 cursor-pointer group"
          onClick={() => navigate('/dashboard')}
        >
          <div className="w-9 h-9 hairline rounded-lg flex items-center justify-center text-accent font-bold text-sm group-hover:border-accent transition-colors bg-accent/10">
            Interview Prep AI
          </div>
          <div className="flex flex-col">
            <span className="font-display font-semibold tracking-tight text-sm text-text-primary">
              Skill Gap Analyzer
            </span>
            <span className="text-[2xs] text-text-muted font-mono tracking-wider">
              All reports
            </span>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
          Back to dashboard
        </Button>
      </nav>

      <main className="relative z-10 max-w-4xl mx-auto px-8 py-10">
        <div className="mb-10">
          <SectionHeader title="All reports" description="Every interview report you've generated, ordered by most recent." />
        </div>

        <div className="reports-list space-y-4">
          {loading ? (
            <div className="h-64 flex items-center justify-center text-text-muted text-sm">
              Loading reports…
            </div>
          ) : reports.length === 0 ? (
            <Card className="p-16 text-center">
              <div className="w-16 h-16 rounded-xl bg-bg-elevated flex items-center justify-center text-text-muted mx-auto mb-4">
                <BarChart3 size={28} />
              </div>
              <h3 className="font-display text-lg font-semibold tracking-tight mb-2">
                No reports yet
              </h3>
              <p className="text-text-secondary text-sm font-light max-w-xs mx-auto">
                Generate your first interview report to see it here.
              </p>
              <Button
                onClick={() => navigate('/interview')}
                variant="primary"
                className="mt-6"
              >
                Create report
              </Button>
            </Card>
          ) : (
            reports.map((report) => (
              <Link
                key={report._id}
                to={`/report/${report._id}`}
                className="anim-report TiltCard-styled group flex items-center justify-between p-5 rounded-xl hairline border-hairline bg-bg-card hover:border-accent/50 transition-colors cursor-pointer"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-[2xs] font-mono font-bold uppercase tracking-wider text-text-muted">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                    <span
                      className={cn(
                        'text-xs font-bold font-mono px-2 py-0.5 rounded hairline',
                        (report.matchScore || 0) >= 70
                          ? 'border-accent text-accent bg-accent/10'
                          : (report.matchScore || 0) >= 40
                            ? 'border-text-secondary text-text-secondary bg-text-muted/10'
                            : 'border-danger text-danger bg-danger/10',
                      )}
                    >
                      {report.matchScore ?? '--'}%
                    </span>
                  </div>
                  <h3 className="font-medium text-text-primary truncate">
                    {report.title || 'Untitled Report'}
                  </h3>
                  <p className="text-[2xs] text-text-muted font-light mt-1">
                    {report.jobDescription?.slice(0, 80)}...
                  </p>
                </div>
                <ChevronRight size={14} className="text-text-muted group-hover:text-accent transition-colors" />
              </Link>
            ))
          )}
        </div>

        {reports.length > 0 && (
          <div className="mt-12 flex justify-center">
            <Button variant="outline" size="sm">
              View all
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}

function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

export default ReportsPage
