import React from 'react'
import { cva } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-xl font-medium transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 relative overflow-hidden',
  {
    variants: {
      variant: {
        default: 'bg-accent text-bg-base hover:bg-accent/90 shadow-lg shadow-accent/20',
        glass: 'bg-white/10 backdrop-blur-md border border-white/20 text-text-primary hover:bg-white/20',
        metal: 'bg-gradient-to-b from-zinc-700 to-zinc-900 border border-zinc-600 text-text-primary shadow-md',
        outline: 'border border-hairline bg-transparent hover:bg-bg-elevated text-text-primary',
      },
      size: {
        default: 'h-10 px-4 py-2 text-sm',
        sm: 'h-9 rounded-lg px-3 text-xs',
        lg: 'h-12 rounded-xl px-8 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export function LiquidGlassButton({ className, variant, size, asChild = false, children, ...props }) {
  const Comp = asChild ? React.Fragment : 'button'
  return (
    <Comp className={cn(buttonVariants({ variant, size, className }))} {...props}>
      <svg className="absolute w-0 h-0 overflow-hidden" aria-hidden="true">
        <filter id="glass-distortion">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      {children}
    </Comp>
  )
}
