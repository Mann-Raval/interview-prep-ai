import React from 'react'
import { cn } from '../../lib/utils'

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const sizeClasses = {
    sm: 'min-h-9 px-3 text-sm',
    md: 'min-h-[2.5rem] px-5 text-sm',
    lg: 'min-h-11 px-6 text-base',
  }

  const variantClass = `btn btn-${variant}`

  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(variantClass, sizeClasses[size] || sizeClasses.md, className)}
      {...props}
    >
      {children}
    </button>
  )
}
