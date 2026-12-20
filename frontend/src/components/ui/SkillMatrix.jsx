import React from 'react'
import { CheckCircle2, AlertCircle, ArrowUpRight, TrendingUp } from 'lucide-react'

export function SkillMatrix({ skills = [] }) {
  const categories = [
    { name: 'Core Languages & Frameworks', tags: ['React', 'Node.js', 'TypeScript', 'Python'], match: 94 },
    { name: 'System Architecture & Data', tags: ['System Design', 'PostgreSQL', 'Redis'], match: 82 },
    { name: 'DevOps & Infrastructure', tags: ['Docker', 'Kubernetes', 'GraphQL'], match: 75 },
  ]

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {categories.map((cat, idx) => (
          <div key={idx} className="bg-[var(--bg-elevated)] p-4 rounded-xl border border-[var(--hairline)] flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">{cat.name}</span>
              <span className="text-xs font-bold font-mono text-[var(--beige)] bg-[var(--dark-teal)] px-2 py-0.5 rounded">
                {cat.match}%
              </span>
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-[var(--bg-base)] h-2 rounded-full overflow-hidden mb-3">
              <div
                className="bg-[var(--air-force-blue)] h-full rounded-full transition-all duration-500"
                style={{ width: `${cat.match}%` }}
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {cat.tags.map((tag, tIdx) => (
                <span key={tIdx} className="text-[10px] px-2 py-0.5 rounded bg-[var(--bg-base)] text-[var(--text-secondary)] border border-[var(--hairline)]">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Realistic Breakdown Grid */}
      <div className="bg-[var(--bg-elevated)] border border-[var(--hairline)] rounded-xl p-5">
        <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
          <TrendingUp size={16} className="text-[var(--air-force-blue)]" />
          Real-Time Competency & Gaps
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {skills.map((s, index) => {
            const isHigh = s.severity === 'high'
            const isMed = s.severity === 'medium'
            return (
              <div
                key={index}
                className="p-3 bg-[var(--bg-base)] border border-[var(--hairline)] rounded-lg flex flex-col justify-between hover:border-[var(--air-force-blue)] transition-colors"
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-medium text-[var(--text-primary)] truncate">{s.skill}</span>
                  {isHigh ? (
                    <AlertCircle size={12} className="text-red-400 shrink-0" />
                  ) : (
                    <CheckCircle2 size={12} className="text-[var(--ash-grey)] shrink-0" />
                  )}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10px] text-[var(--text-muted)] font-mono uppercase">
                    {s.severity || 'low'}
                  </span>
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-medium ${
                      isHigh
                        ? 'bg-red-500/20 text-red-300'
                        : isMed
                        ? 'bg-yellow-500/20 text-yellow-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {isHigh ? 'Gap' : isMed ? 'Review' : 'Ready'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
