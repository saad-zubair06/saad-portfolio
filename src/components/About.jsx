import { useEffect, useRef, useState } from 'react'
import Reveal from './Reveal.jsx'
import { rich } from '../lib/rich.jsx'
import './About.css'

export const DEFAULT_AUDIO = '/intro/intro.m4a'
export const DEFAULT_PHOTO = '/intro/about.webp'
export const DEFAULT_CAPTIONS = [
  [0, "Hi, I'm Saad Zubair — a software developer from Pakistan."],
  [4.2, 'I build professional, fast and responsive websites and web apps using React, JavaScript and Python.'],
  [10.8, "Whether you need a business website, an online store or a custom web app — I'll design it, build it, and make sure it looks great on every device."],
  [18.85, "With clean code, on-time delivery and clear communication, you'll always know where your project stands."],
  [24.7, "Take a look at my work, and if you have a project in mind — let's talk."],
]

export const DEFAULT_CARDS = [
  ['Clean code', 'Readable components that are easy to grow.', 'M8 7l-5 5 5 5M16 7l5 5-5 5', '#0EA5E9', '#38BDF8'],
  ['Creative design', 'From Figma idea to pixel-perfect UI.', 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z', '#A855F7', '#EC4899'],
  ['Problem solver', 'I enjoy turning messy problems into simple flows.', 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z', '#F59E0B', '#F97316'],
  ['Growth mindset', 'Always learning the next tool and technique.', 'M3 17l6-6 4 4 8-8M15 7h6v6', '#10B981', '#22C55E'],
]

const BAR_HEIGHTS = [10, 18, 26, 14, 22, 28, 12, 20, 26, 16, 24, 10, 18, 14]

function normCaptions(list) {
  return (list || [])
    .map((c) => (Array.isArray(c) ? [Number(c[0]), c[1]] : [Number(c.t ?? c.time ?? 0), c.text ?? '']))
    .filter((c) => c[1])
    .sort((a, b) => a[0] - b[0])
}

function captionAt(list, t) {
  let v = ''
  for (const [s, x] of list) if (t >= s) v = x
  return v
}

const fmt = (t) => {
  const s = Math.max(0, Math.round(t || 0))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const hexA = (hex, a) => {
  const n = parseInt(String(hex).replace('#', ''), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

function TiltCard({ card, index, entered, dark }) {
  const [title, desc, d, c1, c2] = card
  const [h, setH] = useState(null) // {x,y} from -1..1 while hovered

  const nx = h ? h.x : 0
  const ny = h ? h.y : 0
  const delay = (0.35 + index * 0.12).toFixed(2)

  return (
    <div className="about-card-float" style={{ animationDelay: `${index * 0.7}s` }}>
      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: entered ? 'none' : `translateY(${50 + index * 12}px) rotateX(35deg) translateZ(-80px)`,
          opacity: entered ? 1 : 0,
          transition: entered ? `transform 1.1s cubic-bezier(.16,1,.3,1) ${delay}s, opacity .7s ease ${delay}s` : 'none',
        }}
      >
        <div
          className="about-card"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            setH({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 })
          }}
          onPointerLeave={() => setH(null)}
          style={{
            transform: `rotateX(${(-ny * 14).toFixed(2)}deg) rotateY(${(nx * 16).toFixed(2)}deg) translateZ(${h ? 26 : 0}px)`,
            transition: h
              ? 'transform .08s linear, box-shadow .3s, border-color .3s'
              : 'transform .6s cubic-bezier(.34,1.56,.64,1), box-shadow .4s, border-color .4s',
            borderColor: h ? hexA(c1, 0.7) : hexA(c1, dark ? 0.3 : 0.25),
            background: dark
              ? `linear-gradient(150deg, ${hexA(c1, 0.22)}, ${hexA(c2, 0.06)} 60%, rgba(13,21,37,0.75))`
              : `linear-gradient(150deg, ${hexA(c1, 0.16)}, ${hexA(c2, 0.05)} 60%, rgba(255,255,255,0.85))`,
            boxShadow: h
              ? `${(-nx * 18).toFixed(0)}px ${(20 - ny * 10).toFixed(0)}px 50px ${hexA(c1, dark ? 0.4 : 0.28)}`
              : `0 10px 30px ${hexA(c1, dark ? 0.12 : 0.1)}`,
          }}
        >
          <span
            aria-hidden="true"
            className="about-card-glare"
            style={{
              opacity: h ? 1 : 0,
              background: `radial-gradient(circle at ${((nx + 1) * 50).toFixed(0)}% ${((ny + 1) * 50).toFixed(0)}%, rgba(255,255,255,${dark ? 0.18 : 0.6}), transparent 60%)`,
            }}
          />
          <span
            aria-hidden="true"
            className="about-card-icon"
            style={{
              background: `linear-gradient(145deg, ${c1}, ${c2})`,
              boxShadow: h
                ? `0 12px 26px ${hexA(c1, 0.6)}, inset 0 1px 0 rgba(255,255,255,0.45)`
                : `0 6px 14px ${hexA(c1, 0.35)}, inset 0 1px 0 rgba(255,255,255,0.4)`,
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={d} />
            </svg>
          </span>
          <div className="about-card-title">{title}</div>
          <div className="about-card-desc">{desc}</div>
        </div>
      </div>
    </div>
  )
}

export default function About({ about = {}, intro = {}, theme, playSignal, t = {} }) {
  const dark = theme !== 'light'
  const innerRef = useRef(null)
  const mediaRef = useRef(null)
  const rafRef = useRef(0)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(28.96)
  const [level, setLevel] = useState(0)

  const isVideo = intro.mode === 'video' && !!intro.fileUrl
  const src = intro.fileUrl || DEFAULT_AUDIO
  const customCaps = normCaptions(intro.captions)
  const captions = customCaps.length ? customCaps : intro.fileUrl ? [] : DEFAULT_CAPTIONS
  const caption = captionAt(captions, time)
  // Admin can change each card's title and text; icons and colours stay
  const cards = DEFAULT_CARDS.map((c, i) => {
    const x = Array.isArray(about.cards) ? about.cards[i] : null
    return x ? [x.title || c[0], x.desc || c[1], c[2], c[3], c[4]] : c
  })
  const photo = about.photoUrl || DEFAULT_PHOTO

  const stop = () => {
    cancelAnimationFrame(rafRef.current)
    const m = mediaRef.current
    if (m) {
      try {
        m.pause()
        m.currentTime = 0
      } catch (e) {}
    }
    setPlaying(false)
    setTime(0)
    setLevel(0)
  }

  const start = () => {
    const m = mediaRef.current
    if (!m) return
    try {
      m.currentTime = 0
      const p = m.play()
      if (p && p.catch) p.catch(() => stop())
    } catch (e) {}
    setPlaying(true)
    const loop = () => {
      const now = Date.now()
      setLevel(Math.max(0, Math.min(1, 0.45 + 0.3 * Math.sin(now / 90) + 0.2 * Math.sin(now / 37))))
      setTime(m.currentTime || 0)
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
  }

  // "Introduce" button in the hero starts the intro
  useEffect(() => {
    if (playSignal) start()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playSignal])

  useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  // Section rises up while the hero tilts away (desktop)
  useEffect(() => {
    let rm = false
    try {
      rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch (e) {}
    const el = innerRef.current
    const vh = window.innerHeight || 900
    if (rm || !el || window.innerWidth < 768 || el.getBoundingClientRect().top <= vh * 0.85) return
    let raf = 0
    const update = () => {
      raf = 0
      const h = window.innerHeight || 900
      const top = document.getElementById('about')?.getBoundingClientRect().top ?? 0
      const ai = Math.max(0, Math.min(1, (h - top) / (h * 0.75)))
      const ho = 1 - ai
      el.style.transform = `perspective(1400px) translateY(${(ho * 90).toFixed(1)}px) rotateX(${(ho * 14).toFixed(2)}deg) scale(${(0.94 + ai * 0.06).toFixed(3)})`
      el.style.opacity = (0.25 + ai * 0.75).toFixed(3)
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

  const lv = playing ? level : 0
  const glowA = dark ? 0.45 + lv * 0.5 : 0.1 + lv * 0.35
  const ringGlow = dark
    ? `0 0 ${18 + lv * 30}px rgba(0,174,255,${glowA.toFixed(2)}), 0 0 ${50 + lv * 40}px rgba(0,140,255,${(glowA * 0.7).toFixed(2)}), inset 0 0 24px rgba(0,174,255,0.5)`
    : `0 0 ${24 + lv * 30}px rgba(59,108,246,${glowA.toFixed(2)})`
  const progress = Math.min(100, (time / (duration || 1)) * 100)

  const mediaProps = {
    ref: mediaRef,
    src,
    preload: 'metadata',
    onLoadedMetadata: (e) => {
      if (isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration)
    },
    onEnded: stop,
  }

  return (
    <section id="about" aria-label="About me" className="about">
      <div ref={innerRef} className="about-inner container">
        <section className="about-left" aria-label="Audio introduction">
          <Reveal dir="left" className="about-stage">
            {isVideo ? (
              <video {...mediaProps} className="about-video" playsInline />
            ) : (
              <>
                <audio {...mediaProps} />
                <div
                  aria-hidden="true"
                  className="about-ring"
                  style={{ boxShadow: ringGlow, transform: `scale(${(1 + lv * 0.025).toFixed(3)})` }}
                />
                <img
                  src={photo}
                  alt="Saad Zubair"
                  className="about-photo"
                  style={{ animation: playing ? 'breathe 3.2s ease-in-out infinite' : 'breathe 5s ease-in-out infinite' }}
                />
              </>
            )}

            <div className="about-status mono">
              <span style={{ background: playing ? '#EF4444' : '#22C55E' }} />
              {playing ? 'SPEAKING' : 'READY TO INTRODUCE'}
            </div>

            {playing && caption && <div className="about-caption">{caption}</div>}
          </Reveal>

          <Reveal dir="flip" delay={0.18} className="about-player">
            <button type="button" className="about-play" onClick={() => (playing ? stop() : start())}>
              <span className="about-play-icon">
                {playing ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                    <rect x="5" y="4" width="5" height="16" rx="1" />
                    <rect x="14" y="4" width="5" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                    <path d="M7 4l13 8-13 8z" />
                  </svg>
                )}
              </span>
              {playing ? 'Stop intro' : t.introBtn || 'Introduce'}
            </button>
            <div aria-hidden="true" className="about-bars">
              {BAR_HEIGHTS.map((h, i) => (
                <span
                  key={i}
                  style={{ height: (playing ? Math.max(4, h * (0.3 + lv * (0.5 + ((i * 7) % 5) / 6))) : h * 0.5).toFixed(0) + 'px' }}
                />
              ))}
            </div>
            <div className="about-progress">
              <div style={{ width: `${progress.toFixed(1)}%` }} />
            </div>
            <span className="about-time mono">{playing ? `${fmt(time)} / ${fmt(duration)}` : fmt(duration)}</span>
          </Reveal>
        </section>

        <section className="about-right">
          <Reveal as="p" dir="right" className="about-kicker mono">
            <span />
            {t.kicker || 'ABOUT ME'}
          </Reveal>
          <Reveal as="h2" dir="right" delay={0.08} className="about-heading">
            {rich(about.heading)}
          </Reveal>
          <Reveal as="p" dir="up" delay={0.16} className="about-para">
            {rich(about.paragraph)}
          </Reveal>

          {/* Cards fly in one by one */}
          <Reveal dir="up" delay={0.05} className="about-cards" style={{ perspective: 1000 }}>
            {(entered) =>
              cards.map((c, i) => <TiltCard key={c[0]} card={c} index={i} entered={entered} dark={dark} />)
            }
          </Reveal>

          {about.showResume !== false && about.resumeUrl && (
            <Reveal dir="flip" delay={0.3}>
              <a href={about.resumeUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
                </svg>
                {t.resumeBtn || 'Download resume'}
              </a>
            </Reveal>
          )}
        </section>
      </div>
    </section>
  )
}
