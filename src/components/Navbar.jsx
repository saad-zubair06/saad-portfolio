import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './Navbar.css'

export const NAV = [
  ['home', 'Home'],
  ['about', 'About'],
  ['education', 'Education'],
  ['skills', 'Skills'],
  ['projects', 'Projects'],
  ['services', 'Services'],
  ['contact', 'Contact'],
]

function useWidth() {
  const [w, setW] = useState(() => window.innerWidth)
  useEffect(() => {
    const on = () => setW(window.innerWidth)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return w
}

export default function Navbar({ items = NAV, active, onNav, theme, toggleTheme, showTheme = true, branding }) {
  const navRef = useRef(null)
  const [hov, setHov] = useState(null)
  const [pill, setPill] = useState(null)
  const [mx, setMx] = useState(-400)
  const [hidden, setHidden] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const width = useWidth()
  const wide = width >= 768
  const dark = theme === 'dark'

  const menuRef = useRef({ open: false, y: 0 })
  menuRef.current.open = menuOpen

  // Hide on scroll down, show on scroll up.
  // While the phone menu is open, small scrolls (finger, address bar) are ignored.
  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (menuRef.current.open) {
        if (Math.abs(y - menuRef.current.y) > 120) {
          setMenuOpen(false)
          lastY = y
        }
        return
      }
      const dy = y - lastY
      if (Math.abs(dy) < 10) return
      setHidden(dy > 0 && y > 120)
      lastY = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Tap anywhere outside the navbar closes the phone menu
  useEffect(() => {
    if (!menuOpen) return
    const onDown = (e) => {
      if (!e.target.closest('.nav-wrap')) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [menuOpen])

  const toggleMenu = () => {
    setMenuOpen((o) => {
      if (!o) {
        menuRef.current.y = window.scrollY
        setHidden(false)
      }
      return !o
    })
  }

  // Glass "drop" that slides under the active / hovered link
  useLayoutEffect(() => {
    if (!wide || !navRef.current) {
      setPill(null)
      return
    }
    const a = navRef.current.querySelector(`[data-nav="${hov || active}"]`)
    if (!a) {
      setPill(null)
      return
    }
    setPill({ x: a.offsetLeft - 2, w: a.offsetWidth + 4 })
  }, [hov, active, wide, theme, items.length])

  const go = (e, id, label) => {
    e.preventDefault()
    setMenuOpen(false)
    onNav(id, label)
  }

  const logo = branding?.logoUrl ? (
    <img src={branding.logoUrl} alt="" className="nav-logo-img" />
  ) : (
    branding?.logoText || 'SZ'
  )

  return (
    <header className={`nav-wrap ${hidden ? 'is-hidden' : ''}`}>
      <nav
        ref={navRef}
        aria-label="Main"
        className={`nav ${wide ? '' : 'nav-narrow'}`}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setMx(Math.round(e.clientX - r.left))
        }}
        onMouseLeave={() => {
          setMx(-400)
          setHov(null)
        }}
      >
        <span
          aria-hidden="true"
          className="nav-sheen"
          style={{
            background: `radial-gradient(180px 90px at ${mx}px 0%, var(--glass-spec), transparent 70%), linear-gradient(180deg, var(--glass-top), transparent 55%)`,
          }}
        />
        {pill && <span aria-hidden="true" className="nav-pill" style={{ left: pill.x, width: pill.w }} />}

        <a
          href="#home"
          className="nav-logo"
          aria-label="Saad Zubair, home"
          style={branding?.logoColor && !branding?.logoUrl ? { background: branding.logoColor } : undefined}
          onClick={(e) => go(e, 'home', items[0]?.[1] || 'Home')}
        >
          {logo}
        </a>

        {!wide && <span className="nav-name">Saad Zubair</span>}

        {wide &&
          items.map(([id, label]) => {
            const on = active === id
            const lit = (hov || active) === id
            return (
              <a
                key={id}
                href={`#${id}`}
                data-nav={id}
                className="nav-link"
                style={{ fontWeight: on ? 600 : 500, color: lit ? 'var(--nav-active)' : 'var(--nav-link)' }}
                onMouseEnter={() => setHov(id)}
                onClick={(e) => go(e, id, label)}
              >
                {label}
              </a>
            )
          })}

        {!wide && (
          <button type="button" className="nav-icon-btn nav-menu-btn" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={toggleMenu}
            aria-expanded={menuOpen}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h10" />
            </svg>
          </button>
        )}

        {showTheme && (
        <button type="button" className="theme-toggle" aria-label="Switch light or dark theme" onClick={toggleTheme}>
          <span className="theme-knob" style={{ left: dark ? 38 : 5 }}>
            {dark ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            )}
          </span>
        </button>
        )}
      </nav>

      {!wide && menuOpen && (
        <div className="nav-menu">
          {items.map(([id, label]) => {
            const on = active === id
            return (
              <a
                key={id}
                href={`#${id}`}
                className={`nav-menu-link ${on ? 'is-on' : ''}`}
                onClick={(e) => go(e, id, label)}
              >
                {label}
              </a>
            )
          })}
        </div>
      )}
    </header>
  )
}
