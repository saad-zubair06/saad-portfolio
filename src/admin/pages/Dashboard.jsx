import { useEffect, useState } from 'react'
import { Btn, Card, Icon, ToggleRow, useAdmin, useDraft, timeAgo, initials, colorFor, Empty } from '../ui.jsx'
import { countRows, listRows } from '../api.js'

const hx = (hex, a) => {
  const n = parseInt(hex.replace('#', ''), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

const SECTIONS = [
  ['hero', 'Hero'],
  ['about', 'About & Intro'],
  ['education', 'Education'],
  ['skills', 'Skills'],
  ['projects', 'Projects'],
  ['services', 'Services'],
  ['contact', 'Contact'],
]

const SECTION_DEFAULTS = Object.fromEntries(SECTIONS.map(([k]) => [k, true]))

export default function Dashboard() {
  const { content, go } = useAdmin()
  const [draft, set] = useDraft(content, ['sections'], { sections: SECTION_DEFAULTS })
  const [stats, setStats] = useState(null)
  const [msgs, setMsgs] = useState([])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const [projects, clientProjects, skills, certs, featured, unread, latest] = await Promise.all([
          countRows('projects'),
          countRows('projects', (q) => q.eq('tag', 'CLIENT PROJECT')),
          countRows('skills'),
          countRows('certificates'),
          countRows('certificates', (q) => q.eq('featured', true)),
          countRows('messages', (q) => q.eq('is_read', false)),
          listRows('messages', 'created_at', false),
        ])
        if (!alive) return
        setStats({ projects, clientProjects, skills, certs, featured, unread })
        setMsgs(latest.slice(0, 3))
      } catch (e) {
        if (alive) setStats({ error: e.message })
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const cards = [
    ['Projects', stats?.projects, 'projects', '#3B82F6', `${stats?.clientProjects ?? 0} client project${stats?.clientProjects === 1 ? '' : 's'}`],
    ['Skills', stats?.skills, 'skills', '#A855F7', 'on the 3D keyboard'],
    ['Certificates', stats?.certs, 'cert', '#F59E0B', `${stats?.featured ?? 0} shown first`],
    ['New messages', stats?.unread, 'contact', '#22C55E', 'unread in your inbox'],
  ]

  const quick = [
    ['Add project', 'projects', '#3B82F6'],
    ['Upload certificate', 'cert', '#F59E0B'],
    ['Edit speaking intro', 'about', '#EC4899'],
    ['Edit page text', 'text', '#22C55E'],
  ]

  const sections = { ...SECTION_DEFAULTS, ...(draft.sections || {}) }

  return (
    <div className="ad-page">
      <div className="ad-grid ad-stats" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 16 }}>
        {cards.map(([label, n, icon, c, note]) => (
          <button key={label} type="button" className="ad-card ad-stat" onClick={() => go(icon)}>
            <div className="ad-stat-top">
              <span>{label}</span>
              <span className="ad-stat-icon" style={{ background: hx(c, 0.18), color: c }}>
                <Icon name={icon} size={17} />
              </span>
            </div>
            <div className="ad-stat-n">{n ?? '–'}</div>
            <div className="ad-stat-note" style={{ color: icon === 'contact' && n ? '#22C55E' : undefined }}>
              {note}
            </div>
          </button>
        ))}
      </div>

      <div className="ad-columns">
        <div>
          <Card title="Latest messages" actions={<Btn small onClick={() => go('contact')}>Open inbox</Btn>}>
            {msgs.length === 0 ? (
              <Empty>No messages yet. When someone uses the contact form, it will show up here.</Empty>
            ) : (
              msgs.map((m) => (
                <button key={m.id} type="button" className="ad-msg-row" onClick={() => go('contact')}>
                  <span className="ad-avatar" style={{ background: colorFor(m.name) }}>
                    {initials(m.name)}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="ad-msg-top">
                      <b>{m.name}</b>
                      {m.need && <span className="ad-pill">{m.need}</span>}
                      {!m.is_read && <span className="ad-dot" />}
                      <span className="ad-msg-when">{timeAgo(m.created_at)}</span>
                    </div>
                    <div className="ad-msg-text">{m.message}</div>
                  </div>
                </button>
              ))
            )}
          </Card>
        </div>

        <div>
          <Card title="Quick actions">
            <div className="ad-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
              {quick.map(([label, page, c]) => (
                <button key={label} type="button" className="ad-quick" onClick={() => go(page)}>
                  <span style={{ background: hx(c, 0.18), color: c }}>
                    <Icon name={page} size={16} />
                  </span>
                  {label}
                </button>
              ))}
            </div>
          </Card>

          <Card title="Sections on your site" sub="Turn a section off to hide it from visitors. Press Save changes after.">
            {SECTIONS.map(([k, label]) => (
              <ToggleRow key={k} label={label} on={sections[k] !== false} onChange={(v) => set('sections', { [k]: v })} />
            ))}
          </Card>
        </div>
      </div>
      {stats?.error && <div className="ad-login-error">Could not load numbers: {stats.error}</div>}
    </div>
  )
}
