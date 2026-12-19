import React, { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { apiClient } from '../services/apiClient'
import {
  ArrowRight,
  Monitor,
  BarChart3,
  FileText,
  Clock,
  Zap,
  ChevronRight,
} from 'lucide-react'
import gsap from 'gsap'
import { Button } from '../components/ui/Button'
import { ScrollReveal } from '../components/ui/ScrollReveal'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { SkillSphere } from '../components/ui/SkillSphere'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'

function DashboardPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const containerRef = useRef(null)

  const allSkills = [
    { skill: 'React', severity: 'low' },
    { skill: 'Node.js', severity: 'medium' },
    { skill: 'Python', severity: 'low' },
    { skill: 'System Design', severity: 'high' },
    { skill: 'GraphQL', severity: 'medium' },
    { skill: 'PostgreSQL', severity: 'low' },
    { skill: 'Redis', severity: 'medium' },
    { skill: 'Docker', severity: 'medium' },
    { skill: 'Kubernetes', severity: 'high' },
    { skill: 'TypeScript', severity: 'low' },
  ]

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
      gsap.from('.anim-stat', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
      })
      gsap.from('.anim-report', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.reports-section',
          start: 'top 85%',
        },
      })
    }, containerRef)

    return () => ctx.revert()
  }, [reports.length])

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (err) {
      // ignore
    }
  }

  const matchScores = reports.map((r) => r.matchScore || 0)
  const avgScore =
    matchScores.length > 0
      ? Math.round(matchScores.reduce((a, b) => a + b, 0) / matchScores.length)
      : 0

  return (
    <div ref={containerRef} className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] relative overflow-hidden font-sans grid-bg">
      {/* Navigation */}
      <nav className="relative z-10 max-w-7xl mx-auto px-8 h-20 flex items-center justify-between hairline border-b border-[var(--hairline)]">
        <div
          className="flex items-center space-x-4 cursor-pointer group"
          onClick={() => navigate('/')}
        >
          <div className="w-9 h-9 hairline rounded-lg flex items-center justify-center text-accent font-bold text-sm group-hover:border-accent transition-colors bg-accent/10">
            SGA
          </div>
          <div className="flex flex-col">
            <span className="font-display font-semibold tracking-tight text-sm text-text-primary">
              Skill Gap Analyzer
            </span>
            <span className="text-[2xs] text-text-muted font-mono tracking-wider">
              Dashboard
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            Log out
          </Button>
        </div>
      </nav>

      <main className="relative z-10 max-w-7xl mx-auto px-8 py-10">
        {/* Welcome */}
        <div className="anim-block mb-12 flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight mb-1">
              Welcome back, {user?.username || 'there'}
            </h1>
            <p className="text-text-secondary text-sm font-light">
              Here's where your interview preparation stands.
            </p>
          </div>
          <Button
            onClick={() => navigate('/interview')}
            variant="primary"
            size="sm"
          >
            New report
            <ArrowRight size={12} />
          </Button>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <TiltCard className="anim-stat" padding="p-5" maxTilt={6}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[2xs] font-mono uppercase tracking-wider text-text-muted">Reports generated</p>
                <p className="text-2xl font-display font-bold text-text-primary">{reports.length}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                <FileText size={18} />
              </div>
            </div>
          </TiltCard>

          <TiltCard className="anim-stat" padding="p-5" maxTilt={6}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[2xs] font-mono uppercase tracking-wider text-text-muted">Average match score</p>
                <p className="text-2xl font-display font-bold text-text-primary">
                  {avgScore || '--'}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                <BarChart3 size={18} />
              </div>
            </div>
          </TiltCard>

          <TiltCard className="anim-stat" padding="p-5" maxTilt={6}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[2xs] font-mono uppercase tracking-wider text-text-muted">Skills tracked</p>
                <p className="text-2xl font-display font-bold text-text-primary">{allSkills.length}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                <Monitor size={18} />
              </div>
            </div>
          </TiltCard>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Skill Sphere */}
          <div className="lg:col-span-2">
            <Card className="mb-8">
              <div className="p-6">
                <SectionHeader title="Skill universe" description="Your skills across all reports, visualized in 3D." />
                <div className="flex justify-center">
                  <SkillSphere skills={allSkills} size={320} speed={16} />
                </div>
                <p className="mt-6 text-center text-[2xs] text-text-muted font-mono tracking-wider">
                  Rotate to explore · Hover for severity · Click for details
                </p>
              </div>
            </Card>
          </div>

          {/* Right: Recent activity */}
          <div className="lg:col-span-1">
            <Card>
              <div className="p-6">
                <SectionHeader title="Recent activity" description="Your latest interview reports." />
                <div className="reports-section space-y-4">
                  {loading ? (
                    <div className="h-32 flex items-center justify-center text-text-muted text-sm">
                      Loading reports…
                    </div>
                  ) : reports.length === 0 ? (
                    <div className="h-32 flex flex-col items-center justify-center text-text-muted text-sm space-y-3">
                      <BarChart3 size={24} className="mb-2 opacity-30" />
                      <span>No reports yet</span>
                      <p className="text-[2xs] text-text-muted max-w-xs text-center">
                        Generate your first interview report to see it here.
                      </p>
                    </div>
                  ) : (
                    reports.slice(0, 5).map((report) => (
                      <Link
                        key={report._id}
                        to={`/report/${report._id}`}
                        className="anim-report group flex items-center space-x-3 p-3 rounded-lg hairline border-hairline hover:border-accent/50 hover:bg-bg-card transition-colors"
                      >
                        <div className="w-8 h-8 rounded bg-accent/10 flex items-center justify-center text-accent shrink-0">
                          <Clock size={14} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-text-primary truncate group-hover:text-accent transition-colors">
                            {report.title || 'Untitled Report'}
                          </p>
                          <p className="text-[2xs] text-text-muted truncate">
                            {new Date(report.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <span className="text-xs font-mono font-bold text-accent">
                          {report.matchScore ?? '--'}%
                        </span>
                      </Link>
                    ))
                  )}
                </div>
                {reports.length > 5 && (
                  <div className="mt-4 flex justify-center">
                    <Button variant="ghost" size="sm" className="w-full">
                      View all reports
                      <ChevronRight size={12} />
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Quick actions */}
        <section className="mt-16">
          <SectionHeader title="Quick actions" description="Jump straight into preparing for your next interview." />
          <div className="grid md:grid-cols-3 gap-6">
            <TiltCard padding="p-6" maxTilt={6}>
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent mb-4">
                <Zap size={20} />
              </div>
              <h3 className="font-display text-lg font-semibold tracking-tight mb-2">New interview report</h3>
              <p className="text-text-secondary text-sm font-light mb-6">
                Upload your resume and get a full analysis.
              </p>
              <Button onClick={() => navigate('/interview')} variant="primary" className="w-full text-sm">
                Start report
              </Button>
            </TiltCard>

            <TiltCard padding="p-6" maxTilt={6}>
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent mb-4">
                <BarChart3 size={20} />
              </div>
              <h3 className="font-display text-lg font-semibold tracking-tight mb-2">View all reports</h3>
              <p className="text-text-secondary text-sm font-light mb-6">
                Revisit past match scores and prep plans.
              </p>
              <Button
                onClick={() => navigate('/reports')}
                variant="outline"
                className="w-full text-sm"
              >
                Browse reports
              </Button>
            </TiltCard>

            <TiltCard padding="p-6" maxTilt={6}>
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent mb-4">
                <Monitor size={20} />
              </div>
              <h3 className="font-display text-lg font-semibold tracking-tight mb-2">Your profile</h3>
              <p className="text-text-secondary text-sm font-light mb-6">
                Manage your account and session details.
              </p>
              <Button onClick={() => navigate('/profile')} variant="outline" className="w-full text-sm">
                Open profile
              </Button>
            </TiltCard>
          </div>
        </section>
      </main>
    </div>
  )
}

export default DashboardPage
