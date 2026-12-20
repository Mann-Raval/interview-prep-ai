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
import { Card } from '../components/ui/Card'
import { useAuth } from '../hooks/useAuth'
import HangingResume from '../components/ui/HangingResume'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'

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
    title: 'Instant interview reports',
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
      <Header />

      {/* Hero Section */}
      <main className="relative z-10">
        <HangingResume />
      </main>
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
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate('/login')}>
              Log in
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default LandingPage
