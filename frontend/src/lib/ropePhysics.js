// ropePhysics.js
// Small 2D Verlet rope for a hanging object (resume sheet on a thread).
// Pure JS, no dependencies. World units are arbitrary; y points UP.
//
//   const rope = createRope({ length: 2.2, anchor: { x: 0, y: 3 } })
//   // every frame:   rope.step(deltaSeconds, elapsedSeconds)
//   // draw with:     rope.renderPoints()  -> smoothed copy of the points (use this for drawing)
//   //                rope.renderTip()     -> { x, y } where the clip / sheet hangs
//   // page scrolled: rope.shift(dx, dy, lagX, lagY)  moves the whole rope with the page
//   // pointer drag:  rope.startDrag() / rope.moveDrag(x, y) / rope.endDrag()
//
// The physics runs at a fixed rate (default 120 Hz). Drawing blends between the two
// latest physics states, so motion stays smooth whatever the screen refresh rate is.

export function createRope({
  segments = 12,
  length = 2.2,
  anchor = { x: 0, y: 0 },
  gravity = 14,        // world units / s^2
  damping = 0.992,     // per 1/60 s. Lower = settles faster
  iterations = 14,     // constraint passes: higher = stiffer rope
  windStrength = 0.7,  // gentle idle sway; set 0 to disable
  dragStiffness = 0.35, // how strongly the tip follows the pointer (per 1/60 s)
  hz = 120,            // physics steps per second
} = {}) {
  const restLength = length / segments
  const STEP = 1 / hz
  const damp = Math.pow(damping, 60 / hz)
  const stiff = 1 - Math.pow(1 - dragStiffness, 60 / hz)

  const points = Array.from({ length: segments + 1 }, (_, i) => {
    const x = anchor.x
    const y = anchor.y - i * restLength
    return { x, y, px: x, py: y, ox: x, oy: y } // px/py: previous step (velocity), ox/oy: previous step (drawing)
  })
  const view = points.map((p) => ({ x: p.x, y: p.y }))

  let accumulator = 0
  let alpha = 0
  let dragging = false
  let target = { x: anchor.x, y: anchor.y - length }

  function fixedStep(t) {
    for (const p of points) {
      p.ox = p.x
      p.oy = p.y
    }

    // 1) Verlet integration (point 0 is pinned to the anchor)
    for (let i = 1; i < points.length; i++) {
      const p = points[i]
      const vx = (p.x - p.px) * damp
      const vy = (p.y - p.py) * damp
      p.px = p.x
      p.py = p.y
      const wind = windStrength * Math.sin(t * 0.9 + i * 0.35) * (i / segments)
      p.x += vx + wind * STEP * STEP
      p.y += vy - gravity * STEP * STEP
    }

    // 2) Pointer drag pulls the tip toward the target
    if (dragging) {
      const tip = points[points.length - 1]
      tip.x += (target.x - tip.x) * stiff
      tip.y += (target.y - tip.y) * stiff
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
      accumulator += Math.min(dt, 0.05)
      let t = elapsed
      while (accumulator >= STEP) {
        fixedStep(t)
        accumulator -= STEP
        t += STEP
      }
      alpha = accumulator / STEP
    },

    // Points blended between the last two physics steps: draw THESE, not `points`.
    renderPoints() {
      for (let i = 0; i < points.length; i++) {
        const p = points[i]
        const v = view[i]
        if (i === 0) {
          v.x = anchor.x
          v.y = anchor.y
        } else {
          v.x = p.ox + (p.x - p.ox) * alpha
          v.y = p.oy + (p.y - p.oy) * alpha
        }
      }
      return view
    },

    renderTip() {
      return view[view.length - 1]
    },

    // The page moved by (dx, dy): move the whole rope with it, so it keeps its own motion.
    // lagX / lagY add a small swing that grows towards the free end.
    shift(dx, dy, lagX = 0, lagY = 0) {
      const last = points.length - 1
      const k = 60 / hz // lag values are written for 60 steps per second
      lagX *= k
      lagY *= k
      for (let i = 0; i < points.length; i++) {
        const p = points[i]
        const w = i / last
        p.x += dx
        p.y += dy
        p.ox += dx
        p.oy += dy
        p.px += dx + lagX * w
        p.py += dy + lagY * w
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
