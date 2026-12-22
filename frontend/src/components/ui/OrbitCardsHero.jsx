import React from 'react'
import { Sparkles, ArrowRight, Shield, Zap, Terminal, FileText, CheckCircle2 } from 'lucide-react'
import { LiquidGlassButton } from './LiquidGlassButton'

export function OrbitCardsHero({ onGetStarted }) {
  return (
    <div className="relative min-h-[85vh] flex items-center justify-center px-6 py-20 overflow-hidden bg-[radial-gradient(ellipse_at_top,rgba(127,85,57,0.25)_0%,transparent_70%)]">
      {/* Ambient Depth Elements */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-[var(--dark-teal)]/20 blur-[130px] pointer-events-none -top-20 -left-20" />
      <div className="absolute w-[500px] h-[500px] rounded-full bg-[var(--air-force-blue)]/15 blur-[140px] pointer-events-none -bottom-20 -right-20" />

      <div className="relative z-10 max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center w-full">
        {/* Left Column - Main Copy */}
        <div className="lg:col-span-6 space-y-6 text-left">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider text-[var(--ash-grey)] bg-[var(--dark-teal)]/30 border border-[var(--dark-teal)]">
            <Sparkles size={13} className="text-[var(--ash-grey)]" />
            <span>AI-Driven Career Intelligence</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[var(--beige)] leading-[1.1]">
            Close your skill gaps with <span className="text-[var(--air-force-blue)] italic font-medium">precision intelligence</span>
          </h1>

          <p className="text-[var(--ash-grey)] text-base sm:text-lg font-light leading-relaxed max-w-xl">
            Upload your resume, analyze real job descriptions, and generate tailored, ATS-compliant resumes with day-by-day interview preparation roadmaps.
          </p>

          <div className="flex flex-wrap gap-4 pt-3">
            <LiquidGlassButton
              variant="default"
              size="lg"
              onClick={onGetStarted}
              className="bg-[var(--air-force-blue)] hover:bg-[var(--dark-teal)] text-[var(--beige)] border border-[var(--ash-grey)]/20 shadow-lg"
            >
              Analyze Your Resume
              <ArrowRight size={16} className="ml-2" />
            </LiquidGlassButton>
            <LiquidGlassButton
              variant="glass"
              size="lg"
              onClick={onGetStarted}
              className="border-[var(--dark-teal)] text-[var(--beige)] hover:bg-[var(--dark-teal)]/40"
            >
              Explore Sample Report
            </LiquidGlassButton>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[var(--dark-teal)]">
            <div>
              <p className="text-xl font-bold text-[var(--beige)] font-mono">99.4%</p>
              <p className="text-xs text-[var(--ash-grey)] mt-0.5">ATS Match Rate</p>
            </div>
            <div>
              <p className="text-xl font-bold text-[var(--beige)] font-mono">&lt; 30s</p>
              <p className="text-xs text-[var(--ash-grey)] mt-0.5">Report Turnaround</p>
            </div>
            <div>
              <p className="text-xl font-bold text-[var(--beige)] font-mono">100%</p>
              <p className="text-xs text-[var(--ash-grey)] mt-0.5">Private & Encrypted</p>
            </div>
          </div>
        </div>

        {/* Right Column - Orbital 3D Visual Cards */}
        <div className="lg:col-span-6 relative h-[450px] flex items-center justify-center">
          {/* Outer Orbit Track */}
          <div className="absolute w-[400px] h-[400px] rounded-full border border-[var(--dark-teal)]/50 animate-spin" style={{ animationDuration: '40s' }}>
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[var(--bg-elevated)] border border-[var(--air-force-blue)]/40 p-3 rounded-2xl shadow-xl flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--air-force-blue)]/20 text-[var(--beige)] flex items-center justify-center">
                <Zap size={16} />
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--beige)]">Skill Analysis</p>
                <p className="text-[10px] text-[var(--ash-grey)]">Instant Breakdown</p>
              </div>
            </div>

            <div className="absolute -bottom-4 left-1/4 bg-[var(--bg-elevated)] border border-[var(--air-force-blue)]/40 p-3 rounded-2xl shadow-xl flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--air-force-blue)]/20 text-[var(--beige)] flex items-center justify-center">
                <Shield size={16} />
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--beige)]">HTTP-only Auth</p>
                <p className="text-[10px] text-[var(--ash-grey)]">Secure Sessions</p>
              </div>
            </div>
          </div>

          {/* Inner Orbit Track */}
          <div className="absolute w-[260px] h-[260px] rounded-full border border-[var(--air-force-blue)]/30 animate-spin" style={{ animationDuration: '28s', animationDirection: 'reverse' }}>
            <div className="absolute -right-4 top-1/2 -translate-y-1/2 bg-[var(--bg-elevated)] border border-[var(--air-force-blue)]/40 p-3 rounded-2xl shadow-xl flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--dark-teal)] text-[var(--ash-grey)] flex items-center justify-center">
                <FileText size={16} />
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--beige)]">Tailored PDF</p>
                <p className="text-[10px] text-[var(--ash-grey)]">ATS Optimized</p>
              </div>
            </div>
          </div>

          {/* Center Card */}
          <div className="relative z-20 w-72 p-6 rounded-2xl bg-[var(--bg-elevated)]/90 border border-[var(--air-force-blue)]/50 shadow-2xl backdrop-blur-xl text-center">
            <div className="w-12 h-12 mx-auto rounded-xl bg-[var(--dark-teal)] text-[var(--beige)] flex items-center justify-center mb-3 shadow-md">
              <Terminal size={22} className="text-[var(--ash-grey)]" />
            </div>
            <h3 className="font-display font-semibold text-base text-[var(--beige)] mb-1">Interview Prep Suite</h3>
            <p className="text-xs text-[var(--ash-grey)] font-light leading-relaxed">Dynamic tailored interview questions and real-time gap evaluations.</p>
            <div className="mt-4 flex items-center justify-center space-x-1.5 text-[11px] font-mono text-[var(--ash-grey)]">
              <CheckCircle2 size={13} className="text-[var(--ash-grey)]" />
              <span>Ready for Analysis</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
