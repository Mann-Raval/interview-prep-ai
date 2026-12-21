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
  helper,
  ...props
}) {
  const errorId = error ? `${id}-error` : undefined
  const helperId = helper && !error ? `${id}-helper` : undefined
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="space-y-2">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-[var(--text-secondary)]">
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
        aria-invalid={error || undefined}
        aria-describedby={describedBy}
        className={cn(
          'input',
          error && 'input-error',
        )}
        {...props}
      />
      {helper && !error && (
        <p id={helperId} className="text-sm text-[var(--text-muted)]">{helper}</p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-[var(--danger)]">{error}</p>
      )}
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
  helper,
  rows = 6,
  ...props
}) {
  const errorId = error ? `${id}-error` : undefined
  const helperId = helper && !error ? `${id}-helper` : undefined
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="space-y-2">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-[var(--text-secondary)]">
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
        aria-invalid={error || undefined}
        aria-describedby={describedBy}
        className={cn(
          'input',
          error && 'input-error',
        )}
        {...props}
      />
      {helper && !error && (
        <p id={helperId} className="text-sm text-[var(--text-muted)]">{helper}</p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-[var(--danger)]">{error}</p>
      )}
    </div>
  )
}
