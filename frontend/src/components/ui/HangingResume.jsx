import React, { useRef, useMemo, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { createRope } from '../../lib/ropePhysics'

/*
 * Hanging resume
 * --------------
 * The 3D canvas is a fixed, full-screen overlay (rendered through a portal), so the
 * sheet is never clipped by its column and can be dragged over the hero text.
 * The overlay ignores the mouse (pointer-events: none), so buttons and links keep
 * working; dragging is detected by a hit test against the sheet instead.
 * The small placeholder <div> in the page layout only decides where the rope is pinned.
 */

const ZOOM = 100 // 1 world unit = 100 px
const clamp = THREE.MathUtils.clamp
const SHEET_W = 2.3
const SHEET_H = 3.25
const ROPE_LENGTH = 1.4
const BRAND = '#7f5539'
const BRAND_ON = '#f7f0e8'
const SANS = '"Plus Jakarta Sans Variable", "Segoe UI", Arial, sans-serif'
const SERIF = '"Playfair Display", Georgia, serif'

/* ---------- theme colours (thread + pin follow light / dark mode) ---------- */

function readTheme() {
  const cs = getComputedStyle(document.documentElement)
  const v = (name, fallback) => cs.getPropertyValue(name).trim() || fallback
  return { thread: v('--border-strong', '#9c6644'), pin: v('--text-secondary', '#5c3d28') }
}

function useThemeColors() {
  const [colors, setColors] = useState(readTheme)
  useEffect(() => {
    const mo = new MutationObserver(() => setColors(readTheme()))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => mo.disconnect()
  }, [])
  return colors
}

/* ---------- canvas textures ---------- */

function rr(g, x, y, w, h, r) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}

function toTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function drawPaper() {
  const W = 1024
  const H = 1408
  const M = 80
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  const ink = '#2b1a0f'
  const soft = '#a38b78'
  const bar = '#e0d1c1'

  g.fillStyle = '#fffaf4'
  g.fillRect(0, 0, W, H)
  const shade = g.createLinearGradient(0, 0, 0, H)
  shade.addColorStop(0, 'rgba(255,255,255,0.55)')
  shade.addColorStop(1, 'rgba(0,0,0,0.05)')
  g.fillStyle = shade
  g.fillRect(0, 0, W, H)

  // header
  g.textBaseline = 'alphabetic'
  g.fillStyle = ink
  g.font = `700 78px ${SERIF}`
  g.fillText('Alex Morgan', M, 160)
  g.fillStyle = BRAND
  g.font = `600 30px ${SANS}`
  g.fillText('FULL STACK DEVELOPER', M, 214)
  g.fillStyle = soft
  g.font = `400 25px ${SANS}`
  g.fillText('alex@email.com   ·   github.com/alex   ·   Pune, IN', M, 258)

  // match badge
  g.fillStyle = BRAND
  rr(g, W - M - 230, 84, 230, 134, 24)
  g.fill()
  g.fillStyle = BRAND_ON
  g.textAlign = 'center'
  g.font = `700 66px ${SANS}`
  g.fillText('92%', W - M - 115, 158)
  g.font = `600 22px ${SANS}`
  g.fillText('MATCH', W - M - 115, 194)
  g.textAlign = 'left'

  g.fillStyle = BRAND
  g.fillRect(M, 292, W - 2 * M, 4)

  let y = 350
  const section = (title) => {
    y += 24
    g.fillStyle = BRAND
    g.font = `700 28px ${SANS}`
    const tw = g.measureText(title).width
    g.fillText(title, M, y)
    g.fillStyle = '#eadfd3'
    g.fillRect(M + tw + 22, y - 10, W - 2 * M - tw - 22, 2)
    y += 38
  }
  const entry = (titleW, dateW, bullets, highlight = -1) => {
    g.fillStyle = ink
    rr(g, M, y, titleW, 22, 7)
    g.fill()
    g.fillStyle = soft
    rr(g, W - M - dateW, y + 2, dateW, 18, 7)
    g.fill()
    y += 50
    bullets.forEach((w, i) => {
      if (i === highlight) {
        g.fillStyle = 'rgba(232, 178, 82, 0.55)'
        rr(g, M + 22, y - 7, w + 14, 30, 8)
        g.fill()
      }
      g.fillStyle = BRAND
      g.fillRect(M, y + 4, 9, 9)
      g.fillStyle = bar
      rr(g, M + 28, y, w, 17, 7)
      g.fill()
      y += 37
    })
    y += 18
  }

  section('EXPERIENCE')
  entry(380, 150, [790, 710, 540], 1)
  entry(330, 150, [760, 620])
  section('PROJECTS')
  entry(300, 120, [770, 650])
  section('SKILLS')
  const chips = ['React', 'Node.js', 'Python', 'SQL', 'Docker', 'AWS', 'Git']
  g.font = `600 22px ${SANS}`
  let cx = M
  chips.forEach((label) => {
    const w = g.measureText(label).width + 38
    if (cx + w > W - M) {
      cx = M
      y += 58
    }
    g.fillStyle = 'rgba(127, 85, 57, 0.10)'
    rr(g, cx, y, w, 42, 21)
    g.fill()
    g.fillStyle = BRAND
    g.fillText(label, cx + 19, y + 28)
    cx += w + 14
  })
  y += 80
  section('EDUCATION')
  entry(420, 130, [600])

  return toTexture(c)
}

function drawShadow() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 720
  const g = c.getContext('2d')
  g.shadowColor = 'rgba(0, 0, 0, 0.6)'
  g.shadowBlur = 46
  g.fillStyle = '#000'
  g.fillRect(64, 64, 384, 592) // the paper's footprint inside the padded canvas
  return toTexture(c)
}

function drawClip() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const g = c.getContext('2d')
  g.fillStyle = '#3a2618'
  rr(g, 8, 24, 240, 96, 18)
  g.fill()
  g.fillStyle = 'rgba(255, 255, 255, 0.16)'
  rr(g, 18, 31, 220, 20, 10)
  g.fill()
  g.fillStyle = '#e6ccb2'
  g.beginPath()
  g.arc(128, 38, 10, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#3a2618'
  g.beginPath()
  g.arc(128, 38, 4, 0, Math.PI * 2)
  g.fill()
  return toTexture(c)
}

/* ---------- scene ---------- */

function anchorFromElement(el) {
  const r = el.getBoundingClientRect()
  return {
    x: (r.left + r.width / 2 - window.innerWidth / 2) / ZOOM,
    y: -(r.top + 8 - window.innerHeight / 2) / ZOOM,
  }
}

function Scene({ anchorEl, colors, visible, reduceMotion, fontsReady, onDragStart }) {
  const { gl, size } = useThree()
  const pivotRef = useRef(null)
  const pinRef = useRef(null)
  const lineRef = useRef(null)
  const lastShift = useRef({ x: 0, y: 0 })

  const scale = size.width >= 1024 ? 1.15 : size.width >= 640 ? 1 : 0.8
  const scaleRef = useRef(scale)
  scaleRef.current = scale
  const visibleRef = useRef(visible)
  visibleRef.current = visible

  // one shared object: the rope reads it every step, so moving it moves the pin
  const anchor = useMemo(() => anchorFromElement(anchorEl), [anchorEl])
  const rope = useMemo(
    () => createRope({ length: ROPE_LENGTH, anchor, windStrength: reduceMotion ? 0 : 0.7 }),
    [anchor, reduceMotion]
  )
  const positions = useMemo(() => new Float32Array(rope.points.length * 3), [rope])
  const initialPoints = useMemo(() => rope.points.map((p) => [p.x, p.y, 0.01]), [rope])

  const paper = useMemo(() => drawPaper(), [fontsReady])
  const shadow = useMemo(() => drawShadow(), [])
  const clip = useMemo(() => drawClip(), [])
  useEffect(() => () => paper.dispose(), [paper])
  useEffect(() => () => { shadow.dispose(); clip.dispose() }, [shadow, clip])

  useFrame((state, delta) => {
    // The page scrolling is a camera move, not a physical push. Teleporting only the
    // pin makes the rope snap (that was the spinning), so shift the WHOLE rope by the
    // same amount: its motion relative to the page stays untouched.
    const a = anchorFromElement(anchorEl)
    const sx = a.x - anchor.x
    const sy = a.y - anchor.y
    // a small swing only when the scroll speeds up or slows down
    const ix = clamp(sx - lastShift.current.x, -0.1, 0.1) * 0.6
    const iy = clamp(sy - lastShift.current.y, -0.1, 0.1) * 0.6
    lastShift.current = { x: sx, y: sy }
    if (sx || sy || ix || iy) {
      const last = rope.points.length - 1
      rope.points.forEach((p, i) => {
        const w = i / last // the free end lags the most, the pin not at all
        p.x += sx
        p.y += sy
        p.px += sx + ix * w
        p.py += sy + iy * w
      })
    }
    anchor.x = a.x
    anchor.y = a.y

    rope.step(delta, state.clock.elapsedTime)

    rope.points.forEach((p, i) => {
      positions[i * 3] = p.x
      positions[i * 3 + 1] = p.y
      positions[i * 3 + 2] = 0.01
    })
    if (lineRef.current) lineRef.current.geometry.setPositions(positions)
    if (pinRef.current) pinRef.current.position.set(anchor.x, anchor.y, 0.03)

    if (pivotRef.current) {
      const pts = rope.points
      const n = pts.length
      const tip = pts[n - 1]
      // angle over the last two segments (steadier than one), limited and eased
      const target = clamp(Math.atan2(tip.x - pts[n - 3].x, -(tip.y - pts[n - 3].y)), -1.2, 1.2)
      const rot = pivotRef.current.rotation
      rot.z += (target - rot.z) * Math.min(1, delta * 25)
      pivotRef.current.position.set(tip.x, tip.y, 0)
    }
  })

  // pointer handling on window: the canvas itself never receives events
  useEffect(() => {
    const dom = gl.domElement
    let dragging = false
    let hover = false
    let moved = false
    let offset = { x: 0, y: 0 }

    const toWorld = (cx, cy) => {
      const r = dom.getBoundingClientRect()
      return { x: (cx - r.left - r.width / 2) / ZOOM, y: -(cy - r.top - r.height / 2) / ZOOM }
    }
    const hitTest = (cx, cy) => {
      if (!visibleRef.current) return false
      const p = toWorld(cx, cy)
      const pivot = pivotRef.current
      if (!pivot) return false
      const a = pivot.rotation.z
      const dx = p.x - pivot.position.x
      const dy = p.y - pivot.position.y
      const lx = dx * Math.cos(a) + dy * Math.sin(a) // into the sheet's own axes
      const ly = -dx * Math.sin(a) + dy * Math.cos(a)
      const s = scaleRef.current
      const pad = 0.08
      return Math.abs(lx) <= (SHEET_W * s) / 2 + pad && ly <= pad && ly >= -SHEET_H * s - pad
    }
    const setCursor = (v) => { document.documentElement.style.cursor = v }

    const onDown = (e) => {
      if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return
      if (!hitTest(e.clientX, e.clientY)) return
      e.preventDefault()
      const p = toWorld(e.clientX, e.clientY)
      const tip = rope.tip()
      offset = { x: tip.x - p.x, y: tip.y - p.y } // no jump when you grab it
      rope.moveDrag(tip.x, tip.y)
      rope.startDrag()
      dragging = true
      moved = false
      document.body.style.userSelect = 'none'
      setCursor('grabbing')
      onDragStart?.()
    }
    const onMove = (e) => {
      if (dragging) {
        moved = true
        const p = toWorld(e.clientX, e.clientY)
        rope.moveDrag(p.x + offset.x, p.y + offset.y)
        return
      }
      if (e.pointerType === 'mouse') {
        const h = hitTest(e.clientX, e.clientY)
        if (h !== hover) {
          hover = h
          setCursor(h ? 'grab' : '')
        }
      }
    }
    const swallowClick = (e) => {
      e.stopPropagation()
      e.preventDefault()
    }
    const onUp = () => {
      if (!dragging) return
      dragging = false
      rope.endDrag()
      document.body.style.userSelect = ''
      setCursor(hover ? 'grab' : '')
      if (moved) {
        // a drag that ends over a button must not click it
        window.addEventListener('click', swallowClick, true)
        setTimeout(() => window.removeEventListener('click', swallowClick, true), 60)
      }
    }
    // on touch screens, stop the page from scrolling when the finger lands on the sheet
    const onTouchStart = (e) => {
      const t = e.touches[0]
      if (t && hitTest(t.clientX, t.clientY)) e.preventDefault()
    }

    window.addEventListener('pointerdown', onDown, true)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('touchstart', onTouchStart, { passive: false, capture: true })
    return () => {
      window.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('touchstart', onTouchStart, { capture: true })
      if (dragging) rope.endDrag()
      document.body.style.userSelect = ''
      setCursor('')
    }
  }, [gl, rope, onDragStart])

  return (
    <>
      <Line
        ref={lineRef}
        points={initialPoints}
        color={colors.thread}
        lineWidth={2}
        frustumCulled={false}
      />

      <mesh ref={pinRef}>
        <circleGeometry args={[0.07, 24]} />
        <meshBasicMaterial color={colors.pin} toneMapped={false} />
      </mesh>

      <group ref={pivotRef} scale={scale}>
        {/* soft drop shadow */}
        <mesh position={[0.07, -SHEET_H / 2 - 0.12, -0.02]} renderOrder={0}>
          <planeGeometry args={[(SHEET_W * 512) / 384, (SHEET_H * 720) / 592]} />
          <meshBasicMaterial map={shadow} transparent opacity={0.4} depthWrite={false} toneMapped={false} />
        </mesh>

        {/* the paper */}
        <mesh position={[0, -SHEET_H / 2, 0]} renderOrder={1}>
          <planeGeometry args={[SHEET_W, SHEET_H]} />
          <meshBasicMaterial map={paper} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>

        {/* clip the thread is tied to */}
        <mesh position={[0, -0.076, 0.02]} renderOrder={2}>
          <planeGeometry args={[0.75, 0.375]} />
          <meshBasicMaterial map={clip} transparent toneMapped={false} />
        </mesh>
      </group>
    </>
  )
}

/* ---------- component ---------- */

export function HangingResume({ className = '' }) {
  const anchorRef = useRef(null)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(true)
  const [dragged, setDragged] = useState(false)
  const [fontsReady, setFontsReady] = useState(false)
  const colors = useThemeColors()
  const reduceMotion = useMemo(
    () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  )

  useEffect(() => {
    setMounted(true) // render the portal only after the placeholder exists
  }, [])

  // redraw the paper once the web fonts are loaded
  useEffect(() => {
    let alive = true
    const fonts = document.fonts
    if (!fonts?.load) return
    Promise.all([fonts.load(`700 78px ${SERIF}`), fonts.load(`600 30px ${SANS}`)])
      .catch(() => {})
      .finally(() => alive && setFontsReady(true))
    return () => { alive = false }
  }, [])

  // stop rendering (and hide the overlay) while the placeholder is far off screen
  useEffect(() => {
    const el = anchorRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '200px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const handleDragStart = useMemo(() => () => setDragged(true), [])

  return (
    <div ref={anchorRef} className={`relative h-[440px] md:h-[560px] ${className}`}>
      <p
        className={`absolute bottom-0 left-1/2 -translate-x-1/2 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)] transition-opacity duration-500 select-none ${
          dragged ? 'opacity-0' : 'opacity-100'
        }`}
      >
        Drag the resume
      </p>

      {mounted &&
        createPortal(
          <div
            aria-hidden="true"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 30, // above the page, below the sticky header (z-40)
              pointerEvents: 'none',
              visibility: visible ? 'visible' : 'hidden',
            }}
          >
            <Canvas
              flat
              orthographic
              camera={{ zoom: ZOOM, position: [0, 0, 10] }}
              dpr={[1, 2]}
              frameloop={visible ? 'always' : 'never'}
              gl={{ alpha: true, antialias: true }}
              style={{ pointerEvents: 'none' }}
            >
              <Scene
                anchorEl={anchorRef.current}
                colors={colors}
                visible={visible}
                reduceMotion={reduceMotion}
                fontsReady={fontsReady}
                onDragStart={handleDragStart}
              />
            </Canvas>
          </div>,
          document.body
        )}
    </div>
  )
}