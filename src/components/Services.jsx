import { useEffect, useState } from 'react'
import Reveal from './Reveal.jsx'
import { rich } from '../lib/rich.jsx'
import { SERVICE_ART } from './servicesArt.js'
import './Services.css'

const hx = (hex, a) => {
  const h = String(hex || '#095AFA').replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

const svgUrl = (inner, sw = 1.8) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='${sw}' stroke-linecap='round' stroke-linejoin='round'>${inner}</svg>`
  )}")`

// Service icons: website, shopping bag, dashboard, sparkle
const SERVICE_ICONS = [
  '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01M7 13h6M7 16h10"/>',
  '<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  '<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M3 9h18M9 21V9M13 17l2.5-3 2 2L20 12"/>',
  '<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/><circle cx="12" cy="12" r="1.6"/>',
]

// Step icons: chat, pen, code, rocket
const STEP_ICONS = [
  '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>',
  '<path d="M12 15c-2-1.5-3-4-3-7 0-2.5 1.2-4.5 3-6 1.8 1.5 3 3.5 3 6 0 3-1 5.5-3 7z"/><path d="M9 13l-3 2 1 4 3-2M15 13l3 2-1 4-3-2"/><circle cx="12" cy="8" r="1.4"/>',
]

const DEFAULT_STEPS = [
  { title: 'Discuss', text: 'A quick call or WhatsApp chat to understand your goals and budget.' },
  { title: 'Design', text: 'A Figma mockup of your site that you review and approve.' },
  { title: 'Develop', text: 'I build it, test it on every screen and share progress.' },
  { title: 'Launch', text: 'Your site goes live on your domain, with help after launch.' },
]

// Which built-in picture/icon fits a service title
function kindOf(title, i) {
  const t = String(title || '').toLowerCase()
  if (t.includes('business') || t.includes('website')) return 0
  if (t.includes('commerce') || t.includes('store') || t.includes('shop')) return 1
  if (t.includes('app') || t.includes('dashboard')) return 2
  if (t.includes('ui') || t.includes('ux') || t.includes('design')) return 3
  return i % 4
}

function ServiceCard({ s, i, dark, mobile, hovered, onHover }) {
  const [pt, setPt] = useState({ x: 0, y: 0 })
  const a = s.color || '#3B82F6'
  const b = s.color2 || '#22D3EE'
  const h = hovered
  // Phones: a tap tilts the card toward the finger; auto-highlight uses a gentle default tilt
  const tilt = mobile && h && !pt.tapped ? { x: 0.6, y: -0.55 } : pt
  const nx = h ? tilt.x : 0
  const ny = h ? tilt.y : 0
  const arc = mobile ? [0, 0, 0, 0] : [12, 4, -4, -12]
  const rot = arc[i % 4]
  const kind = kindOf(s.title, i)
  const feats = Array.isArray(s.features) ? s.features : []

  return (
    <Reveal className="sv-cell" delay={0.08 + i * 0.1} dir="up">
      <div
        className="sv-persp"
        onPointerMove={(e) => {
          // Mouse (any screen size): card follows the cursor
          if (e.pointerType !== 'mouse') return
          const r = e.currentTarget.getBoundingClientRect()
          setPt({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 })
          onHover(i, mobile)
        }}
        onPointerLeave={(e) => e.pointerType === 'mouse' && onHover(null)}
        onPointerUp={(e) => {
          // Finger: a tap lifts and tilts the card
          if (e.pointerType === 'mouse') return
          const r = e.currentTarget.getBoundingClientRect()
          setPt({
            x: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)),
            y: Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)),
            tapped: true,
          })
          onHover(i, true)
        }}
      >
        <div
          className="sv-card"
          style={{
            transform: h
              ? `rotateX(${(-ny * (mobile ? 14 : 10)).toFixed(2)}deg) rotateY(${(nx * (mobile ? 16 : 12)).toFixed(2)}deg) translateZ(40px) translateY(-8px)`
              : `rotateY(${rot}deg) translateZ(${mobile ? 0 : -Math.abs(rot) * 3}px)`,
            transition:
              h && !mobile
                ? 'transform .1s linear, box-shadow .3s, border-color .3s'
                : 'transform .7s cubic-bezier(.2,.8,.2,1), box-shadow .5s, border-color .5s, background .5s',
            background: dark
              ? `linear-gradient(160deg, ${hx(a, h ? 0.2 : 0.12)}, rgba(13,21,37,0.85) 55%)`
              : `linear-gradient(160deg, ${hx(a, h ? 0.16 : 0.09)}, rgba(255,255,255,0.9) 55%)`,
            borderColor: h ? hx(a, 0.7) : hx(a, dark ? 0.25 : 0.2),
            boxShadow: h ? `0 30px 60px ${hx(a, dark ? 0.35 : 0.22)}` : `0 14px 34px rgba(0,0,0,${dark ? 0.35 : 0.08})`,
          }}
        >
          <span
            aria-hidden="true"
            className="sv-glare"
            style={{
              opacity: h ? 1 : 0,
              background: `radial-gradient(circle at ${((nx + 1) * 50).toFixed(0)}% ${((ny + 1) * 50).toFixed(0)}%, rgba(255,255,255,${dark ? 0.16 : 0.5}), transparent 60%)`,
            }}
          />
          <div className="sv-pic" style={{ borderBottomColor: h ? hx(a, 0.7) : hx(a, dark ? 0.25 : 0.2) }}>
            <div className="sv-pic-inner" style={{ transform: h ? 'scale(1.08)' : 'scale(1)' }}>
              {s.image_url ? (
                <img src={s.image_url} alt="" />
              ) : (
                <div className="sv-pic-svg" dangerouslySetInnerHTML={{ __html: SERVICE_ART[kind] }} />
              )}
            </div>
            <div aria-hidden="true" className="sv-pic-fade" style={{ background: `linear-gradient(180deg, transparent 55%, ${dark ? 'rgba(13,21,37,0.85)' : 'rgba(255,255,255,0.85)'})` }} />
          </div>

          <div className="sv-icon-row">
            <div className="sv-icon-stack">
              <span style={{ background: a, opacity: 0.25, transform: `translateZ(${h ? 10 : 0}px)` }} />
              <span style={{ background: a, opacity: 0.5, transform: `translateZ(${h ? 34 : 6}px)` }} />
              <span
                className="sv-icon-top"
                style={{
                  background: `linear-gradient(145deg, ${a}, ${b})`,
                  boxShadow: h
                    ? `0 20px 40px ${hx(a, 0.6)}, inset 0 1px 0 rgba(255,255,255,0.5)`
                    : `0 10px 24px ${hx(a, 0.4)}, inset 0 1px 0 rgba(255,255,255,0.45)`,
                  transform: `translateZ(${h ? 60 : 12}px)`,
                }}
              >
                <i style={{ background: `${svgUrl(SERVICE_ICONS[kind])} center / contain no-repeat` }} />
              </span>
            </div>
            <span className="sv-num mono" style={{ color: h ? a : 'var(--muted)' }}>
              {String(i + 1).padStart(2, '0')}
            </span>
          </div>

          <h3 className="sv-title">{s.title}</h3>
          <p className="sv-desc">{s.description}</p>
          {feats.length > 0 && (
            <div className="sv-feats">
              {feats.map((f) => (
                <div key={f}>
                  <span style={{ background: hx(a, dark ? 0.18 : 0.14), color: a }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12l5 5 9-10" />
                    </svg>
                  </span>
                  {f}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Reveal>
  )
}

export default function Services({ services = [], steps, theme, onNav, t = {} }) {
  const dark = theme !== 'light'
  const [mobile, setMobile] = useState(() => window.innerWidth < 768)
  const [hov, setHov] = useState(null)
  const [cardUser, setCardUser] = useState(false)
  const [ps, setPs] = useState(0)
  const [psUser, setPsUser] = useState(false)

  const list = Array.isArray(steps) && steps.length ? steps : DEFAULT_STEPS
  const ns = list.length

  useEffect(() => {
    const on = () => setMobile(window.innerWidth < 768)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])

  // Steps light up one after another until the visitor picks one
  useEffect(() => {
    if (psUser) return
    const id = setInterval(() => setPs((p) => (p + 1) % ns), 2200)
    return () => clearInterval(id)
  }, [psUser, ns])

  // Phones: cards light up one after another (like the steps); a tap picks one
  useEffect(() => {
    if (!mobile || cardUser || !services.length) return
    setHov((h) => (h == null ? 0 : h))
    const id = setInterval(() => setHov((h) => ((h ?? -1) + 1) % services.length), 2600)
    return () => clearInterval(id)
  }, [mobile, cardUser, services.length])

  const onCardHover = (i, tapped) => {
    if (tapped) setCardUser(true)
    setHov(i)
  }

  const pick = (i) => {
    setPs(i)
    setPsUser(true)
  }

  // Phones: "Have an idea? Let's build it together." → title "Have an idea?" + line "Let's build it together."
  const bannerShort = (() => {
    const s = String(t.bannerTitle || '')
    const i = s.indexOf('?')
    return i > 0 && i < s.length - 1 ? [s.slice(0, i + 1), s.slice(i + 1).trim()] : [s, t.bannerText || '']
  })()

  const c0 = hov == null ? '#095AFA' : services[hov]?.color || '#095AFA'
  const fill = ns > 1 ? ps / (ns - 1) : 0

  return (
    <section id="services" aria-label="Services" className="sv">
      <div aria-hidden="true" className="sv-halo" style={{ background: `radial-gradient(closest-side, ${hx(c0, dark ? 0.22 : 0.14)}, transparent)` }} />
      <div className="container sv-inner">
        <div className="sv-head">
          <Reveal>
            <p className="sv-kicker mono">
              <span />
              {t.kicker || 'SERVICES'}
            </p>
            <h2 className="sv-heading">
              {rich(t.heading || 'What I can *build for you*.')}
            </h2>
          </Reveal>
          <Reveal as="p" delay={0.08} className="sv-hint">
            {t.hint}
          </Reveal>
        </div>

        {services.length > 0 && (
          <div className="sv-grid">
            {services.map((s, i) => (
              <ServiceCard key={s.id || s.title} s={s} i={i} dark={dark} mobile={mobile} hovered={hov === i} onHover={onCardHover} />
            ))}
          </div>
        )}

        {/* How we work */}
        <Reveal dir="flip" delay={0.1} className="sv-steps-wrap">
          <div className="sv-steps-head">
            <div className="sv-steps-kicker mono">{t.stepsTitle || 'HOW WE WORK TOGETHER'}</div>
            {!mobile && t.stepsNote && <div className="sv-steps-sub">{t.stepsNote}</div>}
          </div>

          {mobile ? (
            <div className="sv-vsteps">
              <div aria-hidden="true" className="sv-vline" />
              <div aria-hidden="true" className="sv-vfill" style={{ height: `${(fill * 82).toFixed(1)}%` }} />
              {list.map((st, i) => {
                const on = i === ps
                const done = i < ps
                return (
                  <div
                    key={i}
                    className={`sv-step sv-vstep ${on ? 'is-on' : ''}`}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && pick(i)}
                    onClick={() => pick(i)}
                    style={{ transform: on ? 'perspective(900px) translateZ(36px) translateX(6px) translateY(-4px) rotateY(-4deg)' : 'none' }}
                  >
                    <span aria-hidden="true" className={`sv-vdot ${on || done ? 'is-lit' : ''}`} />
                    <div className="sv-step-row">
                      <span className={`sv-step-icon ${on || done ? 'is-lit' : ''}`}>
                        <i style={{ background: `${svgUrl(STEP_ICONS[i % 4], 2)} center / contain no-repeat` }} />
                      </span>
                      <span className="sv-step-title">{st.title}</span>
                    </div>
                    <div className="sv-step-text">{st.text}</div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="sv-hsteps-persp">
              <div className="sv-hsteps">
                <div aria-hidden="true" className="sv-hline" style={{ left: `${50 / ns}%`, right: `${50 / ns}%` }} />
                <div aria-hidden="true" className="sv-hfill" style={{ left: `${50 / ns}%`, width: `${(fill * (100 - 100 / ns)).toFixed(1)}%` }} />
                <div className="sv-hgrid" style={{ gridTemplateColumns: `repeat(${ns}, minmax(0, 1fr))` }}>
                  {list.map((st, i) => {
                    const on = i === ps
                    const done = i < ps
                    return (
                      <div key={i} className="sv-hcol" onPointerEnter={(e) => e.pointerType === 'mouse' && pick(i)} onClick={() => pick(i)}>
                        <div className={`sv-step ${on ? 'is-on' : ''}`} style={{ transform: on ? 'translateZ(40px) translateY(-10px)' : 'none' }}>
                          <div className="sv-step-row">
                            <span className={`sv-step-icon ${on || done ? 'is-lit' : ''}`}>
                              <i style={{ background: `${svgUrl(STEP_ICONS[i % 4], 2)} center / contain no-repeat` }} />
                            </span>
                            <span className="sv-step-title">{st.title}</span>
                          </div>
                          <div className="sv-step-text">{st.text}</div>
                        </div>
                        <span aria-hidden="true" className={`sv-hdot ${on || done ? 'is-lit' : ''} ${on ? 'is-on' : ''}`} />
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </Reveal>

        {/* Call to action */}
        <Reveal dir="up" delay={0.1} className="sv-cta">
          <div aria-hidden="true" className="sv-cta-ring" />
          <div style={{ position: 'relative' }}>
            <div className="sv-cta-title">{mobile ? bannerShort[0] : t.bannerTitle}</div>
            <div className="sv-cta-sub">{mobile ? bannerShort[1] : t.bannerText}</div>
          </div>
          <a
            href="#contact"
            className="sv-cta-btn"
            onClick={(e) => {
              e.preventDefault()
              onNav && onNav('contact', 'Contact')
            }}
          >
            {t.bannerBtn || 'Start a project'}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </Reveal>
      </div>
    </section>
  )
}
