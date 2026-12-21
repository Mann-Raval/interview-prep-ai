import React, { Suspense } from 'react'
import { useNavigate } from 'react-router-dom'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { Button } from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'

const HangingResume = React.lazy(() => import('../components/ui/HangingResume').then(m => ({ default: m.HangingResume })))

function StaticSheetFallback() {
  return (
    <div className="w-full h-[420px] card flex items-center justify-center p-6 text-center">
      <div className="text-[var(--text-primary)]">
        <h3 className="font-display font-semibold text-lg mb-2">Resume</h3>
        <p className="text-sm">Interview Prep AI</p>
      </div>
    </div>
  )
}

function Step({ number, title, desc }) {
  return (
    <div className="flex gap-4">
      <div className="w-8 h-8 rounded-full bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center font-semibold text-sm shrink-0">{number}</div>
      <div>
        <h4 className="font-semibold text-[var(--text-primary)]">{title}</h4>
        <p className="text-sm text-[var(--text-secondary)]">{desc}</p>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 md:py-14">
      <div className="grid lg:grid-cols-12 gap-12 items-center reveal">
        <div className="lg:col-span-7 space-y-6">
          <h1 className="font-display text-5xl font-bold tracking-tight text-[var(--text-primary)]">
            Prepare for the interview you actually have.
          </h1>
          <p className="text-lg text-[var(--text-secondary)] leading-relaxed">
            Upload a PDF resume, add a job description and self-description, get a match score, technical and behavioral questions, skill gaps, a day-by-day preparation plan, and a resume PDF.
          </p>
          <div className="flex gap-4">
            {isAuthenticated ? (
              <>
                <Button onClick={() => navigate('/dashboard')} variant="primary" size="lg">Go to dashboard</Button>
                <Button onClick={() => navigate('/interview')} variant="secondary" size="lg">New report</Button>
              </>
            ) : (
              <>
                <Button onClick={() => navigate('/register')} variant="primary" size="lg">Create account</Button>
                <Button onClick={() => navigate('/login')} variant="secondary" size="lg">Log in</Button>
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <Suspense fallback={<StaticSheetFallback />}>
            <ErrorBoundary>
              <div className="h-[420px]">
                <HangingResume />
              </div>
            </ErrorBoundary>
          </Suspense>
        </div>
      </div>

      <section className="mt-24 space-y-8">
        <h2 className="font-display text-3xl font-bold text-[var(--text-primary)]">How it works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <Step number="1" title="Upload resume" desc="Securely upload your current PDF resume." />
          <Step number="2" title="Add details" desc="Provide the job description and your background." />
          <Step number="3" title="Get report" desc="Instant technical and behavioral prep." />
        </div>
      </section>
    </div>
  )
}
