import { useEffect, useRef, useState } from 'react'
import './Loader.css'

// Shared start time, so the ring keeps its place if the loader is re-mounted
const START = typeof performance !== 'undefined' ? performance.now() : 0

// While data is loading the ring eases toward 92%, then fills to 100% when done
const progressAt = (ms) => 92 * (1 - Math.exp(-ms / 1100))

const R = 70
const C = 2 * Math.PI * R // ring length
const DEPTH = [8, 6, 4, 2] // back layers that give the ring its thickness

export default function Loader({ done = false, onDone, logo = 'SZ' }) {
  const [p, setP] = useState(() => progressAt(performance.now() - START))
  const [leaving, setLeaving] = useState(false)
  const pRef = useRef(p)

  // Animate the progress value
  useEffect(() => {
    let raf
    let from = null
    let startedAt = null
    const tick = (now) => {
      let v
      if (!done) {
        v = progressAt(now - START)
      } else {
        if (startedAt === null) {
          startedAt = now
          from = pRef.current
        }
        const k = Math.min(1, (now - startedAt) / 450)
        v = from + (100 - from) * (1 - Math.pow(1 - k, 3))
        if (k >= 1) {
          pRef.current = 100
          setP(100)
          setLeaving(true)
          return
        }
      }
      pRef.current = v
      setP(v)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [done])

  // After the fade-out, tell the page to remove the loader
  useEffect(() => {
    if (!leaving) return
    const t = setTimeout(() => onDone && onDone(), 550)
    return () => clearTimeout(t)
  }, [leaving]) // eslint-disable-line react-hooks/exhaustive-deps

  // Stop the page behind from scrolling while the loader is on screen
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const pct = Math.round(p)
  const dash = `${(p / 100) * C} ${C}`

  return (
    <div
      className={`ld${leaving ? ' leaving' : ''}`}
      role="progressbar"
      aria-label="Loading"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div className="ld-glow" />
      <div className="ld-inner">
        <div className="ld-stage">
          <div className="ld-ring">
            <div className="ld-spin">
              {DEPTH.map((z) => (
                <svg key={z} className="ld-layer" viewBox="0 0 170 170" style={{ transform: `translateZ(-${z}px)` }}>
                  <circle className="ld-arc-depth" cx="85" cy="85" r={R} strokeDasharray={dash} />
                </svg>
              ))}
              <svg className="ld-layer" viewBox="0 0 170 170">
                <defs>
                  <linearGradient id="ldGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#9cc6ff" />
                    <stop offset="1" stopColor="var(--primary)" />
                  </linearGradient>
                </defs>
                <circle className="ld-track" cx="85" cy="85" r={R} />
                <circle className="ld-arc" cx="85" cy="85" r={R} strokeDasharray={dash} />
              </svg>
            </div>
          </div>
          <div className="ld-floor" />
          <span className="ld-logo">{logo}</span>
        </div>

        <div className="ld-meta">
          <span className="ld-word">LOADING</span>
          <span className="ld-pct">{pct}%</span>
        </div>
      </div>
    </div>
  )
}
