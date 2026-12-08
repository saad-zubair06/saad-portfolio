import { useEffect, useMemo, useState } from 'react'
import { Btn, Card, Empty, Grid, Input, Loading, ToggleRow, useAdmin, useDraft, timeAgo, initials, colorFor } from '../ui.jsx'
import { deleteRow, listRows, updateRow } from '../api.js'

const CONTACT_DEFAULTS = { whatsapp: '', email: '', linkedin: '', instagram: '', github: 'https://github.com/saad-zubair06', emailAlerts: true }

export default function Contact() {
  const { content, toast, refreshUnread } = useAdmin()
  const [draft, set] = useDraft(content, ['contact'], { contact: CONTACT_DEFAULTS })
  const c = { ...CONTACT_DEFAULTS, ...(draft.contact || {}) }

  const [msgs, setMsgs] = useState(null)
  const [cur, setCur] = useState(null)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')

  const load = async () => {
    try {
      setMsgs(await listRows('messages', 'created_at', false))
    } catch (e) {
      toast(e.message, 'error')
      setMsgs([])
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (msgs || []).filter(
      (m) =>
        (filter === 'all' || !m.is_read) &&
        (!q || [m.name, m.email, m.message, m.need].some((x) => String(x || '').toLowerCase().includes(q)))
    )
  }, [msgs, filter, query])

  const current = (msgs || []).find((m) => m.id === cur) || null
  const unread = (msgs || []).filter((m) => !m.is_read).length

  const open = async (m) => {
    setCur(m.id)
    if (!m.is_read) {
      setMsgs((all) => all.map((x) => (x.id === m.id ? { ...x, is_read: true } : x)))
      try {
        await updateRow('messages', m.id, { is_read: true })
        refreshUnread()
      } catch (e) {
        toast(e.message, 'error')
      }
    }
  }

  const markUnread = async (m) => {
    setMsgs((all) => all.map((x) => (x.id === m.id ? { ...x, is_read: false } : x)))
    try {
      await updateRow('messages', m.id, { is_read: false })
      refreshUnread()
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  const remove = async (m) => {
    if (!window.confirm(`Delete the message from ${m.name}? This cannot be undone.`)) return
    try {
      await deleteRow('messages', m.id)
      setMsgs((all) => all.filter((x) => x.id !== m.id))
      setCur(null)
      refreshUnread()
      toast('Message deleted')
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      toast('Copied ✓')
    } catch (e) {
      toast('Could not copy', 'error')
    }
  }

  const replyHref = (m) =>
    `mailto:${m.email}?subject=${encodeURIComponent('Re: your message on my portfolio')}&body=${encodeURIComponent(
      `Hi ${m.name.split(' ')[0]},\n\nThanks for reaching out about your ${String(m.need || 'project').toLowerCase()}.\n\n\n— Saad\n\n> ${m.message.replace(/\n/g, '\n> ')}`
    )}`

  return (
    <div className="ad-page">
      <div className="ad-inbox">
        {/* List */}
        <Card className="ad-inbox-list">
          <div className="ad-card-head">
            <div className="ad-card-title">Inbox</div>
            <span className="ad-pill">{unread} unread</span>
          </div>
          <div className="ad-seg">
            {[
              ['all', 'All'],
              ['unread', 'Unread'],
            ].map(([k, l]) => (
              <button key={k} type="button" className={filter === k ? 'is-on' : ''} onClick={() => setFilter(k)}>
                {l}
              </button>
            ))}
          </div>
          <input className="ad-input" placeholder="Search messages…" value={query} onChange={(e) => setQuery(e.target.value)} />
          {msgs === null ? (
            <Loading />
          ) : list.length === 0 ? (
            <Empty>{msgs.length ? 'Nothing matches.' : 'No messages yet.'}</Empty>
          ) : (
            <div className="ad-inbox-items">
              {list.map((m) => (
                <button key={m.id} type="button" className={`ad-inbox-item ${cur === m.id ? 'is-on' : ''}`} onClick={() => open(m)}>
                  <span className="ad-avatar" style={{ background: colorFor(m.name), width: 34, height: 34, fontSize: 12 }}>
                    {initials(m.name)}
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span className="ad-msg-top">
                      <b style={{ fontWeight: m.is_read ? 500 : 700 }}>{m.name}</b>
                      {!m.is_read && <span className="ad-dot" />}
                      <span className="ad-msg-when">{timeAgo(m.created_at)}</span>
                    </span>
                    <span className="ad-msg-text" style={{ display: 'block' }}>
                      {m.message}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </Card>

        {/* Message */}
        <Card className="ad-inbox-view">
          {!current ? (
            <Empty>Pick a message on the left to read it.</Empty>
          ) : (
            <>
              <div className="ad-msg-head">
                <span className="ad-avatar" style={{ background: colorFor(current.name), width: 46, height: 46 }}>
                  {initials(current.name)}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="ad-card-title">{current.name}</div>
                  <div className="ad-card-sub">
                    {current.email} · {new Date(current.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                  </div>
                </div>
                {current.need && <span className="ad-pill">{current.need}</span>}
              </div>
              <div className="ad-msg-body">{current.message}</div>
              <div className="ad-card-actions">
                <a className="ad-btn ad-btn-primary" href={replyHref(current)}>
                  Reply by email
                </a>
                <Btn onClick={() => copy(current.email)}>Copy email</Btn>
                <Btn onClick={() => markUnread(current)}>Mark unread</Btn>
                <Btn kind="danger" icon="trash" onClick={() => remove(current)}>
                  Delete
                </Btn>
              </div>
            </>
          )}
        </Card>
      </div>

      <Grid cols={2} gap={20}>
        <Card title="Contact links" sub="Shown on the Contact cards and Hero buttons. Leave empty to hide a card.">
          <Grid cols={2}>
            <Input label="WhatsApp number" placeholder="+92 3XX XXXXXXX" value={c.whatsapp} onChange={(v) => set('contact', { whatsapp: v })} help="With country code, e.g. +92 300 1234567" />
            <Input label="Email" type="email" placeholder="you@example.com" value={c.email} onChange={(v) => set('contact', { email: v })} />
            <Input label="LinkedIn" placeholder="https://linkedin.com/in/…" value={c.linkedin} onChange={(v) => set('contact', { linkedin: v })} />
            <Input label="Instagram" placeholder="@your_handle or link" value={c.instagram} onChange={(v) => set('contact', { instagram: v })} />
            <Input label="GitHub" placeholder="https://github.com/…" value={c.github} onChange={(v) => set('contact', { github: v })} />
          </Grid>
        </Card>
        <Card title="Alerts">
          <ToggleRow
            label="Email me when a message arrives"
            help="We switch this on when the site goes live (needs an email service)."
            on={c.emailAlerts !== false}
            onChange={(v) => set('contact', { emailAlerts: v })}
          />
        </Card>
      </Grid>
    </div>
  )
}
