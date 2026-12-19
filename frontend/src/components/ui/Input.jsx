import React from 'react'
import { cn } from '../../lib/utils'

export function Input({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  error = false,
  ...props
}) {
  return (
    <div className="space-y-2">
      {label && (
        <label
          htmlFor={id}
          className="block text-[2xs] font-mono uppercase tracking-wider text-text-muted"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className={cn(
          'input w-full font-body text-text-primary',
          error && 'input-error',
          props.className,
        )}
        {...props}
      />
    </div>
  )
}

export function Textarea({
  id,
  label,
  value,
  onChange,
  placeholder,
  required = false,
  error = false,
  rows = 6,
  ...props
}) {
  return (
    <div className="space-y-2">
      {label && (
        <label
          htmlFor={id}
          className="block text-[2xs] font-mono uppercase tracking-wider text-text-muted"
        >
          {label}
        </label>
      )}
      <textarea
        id={id}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        rows={rows}
        className={cn(
          'input w-full font-body text-text-primary resize-none',
          error && 'input-error',
          props.className,
        )}
        {...props}
      />
    </div>
  )
}
