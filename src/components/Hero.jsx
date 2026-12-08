import { useEffect, useMemo, useRef, useState } from 'react'
import { whatsappLink } from '../lib/content.js'
import './Hero.css'

const GAZES = ['c', 'l', 'r', 'u', 'ul', 'ur', 'd', 'dl', 'dr']

// Portrait sizes (desktop and phone), from the design
const SIZES = {
  desktop: { h: 680, ringTop: 396, orbitTop: 396, ring: 560, av: 640, face: 251, radius: 296, base: 640 },
  // On phones the chips circle higher, so they pass around the head instead of over the face
  mobile: { h: 400, ringTop: 231, orbitTop: 168, ring: 332, av: 380, face: 145, radius: 142, base: 380 },
}

// Badge + colours for the orbit chips. Unknown labels use the matching skill, or the brand colour.
const CHIP_PRESETS = {
  react: ['Re', '#61DAFB', '#0B1E2D'],
  html: ['H5', '#E34F26', '#FFFFFF'],
  css: ['C3', '#1572B6', '#FFFFFF'],
  javascript: ['JS', '#F7DF1E', '#1A1A1A'],
  python: ['Py', '#3776AB', '#FFD43B'],
  'node.js': ['Nd', '#339933', '#FFFFFF'],
  'ui/ux': ['UX', '#A855F7', '#FFFFFF'],
  'ui / ux': ['UX', '#A855F7', '#FFFFFF'],
  'se graduate': ['26', '#F59E0B', '#1A1A1A'],
}

function chipFor(label, skills) {
  const key = label.trim().toLowerCase()
  if (CHIP_PRESETS[key]) return CHIP_PRESETS[key]
  const s = skills.find((k) => k.name.toLowerCase() === key || k.name.toLowerCase().startsWith(key))
  if (s) return [s.glyph || label.slice(0, 2), s.color, s.ink]
  return [label.slice(0, 2), 'var(--primary)', '#FFFFFF']
}

function useTyping(words) {
  const [text, setText] = useState('')
  const ref = useRef({ wi: 0, ci: 0, del: false, pause: 0 })

  useEffect(() => {
    const list = words?.length ? words : ['websites.']
    ref.current = { wi: 0, ci: 0, del: false, pause: 0 }
    const id = setInterval(() => {
      const s = ref.current
      const w = list[s.wi % list.length]
      if (!s.del && s.ci < w.length) s.ci++
      else if (!s.del) {
        s.pause++
        if (s.pause > 14) {
          s.pause = 0
          s.del = true
        }
      } else if (s.ci > 0) s.ci--
      else {
        s.del = false
        s.wi = (s.wi + 1) % list.length
      }
      setText(list[s.wi % list.length].slice(0, s.ci))
    }, 90)
    return () => clearInterval(id)
  }, [words])

  return text
}

export default function Hero({ hero, contact, skills, onNav, onIntro, t = {} }) {
  const rootRef = useRef(null)
  const mainRef = useRef(null)
  const stageWrapRef = useRef(null)
  const faceRef = useRef(null)
  const orbitRef = useRef(null)

  const [mobile, setMobile] = useState(() => window.innerWidth < 768)
  const [scale, setScale] = useState(1)
  const [gaze, setGaze] = useState('c')
  const [n, setN] = useState({ x: 0, y: 0 })

  const typed = useTyping(hero.typingWords)
  const S = mobile ? SIZES.mobile : SIZES.desktop

  // Preload all gaze images
  useEffect(() => {
    GAZES.forEach((g) => {
      const img = new Image()
      img.src = hero.faces?.[g] || `/avatar/${g}.webp`
    })
  }, [hero.faces])

  // Phone / desktop switch + portrait scale
  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    const el = stageWrapRef.current
    let ro
    if (el && 'ResizeObserver' in window) {
      ro = new ResizeObserver(([entry]) => {
        const w = entry.contentRect.width
        const base = window.innerWidth < 768 ? SIZES.mobile.base : SIZES.desktop.base
        setScale(Math.min(1, w / base))
      })
      ro.observe(el)
    }
    return () => {
      window.removeEventListener('resize', onResize)
      ro?.disconnect()
    }
  }, [])

  // Eyes follow the mouse (any screen size; phones have no mouse so nothing happens there)
  useEffect(() => {
    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return
      const root = rootRef.current
      const face = faceRef.current
      const orb = orbitRef.current
      if (!root || !face || !orb) return
      const rr = root.getBoundingClientRect()
      const oc = orb.getBoundingClientRect()
      const far = Math.hypot(e.clientX - oc.left, e.clientY - oc.top) > 360 * scale
      if (e.clientY > rr.bottom || e.clientY < rr.top || far) {
        setGaze('c')
        setN({ x: 0, y: 0 })
        return
      }
      const fr = face.getBoundingClientRect()
      const dx = (e.clientX - fr.left) / scale
      const dy = (e.clientY - fr.top) / scale
      const col = dx < -90 ? 'l' : dx > 90 ? 'r' : ''
      const row = dy < -80 ? 'u' : dy > 140 ? 'd' : ''
      setGaze(row + col || 'c')
      setN({
        x: Math.max(-1, Math.min(1, (e.clientX - fr.left) / (rr.width / 2))),
        y: Math.max(-1, Math.min(1, (e.clientY - fr.top) / (rr.height / 2))),
      })
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [mobile, scale])

  // Hero tilts back as the About section scrolls up
  useEffect(() => {
    let rm = false
    try {
      rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch (e) {}
    const about = document.getElementById('about')
    const vh = window.innerHeight || 900
    const fx = !rm && about && about.getBoundingClientRect().top > vh * 0.85
    if (!fx) return
    let raf = 0
    const update = () => {
      raf = 0
      const el = mainRef.current
      const ab = document.getElementById('about')
      if (!el || !ab) return
      const h = window.innerHeight || 900
      const ai = Math.max(0, Math.min(1, (h - ab.getBoundingClientRect().top) / (h * 0.75)))
      el.style.transform = `perspective(1400px) translateY(${(-ai * 50).toFixed(1)}px) rotateX(${(ai * 9).toFixed(2)}deg) scale(${(1 - ai * 0.06).toFixed(3)})`
      el.style.opacity = (1 - ai * 0.55).toFixed(3)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  const chips = useMemo(
    () =>
      (hero.orbit || []).map((label, i, arr) => {
        const [badge, bg, ink] = chipFor(label, skills)
        const a = (360 / arr.length) * i
        return { label, badge, bg, ink, a }
      }),
    [hero.orbit, skills]
  )

  const nameParts = String(hero.name || 'Saad Zubair').trim().split(/\s+/)
  const first = nameParts[0]
  const rest = nameParts.slice(1).join(' ')

  const socials = [
    { key: 'github', label: 'GitHub', href: contact.github, bg: '#24292F', icon: <path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-.9-2.4c3-.3 6-1.5 6-6.6a5 5 0 0 0-1.4-3.6 4.7 4.7 0 0 0-.1-3.6s-1.1-.3-3.7 1.4a12.6 12.6 0 0 0-6.6 0C5.7 1 4.6 1.3 4.6 1.3a4.7 4.7 0 0 0-.1 3.6A5 5 0 0 0 3.1 8.5c0 5.1 3 6.3 6 6.6a3 3 0 0 0-.9 2.4V21" /> },
    { key: 'linkedin', label: 'LinkedIn', href: contact.linkedin, bg: '#0A66C2', icon: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></> },
    { key: 'instagram', label: 'Instagram', href: contact.instagram, bg: 'linear-gradient(45deg, #F58529, #DD2A7B 50%, #8134AF 75%, #515BD4)', icon: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /></> },
    { key: 'whatsapp', label: 'WhatsApp', href: whatsappLink(contact.whatsapp), bg: '#25D366', icon: <path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z" /> },
  ]

  const go = (e, id, label) => {
    e.preventDefault()
    onNav(id, label)
  }

  const stageVars = {
    '--st-h': `${S.h}px`,
    '--st-ring-top': `${S.ringTop}px`,
    '--st-orbit-top': `${S.orbitTop}px`,
    '--st-ring': `${S.ring}px`,
    '--st-av': `${S.av}px`,
    '--st-face': `${S.face}px`,
    height: S.h * scale,
  }

  const portrait = (
    <section ref={stageWrapRef} className="hero-portrait" aria-label="Portrait of Saad Zubair" style={stageVars}>
      <div className="hero-stage" style={{ transform: `translateX(-50%) scale(${scale})` }}>
        <div className="hero-ring" style={{ transform: `translate(${(-n.x * 18).toFixed(1)}px, ${(-n.y * 14).toFixed(1)}px)` }} />
        <div ref={orbitRef} className="hero-anchor" style={{ top: 'var(--st-ring-top)' }} />
        <div ref={faceRef} className="hero-anchor" style={{ top: 'var(--st-face)' }} />

        <div
          role="img"
          aria-label="Saad Zubair"
          className="hero-avatar"
          style={{ transform: `rotateY(${(n.x * 3).toFixed(2)}deg) translateX(${(n.x * 6).toFixed(1)}px)` }}
        >
          {GAZES.map((g) => (
            <img key={g} src={hero.faces?.[g] || `/avatar/${g}.webp`} alt="" style={{ opacity: gaze === g ? 1 : 0 }} draggable="false" />
          ))}
        </div>

        <div className="hero-orbit-center" style={{ transform: `translate(${(-n.x * 18).toFixed(1)}px, ${(-n.y * 14).toFixed(1)}px)` }}>
          <div className="hero-orbit">
            {chips.map((c) => (
              <div key={c.label} className="hero-chip-slot" style={{ transform: `rotate(${c.a}deg) translateX(${S.radius}px) rotate(${-c.a}deg)` }}>
                <div className="hero-chip-counter">
                  <div className="hero-chip-pos">
                    <div className={`hero-chip ${mobile ? 'is-small' : ''}`} style={{ boxShadow: `var(--chip-shadow), 0 0 18px ${c.bg}33` }}>
                      <span className="hero-chip-badge mono" style={{ background: c.bg, color: c.ink }}>
                        {c.badge}
                      </span>
                      {c.label}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )

  return (
    <div ref={rootRef} className="hero-root">
      <div aria-hidden="true" className="hero-glow" />
      <main id="home" ref={mainRef} className="hero container">
        <section className="hero-text">
          {hero.showBadge !== false && hero.badge && (
            <span className="hero-badge">
              <span className="hero-dot" />
              {hero.badge}
            </span>
          )}
          <p className="hero-small mono">{hero.smallLine}</p>
          <h1 className="hero-name">
            {first}
            {mobile ? ' ' : <br />}
            <span style={{ color: 'var(--name)' }}>{rest}</span>
          </h1>
          <p className="hero-typing">
            {hero.typingPrefix} <span style={{ color: 'var(--accent)' }}>{typed}</span>
            <span className="hero-caret" />
          </p>
          <p className="hero-para">{hero.paragraph}</p>

          <div className="hero-ctas">
            <a
              href="#about"
              className="hero-intro"
              onClick={(e) => {
                e.preventDefault()
                if (onIntro) onIntro()
                else onNav('about', 'About')
              }}
            >
              <span className="hero-intro-play">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                  <path d="M7 4l13 8-13 8z" />
                </svg>
              </span>
              {t.btn1 || 'Introduce'}
            </a>
            <a href="#projects" className="btn btn-primary" onClick={(e) => go(e, 'projects', 'Projects')}>
              {t.btn2 || 'Explore my work'}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
          </div>

          <div className="hero-socials">
            {socials.map((s) => (
              <a
                key={s.key}
                href={s.href || '#contact'}
                aria-label={s.label}
                target={s.href ? '_blank' : undefined}
                rel={s.href ? 'noreferrer' : undefined}
                onClick={s.href ? undefined : (e) => go(e, 'contact', 'Contact')}
                className="hero-social"
                style={{ background: s.bg }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  {s.icon}
                </svg>
              </a>
            ))}
          </div>
        </section>

        {portrait}
      </main>

      <div className="hero-scroll mono">
        <a href="#about" onClick={(e) => go(e, 'about', 'About')}>
          SCROLL TO EXPLORE
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M6 13l6 6 6-6" />
          </svg>
        </a>
      </div>
    </div>
  )
}
