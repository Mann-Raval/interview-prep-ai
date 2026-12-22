import React, { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '../../lib/utils'

/*
 * "Origin" button: on hover, press or keyboard focus a circle grows from the exact
 * point where the pointer entered (or from the centre for the keyboard) and fills
 * the button. The colours come from CSS variables set per variant in index.css.
 *
 * Works for links too:  <Button as={Link} to="/login" variant="ghost">Log in</Button>
 */

function coverDiameter(w, h, x, y) {
  return Math.ceil(
    2 * Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y))
  )
}

const SIZES = {
  sm: 'min-h-9 px-3 text-sm',
  md: 'min-h-[2.5rem] px-5 text-sm',
  lg: 'min-h-11 px-6 text-base',
}

export const Button = React.forwardRef(function Button(
  {
    as: Comp = 'button',
    children,
    variant = 'primary',
    size = 'md',
    className = '',
    disabled = false,
    type,
    onBlur,
    onFocus,
    onKeyDown,
    onKeyUp,
    onPointerCancel,
    onPointerDown,
    onPointerEnter,
    onPointerLeave,
    onPointerUp,
    ...props
  },
  ref
) {
  const nodeRef = useRef(null)
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [origin, setOrigin] = useState({ x: 0, y: 0 })
  const [cover, setCover] = useState(0)

  const isButton = Comp === 'button'
  const showFill = !disabled && (hovered || pressed)

  const setRefs = useCallback(
    (node) => {
      nodeRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref]
  )

  const moveOrigin = useCallback((x, y) => {
    const node = nodeRef.current
    if (!node) return
    const r = node.getBoundingClientRect()
    setOrigin({ x, y })
    setCover(coverDiameter(r.width, r.height, x, y))
  }, [])

  const originFromPointer = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    moveOrigin(e.clientX - r.left, e.clientY - r.top)
  }

  const originFromCentre = () => {
    const node = nodeRef.current
    if (!node) return
    const r = node.getBoundingClientRect()
    moveOrigin(r.width / 2, r.height / 2)
  }

  // keep the circle big enough if the button resizes (fonts loading, window resize)
  useLayoutEffect(() => {
    const node = nodeRef.current
    if (!node || !showFill) return
    const measure = () => {
      const r = node.getBoundingClientRect()
      setCover(coverDiameter(r.width, r.height, origin.x, origin.y))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(node)
    return () => ro.disconnect()
  }, [showFill, origin.x, origin.y])

  return (
    <Comp
      {...props}
      ref={setRefs}
      type={isButton ? type || 'button' : undefined}
      disabled={isButton ? disabled : undefined}
      aria-disabled={!isButton && disabled ? true : undefined}
      data-origin=""
      data-fill={showFill ? 'true' : 'false'}
      className={cn('btn', `btn-${variant}`, SIZES[size] || SIZES.md, className)}
      onPointerEnter={(e) => {
        onPointerEnter?.(e)
        if (disabled || e.defaultPrevented) return
        originFromPointer(e)
        setHovered(true)
      }}
      onPointerDown={(e) => {
        onPointerDown?.(e)
        if (disabled || e.defaultPrevented || e.button !== 0) return
        originFromPointer(e)
        setPressed(true)
        setHovered(true)
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e)
        setPressed(false)
      }}
      onPointerCancel={(e) => {
        onPointerCancel?.(e)
        setPressed(false)
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e)
        setHovered(false)
        setPressed(false)
      }}
      onFocus={(e) => {
        onFocus?.(e)
        if (disabled || e.defaultPrevented) return
        if (e.currentTarget.matches(':focus-visible')) {
          originFromCentre()
          setHovered(true)
        }
      }}
      onBlur={(e) => {
        onBlur?.(e)
        setPressed(false)
        setHovered(false)
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (disabled || e.defaultPrevented || e.repeat) return
        if (e.key === ' ' || e.key === 'Enter') {
          originFromCentre()
          setPressed(true)
          setHovered(true)
        }
      }}
      onKeyUp={(e) => {
        onKeyUp?.(e)
        if (e.key === ' ' || e.key === 'Enter') {
          setPressed(false)
          if (!e.currentTarget.matches(':focus-visible')) setHovered(false)
        }
      }}
    >
      <span
        aria-hidden="true"
        className="btn-fill"
        style={{
          width: cover,
          height: cover,
          left: origin.x,
          top: origin.y,
          transform: `translate(-50%, -50%) scale(${showFill && cover > 0 ? 1 : 0})`,
        }}
      />
      <span className="btn-label">{children}</span>
    </Comp>
  )
})
