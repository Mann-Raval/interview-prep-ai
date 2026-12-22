import React from 'react'
import { cn } from '../../lib/utils'

const LEVELS = {
  high: { rank: 3, label: 'High', color: 'var(--danger)' },
  medium: { rank: 2, label: 'Medium', color: 'var(--warning)' },
  low: { rank: 1, label: 'Low', color: 'var(--text-muted)' },
}

const levelOf = (severity) => LEVELS[String(severity || '').toLowerCase()] || LEVELS.low

/*
 * Skill gaps as a ranked list (most serious first): a small signal-strength meter,
 * the skill in plain text, and the severity as a quiet label. No pills, no tinted boxes.
 */
export function SkillGaps({ gaps = [], columns = 1, className = '' }) {
  const items = gaps
    .map((g) => ({ skill: String(g?.skill || '').trim(), level: levelOf(g?.severity) }))
    .filter((g) => g.skill)
    .sort((a, b) => b.level.rank - a.level.rank)

  if (items.length === 0) return null

  return (
    <ul className={cn(columns === 2 && 'sm:grid sm:grid-cols-2 sm:gap-x-12', className)}>
      {items.map(({ skill, level }, i) => (
        <li key={`${skill}-${i}`} className="flex items-start gap-3 py-2">
          <span aria-hidden="true" className="mt-[3px] flex shrink-0 items-end gap-[3px]">
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                className="block w-[3px] rounded-full"
                style={{
                  height: 6 + n * 4,
                  background: n <= level.rank ? level.color : 'var(--hairline)',
                }}
              />
            ))}
          </span>
          <span className="min-w-0 flex-1 text-sm leading-snug text-[var(--text-primary)]">{skill}</span>
          <span className="shrink-0 pt-[3px] font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            {level.label}
          </span>
        </li>
      ))}
    </ul>
  )
}
