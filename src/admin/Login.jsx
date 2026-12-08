import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { Icon } from './ui.jsx'

// mode: 'login' | 'forgot' | 'reset' (after clicking the email link)
export default function Login({ mode: startMode = 'login', onDone }) {
  const [mode, setMode] = useState(startMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setNote('')
    setBusy(true)
    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (err) throw new Error(err.message === 'Invalid login credentials' ? 'Wrong email or password.' : err.message)
      } else if (mode === 'forgot') {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/admin`,
        })
        if (err) throw err
        setNote('If this email belongs to the admin, a reset link has been sent. Check your inbox.')
      } else if (mode === 'reset') {
        if (password.length < 8) throw new Error('Use at least 8 characters.')
        if (password !== password2) throw new Error('The two passwords do not match.')
        const { error: err } = await supabase.auth.updateUser({ password })
        if (err) throw err
        onDone?.()
      }
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  const title = mode === 'login' ? 'Welcome back' : mode === 'forgot' ? 'Reset password' : 'Set a new password'
  const sub =
    mode === 'login'
      ? 'Log in to edit your portfolio content.'
      : mode === 'forgot'
        ? 'Enter your admin email and we will send a reset link.'
        : 'Choose a new password for your admin account.'

  return (
    <div className="ad-login">
      <div aria-hidden="true" className="ad-login-glow1" />
      <div aria-hidden="true" className="ad-login-glow2" />
      <div aria-hidden="true" className="ad-login-grid" />
      <form className="ad-login-card" onSubmit={submit}>
        <div className="ad-brand" style={{ padding: 0 }}>
          <span className="ad-logo" style={{ width: 46, height: 46, fontSize: 17 }}>
            SZ
          </span>
          <div>
            <div className="ad-brand-name" style={{ fontSize: 20 }}>
              Admin panel
            </div>
            <div className="ad-brand-sub" style={{ fontSize: 13 }}>
              Saad Zubair · Portfolio
            </div>
          </div>
        </div>

        <h1 className="ad-login-title">{title}</h1>
        <p className="ad-login-sub">{sub}</p>

        {mode !== 'reset' && (
          <label className="ad-field">
            <span className="ad-label">EMAIL</span>
            <input className="ad-input" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
          </label>
        )}

        {mode !== 'forgot' && (
          <label className="ad-field" style={{ marginTop: 14 }}>
            <span className="ad-label">{mode === 'reset' ? 'NEW PASSWORD' : 'PASSWORD'}</span>
            <div style={{ position: 'relative' }}>
              <input
                className="ad-input"
                type={show ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'reset' ? 'new-password' : 'current-password'}
                style={{ paddingRight: 44 }}
                required
              />
              <button type="button" className="ad-login-eye" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow((s) => !s)}>
                <Icon name={show ? 'eyeOff' : 'eye'} size={17} />
              </button>
            </div>
          </label>
        )}

        {mode === 'reset' && (
          <label className="ad-field" style={{ marginTop: 14 }}>
            <span className="ad-label">CONFIRM PASSWORD</span>
            <input className="ad-input" type={show ? 'text' : 'password'} placeholder="••••••••" value={password2} onChange={(e) => setPassword2(e.target.value)} autoComplete="new-password" required />
          </label>
        )}

        {mode === 'login' && (
          <div className="ad-login-row">
            <span />
            <button type="button" className="ad-link" onClick={() => setMode('forgot')}>
              Forgot password?
            </button>
          </div>
        )}

        {error && <div className="ad-login-error">{error}</div>}
        {note && <div className="ad-login-note">{note}</div>}

        <button type="submit" className="ad-btn ad-btn-primary" style={{ width: '100%', marginTop: 22, padding: 14 }} disabled={busy}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : mode === 'forgot' ? 'Send reset link' : 'Save new password'}
          {!busy && <Icon name="arrow" size={16} />}
        </button>

        {mode === 'forgot' && (
          <button type="button" className="ad-link" style={{ marginTop: 14, alignSelf: 'center' }} onClick={() => setMode('login')}>
            ← Back to log in
          </button>
        )}

        <div className="ad-login-foot">
          <Icon name="lock" size={14} />
          Only you can access this panel
        </div>
      </form>
    </div>
  )
}
