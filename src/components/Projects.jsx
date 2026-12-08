import { useEffect, useMemo, useState } from 'react'
import Reveal from './Reveal.jsx'
import { rich } from '../lib/rich.jsx'
import { PROJECT_BGS, PROJECT_SCREENS, BG_DRIFT } from './projectsArt.js'
import './Projects.css'

const hx = (hex, a) => {
  const h = String(hex || '#095AFA').replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

// Colour + icon for common tech names
const TECH_COLOR = {
  React: '#61DAFB', FastAPI: '#009688', Supabase: '#3ECF8E', Vercel: '#9CA3AF', TypeScript: '#3178C6',
  'Three.js': '#A855F7', PostgreSQL: '#336791', Python: '#3776AB', HTML: '#E34F26', CSS: '#1572B6',
  JavaScript: '#F7DF1E', 'Weather API': '#38BDF8', Leaflet: '#7EBC6F', 'Node.js': '#339933', MongoDB: '#47A248',
}

const TECH_ICON = {
  TypeScript: '<text x="12" y="16.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="#FFFFFF">TS</text>',
  HTML: '<text x="12" y="16.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="#FFFFFF">H5</text>',
  CSS: '<text x="12" y="16.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="#FFFFFF">C3</text>',
  JavaScript: '<text x="12" y="16.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="#1A1A1A">JS</text>',
  React: '<g fill="none" stroke="#06202A" stroke-width="1.4"><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></g><circle cx="12" cy="12" r="2" fill="#06202A"/>',
  FastAPI: '<circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" stroke-width="1.6"/><path d="M13 4.5L7.5 13H12l-1 6.5L16.5 11H12z" fill="#FFFFFF"/>',
  Supabase: '<path d="M13.2 2.5L4 13.6h7.6l-.8 7.9 9.2-11.1h-7.6z" fill="#06281A"/>',
  Vercel: '<path d="M12 4l9 16H3z" fill="#FFFFFF"/>',
  'Three.js': '<path d="M4 20L12 4l8 16zM8 12l8 0M12 20l-4-8M12 20l4-8" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linejoin="round"/>',
  PostgreSQL: '<ellipse cx="12" cy="6" rx="7" ry="2.6" fill="none" stroke="#FFFFFF" stroke-width="1.6"/><path d="M5 6v12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6M5 12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6" fill="none" stroke="#FFFFFF" stroke-width="1.6"/>',
  Leaflet: '<path d="M19 5C10 5 5 10 5 19c9 0 14-5 14-14zM5 19L14 10" fill="none" stroke="#FFFFFF" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
  'Weather API': '<circle cx="9" cy="9" r="3.2" fill="#FDE047"/><path d="M8 19h9a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.6A2.8 2.8 0 0 0 8 19z" fill="#FFFFFF"/>',
}

const DARK_INK = ['JavaScript', 'React', 'Supabase']

function techIcon(name) {
  const inner =
    TECH_ICON[name] ||
    `<text x="12" y="16.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="${DARK_INK.includes(name) ? '#1A1A1A' : '#FFFFFF'}">${String(name).replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase()}</text>`
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'>${inner}</svg>`)}")`
}

// Which built-in artwork matches a starting project
function artIndex(name) {
  const n = String(name || '').toLowerCase()
  if (n.includes('mobile shop')) return 0
  if (n.includes('citypulse')) return 1
  if (n.includes('kashmir')) return 2
  if (n.includes('skycast') || n.includes('weather')) return 3
  return -1
}

const shortUrl = (p) => {
  if (p.live_url) {
    try {
      const u = new URL(p.live_url)
      return u.host + (u.pathname !== '/' ? u.pathname : '')
    } catch (e) {
      return p.live_url
    }
  }
  return String(p.name || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.app'
}

const BADGE_POS = {
  desktop: [['-8%', '6%', '90px'], ['82%', '-6%', '120px'], ['88%', '62%', '80px'], ['-6%', '78%', '110px'], ['40%', '-12%', '60px'], ['50%', '96%', '100px']],
  mobile: [['-4%', '-6%', '60px'], ['72%', '-8%', '80px'], ['78%', '78%', '70px'], ['-6%', '82%', '50px']],
}

function Screen({ project, active }) {
  const imgs = Array.isArray(project.images) ? project.images.filter(Boolean) : []
  const [slide, setSlide] = useState(0)

  useEffect(() => {
    setSlide(0)
    if (!active || imgs.length < 2) return
    const id = setInterval(() => setSlide((s) => (s + 1) % imgs.length), 3500)
    return () => clearInterval(id)
  }, [active, imgs.length])

  if (imgs.length) {
    return imgs.map((src, i) => (
      <img key={src} src={src} alt={i === 0 ? `${project.name} screenshot` : ''} className="pj-shot" style={{ opacity: i === slide ? 1 : 0 }} />
    ))
  }
  const ai = artIndex(project.name)
  if (ai >= 0) return <div className="pj-svg" dangerouslySetInnerHTML={{ __html: PROJECT_SCREENS[ai] }} />
  return (
    <div className="pj-generic" style={{ background: `linear-gradient(135deg, ${hx(project.accent, 0.9)}, #0B1222)` }}>
      <span>{project.name}</span>
    </div>
  )
}

export default function Projects({ projects = [], theme, t = {} }) {
  const dark = theme !== 'light'
  const [mobile, setMobile] = useState(() => window.innerWidth < 768)
  const [idx, setIdx] = useState(0)
  const [user, setUser] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  const list = useMemo(() => projects.filter((p) => p.visible !== false), [projects])
  const n = list.length

  useEffect(() => {
    const on = () => setMobile(window.innerWidth < 768)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])

  // Auto-rotate every 6 seconds until the visitor picks one
  useEffect(() => {
    if (user || n < 2) return
    const id = setInterval(() => setIdx((i) => (i + 1) % n), 6000)
    return () => clearInterval(id)
  }, [user, n])

  if (!n) return null

  const a = ((idx % n) + n) % n
  const p = list[a]
  const accent = p.accent || '#095AFA'
  const go = (i) => {
    setIdx(((i % n) + n) % n)
    setUser(true)
  }
  const tech = Array.isArray(p.tech) ? p.tech : []
  const pos = mobile ? BADGE_POS.mobile : BADGE_POS.desktop

  const onMove = (e) => {
    const pt = e.touches && e.touches[0] ? e.touches[0] : e
    const r = e.currentTarget.getBoundingClientRect()
    const nx = Math.max(-1, Math.min(1, ((pt.clientX - r.left) / r.width) * 2 - 1))
    const ny = Math.max(-1, Math.min(1, ((pt.clientY - r.top) / r.height) * 2 - 1))
    if (Math.abs(nx - tilt.x) + Math.abs(ny - tilt.y) > 0.03) setTilt({ x: nx, y: ny })
  }

  const frameTf = mobile
    ? `rotateX(${(6 - tilt.y * 6).toFixed(2)}deg) rotateY(${(-8 + tilt.x * 12).toFixed(2)}deg)`
    : `rotateX(${(8 - tilt.y * 8).toFixed(2)}deg) rotateY(${(-16 + tilt.x * 14).toFixed(2)}deg) rotateZ(${(1 - tilt.x).toFixed(2)}deg)`

  const info = (
    <Reveal dir="left" delay={0.1} className="pj-info">
      <div className="pj-meta">
        <span className="pj-count mono">
          <b>{String(a + 1).padStart(2, '0')}</b> / {String(n).padStart(2, '0')}
        </span>
        <span className="pj-tag mono" style={{ background: hx(accent, dark ? 0.16 : 0.14), color: dark ? accent : '#0B1B4D' }}>
          {p.tag}
        </span>
      </div>
      <h3 className="pj-name">{p.name}</h3>
      <p className="pj-desc">{p.description}</p>
      {tech.length > 0 && (
        <>
          <div className="pj-built mono">BUILT WITH</div>
          <div className="pj-tech">
            {tech.map((t) => {
              const c = TECH_COLOR[t] || accent
              return (
                <span key={t}>
                  <i style={{ background: c, boxShadow: `0 0 10px ${c}` }} />
                  {t}
                </span>
              )
            })}
          </div>
        </>
      )}
      <div className="pj-actions">
        {p.live_url ? (
          <a href={p.live_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary pj-live">
            <i className="pj-dot" style={{ background: '#4ADE80', boxShadow: '0 0 10px #4ADE80' }} />
            {t.live || 'Live demo'}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M7 17L17 7M9 7h8v8" />
            </svg>
          </a>
        ) : (
          <span className="pj-soon">
            <i className="pj-dot" style={{ background: '#F59E0B' }} />
            {t.soon || 'Live demo soon'}
          </span>
        )}
      </div>
    </Reveal>
  )

  const stage = (
    <Reveal dir="right" delay={0.16} className="pj-stage-wrap">
      <div className="pj-stage">
        <div aria-hidden="true" className="pj-shadow" style={{ background: hx(accent, dark ? 0.45 : 0.3) }} />
        <div className="pj-frame-3d" style={{ transform: frameTf }}>
          <div className="pj-frame" style={{ borderColor: hx(accent, 0.45), boxShadow: `0 30px 80px rgba(0,0,0,0.45), 0 0 60px ${hx(accent, dark ? 0.35 : 0.22)}` }}>
            <div className="pj-bar">
              <span style={{ background: '#F87171' }} />
              <span style={{ background: '#FBBF24' }} />
              <span style={{ background: '#34D399' }} />
              <span className="pj-url mono">{shortUrl(p)}</span>
            </div>
            <div className="pj-screen">
              {list.map((q, i) => (
                <div key={q.id || q.name} className="pj-screen-layer" style={{ opacity: i === a ? 1 : 0, transform: i === a ? 'none' : 'scale(1.06)' }}>
                  <Screen project={q} active={i === a} />
                </div>
              ))}
            </div>
            <div aria-hidden="true" className="pj-glare" style={{ background: `linear-gradient(${(115 + tilt.x * 30).toFixed(0)}deg, rgba(255,255,255,0.10), transparent 40%)` }} />
          </div>
          {tech.slice(0, pos.length).map((t, i) => {
            const c = TECH_COLOR[t] || accent
            return (
              <div key={t} className="pj-badge-pos" style={{ left: pos[i][0], top: pos[i][1], transform: `translateZ(${pos[i][2]})` }}>
                <div
                  role="img"
                  aria-label={t}
                  title={t}
                  className="pj-badge"
                  style={{ background: c, boxShadow: `0 14px 30px rgba(0,0,0,0.35), 0 0 22px ${c}, inset 0 1px 0 rgba(255,255,255,0.45)`, animationDelay: `${(i * 0.6).toFixed(1)}s` }}
                >
                  <span style={{ background: `${techIcon(t)} center / contain no-repeat` }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </Reveal>
  )

  const sp = mobile ? 112 : 270

  return (
    <section
      id="projects"
      aria-label="Projects"
      className="pj"
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      onTouchMove={onMove}
      onTouchEnd={() => setTimeout(() => setTilt({ x: 0, y: 0 }), 2500)}
    >
      {/* Background that changes with the project */}
      {!mobile && (
        <div aria-hidden="true" className="pj-bgs">
          {list.map((q, i) => {
            const ai = artIndex(q.name)
            const img = Array.isArray(q.images) && q.images[0]
            return (
              <div
                key={q.id || q.name}
                className="pj-bg"
                style={{ opacity: i === a ? 1 : 0, animation: ai < 0 || BG_DRIFT[ai] ? 'pjDrift 18s ease-in-out infinite alternate' : 'none' }}
              >
                {ai >= 0 && !img ? (
                  <div style={{ width: '100%', height: '100%' }} dangerouslySetInnerHTML={{ __html: PROJECT_BGS[ai] }} />
                ) : img ? (
                  <img src={img} alt="" className="pj-bg-img" />
                ) : (
                  <div style={{ width: '100%', height: '100%', background: `radial-gradient(circle at 70% 30%, ${hx(q.accent, 0.35)}, transparent 60%)` }} />
                )}
              </div>
            )
          })}
        </div>
      )}
      <div
        aria-hidden="true"
        className="pj-veil"
        style={{
          background: dark
            ? 'linear-gradient(180deg, rgba(6,12,25,0.62), rgba(6,12,25,0.30) 45%, rgba(6,12,25,0.70))'
            : 'linear-gradient(180deg, rgba(238,241,254,0.80), rgba(238,241,254,0.55) 45%, rgba(238,241,254,0.85))',
        }}
      />
      <div aria-hidden="true" className="pj-halo" style={{ background: `radial-gradient(closest-side, ${hx(accent, dark ? 0.28 : 0.18)}, transparent)` }} />

      <div className="container pj-inner">
        <div className="pj-head">
          <Reveal>
            <p className="pj-kicker mono">
              <span />
              {t.kicker || 'PROJECTS'}
            </p>
            <h2 className="pj-heading">
              {rich(t.heading || 'Real products, *built end to end*.')}
            </h2>
          </Reveal>
          <Reveal as="p" delay={0.08} className="pj-hint">
            {mobile ? t.hintMobile || t.hint : t.hint}
          </Reveal>
        </div>

        <div className="pj-main">
          {mobile ? (
            <>
              {stage}
              {info}
            </>
          ) : (
            <>
              {info}
              {stage}
            </>
          )}
        </div>

        {/* Cover-flow picker */}
        <Reveal dir="flip" delay={0.2} className="pj-flow">
          {list.map((q, i) => {
            let d = (((i - a) % n) + n) % n
            if (d > n / 2) d -= n
            const on = d === 0
            const ad = Math.abs(d)
            const qa = q.accent || '#095AFA'
            const img = Array.isArray(q.images) && q.images[0]
            const ai = artIndex(q.name)
            return (
              <button
                key={q.id || q.name}
                type="button"
                aria-label={q.name}
                aria-pressed={on}
                className="pj-flow-item"
                onClick={() => go(i)}
                style={{
                  transform: `translateX(${d * sp}px) translateZ(${-ad * (mobile ? 90 : 160)}px) rotateY(${-d * 32}deg) scale(${on ? 1.04 : 1})`,
                  opacity: ad > 1 ? 0.35 : on ? 1 : 0.8,
                  zIndex: 10 - ad,
                }}
              >
                <div
                  className="pj-flow-card"
                  style={{
                    borderColor: on ? qa : 'transparent',
                    boxShadow: on ? `0 20px 50px ${hx(qa, 0.45)}` : '0 14px 30px rgba(0,0,0,0.35)',
                    background: `linear-gradient(135deg, ${hx(qa, 0.95)}, ${hx(qa, 0.35)})`,
                  }}
                >
                  {img ? (
                    <img src={img} alt="" className="pj-flow-img" />
                  ) : ai >= 0 ? (
                    <div className="pj-flow-svg" dangerouslySetInnerHTML={{ __html: PROJECT_SCREENS[ai] }} />
                  ) : null}
                  <div className="pj-flow-label">
                    <div className="pj-flow-name">{q.name}</div>
                    <div className="pj-flow-tag mono">{q.tag}</div>
                  </div>
                </div>
              </button>
            )
          })}
        </Reveal>

        {n > 1 && (
          <div className="pj-nav">
            <button type="button" aria-label="Previous project" onClick={() => go(a - 1)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </button>
            <div className="pj-dots">
              {list.map((q, i) => (
                <span key={q.id || q.name} style={{ width: i === a ? 26 : 8, background: i === a ? 'var(--primary)' : 'var(--border)' }} />
              ))}
            </div>
            <button type="button" aria-label="Next project" onClick={() => go(a + 1)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
