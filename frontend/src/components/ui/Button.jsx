import React from 'react'
import { ArrowRight, ExternalLink } from 'lucide-react'
import { cn } from '../../lib/utils'

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  asChild = false,
  className = '',
  disabled = false,
  ...props
}) {
  const Comp = asChild ? React.Fragment : 'button'

  const variants = {
    primary:
      'bg-accent text-bg-base border-accent hover:bg-accent-dim text-sm font-medium transition-all active:scale-95',
    secondary:
      'bg-transparent text-text-primary border-hairline hover:border-text-muted hover:bg-bg-elevated text-sm font-medium transition-all active:scale-95',
    ghost:
      'bg-transparent text-text-secondary hover:text-text-primary hover:bg-bg-elevated text-sm font-medium transition-all active:scale-95',
    outline:
      'bg-transparent text-text-primary border-hairline hover:border-accent hover:text-accent text-sm font-medium transition-all active:scale-95',
    danger:
      'bg-transparent text-danger border-danger hover:bg-danger-dim hover:text-text-primary text-sm font-medium transition-all active:scale-95',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-2',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-3',
  }

  return (
    <Comp
      type="button"
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-ui border border-transparent disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  )
}

export function IconButton({
  children,
  iconRight = false,
  variant = 'ghost',
  size = 'md',
  className = '',
  ...props
}) {
  const sizes = { sm: 'h-8 w-8', md: 'h-10 w-10', lg: 'h-12 w-12' }
  return (
    <Button
      variant={variant}
      size={size}
      className={cn(className, 'flex items-center justify-center')}
      {...props}
    >
      {iconRight ? (
        <>
          {children}
          <ArrowRight size={14} className="ml-1" />
        </>
      ) : (
        <>
          <ExternalLink size={14} className="mr-1" />
          {children}
        </>
      )}
    </Button>
  )
}
