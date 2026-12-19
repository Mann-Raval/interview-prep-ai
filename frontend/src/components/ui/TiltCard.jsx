import React, { useRef, useEffect } from 'react'
import { cn } from '../../lib/utils'
import gsap from 'gsap'

// Card that tilts in 3D following the mouse — a premium "expensive site" touch.
export function TiltCard({
  children,
  className = '',
  maxTilt = 12,
  padding = 'p-6',
  ...props
}) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const prefersReducedMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return

      const handleMove = (e) => {
        const rect = el.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        const centerX = rect.width / 2
        const centerY = rect.height / 2
        const rotateX = ((y - centerY) / centerY) * -maxTilt
        const rotateY = ((x - centerX) / centerX) * maxTilt

        gsap.to(el, {
          rotateX,
          rotateY,
          scale: 1.03,
          duration: 0.5,
          ease: 'power2.out',
        })
      }

      const handleLeave = () => {
        gsap.to(el, {
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          duration: 0.6,
          ease: 'power2.out',
        })
      }

      el.addEventListener('mousemove', handleMove)
      el.addEventListener('mouseleave', handleLeave)

      return () => {
        el.removeEventListener('mousemove', handleMove)
        el.removeEventListener('mouseleave', handleLeave)
      }
    })

    return () => ctx.revert()
  }, [maxTilt])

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
