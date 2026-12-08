import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { useTheme } from '../lib/theme.js'
import { useSiteData } from '../lib/content.js'
import { textsFor } from '../lib/texts.js'
import Navbar, { NAV } from '../components/Navbar.jsx'
import Curtain from '../components/Curtain.jsx'
import Hero from '../components/Hero.jsx'
import About from '../components/About.jsx'
import Education from '../components/Education.jsx'
import Skills from '../components/Skills.jsx'
import Projects from '../components/Projects.jsx'
import Services from '../components/Services.jsx'
import Contact from '../components/Contact.jsx'

export default function Portfolio() {
  const { theme, toggleTheme } = useTheme()
  const { loading, content, skills, education, certificates, projects, services, error } = useSiteData()
  const [active, setActive] = useState('home')
  const [trans, setTrans] = useState(null) // 'out' | 'in' | null
  const [transLabel, setTransLabel] = useState('')
  const [introSignal, setIntroSignal] = useState(0)
  const busy = useRef(false)
  const timers = useRef([])

  const visible = content.sections || {}
  const navText = textsFor(content.texts, 'nav')
  const navItems = NAV.filter(([id]) => (id === 'home' ? visible.hero !== false : visible[id] !== false)).map(([id, label]) => [
    id,
    navText[id] || label,
  ])
  const tx = (g) => textsFor(content.texts, g)

  // Smooth "curtain" jump to a section
  const goto = useCallback((id, label, after) => {
    if (busy.current) return
    const el = document.getElementById(id)
    if (!el) return
    let rm = false
    try {
      rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch (e) {}
    setActive(id)
    if (rm) {
      el.scrollIntoView({ block: 'start' })
      if (after) after()
      return
    }
    busy.current = true
    setTransLabel(label)
    setTrans('out')
    timers.current.push(
      setTimeout(() => {
        const target = document.getElementById(id)
        if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' })
        setTrans('in')
        timers.current.push(
          setTimeout(() => {
            setTrans(null)
            busy.current = false
            if (after) after()
          }, 420)
        )
      }, 390)
    )
  }, [])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // Maintenance mode: visitors see a "back soon" page, the logged-in admin still sees the site
  const [isAdmin, setIsAdmin] = useState(false)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setIsAdmin(!!data.session))
  }, [])

  // Title, description and favicon from the admin
  useEffect(() => {
    if (loading) return
    const seo = content.seo || {}
    if (seo.title) document.title = seo.title
    const setMeta = (sel, attr, val) => {
      if (!val) return
      let el = document.head.querySelector(sel)
      if (!el) {
        el = document.createElement('meta')
        const [k, v] = sel.replace(/^meta\[|\]$/g, '').split('=')
        el.setAttribute(k, v.replace(/"/g, ''))
        document.head.appendChild(el)
      }
      el.setAttribute(attr, val)
    }
    setMeta('meta[name="description"]', 'content', seo.description)
    setMeta('meta[property="og:title"]', 'content', seo.title)
    setMeta('meta[property="og:description"]', 'content', seo.description)
    setMeta('meta[property="og:image"]', 'content', seo.shareImage)
    const fav = content.branding?.faviconUrl || seo.faviconUrl
    if (fav) {
      let link = document.head.querySelector('link[rel="icon"]')
      if (!link) {
        link = document.createElement('link')
        link.rel = 'icon'
        document.head.appendChild(link)
      }
      link.href = fav
    }
  }, [loading, content])

  // Highlight the section on screen while scrolling
  useEffect(() => {
    if (loading || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) => {
        if (busy.current) return
        entries.forEach((en) => {
          if (en.isIntersecting) setActive(en.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' }
    )
    navItems.forEach(([id]) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [loading, navItems.length])

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <span
          style={{
            width: 56,
            height: 56,
            borderRadius: 999,
            display: 'grid',
            placeItems: 'center',
            background: 'var(--primary)',
            color: '#fff',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            animation: 'pulse 1.4s infinite',
          }}
        >
          SZ
        </span>
      </div>
    )
  }

  if (content.site?.maintenance && !isAdmin) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
        <div>
          <span
            style={{
              width: 64,
              height: 64,
              margin: '0 auto',
              borderRadius: 999,
              display: 'grid',
              placeItems: 'center',
              background: 'var(--primary)',
              color: '#fff',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 22,
            }}
          >
            {content.branding?.logoText || 'SZ'}
          </span>
          <h1 style={{ marginTop: 20, fontSize: 36 }}>Back soon</h1>
          <p style={{ marginTop: 8, color: 'var(--muted)' }}>The site is getting an update. Please check again in a little while.</p>
        </div>
      </div>
    )
  }

  const pageAnim =
    trans === 'out'
      ? 'pageOut .38s cubic-bezier(.7,0,.3,1) forwards'
      : trans === 'in'
        ? 'pageIn .45s cubic-bezier(.2,.8,.2,1)'
        : 'none'

  return (
    <>
      <Navbar
        items={navItems}
        active={active}
        onNav={goto}
        theme={theme}
        toggleTheme={toggleTheme}
        showTheme={content.site?.themeToggle !== false}
        branding={content.branding}
      />
      <Curtain phase={trans} label={transLabel} branding={content.branding} />

      {error && (
        <p className="mono" style={{ textAlign: 'center', color: 'var(--danger)', fontSize: 13, padding: 8 }}>
          Data load error: {error}
        </p>
      )}

      <div style={{ animation: pageAnim, transformOrigin: '50% 35%' }}>
        {visible.hero !== false && (
          <Hero
            hero={content.hero}
            contact={content.contact}
            skills={skills}
            onNav={goto}
            onIntro={() => goto('about', tx('hero').btn1 || 'Introduce', () => setIntroSignal((n) => n + 1))}
            t={tx('hero')}
          />
        )}

        {visible.about !== false && (
          <About about={content.about} intro={content.intro} theme={theme} playSignal={introSignal} t={tx('about')} />
        )}

        {visible.education !== false && (
          <Education
            education={education}
            certificates={certificates}
            courses={Array.isArray(content.courses) ? content.courses : []}
            fyp={content.fyp}
            options={content.eduOptions || {}}
            theme={theme}
            t={tx('education')}
          />
        )}

        {visible.skills !== false && <Skills skills={skills} theme={theme} onNav={goto} t={tx('skills')} />}

        {visible.projects !== false && <Projects projects={projects} theme={theme} t={tx('projects')} />}

        {visible.services !== false && (
          <Services services={services} steps={content.steps} theme={theme} onNav={goto} t={tx('services')} />
        )}

        {visible.contact !== false && <Contact contact={content.contact} theme={theme} t={tx('contact')} />}
      </div>
    </>
  )
}
