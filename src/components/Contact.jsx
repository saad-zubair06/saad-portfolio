import { useEffect, useState } from 'react'
import Reveal from './Reveal.jsx'
import { rich } from '../lib/rich.jsx'
import { GLOBE_DOTS } from './globeDots.js'
import { supabase } from '../lib/supabase.js'
import { whatsappLink } from '../lib/content.js'
import './Contact.css'

const NEEDS = ['Website', 'E-commerce', 'Web app', 'UI/UX']

const CH_ICONS = {
  WhatsApp: '<path d="M5 19l1.2-3.6A8 8 0 1 1 9 18.3z"/><path d="M9.5 8.5c0 3 2.5 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z" fill="white" stroke="none"/>',
  Email: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>',
  LinkedIn: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
  Instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5v.01"/>',
}

const icon = (k) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${CH_ICONS[k]}</svg>`
  )}")`

const hx = (hex, a) => {
  const n = parseInt(hex.replace('#', ''), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

const clean = (url) => String(url || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

const handleOf = (url) => {
  const m = String(url || '').match(/instagram\.com\/([^/?#]+)/i)
  if (m) return '@' + m[1]
  const v = String(url || '').trim()
  return v.startsWith('@') ? v : v ? '@' + v : ''
}

const instaLink = (v) => {
  const s = String(v || '').trim()
  if (!s) return ''
  if (/^https?:\/\//.test(s)) return s
  return 'https://instagram.com/' + s.replace(/^@/, '')
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function Contact({ contact = {}, theme, t = {} }) {
  const dark = theme !== 'light'
  const [mobile, setMobile] = useState(() => window.innerWidth < 768)
  const [flip, setFlip] = useState(null)
  const [hold, setHold] = useState(false)

  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' })
  const [need, setNeed] = useState(0)
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')

  useEffect(() => {
    const on = () => setMobile(window.innerWidth < 768)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])

  const channels = [
    ['WhatsApp', contact.whatsapp ? `+${String(contact.whatsapp).replace(/\D/g, '')}` : '', whatsappLink(contact.whatsapp), '#25D366', '#128C7E', 'Chat'],
    ['Email', contact.email || '', contact.email ? `mailto:${contact.email}` : '', '#3B82F6', '#1D4ED8', 'Email'],
    ['LinkedIn', clean(contact.linkedin), contact.linkedin || '', '#0A66C2', '#004182', 'Connect'],
    ['Instagram', handleOf(contact.instagram), instaLink(contact.instagram), '#DD2A7B', '#8134AF', 'Follow'],
  ].filter((c) => c[2])

  const R = mobile ? 150 : 262
  const step = channels.length ? 360 / channels.length : 90
  const orbitPlay = flip != null || hold ? 'paused' : 'running'

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const send = async (e) => {
    e.preventDefault()
    setError('')
    const name = form.name.trim()
    const email = form.email.trim()
    const message = form.message.trim()
    if (!name) return setError('Please write your name.')
    if (!EMAIL_RE.test(email)) return setError('Please write a valid email address.')
    if (message.length < 10) return setError('Please tell me a little more about your project.')
    if (form.website) {
      // Hidden field filled = a spam bot. Pretend it worked.
      setStatus('sent')
      return
    }
    setStatus('sending')
    const { error: err } = await supabase.from('messages').insert({
      name: name.slice(0, 120),
      email: email.slice(0, 200),
      need: NEEDS[need],
      message: message.slice(0, 4000),
    })
    if (err) {
      setStatus('error')
      setError('Sorry, the message could not be sent. Please try again or use WhatsApp.')
      return
    }
    setStatus('sent')
  }

  const reset = () => {
    setForm({ name: '', email: '', message: '', website: '' })
    setNeed(0)
    setStatus('idle')
    setError('')
  }

  const sent = status === 'sent'

  return (
    <section id="contact" aria-label="Contact" className="ct" style={{ '--ct-dot': dark ? 'rgba(125,211,252,0.85)' : 'rgba(255,255,255,0.9)' }}>
      <div aria-hidden="true" className="ct-glow" />
      <div className="container ct-inner">
        <Reveal>
          <p className="ct-kicker mono">
            <span />
            {t.kicker || 'CONTACT'}
          </p>
          <h2 className="ct-heading">
            {rich(t.heading || "Let's build something *great together*.")}
          </h2>
        </Reveal>

        <div className="ct-grid">
          {/* Globe + orbiting contact cards */}
          <Reveal dir="left" delay={0.1}>
            <div className="ct-stage">
              <div aria-hidden="true" className="ct-orbit-line" />
              <div className="ct-globe-wrap">
                <div aria-hidden="true" className="ct-globe-glow" />
                <div className="ct-globe">
                  <svg viewBox="0 0 800 200" width="200%" height="100%" preserveAspectRatio="none" aria-hidden="true" className="ct-globe-map" dangerouslySetInnerHTML={{ __html: GLOBE_DOTS }} />
                  <div className="ct-globe-shine" />
                </div>
                <div aria-hidden="true" className="ct-globe-ring" />
                <div className="ct-pin">
                  <span aria-hidden="true" className="ct-pin-pulse" />
                  <span className="ct-pin-dot" />
                </div>
              </div>
              <div className="ct-person">
                <img src="/contact/pointing.webp" alt="Saad Zubair pointing" />
              </div>

              {channels.length > 0 && (
                <div className="ct-orbit" style={{ animationPlayState: orbitPlay }}>
                  {channels.map(([name, val, href, a, b, cta], i) => {
                    const ang = i * step - 45
                    return (
                      <div key={name} className="ct-slot" style={{ transform: `rotate(${ang}deg) translateX(${R}px) rotate(${-ang}deg)` }}>
                        <div className="ct-counter" style={{ animationPlayState: orbitPlay }}>
                          <div
                            className="ct-card"
                            onClick={() => setFlip(flip === i ? null : i)}
                            onMouseEnter={() => setHold(true)}
                            onMouseLeave={() => setHold(false)}
                          >
                            <div className="ct-card-inner" style={{ transform: flip === i ? 'rotateY(180deg)' : 'none' }}>
                              <div className="ct-face ct-front" style={{ background: `linear-gradient(145deg, ${a}, ${b})`, boxShadow: `0 16px 34px ${hx(a, 0.4)}` }}>
                                <span style={{ background: `${icon(name)} center / contain no-repeat` }} />
                                <b>{name}</b>
                              </div>
                              <div className="ct-face ct-back" style={{ borderColor: hx(a, 0.6) }}>
                                <span className="ct-val">{val}</span>
                                <a
                                  href={href}
                                  target={href.startsWith('mailto:') ? undefined : '_blank'}
                                  rel="noreferrer"
                                  style={{ background: a }}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {cta}
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
            {channels.length > 0 && (
              <p className="ct-hint">{mobile ? 'Tap a card to flip it · or send a message below' : 'Click a card to flip it'}</p>
            )}
          </Reveal>

          {/* Message form */}
          <Reveal dir="right" delay={0.16} className="ct-form-wrap">
            <form
              className="ct-form"
              onSubmit={send}
              noValidate
              style={{
                transform: sent ? 'rotateX(75deg) translateY(-60px) scale(.55)' : 'none',
                opacity: sent ? 0 : 1,
                pointerEvents: sent ? 'none' : 'auto',
              }}
            >
              <div className="ct-form-title">
                <span />
                {t.formTitle || 'Send me a message'}
              </div>
              <div className="ct-row">
                <label>
                  <span className="ct-label mono">YOUR NAME</span>
                  <input type="text" placeholder="e.g. Ali Khan" value={form.name} onChange={set('name')} maxLength={120} autoComplete="name" />
                </label>
                <label>
                  <span className="ct-label mono">EMAIL</span>
                  <input type="email" placeholder="you@company.com" value={form.email} onChange={set('email')} maxLength={200} autoComplete="email" />
                </label>
              </div>
              {/* Hidden from people, bots fill it in */}
              <input type="text" name="website" value={form.website} onChange={set('website')} className="ct-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <div style={{ marginTop: 14 }}>
                <span className="ct-label mono" style={{ marginBottom: 8 }}>
                  WHAT DO YOU NEED?
                </span>
                <div className="ct-needs">
                  {NEEDS.map((l, i) => (
                    <button key={l} type="button" className={need === i ? 'is-on' : ''} onClick={() => setNeed(i)}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <label style={{ display: 'block', marginTop: 14 }}>
                <span className="ct-label mono">PROJECT DETAILS</span>
                <textarea rows={mobile ? 3 : 4} placeholder="Tell me about your idea…" value={form.message} onChange={set('message')} maxLength={4000} />
              </label>
              {error && (
                <p className="ct-error" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="ct-send" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : t.send || 'Send message'}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" />
                </svg>
              </button>
            </form>

            {sent && (
              <>
                <div aria-hidden="true" className="ct-plane">
                  <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
                    <path d="M4 30L60 6 46 58 30 40z" fill="#FFFFFF" />
                    <path d="M30 40l30-34-38 30z" fill="#C7D7FF" />
                    <path d="M30 40l-4 16 10-10z" fill="#9DB6F7" />
                  </svg>
                </div>
                <div className="ct-done" role="status">
                  <div>
                    <div className="ct-done-check">
                      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12l5 5 9-10" />
                      </svg>
                    </div>
                    <div className="ct-done-title">{t.successTitle || 'Message sent!'}</div>
                    <div className="ct-done-sub">{t.successText}</div>
                    <button type="button" className="ct-again" onClick={reset}>
                      Send another
                    </button>
                  </div>
                </div>
              </>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
