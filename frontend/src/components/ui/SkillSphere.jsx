import React, { useRef, useEffect, useState } from 'react'
import { cn } from '../../lib/utils'

// A CSS 3D rotating sphere of skill nodes. No WebGL dependencies needed —
// pure CSS transform-style preserve-3d gives a classy 3D view that works on
// every device and respects reduced-motion preferences.
export function SkillSphere({
  skills,
  size = 300,
  speed = 20,
  className = '',
  onSkillClick,
}) {
  const containerRef = useRef(null)
  const [hovered, setHovered] = useState(null)
  const [mouse, setMouse] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const ctx = (() => {
      const prefersReducedMotion =
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      const updateRotation = () => {
        if (prefersReducedMotion) return
        const rect = el.getBoundingClientRect()
        const centerX = rect.left + rect.width / 2
        const centerY = rect.top + rect.height / 2
        const dx = (mouse.x - centerX) / rect.width
        const dy = (mouse.y - centerY) / rect.height

        // Rotate the sphere based on mouse position
        el.style.transform = `rotateX(${-dy * speed}deg) rotateY(${dx * speed}deg)`
      }

      window.addEventListener('mousemove', (e) => setMouse({ x: e.clientX, y: e.clientY }))
      window.addEventListener('mousemove', updateRotation)

      // Auto-rotate slowly
      let angle = 0
      const raf = () => {
        if (!prefersReducedMotion) {
          angle += 0.15
          el.style.transform = `rotateX(15deg) rotateY(${angle}deg)`
        }
        requestAnimationFrame(raf)
      }
      requestAnimationFrame(raf)

      return () => {
        window.removeEventListener('mousemove', setMouse)
        window.removeEventListener('mousemove', updateRotation)
      }
    })()

    return () => ctx()
  }, [size, speed])

  const radius = size / 2.2
  const nodeCount = skills.length

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative mx-auto cursor-pointer',
        `w-[${size}px] h-[${size}px]`,
        className,
      )}
      style={{ perspective: '1000px' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className="transition-transform duration-700 ease-out preserve-3d"
        style={{ transform: 'rotateX(15deg) rotateY(0deg)' }}
      >
        {skills.map((skill, i) => {
          // Distribute nodes evenly on a sphere using the Fibonacci lattice
          const phi = Math.PI * (3 - Math.sqrt(5))
          const y = 1 - (i / (nodeCount - 1)) * 2
          const radiusAtY = Math.sqrt(1 - y * y)
          const theta = phi * i

          const x = Math.cos(theta) * radiusAtY
          const z = Math.sin(theta) * radiusAtY

          const px = x * radius
          const py = y * radius
          const pz = z * radius

          const rx = (Math.atan2(y, Math.sqrt(x * x + z * z)) * 180) / Math.PI
          const ry = (Math.atan2(x, z) * 180) / Math.PI

          const severityColors = {
            high: 'text-danger',
            medium: 'text-accent',
            low: 'text-text-secondary',
          }

          return (
            <div
              key={skill.skill}
              className={cn(
                'absolute top-1/2 left-1/2 flex flex-col items-center justify-center gap-1 px-2 py-1 rounded bg-bg-card hairline border-hairline shadow-lg backdrop-blur-sm text-[10px] font-mono uppercase tracking-wider whitespace-nowrap transition-all duration-300 transform-gpu will-change-transform',
                skill.severity && severityColors[skill.severity],
                'group',
              )}
              style={{
                transform: `translate3d(${px}px, ${py}px, ${pz}px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(${radius * 0.9}px)`,
                opacity: hovered ? 0.5 : 1,
                pointerEvents: hovered ? 'none' : 'auto',
              }}
              onMouseEnter={() => setHovered(skill.skill)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSkillClick?.(skill)}
            >
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor:
                    severityColors[skill.severity]?.replace('text-', 'bg-') ||
                    'bg-text-secondary',
                }}
              />
              <span>{skill.skill}</span>
              <span className="text-[9px] opacity-60">{skill.severity}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
