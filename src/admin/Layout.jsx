import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { AdminCtx, Btn, Icon, IconBtn, Loading } from './ui.jsx'
import { loadContent, saveContent, countRows } from './api.js'
import { PAGES } from './pages/index.js'

export const NAV = [
  ['MAIN'],
  ['dash', 'Dashboard'],
  ['brand', 'Branding'],
  ['text', 'Page text'],
  ['CONTENT'],
  ['hero', 'Hero'],
  ['about', 'About & Intro'],
  ['edu', 'Education'],
  ['cert', 'Certificates'],
  ['fyp', 'Final Year Project'],
  ['skills', 'Skills'],
  ['projects', 'Projects'],
  ['services', 'Services'],
  ['INBOX'],
  ['contact', 'Contact & Messages'],
  ['settings', 'Settings'],
]

export const TITLES = {
  dash: ['Dashboard', 'Overview of your portfolio'],
  brand: ['Branding', 'Logo, page transition, colours and favicon'],
  text: ['Page text', 'Every heading, paragraph and button on your site'],
  hero: ['Hero', 'Top of the home page'],
  about: ['About & Intro', 'About text, speaking intro and resume'],
  edu: ['Education', 'Degree, intermediate and matric'],
  cert: ['Certificates', 'All your certificates'],
  fyp: ['Final Year Project', 'Your FYP details'],
  skills: ['Skills', 'Keys on the 3D keyboard'],
  projects: ['Projects', 'Add, edit, hide or remove projects'],
  services: ['Services', 'Service cards and how you work'],
  contact: ['Contact & Messages', 'Your contact links and inbox'],
  settings: ['Settings', 'Account, password and SEO'],
}

export default function Layout({ session }) {
  const [page, setPage] = useState(() => {
    const h = window.location.hash.replace('#', '')
    return TITLES[h] ? h : 'dash'
  })
  const [content, setContent] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [unread, setUnread] = useState(0)
  const [toasts, setToasts] = useState([])
  const [menuOpen, setMenuOpen] = useState(false)
  const saveFn = useRef(null)
  const savedT = useRef(0)

  // ----- Load all site text/settings once -----
  const reloadContent = useCallback(async () => {
    try {
      setContent(await loadContent())
      setLoadError('')
    } catch (e) {
      setLoadError(e.message)
    }
  }, [])

  useEffect(() => {
    reloadContent()
  }, [reloadContent])

  // ----- Unread messages badge (refreshes every minute) -----
  const refreshUnread = useCallback(async () => {
    try {
      setUnread(await countRows('messages', (q) => q.eq('is_read', false)))
    } catch (e) {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    refreshUnread()
    const id = setInterval(refreshUnread, 60000)
    return () => clearInterval(id)
  }, [refreshUnread])

  // ----- Toasts -----
  const toast = useCallback((text, type = 'ok') => {
    const id = Math.random()
    setToasts((t) => [...t, { id, text, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), type === 'error' ? 5000 : 2600)
  }, [])

  // ----- Saving -----
  const registerSave = useCallback((fn) => {
    saveFn.current = fn
  }, [])

  const saveContentKeys = useCallback(async (entries) => {
    await saveContent(entries)
    setContent((c) => ({ ...c, ...entries }))
  }, [])

  const save = async () => {
    if (!saveFn.current || !dirty) return
    setSaving(true)
    try {
      await saveFn.current()
      setDirty(false)
      setSaved(true)
      clearTimeout(savedT.current)
      savedT.current = setTimeout(() => setSaved(false), 2500)
    } catch (e) {
      toast(e.message || 'Could not save', 'error')
    } finally {
      setSaving(false)
    }
  }

  // Ctrl/Cmd + S saves
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        document.getElementById('ad-save-btn')?.click()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Warn before closing the tab with unsaved changes
  useEffect(() => {
    if (!dirty) return
    const onBefore = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBefore)
    return () => window.removeEventListener('beforeunload', onBefore)
  }, [dirty])

  const go = useCallback(
    (p) => {
      if (p === page) {
        setMenuOpen(false)
        return
      }
      if (dirty && !window.confirm('You have unsaved changes. Leave this page without saving?')) return
      setDirty(false)
      setSaved(false)
      saveFn.current = null
      setPage(p)
      setMenuOpen(false)
      window.history.replaceState(null, '', `#${p}`)
    },
    [page, dirty]
  )

  const logout = async () => {
    if (dirty && !window.confirm('You have unsaved changes. Log out anyway?')) return
    await supabase.auth.signOut()
  }

  const branding = content?.branding || {}
  const Page = PAGES[page]
  const [title, sub] = TITLES[page]

  const ctx = { setDirty, registerSave, saveContentKeys, toast, go, content, reloadContent, refreshUnread, session }

  return (
    <AdminCtx.Provider value={ctx}>
      <div className="ad">
        <div aria-hidden="true" className="ad-glow" />

        {menuOpen && <div className="ad-side-bg" onClick={() => setMenuOpen(false)} />}
        <nav className={`ad-side ${menuOpen ? 'is-open' : ''}`} aria-label="Admin">
          <div className="ad-brand">
            <span className="ad-logo" style={{ background: branding.logoColor || undefined }}>
              {branding.logoUrl ? <img src={branding.logoUrl} alt="" /> : branding.logoText || 'SZ'}
            </span>
            <div>
              <div className="ad-brand-name">Portfolio Admin</div>
              <div className="ad-brand-sub">Saad Zubair</div>
            </div>
          </div>

          <div className="ad-nav">
            {NAV.map(([k, label]) =>
              !label ? (
                <div key={k} className="ad-nav-head">
                  {k}
                </div>
              ) : (
                <button key={k} type="button" className={`ad-nav-item ${page === k ? 'is-on' : ''}`} onClick={() => go(k)}>
                  <Icon name={k} size={18} />
                  <span>{label}</span>
                  {k === 'contact' && unread > 0 && <span className="ad-badge">{unread}</span>}
                </button>
              )
            )}
          </div>

          <div className="ad-user">
            <span className="ad-user-avatar">SZ</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="ad-user-name">Saad Zubair</div>
              <div className="ad-user-mail">{session?.user?.email}</div>
            </div>
            <IconBtn icon="logout" label="Log out" onClick={logout} />
          </div>
        </nav>

        <main className="ad-main">
          <header className="ad-header">
            <span className="ad-menu-btn">
              <IconBtn icon="menu" label="Open menu" onClick={() => setMenuOpen(true)} />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="ad-title">{title}</div>
              <div className="ad-sub">{sub}</div>
            </div>
            {dirty && <span className="ad-state is-dirty">Unsaved changes</span>}
            {saved && !dirty && (
              <span className="ad-state is-saved">
                <Icon name="check" size={15} />
                All changes saved
              </span>
            )}
            <a href="/" target="_blank" rel="noreferrer" className="ad-btn ad-btn-ghost ad-hide-sm">
              <Icon name="external" size={15} />
              View site
            </a>
            <Btn id="ad-save-btn" kind="primary" icon="save" onClick={save} disabled={!dirty || saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </Btn>
          </header>

          <div className="ad-body">
            {loadError && <div className="ad-login-error" style={{ marginBottom: 16 }}>Could not load data: {loadError}</div>}
            {!content ? <Loading /> : <Page key={page} />}
          </div>
        </main>

        <div className="ad-toasts" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`ad-toast ${t.type === 'error' ? 'is-error' : ''}`}>
              {t.text}
            </div>
          ))}
        </div>
      </div>
    </AdminCtx.Provider>
  )
}
