import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Reveal from './Reveal.jsx'
import { rich } from '../lib/rich.jsx'
import { SKILLS_BG } from './skillsBg.js'
import './Skills.css'

const hx = (hex, a) => {
  const h = String(hex || '#095AFA').replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

// What the grey keys do
const ACT = {
  esc: 'Restart demo',
  '⌫': 'Previous skill',
  tab: 'Next skill',
  '\\': 'Random skill',
  caps: 'Random skill',
  shift: 'Previous skill',
  fn: 'Random skill',
  ctrl: 'Random skill',
  alt: 'Random skill',
}

// Builds the key layout for any number of skills
// Width the keyboard is drawn at on phones, then shrunk to fit the screen
const PHONE_KB_W = 680

function buildLayout(n) {
  // Same layout as the design when there are 17 skills
  if (n === 17) {
    return [
      { d: 'esc', span: 2 }, { s: 0, span: 2 }, { s: 1, span: 2 }, { s: 2, span: 2 }, { s: 3, span: 2 }, { s: 4, span: 2 }, { d: '⌫', span: 2 },
      { d: 'tab', span: 2 }, { s: 5, span: 2 }, { s: 6, span: 2 }, { s: 7, span: 2 }, { s: 8, span: 2 }, { s: 9, span: 2 }, { d: '\\', span: 2 },
      { d: 'caps', span: 2 }, { s: 10, span: 2 }, { s: 11, span: 2 }, { s: 12, span: 2 }, { s: 13, span: 2 }, { hire: true, span: 4, label: 'Hire me ↵' },
      { d: 'shift', span: 2 }, { s: 14, span: 2 }, { s: 15, span: 2 }, { s: 16, span: 2 }, { d: 'Saad Zubair', span: 4, space: true }, { d: 'fn', span: 2 },
    ]
  }
  const LEFT = ['esc', 'tab', 'caps', 'ctrl', 'alt', 'ctrl']
  const RIGHT = ['⌫', '\\', 'fn', 'fn', 'fn', 'fn']
  const keys = []
  let row = 0
  for (let i = 0; i < n; i += 5, row++) {
    const chunk = Math.min(5, n - i)
    keys.push({ d: LEFT[row % LEFT.length], span: 2 })
    for (let j = 0; j < chunk; j++) keys.push({ s: i + j, span: 2 })
    keys.push({ d: RIGHT[row % RIGHT.length], span: 14 - 2 - chunk * 2 })
  }
  keys.push({ d: 'shift', span: 2 }, { hire: true, span: 4, label: 'Hire me ↵' }, { d: 'Saad Zubair', span: 6, space: true }, { d: 'fn', span: 2 })
  return keys
}

function bgFor(cat) {
  if (cat === 'Backend') return 'code'
  if (cat === 'Database') return 'db'
  if (cat === 'Design' || cat === 'Tools') return 'desk'
  return 'grid'
}

export default function Skills({ skills = [], theme, onNav, t = {} }) {
  const dark = theme !== 'light'
  const sectionRef = useRef(null)
  const [mobile, setMobile] = useState(() => window.innerWidth < 768)
  const [sk, setSk] = useState(3) // index, -2 = Hire me, -3 = Saad Zubair
  const [kp, setKp] = useState(-1) // pressed key (for the press animation)
  const [user, setUser] = useState(false) // stops auto-play once the visitor interacts
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [touched, setTouched] = useState(false)
  const [inView, setInView] = useState(false)
  const kpT = useRef(0)
  const touchT = useRef(0)

  const SK = skills
  const n = SK.length
  const layout = useMemo(() => buildLayout(n), [n])
  const fitRef = useRef(null)
  const deckRef = useRef(null)
  const [fit, setFit] = useState({ scale: 1, w: 0, h: 0 })

  useEffect(() => {
    const on = () => setMobile(window.innerWidth < 768)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])

  // Phones: draw the full keyboard at a fixed width and scale it down to fit
  useLayoutEffect(() => {
    if (!mobile) return
    const box = fitRef.current
    const deck = deckRef.current
    if (!box || !deck) return
    const measure = () => {
      const avail = box.clientWidth
      // a bit smaller than the screen: the tilted bottom row looks wider than the top
      const scale = Math.min(1, avail / (PHONE_KB_W * 1.1))
      setFit({ scale, w: avail, h: deck.offsetHeight })
    }
    measure()
    let ro
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(measure)
      ro.observe(box)
      ro.observe(deck)
    }
    return () => ro?.disconnect()
  }, [mobile, n])

  // Only animate / listen to the keyboard while the section is on screen
  useEffect(() => {
    const el = sectionRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([en]) => setInView(en.isIntersecting), { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const press = (i) => {
    setKp(i)
    clearTimeout(kpT.current)
    kpT.current = setTimeout(() => setKp(-1), 170)
  }

  // Auto-play through the skills until the visitor touches something
  useEffect(() => {
    if (user || !inView || !n) return
    const id = setInterval(() => {
      setSk((cur) => {
        const next = cur < 0 ? 0 : (cur + 1) % n
        press(layout.findIndex((k) => k.s === next))
        return next
      })
    }, 2200)
    return () => clearInterval(id)
  }, [user, inView, n, layout])

  // Real keyboard: letters jump to skills, Enter = Hire me
  useEffect(() => {
    if (!inView || !n) return
    const onKey = (e) => {
      const tg = e.target && e.target.tagName
      if (tg === 'INPUT' || tg === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Enter') {
        const ki = layout.findIndex((k) => k.hire)
        setUser(true)
        press(ki)
        setSk((cur) => {
          if (cur === -2 && onNav) onNav('contact', 'Contact')
          return -2
        })
        return
      }
      if (!/^[a-z]$/i.test(e.key)) return
      const L0 = e.key.toLowerCase()
      const matches = SK.map((s, i) => i).filter((i) => SK[i].name[0].toLowerCase() === L0)
      if (!matches.length) return
      setUser(true)
      setSk((cur) => {
        const at = matches.indexOf(cur)
        const next = matches[(at + 1) % matches.length]
        press(layout.findIndex((k) => k.s === next))
        return next
      })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [inView, n, SK, layout, onNav])

  useEffect(() => () => {
    clearTimeout(kpT.current)
    clearTimeout(touchT.current)
  }, [])

  if (!n) return null

  const HIRE = { name: 'Hire me', category: 'Available', description: "Need a website? Press Enter and let's talk.", color: null, ink: '#FFFFFF', glyph: '↵' }
  const SELF = { name: 'Saad Zubair', category: 'Full-stack', description: `Frontend to backend: ${n} tools, one developer.`, color: null, ink: '#FFFFFF', glyph: 'SZ' }
  const cur = sk === -2 ? HIRE : sk === -3 ? SELF : SK[Math.min(sk, n - 1)] || SK[0]
  const curColor = cur.color || null // null = brand colour
  const glowOf = (a) => (curColor ? hx(curColor, a) : `color-mix(in srgb, var(--primary) ${Math.round(a * 100)}%, transparent)`)
  const bg = bgFor(cur.category)

  const side = dark ? '#050A16' : '#C6CFEA'
  const capBase = dark ? 'linear-gradient(180deg,#1D2846,#111A31)' : 'linear-gradient(180deg,#FFFFFF,#EDF1FC)'
  const dep = 8

  const onPress = (k, i) => {
    let next = sk
    let isUser = true
    const c0 = sk < 0 ? 0 : sk
    if (k.s !== undefined) next = k.s
    else if (k.hire) {
      if (sk === -2 && onNav) onNav('contact', 'Contact')
      next = -2
    } else if (k.space) next = -3
    else {
      const a = ACT[k.d] || 'Random skill'
      if (a === 'Next skill') next = (c0 + 1) % n
      else if (a === 'Previous skill') next = (c0 - 1 + n) % n
      else if (a === 'Restart demo') {
        next = 0
        isUser = false
      } else {
        next = Math.floor(Math.random() * n)
        if (next === sk) next = (next + 1) % n
      }
    }
    setSk(next)
    setUser(isUser)
    press(i)
  }

  const onMove = (e) => {
    const p = e.touches && e.touches[0] ? e.touches[0] : e
    const r = e.currentTarget.getBoundingClientRect()
    const nx = Math.max(-1, Math.min(1, ((p.clientX - r.left) / r.width) * 2 - 1))
    const ny = Math.max(-1, Math.min(1, ((p.clientY - r.top) / r.height) * 2 - 1))
    if (mobile) {
      clearTimeout(touchT.current)
      touchT.current = setTimeout(() => {
        setTilt({ x: 0, y: 0 })
        setTouched(false)
      }, 2500)
      if (!touched) setTouched(true)
    }
    if (Math.abs(nx - tilt.x) + Math.abs(ny - tilt.y) > 0.03) setTilt({ x: nx, y: ny })
  }

  const deckTf = mobile
    ? `rotateX(${(42 - tilt.y * 8).toFixed(2)}deg) rotateY(${(tilt.x * 9).toFixed(2)}deg) rotateZ(${(-tilt.x * 2).toFixed(2)}deg)`
    : `rotateX(${(40 - tilt.y * 8).toFixed(2)}deg) rotateY(${(tilt.x * 9).toFixed(2)}deg) rotateZ(${(-tilt.x * 2).toFixed(2)}deg)`

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-label="Skills"
      className="sk"
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      onTouchMove={mobile ? onMove : undefined}
      style={{ '--o-grid': bg === 'grid' ? 1 : 0, '--o-code': bg === 'code' ? 1 : 0, '--o-db': bg === 'db' ? 1 : 0, '--o-desk': bg === 'desk' ? 1 : 0 }}
    >
      <div className="sk-bg" dangerouslySetInnerHTML={{ __html: SKILLS_BG }} />
      <div aria-hidden="true" className="sk-halo" style={{ background: `radial-gradient(closest-side, ${glowOf(dark ? 0.35 : 0.22)}, transparent)` }} />

      <div className="container sk-inner">
        <div className="sk-head">
          <Reveal>
            <p className="sk-kicker mono">
              <span />
              {t.kicker || 'SKILLS'}
            </p>
            <h2 className="sk-heading">
              {rich(t.heading || "From design to database, *I've got the stack*.")}
            </h2>
          </Reveal>
          <Reveal as="p" delay={0.08} className="sk-hint">
            {mobile ? t.hintMobile || t.hint : t.hint}
          </Reveal>
        </div>

        <div className="sk-stage">
          <Reveal delay={0.12} className="sk-display" role="status" aria-live="polite">
            <span
              aria-hidden="true"
              className="sk-display-glyph"
              style={{ background: curColor || 'var(--primary)', color: cur.ink || '#FFFFFF', boxShadow: `0 10px 30px ${glowOf(0.55)}` }}
            >
              {cur.glyph || cur.name.slice(0, 2)}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="sk-display-row">
                <span className="sk-display-name">{cur.name}</span>
                <span className="sk-display-cat mono">{cur.category}</span>
              </div>
              <div className="sk-display-desc">{cur.description}</div>
            </div>
          </Reveal>

          <Reveal dir="flip" delay={0.18} className="sk-kbd-wrap">
            <div
              ref={fitRef}
              className="sk-fit"
              style={mobile ? { height: fit.h ? Math.round(fit.h * fit.scale * 0.95) : undefined } : undefined}
            >
            <div
              className={mobile ? 'sk-scaler is-compact' : 'sk-scaler'}
              style={
                mobile
                  ? {
                      width: PHONE_KB_W,
                      transform: `scale(${fit.scale})`,
                      marginLeft: Math.round((fit.w - PHONE_KB_W * fit.scale) / 2),
                    }
                  : undefined
              }
            >
            <div style={{ perspective: mobile ? Math.round((1600 * PHONE_KB_W) / 1000) : 1600, animation: mobile && !touched ? 'kbFloat 6s ease-in-out infinite' : 'none' }}>
              <div
                ref={deckRef}
                className="sk-deck"
                style={{
                  transform: deckTf,
                  background: dark ? 'linear-gradient(160deg,#141E38,#0A1124)' : 'linear-gradient(160deg,#FFFFFF,#E2E8F8)',
                  borderColor: dark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.9)',
                  boxShadow: `0 50px 90px rgba(0,0,0,${dark ? 0.55 : 0.18}), 0 0 70px ${glowOf(dark ? 0.28 : 0.18)}, inset 0 1px 0 rgba(255,255,255,${dark ? 0.12 : 1})`,
                }}
              >
                <div className="sk-keys" style={{ gridTemplateColumns: 'repeat(14, minmax(0, 1fr))' }}>
                  {layout.map((k, i) => {
                    const s = k.s !== undefined ? SK[k.s] : null
                    const sel = k.hire ? sk === -2 : k.space ? sk === -3 : s && k.s === sk
                    const pr = kp === i
                    const c = s ? s.color : null
                    const isHire = !!k.hire
                    const label = s ? s.name : isHire ? k.label : k.d
                    const aria = s ? s.name : isHire ? 'Hire me' : k.space ? 'About Saad Zubair' : ACT[k.d] || k.d
                    const hireSide = 'color-mix(in srgb, var(--primary) 58%, #000)'
                    return (
                      <button
                        key={i}
                        type="button"
                        aria-label={aria}
                        className="sk-key"
                        style={{ gridColumn: `span ${k.span}` }}
                        onMouseEnter={() => {
                          if (s) {
                            setSk(k.s)
                            setUser(true)
                          } else if (isHire) {
                            setSk(-2)
                            setUser(true)
                          }
                        }}
                        onClick={() => onPress(k, i)}
                      >
                        <span
                          className="sk-cap"
                          style={{
                            background: isHire
                              ? 'linear-gradient(180deg, var(--primary), color-mix(in srgb, var(--primary) 82%, transparent))'
                              : sel && c
                                ? `linear-gradient(180deg, ${hx(c, dark ? 0.3 : 0.2)}, ${hx(c, dark ? 0.1 : 0.06)}), ${capBase}`
                                : capBase,
                            borderColor: sel && c ? hx(c, 0.85) : dark ? 'rgba(255,255,255,0.08)' : 'rgba(1,5,43,0.08)',
                            boxShadow: pr
                              ? `0 2px 0 ${isHire ? hireSide : side}, 0 4px 10px rgba(0,0,0,0.3)`
                              : `0 ${dep}px 0 ${isHire ? hireSide : side}, 0 ${dep + 8}px 22px rgba(0,0,0,${dark ? 0.45 : 0.14})${sel && c ? `, 0 0 34px ${hx(c, 0.55)}` : ''}`,
                            transform: pr ? `translateY(${dep - 2}px)` : sel ? 'translateY(-3px)' : 'none',
                          }}
                        >
                          {s && (
                            <span
                              aria-hidden="true"
                              className="sk-glyph"
                              style={{ background: s.color, color: s.ink, boxShadow: sel ? `0 0 18px ${hx(s.color, 0.8)}` : 'none' }}
                            >
                              {s.glyph || s.name.slice(0, 2)}
                            </span>
                          )}
                          <span
                            className={`sk-label ${s ? 'is-skill' : k.space ? 'is-space' : isHire ? 'is-hire' : 'is-mod'}`}
                            style={{ color: isHire ? '#FFFFFF' : s ? 'var(--text)' : 'var(--muted)' }}
                          >
                            {label}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
            </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
