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

const STEPS = [
  {
    title: 'Upload your resume',
    desc: 'A PDF of your current resume, up to 3 MB. It is read once to build your report and the tailored resume.',
  },
  {
    title: 'Add the job and yourself',
    desc: 'Paste the job description and a few lines about your background, so the questions fit the role you are going for.',
  },
  {
    title: 'Get your prep report',
    desc: 'A match score, technical and behavioral questions with guidance, your skill gaps, and a day-by-day plan.',
  },
]

const delay = (ms) => ({ animationDelay: `${ms}ms` })

export default function LandingPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  return (
    <div className="mx-auto max-w-6xl px-6 pb-28 pt-6 md:pt-12">
      <div className="grid items-start gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7 lg:pt-14">
          <p className="eyebrow reveal" style={delay(0)}>AI interview preparation</p>

          <h1
            className="reveal mt-6 font-display text-5xl font-medium leading-[1.02] tracking-[-0.045em] text-[var(--text-primary)] md:text-7xl"
            style={delay(80)}
          >
            Prepare for the interview{' '}
            <span className="text-[var(--accent)]">you actually have.</span>
          </h1>

          <p
            className="reveal mt-7 max-w-xl text-lg leading-relaxed text-[var(--text-secondary)]"
            style={delay(180)}
          >
            Upload your resume and the job description. Get questions, skill gaps and a study plan
            built around that one role, and a resume tailored to it.
          </p>

          <div className="reveal mt-9 flex flex-wrap gap-3" style={delay(280)}>
            {isAuthenticated ? (
              <>
                <Button onClick={() => navigate('/dashboard')} variant="primary" size="lg">Go to dashboard</Button>
                <Button onClick={() => navigate('/interview')} variant="glass" size="lg">New report</Button>
              </>
            ) : (
              <>
                <Button onClick={() => navigate('/register')} variant="primary" size="lg">Create account</Button>
                <Button onClick={() => navigate('/login')} variant="glass" size="lg">Log in</Button>
              </>
            )}
          </div>

          <p
            className="reveal mt-12 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]"
            style={delay(380)}
          >
            Match score / Questions / Skill gaps / Study plan / Resume PDF
          </p>
        </div>

        <div className="reveal lg:col-span-5" style={delay(200)}>
          <Suspense fallback={<StaticSheetFallback />}>
            <ErrorBoundary>
              <HangingResume />
            </ErrorBoundary>
          </Suspense>
        </div>
      </div>

      <section className="mt-24 md:mt-32">
        <p className="eyebrow">How it works</p>
        <ol className="mt-8 border-y border-[var(--hairline)]">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="reveal grid grid-cols-[2.5rem_1fr] items-baseline gap-x-6 gap-y-3 border-b border-[var(--hairline)] py-8 last:border-b-0 md:grid-cols-[6rem_1fr_1fr]"
              style={delay(100 + i * 100)}
            >
              <span className="font-mono text-sm text-[var(--text-muted)]">0{i + 1}</span>
              <h3 className="font-display text-2xl font-medium tracking-[-0.03em] text-[var(--text-primary)] md:text-3xl">
                {s.title}
              </h3>
              <p className="col-start-2 max-w-md leading-relaxed text-[var(--text-secondary)] md:col-start-3">
                {s.desc}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
