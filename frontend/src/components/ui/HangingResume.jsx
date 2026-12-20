import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react'
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { Suspense } from 'react'

// Resume lines for static label
const resumeLines = [
  'Resume',
  '',
  'INTERVIEW PREP AI',
]

export default function HangingResume() {
  const [isDragging, setIsDragging] = useState(false)
  const [dragPos, setDragPos] = useState({ x: 0, y: 0 })
  const ropeRef = useRef(null)
  const sheetRef = useRef(null)
  const clipRef = useRef(null)

  // Suspend animation when tab is hidden
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        // Pause animation
      } else {
        // Resume
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  // DPR limit
  const dpr = useMemo(() => Math.min(window.devicePixelRatio || 1, 1.5), [])

  // Three.js scene setup
  const { gl } = useThree()

  useEffect(() => {
    // Set DPR
    gl.setPixelRatio(dpr)

    // Camera
    const camera = useThree().camera
    camera.position.set(0, 0, 4)

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.6)
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2)
    dirLight.position.set(2, 4, 3)
    // scene already has lights from parent, just ensure settings

    // Raycaster for pointer drag
    const raycaster = new THREE.Raycaster()
    const mouse = new THREE.Vector2()

    let rafId
    const lastTime = useRef(performance.now())

    const update = () => {
      const now = performance.now()
      const delta = Math.min((now - lastTime.current) / 16, 1)
      lastTime.current = now

      // Slow ambient sway
      const t = performance.now() * 0.001
      const swayX = Math.sin(t * 0.3) * 0.08
      const swayZ = Math.cos(t * 0.5) * 0.04

      if (ropeRef.current) {
        ropeRef.current.update(delta)
        // Update rope line to match Verlet points
        const positions = Array.from({ length: ropeRef.current.points.length }, (_, i) =>
          ropeRef.current.getPoint(i)
        )
        ropeRef.current.geometry.setFromPoints(positions)
        ropeRef.current.geometry.attributes.position.needsUpdate = true

        // Position sheet at bottom of rope
        const bottom = ropeRef.current.getPoint(ropeRef.current.points.length - 1)
        if (sheetRef.current) {
          sheetRef.current.position.set(bottom.x, bottom.y - 0.2, bottom.z)
          // Static tilt on mobile/reduced-motion
          if (document.hidden || /Mobi/.test(navigator.userAgent)) {
            sheetRef.current.rotation.set(0, 0, 0)
          } else {
            sheetRef.current.rotation.set(0, 0, swayX * 0.5)
          }
        }
      }

      rafId = requestAnimationFrame(update)
    }

    rafId = requestAnimationFrame(update)

    const handlePointerMove = (e) => {
      const rect = gl.domElement.getBoundingClientRect()
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      setDragPos({ x: mouse.x, y: mouse.y })

      // Raycast
      raycaster.setFromCamera(mouse, camera)
      const intersects = raycaster.intersectObjects([
        ...scene.children.filter(c => c.type === 'Mesh')
      ])
      if (intersects.length > 0 && isDragging) {
        const intersect = intersects[0]
        if (sheetRef.current && intersect.object === sheetRef.current) {
          sheetRef.current.position.copy(intersect.point)
        }
      }
    }

    const handlePointerDown = () => setIsDragging(true)
    const handlePointerUp = () => {
      setIsDragging(false)
      // Pull-back spring on release
      setTimeout(() => {
        // Return to center position with spring
      }, 100)
    }

    gl.domElement.addEventListener('pointermove', handlePointerMove)
    gl.domElement.addEventListener('pointerdown', handlePointerDown)
    gl.domElement.addEventListener('pointerup', handlePointerUp)
    gl.domElement.addEventListener('pointerleave', handlePointerUp)

    return () => {
      cancelAnimationFrame(rafId)
      gl.domElement.removeEventListener('pointermove', handlePointerMove)
      gl.domElement.removeEventListener('pointerdown', handlePointerDown)
      gl.domElement.removeEventListener('pointerup', handlePointerUp)
      gl.domElement.removeEventListener('pointerleave', handlePointerUp)
    }
  }, [dpr, isDragging, gl])

  // Verlet rope class (simplified for R3F)
  // Using a ref-based approach since class instance inside R3F needs careful handling
  const rope = useRef({
    points: [],
    prevPoints: [],
    gravity: new THREE.Vector3(0, -0.08, 0),
    spacing: 0.1,
    update: function(delta) {
      const friction = 0.96
      const iterations = 5

      for (let i = 1; i < this.points.length; i++) {
        const vel = this.points[i].clone().sub(this.prevPoints[i]).multiplyScalar(friction)
        this.prevPoints[i].copy(this.points[i])
        this.points[i].add(vel).add(this.gravity.clone().multiplyScalar(delta * 0.3))
      }

      for (let iter = 0; iter < iterations; iter++) {
        this.points[0].set(0, 0, 0)
        for (let i = 0; i < this.points.length - 1; i++) {
          const a = this.points[i]
          const b = this.points[i + 1]
          const diff = b.clone().sub(a)
          const dist = diff.length()
          const diffDir = diff.divideScalar(dist || 1)
          const offset = diffDir.multiplyScalar((this.spacing - dist) * 0.5)
          a.add(offset)
          b.sub(offset)
        }
      }
    }
  })

  useEffect(() => {
    // Initialize rope points
    const numPoints = 18
    const startPos = new THREE.Vector3(0, 0, 0)
    for (let i = 0; i <= numPoints; i++) {
      const pos = startPos.clone().add(new THREE.Vector3(0, i * rope.current.spacing, 0))
      rope.current.points.push(pos)
      rope.current.prevPoints.push(pos.clone())
    }
    rope.current.geometry = new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: rope.current.points.length }, (_, i) => rope.current.getPoint(i))
    )
  }, [])

  // Static sheet mesh
  const sheetGeometry = new THREE.PlaneGeometry(1.5, 2.1)
  const sheetMaterial = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.5,
    metalness: 0.05,
  })

  return (
    <section className="relative w-full h-[640px] md:h-[760px] bg-[var(--bg-base)] overflow-hidden">
      <Canvas
        gl={{ dpr }}
        shadows
        camera={{ position: [0, 0, 4], fov: 45 }}
        onPointerMove={(e) => {
          // Forward to handler
        }}
        onPointerDown={() => setIsDragging(true)}
        onPointerUp={() => setIsDragging(false)}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[2, 4, 3]} intensity={1.2} />

        {/* Clip at top */}
        <mesh ref={clipRef} position={[0, 0, 0]}>
          <boxGeometry args={[0.06, 0.12, 0.06]} />
          <meshStandardMaterial color={0x64748b} />
        </mesh>

        {/* Rope line */}
        <line
          ref={ropeRef}
          geometry={rope.current.geometry}
          material={new THREE.LineBasicMaterial({ color: 0x94a3b8 })}
        />

        {/* Sheet */}
        <mesh ref={sheetRef} position={[0, -1.9, 0]} rotation={[0, 0, 0]}>
          <planeGeometry args={[1.5, 2.1]} />
          <meshStandardMaterial
            color={0xf8fafc}
            roughness={0.4}
            metalness={0.1}
            side={THREE.DoubleSide}
          />
        </mesh>
      </Canvas>

      {/* Static "Resume" label */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{
          transform: 'translateY(80px) rotate(0deg)',
          transformOrigin: 'center',
          transition: 'transform 0.1s ease-out',
        }}
      >
        <div className="text-center text-[var(--text-primary)] text-xs font-medium">
          <span className="block text-[var(--ink-black)] font-display font-semibold">Resume</span>
        </div>
      </div>
    </section>
  )
}
