import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function ScrollReveal({
  children,
  className = '',
  variant = 'fade-up',
  delay = 0,
  once = true,
}) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const prefersReducedMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(el, { opacity: 1, y: 0 })
        return
      }

      let fromVars = {}
      let toVars = { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay }

      switch (variant) {
        case 'fade-up':
          fromVars = { y: 40, opacity: 0 }
          break
        case 'fade-down':
          fromVars = { y: -40, opacity: 0 }
          break
        case 'fade-left':
          fromVars = { x: 40, opacity: 0 }
          break
        case 'fade-right':
          fromVars = { x: -40, opacity: 0 }
          break
        case 'scale':
          fromVars = { scale: 0.9, opacity: 0 }
          break
        default:
          fromVars = { y: 40, opacity: 0 }
      }

      gsap.fromTo(el, fromVars, {
        ...toVars,
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          end: 'bottom 60%',
          toggleActions: once ? 'play none none none' : 'play reverse play reverse',
        },
      })
    })

    return () => ctx.revert()
  }, [variant, delay, once])

  return <div ref={ref} className={className}>{children}</div>
}
