import React, { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const POINTS = 14

function getCssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#01161e'
}

function Scene({ accent, hairline }) {
  const resumeRef = useRef(null)
  const lineRef = useRef(null)
  const posAttrRef = useRef(null)
  const { gl } = useThree()

  const points = useRef(
    Array.from({ length: POINTS }, (_, i) => ({
      pos: new THREE.Vector3(0, -i * 0.3, 0),
      vel: new THREE.Vector3(0, 0, 0),
    }))
  )

  // Anchor point fixed at origin
  points.current[0].pos.set(0, 0, 0)

  const constraints = useRef(
    Array.from({ length: POINTS - 1 }, (_, i) => ({
      i,
      j: i + 1,
      restLength: 0,
    }))
  )

  const dragTarget = useRef(null)
  const isDragging = useRef(false)
  const paused = useRef(false)

  useEffect(() => {
    for (let i = 0; i < constraints.current.length; i++) {
      constraints.current[i].restLength = points.current[i].pos.distanceTo(points.current[i + 1].pos)
    }
  }, [])

  const GRAVITY = 0.008
  const DRAG = 0.01
  const SPRING = 0.15
  const DAMPING = 0.85

  useFrame(() => {
    if (paused.current) return

    const pts = points.current
    const cons = constraints.current

    // Gravity on non-fixed points
    for (let i = 1; i < pts.length; i++) {
      pts[i].vel.y -= GRAVITY
      pts[i].vel.y *= DRAG
    }

    // Distance constraint solving (4 iterations)
    for (let k = 0; k < 4; k++) {
      for (const c of cons) {
        const pi = pts[c.i].pos
        const pj = pts[c.j].pos
        const direction = pj.clone().sub(pi)
        const currentLength = direction.length()
        if (currentLength === 0) continue
        const diff = currentLength - c.restLength
        const percent = diff / currentLength / 2
        const adjustment = direction.multiplyScalar(percent)

        if (c.i === 0) {
          pts[c.j].pos.sub(adjustment)
          pts[c.j].vel.multiplyScalar(DAMPING)
        } else if (c.j === 0) {
          pts[c.i].pos.add(adjustment)
          pts[c.i].vel.multiplyScalar(DAMPING)
        } else {
          pi.add(adjustment)
          pj.sub(adjustment)
          pts[c.i].vel.multiplyScalar(DAMPING)
          pts[c.j].vel.multiplyScalar(DAMPING)
        }
      }
    }

    // Drag spring on last point
    if (isDragging.current && dragTarget.current) {
      const last = pts[pts.length - 1].pos
      const dir = dragTarget.current.clone().sub(last)
      const distance = dir.length()
      if (distance > 0.01) {
        const force = dir.multiplyScalar(0.1).multiplyScalar(SPRING)
        last.add(force)
        pts[pts.length - 1].vel.add(force)
      }
    }

    // Damping
    for (let i = 0; i < pts.length; i++) {
      pts[i].vel.multiplyScalar(DAMPING)
    }

    // Update line geometry positions
    const attr = posAttrRef.current
    if (attr) {
      for (let i = 0; i < POINTS; i++) {
        attr.setXYZ(i, pts[i].pos.x, pts[i].pos.y, pts[i].pos.z)
      }
      attr.needsUpdate = true
    }

    // Sheet follows last point, rotates with rope angle
    const sheetEl = resumeRef.current
    if (sheetEl) {
      const lastPos = pts[pts.length - 1].pos
      const prevPos = pts[pts.length - 2].pos
      sheetEl.position.set(lastPos.x, lastPos.y, lastPos.z)
      const dir = lastPos.clone().sub(prevPos)
      const angle = Math.atan2(dir.x, dir.y) * 0.5
      sheetEl.rotation.y = angle
    }
  })

  // Pause frameloop when offscreen (IntersectionObserver) or tab hidden
  useEffect(() => {
    const handleVisibility = () => {
      paused.current = document.hidden
    }
    window.addEventListener('visibilitychange', handleVisibility)

    const observer = new IntersectionObserver(
      (entries) => {
        paused.current = !entries[0].isIntersecting
      },
      { threshold: 0.1 }
    )

    const canvasEl = document.querySelector('canvas')
    if (canvasEl) observer.observe(canvasEl)

    return () => {
      window.removeEventListener('visibilitychange', handleVisibility)
      observer.disconnect()
    }
  }, [])

  // CanvasTexture with "Resume" label drawn onto the sheet
  const texture = useMemo(() => {
    const canvasEl = document.createElement('canvas')
    canvasEl.width = 512
    canvasEl.height = 256
    const ctx = canvasEl.getContext('2d')
    if (!ctx) return null

    const bgColor = getCssVar('--bg-base')
    const textColor = getCssVar('--text-primary')

    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, canvasEl.width, canvasEl.height)
    ctx.fillStyle = textColor
    ctx.font = 'bold 24px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('Resume', canvasEl.width / 2, canvasEl.height / 2 + 12)

    const tex = new THREE.CanvasTexture(canvasEl)
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    return tex
  }, [])

  // Dispose textures on unmount
  useEffect(() => {
    return () => {
      texture?.dispose()
    }
  }, [texture])

  const onPointerDown = (e) => {
    isDragging.current = true
    dragTarget.current = e.point.clone()
  }

  const onPointerMove = (e) => {
    if (isDragging.current) {
      dragTarget.current = e.point.clone()
    }
  }

  const onPointerUp = () => {
    isDragging.current = false
    dragTarget.current = null
  }

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={0.8} />

      {/* Clip at top center */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.12, 0.4, 0.12]} />
        <meshStandardMaterial color={accent} />
      </mesh>

      {/* Rope thread line */}
      <line ref={lineRef}>
        <bufferGeometry>
          <bufferAttribute
            ref={posAttrRef}
            attach="attributes-position"
            count={POINTS}
            itemSize={3}
            array={new Float32Array(POINTS * 3)}
          />
        </bufferGeometry>
        <lineBasicMaterial color={hairline} />
      </line>

      {/* Hanging resume sheet with "Resume" label on it */}
      <mesh
        ref={resumeRef}
        position={[0, -POINTS * 0.3, 0]}
        pointer-events
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        <planeGeometry args={[4, 6, 32, 32]} />
        <meshStandardMaterial
          map={texture}
          side={THREE.DoubleSide}
          roughness={0.3}
          metalness={0.1}
        />
      </mesh>
    </>
  )
}

export function HangingResume({ className }) {
  const accent = getCssVar('--accent')
  const hairline = getCssVar('--hairline')

  const prefersReducedMotion = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handler = (e) => {
      prefersReducedMotion.current = e.matches
    }
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  // Mobile / prefers-reduced-motion: static sheet only, no Three.js
  if (prefersReducedMotion.current || /Mobi|Android/i.test(navigator.userAgent)) {
    return (
      <div className="w-full h-[400px] md:h-[500px] flex items-center justify-center bg-[var(--bg-base)]">
        <div className="w-64 h-96 bg-white/90 backdrop-blur rounded-xl rotate-[-5deg] shadow-lg flex items-center justify-center">
          <div className="text-center">
            <h3 className="font-display font-semibold text-lg mb-2 text-[var(--text-primary)]">
              Resume
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">Interview Prep AI</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Canvas
      camera={{ position: [0, 0, 8] }}
      dpr={Math.min(window.devicePixelRatio, 1.5)}
      frameloop="always"
    >
      <Scene accent={accent} hairline={hairline} />
    </Canvas>
  )
}