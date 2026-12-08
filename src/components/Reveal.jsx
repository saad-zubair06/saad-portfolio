import { useEffect, useRef, useState } from 'react'

// 3D "fly-in" when a block scrolls into view (from the design)
const FROM = {
  up: 'perspective(1200px) translate3d(0,90px,-160px) rotateX(28deg)',
  left: 'perspective(1200px) translate3d(-120px,30px,-240px) rotateY(34deg)',
  right: 'perspective(1200px) translate3d(120px,30px,-240px) rotateY(-34deg)',
  flip: 'perspective(1200px) translate3d(0,80px,-280px) rotateX(-50deg)',
}

function reducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch (e) {
    return false
  }
}

export function useReveal() {
  const ref = useRef(null)
  const [on, setOn] = useState(() => reducedMotion() || !('IntersectionObserver' in window))

  useEffect(() => {
    if (reducedMotion() || !('IntersectionObserver' in window)) return
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting) setOn(true)
        else if (en.boundingClientRect.top > 0) setOn(false) // replay when scrolling back up
      },
      { threshold: 0.1 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return [ref, on]
}

export default function Reveal({ as: Tag = 'div', dir = 'up', delay = 0, style, children, ...rest }) {
  const [ref, on] = useReveal()
  return (
    <Tag
      ref={ref}
      {...rest}
      style={{
        ...style,
        transform: on ? 'none' : FROM[dir],
        opacity: on ? 1 : 0,
        transition: on ? `transform 1.15s cubic-bezier(.16,1,.3,1) ${delay}s, opacity .8s ease ${delay}s` : 'none',
        willChange: 'transform',
      }}
    >
      {typeof children === 'function' ? children(on) : children}
    </Tag>
  )
}
