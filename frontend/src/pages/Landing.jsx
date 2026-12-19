import React, { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Lock,
  UserCheck,
  ShieldCheck,
  ChevronRight,
  Monitor,
  Zap,
  Globe,
  Layers,
} from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Button } from '../components/ui/Button'
import { ScrollReveal } from '../components/ui/ScrollReveal'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { SkillSphere } from '../components/ui/SkillSphere'
import { Card } from '../components/ui/Card'
import { useAuth } from '../hooks/useAuth'

gsap.registerPlugin(ScrollTrigger)

const features = [
  {
    icon: Monitor,
    title: 'Authenticate with precision',
    body:
      'Secure HTTP-only cookie sessions, JWT-based access, and instant session initialization on login and register.',
  },
  {
    icon: Zap,
    title: 'Instant skill-gap reports',
    body:
      'Upload your resume, paste a job description, and get a match score, technical and behavioral questions, and a day-wise prep plan.',
  },
  {
    icon: Globe,
    title: 'Tailored resume generation',
    body:
      'Generate an ATS-friendly, human-written resume PDF tailored to any job description — ready to download and apply.',
  },
  {
    icon: Layers,
    title: 'Track every report',
    body:
      'All your interview reports are saved to your profile. Revisit match scores, skill gaps, and preparation plans anytime.',
  },
]

const skills = [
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

function LandingPage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const containerRef = useRef(null)
  const headlineRef = useRef(null)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      if (headlineRef.current) {
        const lines = headlineRef.current.querySelectorAll('.headline-line')
        gsap.from(lines, {
          y: '100%',
          opacity: 0,
          duration: 1,
          stagger: 0.15,
          ease: 'power3.out',
        })
      }

      gsap.from('.anim-block', {
        y: 40,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.3,
      })

      gsap.from('.anim-step', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.steps-section',
          start: 'top 80%',
        },
      })

      gsap.from('.anim-cta', {
        y: 20,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.5,
      })

      gsap.from('.feature-card', {
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.features-section',
          start: 'top 85%',
        },
      })
    }, containerRef)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={containerRef} className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] relative overflow-hidden font-sans grid-bg selection:bg-accent selection:text-bg-base">
      {/* Navigation */}
      <nav className="relative z-10 max-w-7xl mx-auto px-8 h-24 flex items-center justify-between hairline border-b border-[var(--hairline)]">
        <div
          className="flex items-center space-x-4 cursor-pointer group"
          onClick={() => navigate('/')}
        >
          <div className="w-10 h-10 hairline rounded-lg flex items-center justify-center text-[var(--accent)] font-bold text-sm group-hover:border-[var(--accent)] transition-colors bg-accent/10">
            SGA
          </div>
          <div className="flex flex-col">
            <span className="font-display font-semibold tracking-tight text-sm text-[var(--text-primary)]">
              Skill Gap Analyzer
            </span>
            <span className="text-[2xs] text-[var(--text-muted)] font-mono tracking-wider">
              Interview Prep AI
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {isAuthenticated ? (
            <Button
              onClick={() => navigate('/profile')}
              variant="primary"
              className="hidden sm:flex"
            >
              Profile
              <ChevronRight size={12} />
            </Button>
          ) : (
            <>
              <Button
                onClick={() => navigate('/login')}
                variant="ghost"
                size="sm"
                className="hidden sm:flex"
              >
                Log in
              </Button>
              <Button
                onClick={() => navigate('/register')}
                variant="primary"
                className="hidden sm:flex"
              >
                Create account
                <ArrowRight size={12} />
              </Button>
              <button
                onClick={() => navigate('/register')}
                className="btn btn-primary md:hidden text-xs px-4 py-2"
              >
                Get started
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-8 py-12 md:py-28">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-start">
          {/* Left Column */}
          <div className="anim-block">
            <div className="inline-flex items-center space-x-2 px-3 py-1 hairline rounded-full text-[2xs] font-mono uppercase tracking-wider text-accent bg-accent/10 border-accent/20 mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-glow" />
              <span>01 · Identity & Growth</span>
            </div>

            <h1 ref={headlineRef} className="font-display text-5xl md:text-7xl lg:text-8xl font-semibold tracking-tight leading-[1.05] text-balance mb-6">
              <span className="headline-line block">Map your skills.</span>
              <span className="headline-line block">
                <em className="font-semibold italic text-accent">Close the gaps.</em>
              </span>
              <span className="headline-line block">Get interview-ready.</span>
            </h1>

            <p className="anim-block mt-6 text-base md:text-lg text-text-secondary font-light max-w-xl leading-relaxed">
              Upload your resume, match it against any job description, and receive
              a tailored interview report — technical questions, behavioral prompts,
              skill-gap analysis, and a day-by-day preparation plan.
            </p>

            <div className="anim-cta mt-10 flex flex-col sm:flex-row items-stretch sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Button
                onClick={() => navigate('/register')}
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
              >
                Start free
                <ArrowRight size={14} />
              </Button>
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                How it works
              </Button>
            </div>

            <div className="mt-12 flex items-center space-x-6 text-[2xs] text-text-muted">
              <div className="flex items-center space-x-2">
                <Lock size={14} className="text-text-muted" />
                <span>Encrypted sessions</span>
              </div>
              <div className="hairline border-l h-4" />
              <div className="flex items-center space-x-2">
                <ShieldCheck size={14} className="text-text-muted" />
                <span>HTTP-only cookies</span>
              </div>
              <div className="hairline border-l h-4" />
              <div className="flex items-center space-x-2">
                <UserCheck size={14} className="text-text-muted" />
                <span>JWT auth</span>
              </div>
            </div>
          </div>

          {/* Right Column - 3D Skill Sphere */}
          <div className="anim-block relative">
            <div className="flex justify-end mb-6">
              <SectionHeader title="Your skill universe" center={false} />
            </div>
            <div className="flex justify-center">
              <SkillSphere skills={skills} size={340} speed={18} />
            </div>
            <p className="mt-8 text-center text-[2xs] text-text-muted font-mono tracking-wider">
              Rotate · Hover · Click
            </p>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section className="relative z-10 py-24 bg-bg-elevated hairline border-y border-[var(--hairline)]">
        <div className="max-w-7xl mx-auto px-8">
          <SectionHeader title="Everything you need" description="One platform for interview preparation, from resume to offer." center />

          <div className="features-section grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <TiltCard
                key={feature.title}
                className="feature-card"
                maxTilt={8}
                padding="p-5"
              >
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent mb-4 animate-float">
                  <feature.icon size={20} />
                </div>
                <h3 className="font-display text-lg font-semibold tracking-tight mb-2">{feature.title}</h3>
                <p className="text-text-secondary text-sm font-light leading-relaxed">{feature.body}</p>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 py-24">
        <div className="max-w-7xl mx-auto px-8">
          <SectionHeader title="How it works" description="From resume to interview-ready in four steps." center />

          <div className="steps-section grid md:grid-cols-2 gap-8">
            {[
              { num: '01', title: 'Register & sign in', body: 'Create your account with a unique username and email. Your session is secured with HTTP-only cookies.' },
              { num: '02', title: 'Upload & describe', body: 'Upload your resume PDF, add a self-description, and paste the job description you\'re targeting.' },
              { num: '03', title: 'Get your report', body: 'Receive a match score, technical & behavioral questions, skill gaps, and a day-wise preparation plan.' },
              { num: '04', title: 'Download resume', body: 'Generate a tailored, ATS-friendly resume PDF and apply with confidence.' },
            ].map((step) => (
              <div
                key={step.num}
                className="anim-step flex items-start space-x-4"
              >
                <span className="flex-shrink-0 w-12 h-12 hairline rounded-xl flex items-center justify-center text-accent font-mono text-sm font-bold bg-accent/10">
                  {step.num}
                </span>
                <div>
                  <h3 className="text-lg font-medium mb-1">{step.title}</h3>
                  <p className="text-sm text-text-secondary font-light leading-relaxed">{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-24 overflow-hidden">
        <div className="max-w-3xl mx-auto px-8 text-center">
          <SectionHeader title="Ready to prepare?" description="Join developers and designers landing their next role." center />

          <div className="anim-cta mt-10 flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Button
              onClick={() => navigate('/register')}
              variant="primary"
              size="lg"
            >
              Create account
              <ArrowRight size={14} />
            </Button>
            <Button variant="outline" size="lg">
              View a sample report
            </Button>
          </div>

          <div className="mt-16 hairline border-t pt-8 flex items-center justify-between text-[2xs] text-text-muted font-mono tracking-wider">
            <span>© 2026 Skill Gap Analyzer</span>
            <div className="flex space-x-6">
              <span className="hover:text-accent cursor-pointer transition-colors">Privacy</span>
              <span className="hover:text-accent cursor-pointer transition-colors">Terms</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default LandingPage
