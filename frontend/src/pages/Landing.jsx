import React, { Suspense, useState, useEffect, lazy } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { Button } from '../components/ui/Button'

// ErrorBoundary for the 3D module
function ErrorBoundary({ children, fallback }) {
  class ErrorBoundary extends React.Component {
    constructor(props) {
      super(props)
      this.state = { hasError: false }
    }
    static getDerivedStateFromError(error) {
      return { hasError: true }
    }
    render() {
      if (this.state.hasError) return fallback
      return this.props.children
    }
  }
  return <ErrorBoundary children={children} fallback={fallback} />
}

// Static tilted sheet fallback for mobile/reduced-motion
function StaticSheetFallback() {
  return (
    <section className="relative w-full h-[400px] md:h-[500px] bg-[var(--bg-base)] overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-64 bg-white/90 backdrop-blur rounded-xl p-6 text-center text-[var(--text-primary)]">
          <h3 className="font-display font-semibold text-lg mb-2">Resume</h3>
          <p className="text-sm leading-relaxed">Interview Prep AI</p>
        </div>
      </div>
    </section>
  )
}

// Lazy-loaded HangingResume (kept out of initial bundle)
const HangingResumeLazy = lazy(() => import('../components/ui/HangingResume').then(m => ({ default: m.HangingResume })))

function LandingPage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Remove hideOnLanding behavior - Header visible on / for all
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    // Header is always visible on landing - no hiding
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return
  }, [])

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] relative overflow-hidden font-sans">
      <Header />

      {/* Hero Section - two column layout */}
      <main className="relative z-10">
        <div className="grid lg:grid-cols-12 gap-8 md:gap-12 items-center">
          {/* Left column: headline + actions */}
          <div className="lg:col-span-7 md:col-span-12">
            <div className="pt-8 md:pt-0">
              <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight mb-4">
                Instant interview reports
              </h1>
              <p className="text-text-secondary text-lg leading-relaxed mb-8">
                Upload a PDF resume, add a job description and self-description, get a match score, technical and behavioral questions, skill gaps, a day-by-day preparation plan, and a tailored resume PDF.
              </p>

              <div className="anim-cta mt-8 flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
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
              {/* Theme utility anchors (kept so Tailwind emits these classes) */}
              <span className="text-accent hidden">accent</span>
              <span className="bg-accent/10 hidden">accent-dim</span>
              <span className="text-text-muted hidden">muted</span>
              <span className="bg-bg-elevated hidden">elevated</span>
              <span className="bg-bg-base hidden">base</span>
            </div>
          </div>

          {/* Right column: lazy HangingResume */}
          <div className="lg:col-span-5 md:col-span-12">
            <Suspense fallback={<StaticSheetFallback />}>
              <ErrorBoundary
                fallback={<StaticSheetFallback />}
              >
                <HangingResumeLazy />
              </ErrorBoundary>
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  )
}

// Export for potential dynamic import
LandingPage.HangingResumeLazy = HangingResumeLazy

export default LandingPage
