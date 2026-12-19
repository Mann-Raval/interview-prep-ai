import React from 'react'
import { cn } from '../../lib/utils'

export function SectionHeader({
  title,
  description,
  className = '',
  center = false,
}) {
  return (
    <div
      className={cn(
        'space-y-3 mb-12',
        center ? 'text-center mx-auto max-w-2xl' : '',
        className,
      )}
    >
      <span className="inline-flex items-center space-x-2 px-3 py-1 hairline rounded-full text-[2xs] font-mono uppercase tracking-wider text-accent bg-accent/10 border-accent/20">
        <span className="w-1.5 h-1.5 rounded-full bg-accent" />
        {title}
      </span>
      {description && (
        <p
          className={cn(
            'text-lg md:text-xl font-medium tracking-tight text-text-primary mt-2',
            center ? 'text-center' : '',
          )}
        >
          {description}
        </p>
      )}
    </div>
  )
}
