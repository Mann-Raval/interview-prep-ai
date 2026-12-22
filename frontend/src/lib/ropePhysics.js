// ropePhysics.js
// Small 2D Verlet rope for a hanging object (resume sheet on a thread).
// Pure JS, no dependencies. World units are arbitrary; y points UP.
//
//   const rope = createRope({ length: 2.2, anchor: { x: 0, y: 3 } })
//   // every frame:   rope.step(deltaSeconds, elapsedSeconds)
//   // read:          rope.tip()  -> { x, y }   (where the clip / sheet hangs)
//   //                rope.tipAngle() -> radians (rotate the sheet around Z by this)
//   //                rope.points -> array of { x, y } to draw the thread
//   // pointer drag:  rope.startDrag() / rope.moveDrag(x, y) / rope.endDrag()

export function createRope({
  segments = 12,
  length = 2.2,
  anchor = { x: 0, y: 0 },
  gravity = 14,        // world units / s^2
  damping = 0.992,     // per fixed step (60 Hz). Lower = settles faster
  iterations = 14,     // constraint passes: higher = stiffer rope
  windStrength = 0.7,  // gentle idle sway; set 0 to disable
  dragStiffness = 0.35 // how strongly the tip follows the pointer
} = {}) {
  const restLength = length / segments
  const STEP = 1 / 60

  const points = Array.from({ length: segments + 1 }, (_, i) => ({
    x: anchor.x,
    y: anchor.y - i * restLength,
    px: anchor.x,
    py: anchor.y - i * restLength,
  }))

  let accumulator = 0
  let dragging = false
  let target = { x: anchor.x, y: anchor.y - length }

  function fixedStep(t) {
    // 1) Verlet integration (point 0 is pinned to the anchor)
    for (let i = 1; i < points.length; i++) {
      const p = points[i]
      const vx = (p.x - p.px) * damping
      const vy = (p.y - p.py) * damping
      p.px = p.x
      p.py = p.y
      const wind = windStrength * Math.sin(t * 0.9 + i * 0.35) * (i / segments)
      p.x += vx + wind * STEP * STEP
      p.y += vy - gravity * STEP * STEP
    }

    // 2) Pointer drag pulls the tip toward the target
    if (dragging) {
      const tip = points[points.length - 1]
      tip.x += (target.x - tip.x) * dragStiffness
      tip.y += (target.y - tip.y) * dragStiffness
    }

    // 3) Distance constraints (rope cannot stretch), anchor stays pinned
    for (let k = 0; k < iterations; k++) {
      points[0].x = anchor.x
      points[0].y = anchor.y
      for (let i = 0; i < segments; i++) {
        const a = points[i]
        const b = points[i + 1]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const dist = Math.hypot(dx, dy) || 1e-9
        const diff = (dist - restLength) / dist
        if (i === 0) {
          b.x -= dx * diff
          b.y -= dy * diff
        } else {
          a.x += dx * diff * 0.5
          a.y += dy * diff * 0.5
          b.x -= dx * diff * 0.5
          b.y -= dy * diff * 0.5
        }
      }
    }
  }

  return {
    points,

    step(dt, elapsed = 0) {
      // Fixed 60 Hz sub-steps keep the motion identical on 60/120/144 Hz screens
      accumulator += Math.min(dt, 0.05)
      let t = elapsed
      while (accumulator >= STEP) {
        fixedStep(t)
        accumulator -= STEP
        t += STEP
      }
    },

    tip() {
      return points[points.length - 1]
    },

    // Angle (radians) of the last segment, for rotating the sheet around Z
    tipAngle() {
      const a = points[points.length - 2]
      const b = points[points.length - 1]
      return Math.atan2(b.x - a.x, -(b.y - a.y))
    },

    startDrag() {
      dragging = true
    },
    moveDrag(x, y) {
      target = { x, y }
    },
    endDrag() {
      dragging = false
    },
    isDragging() {
      return dragging
    },

    totalLength() {
      let sum = 0
      for (let i = 0; i < segments; i++) {
        sum += Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y)
      }
      return sum
    },
  }
}