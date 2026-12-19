import React, { useRef, useEffect } from 'react'
import { cn } from '../../lib/utils'
import gsap from 'gsap'

export function Card({ children, className = '', hover = true, padding = 'p-6', ...props }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current || !hover) return
    const el = ref.current

    const ctx = gsap.context(() => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        const centerX = rect.width / 2
        const centerY = rect.height / 2
        const rotateX = ((y - centerY) / centerY) * -3
        const rotateY = ((x - centerX) / centerX) * 3

        gsap.to(el, {
          rotateX,
          rotateY,
          scale: 1.02,
          duration: 0.6,
          ease: 'power2.out',
        })
      })

      el.addEventListener('mouseleave', () => {
        gsap.to(el, {
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          duration: 0.6,
          ease: 'power2.out',
        })
      })
    })

    return () => ctx.revert()
  }, [hover])

  return (
    <div
      ref={ref}
      className={cn(
        'card transition-transform duration-300 will-change-transform transform-style-3d',
        padding,
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={cn('mb-4 space-y-2', className)}>{children}</div>
  )
}

export function CardTitle({ children, className = '' }) {
  return (
    <h3 className={cn('text-xl font-medium tracking-tight text-text-primary', className)}>
      {children}
    </h3>
  )
}

export function CardDescription({ children, className = '' }) {
  return (
    <p className={cn('text-text-secondary text-sm font-light leading-relaxed', className)}>
      {children}
    </p>
  )
}

export function CardContent({ children, className = '' }) {
  return <div className={cn(className)}>{children}</div>
}

export function CardFooter({ children, className = '' }) {
  return (
    <div
      className={cn('mt-6 pt-4 hairline border-t flex items-center justify-between', className)}
    >
      {children}
    </div>
  )
}
