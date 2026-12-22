import React, { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { createRope } from '../../lib/ropePhysics'

function Scene({ accent, hairline, containerRef }) {
  const resumeRef = useRef(null)
  const { viewport } = useThree()
  const anchorY = viewport.height / 2 - 0.15

  const rope = useMemo(() => createRope({ length: 2.0, anchor: { x: 0, y: anchorY } }), [anchorY])

  // Canvas drawing for the sheet texture
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 880
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#f6f4ec'
    ctx.fillRect(0, 0, 640, 880)

    // Header
    ctx.fillStyle = '#333'
    ctx.font = '700 48px Instrument Serif'
    ctx.fillText('Resume', 60, 100)

    // Skeleton bars
    ctx.fillStyle = '#d1d1d1'
    ctx.fillRect(60, 160, 520, 24)
    ctx.fillStyle = '#eee'
    for (let i = 0; i < 8; i++) ctx.fillRect(60, 220 + i * 60, 520, 16)

    // Accent marks
    ctx.fillStyle = accent
    ctx.fillRect(60, 150, 4, 40)
    ctx.fillRect(60, 220, 4, 16)
    ctx.fillRect(60, 280, 4, 16)

    const tex = new THREE.CanvasTexture(canvas)
    tex.anisotropy = 1
    return tex
  }, [accent])

  useFrame((state, delta) => {
    rope.step(delta, state.clock.elapsedTime)

    // Update thread
    const points = rope.points.map(p => new THREE.Vector3(p.x, p.y, 0))
    // Line needs ref update here via children or primitive if using Drei Line

    // Position/Rotate sheet
    if (resumeRef.current) {
      const tip = rope.tip()
      resumeRef.current.position.set(tip.x, tip.y, 0)
      resumeRef.current.rotation.z = rope.tipAngle()
    }
  })

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={1} />

      <Line points={rope.points.map(p => [p.x, p.y, 0])} color={hairline} lineWidth={1} />

      <mesh
        ref={resumeRef}
        onPointerDown={(e) => { e.stopPropagation(); rope.startDrag(); (e.target).setPointerCapture(e.pointerId) }}
        onPointerMove={(e) => { if (rope.isDragging()) { const p = viewport.getCurrentViewport().camera.position; rope.moveDrag(e.point.x, e.point.y) } }}
        onPointerUp={(e) => { rope.endDrag(); (e.target).releasePointerCapture(e.pointerId) }}
      >
        <boxGeometry args={[1.5, 2.0, 0.02]} />
        <meshStandardMaterial map={texture} />
      </mesh>
    </>
  )
}

export function HangingResume({ className }) {
  // Static fallback implementation would go here...
  return (
    <div className={`relative h-[420px] md:h-[520px] ${className}`}>
      <Canvas orthographic camera={{ zoom: 100, position: [0, 0, 10] }} dpr={1.5} gl={{ preserveDrawingBuffer: true, alpha: true }}>
        <Scene accent="#3b82f6" hairline="#cbd5e1" />
      </Canvas>
    </div>
  )
}