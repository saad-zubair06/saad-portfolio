import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { uploadFile, fileNameOf } from './api.js'

// ---------- Shared admin state (unsaved changes, save button, toasts) ----------
export const AdminCtx = createContext(null)
export const useAdmin = () => useContext(AdminCtx)

// A page that edits site_content keys uses this:
//   const [draft, set] = useDraft(content, ['hero', 'about'])
// The header "Save changes" button saves every key that changed.
export function useDraft(content, keys, defaults = {}) {
  const { setDirty, registerSave, saveContentKeys } = useAdmin()
  const initial = () => Object.fromEntries(keys.map((k) => [k, structuredClone(content?.[k] ?? defaults[k] ?? {})]))
  const [draft, setDraft] = useState(initial)
  const changed = useRef(new Set())

  useEffect(() => {
    registerSave(async () => {
      const keysToSave = [...changed.current]
      if (!keysToSave.length) return
      await saveContentKeys(Object.fromEntries(keysToSave.map((k) => [k, draft[k]])))
      changed.current.clear()
    })
  }, [draft, registerSave, saveContentKeys])

  useEffect(() => () => registerSave(null), [registerSave])

  // set('hero', { name: 'x' }) merges into an object; set('courses', [...]) replaces
  const set = (key, patch) => {
    changed.current.add(key)
    setDirty(true)
    setDraft((d) => {
      const cur = d[key]
      const next =
        typeof patch === 'function'
          ? patch(cur)
          : Array.isArray(patch) || typeof cur !== 'object' || cur === null || Array.isArray(cur)
            ? patch
            : { ...cur, ...patch }
      return { ...d, [key]: next }
    })
  }

  return [draft, set]
}

// ---------- Icons ----------
export const ICONS = {
  dash: 'M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z',
  brand: 'M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z',
  text: 'M4 6h16M4 12h10M4 18h14',
  hero: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  about: 'M12 2v4M5 7l2.5 2.5M19 7l-2.5 2.5M12 22a7 7 0 0 0 7-7V11H5v4a7 7 0 0 0 7 7z',
  edu: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5',
  cert: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 13.5L7 22l5-3 5 3-1.5-8.5',
  fyp: 'M8 7l-5 5 5 5M16 7l5 5-5 5',
  skills: 'M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M7 14h10',
  projects: 'M3 7h18v13H3zM8 7V4h8v3',
  services: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5z',
  contact: 'M4 5h16v11H9l-5 4z',
  settings:
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.8 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 13.8H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10.2 3V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.8 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  save: 'M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeOff: 'M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6',
  logout: 'M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3',
  plus: 'M12 5v14M5 12h14',
  edit: 'M4 20h4l11-11-4-4L4 16zM14 6l4 4',
  trash: 'M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12l5 5 9-10',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  file: 'M14 3H6v18h12V7zM14 3v4h4',
  external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  mail: 'M3 5h18v14H3zM3.5 6.5l8.5 6.5 8.5-6.5',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  play: 'M7 4l13 8-13 8z',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
}

export function Icon({ name, d, size = 18, stroke = 2, className, style }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path d={d || ICONS[name]} />
    </svg>
  )
}

// ---------- Layout pieces ----------
export function Card({ title, sub, actions, children, className = '', style }) {
  return (
    <section className={`ad-card ${className}`} style={style}>
      {(title || actions) && (
        <div className="ad-card-head">
          <div>
            {title && <div className="ad-card-title">{title}</div>}
            {sub && <div className="ad-card-sub">{sub}</div>}
          </div>
          {actions && <div className="ad-card-actions">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export function Grid({ cols = 2, children, gap = 16 }) {
  return (
    <div className="ad-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap }}>
      {children}
    </div>
  )
}

export function Columns({ children }) {
  return <div className="ad-columns">{children}</div>
}

export const Divider = () => <div className="ad-divider" />

// ---------- Form fields ----------
export function Field({ label, count, help, children, className = '' }) {
  return (
    <label className={`ad-field ${className}`}>
      {(label || count != null) && (
        <span className="ad-label">
          <span>{label}</span>
          {count != null && <span className="ad-count">{count}</span>}
        </span>
      )}
      {children}
      {help && <span className="ad-help">{help}</span>}
    </label>
  )
}

export function Input({ label, value, onChange, help, showCount, ...rest }) {
  const v = value ?? ''
  return (
    <Field label={label} help={help} count={showCount ? `${String(v).length} chars` : undefined}>
      <input className="ad-input" value={v} onChange={(e) => onChange(e.target.value)} {...rest} />
    </Field>
  )
}

export function TextArea({ label, value, onChange, help, rows = 4, showCount, ...rest }) {
  const v = value ?? ''
  return (
    <Field label={label} help={help} count={showCount ? `${String(v).length} chars` : undefined}>
      <textarea className="ad-input ad-textarea" rows={rows} value={v} onChange={(e) => onChange(e.target.value)} {...rest} />
    </Field>
  )
}

export function Select({ label, value, onChange, options }) {
  return (
    <Field label={label}>
      <select className="ad-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </Field>
  )
}

export function ColorField({ label, value, onChange }) {
  const v = value || '#095AFA'
  return (
    <Field label={label}>
      <div className="ad-color">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(v) ? v : '#095AFA'} onChange={(e) => onChange(e.target.value.toUpperCase())} />
        <input className="ad-input" value={v} onChange={(e) => onChange(e.target.value)} maxLength={7} />
      </div>
    </Field>
  )
}

export function Toggle({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={!!on} aria-label={label || 'Toggle'} className={`ad-toggle ${on ? 'is-on' : ''}`} onClick={() => onChange(!on)}>
      <span />
    </button>
  )
}

export function ToggleRow({ label, help, on, onChange }) {
  return (
    <div className="ad-toggle-row">
      <div>
        <div>{label}</div>
        {help && <div className="ad-help">{help}</div>}
      </div>
      <Toggle on={on} onChange={onChange} label={label} />
    </div>
  )
}

// Chips with "type + Enter" to add
export function ChipInput({ label, values = [], onChange, placeholder = 'Add + Enter', color }) {
  const [text, setText] = useState('')
  const add = () => {
    const v = text.trim()
    if (!v) return
    if (!values.includes(v)) onChange([...values, v])
    setText('')
  }
  return (
    <Field label={label}>
      <div className="ad-chips">
        {values.map((v) => (
          <span key={v} className="ad-chip">
            {color && <i style={{ background: color }} />}
            {v}
            <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(values.filter((x) => x !== v))}>
              ✕
            </button>
          </span>
        ))}
        <input
          value={text}
          placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault()
              add()
            } else if (e.key === 'Backspace' && !text && values.length) {
              onChange(values.slice(0, -1))
            }
          }}
          onBlur={add}
        />
      </div>
    </Field>
  )
}

// ---------- Buttons ----------
export function Btn({ kind = 'ghost', icon, children, small, className = '', ...rest }) {
  return (
    <button type="button" className={`ad-btn ad-btn-${kind} ${small ? 'is-small' : ''} ${className}`} {...rest}>
      {icon && <Icon name={icon} size={small ? 14 : 16} />}
      {children}
    </button>
  )
}

export function IconBtn({ icon, label, danger, ...rest }) {
  return (
    <button type="button" aria-label={label} title={label} className={`ad-icon-btn ${danger ? 'is-danger' : ''}`} {...rest}>
      <Icon name={icon} size={16} />
    </button>
  )
}

// ---------- Upload ----------
const isImage = (url) => /\.(png|jpe?g|webp|gif|svg|avif)(\?|$)/i.test(url || '')

export function Upload({ label, value, onChange, folder = 'misc', accept = 'image/*', hint, preview = 'auto', compact }) {
  const { toast } = useAdmin()
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(false)
  const input = useRef(null)

  const handle = async (file) => {
    if (!file) return
    setBusy(true)
    try {
      const url = await uploadFile(file, folder)
      onChange(url, file)
      toast('Uploaded ✓')
    } catch (e) {
      toast(e.message || 'Upload failed', 'error')
    } finally {
      setBusy(false)
    }
  }

  const showImg = value && (preview === 'image' || (preview === 'auto' && isImage(value)))

  return (
    <Field label={label}>
      {value && !compact ? (
        <div className="ad-file">
          {showImg ? <img src={value} alt="" className="ad-file-thumb" /> : <span className="ad-file-icon"><Icon name="file" /></span>}
          <div className="ad-file-text">
            <div className="ad-file-name">{fileNameOf(value)}</div>
            <a href={value} target="_blank" rel="noreferrer" className="ad-help">
              Open file ↗
            </a>
          </div>
          <Btn small onClick={() => input.current?.click()} disabled={busy}>
            {busy ? 'Uploading…' : 'Replace'}
          </Btn>
          <IconBtn icon="trash" label="Remove file" danger onClick={() => onChange(null)} />
        </div>
      ) : (
        <div
          className={`ad-drop ${drag ? 'is-drag' : ''}`}
          role="button"
          tabIndex={0}
          onClick={() => input.current?.click()}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setDrag(true)
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDrag(false)
            handle(e.dataTransfer.files?.[0])
          }}
        >
          <Icon name="upload" size={22} />
          <span>{busy ? 'Uploading…' : <><b>Click to upload</b> or drag &amp; drop</>}</span>
          {hint && <span className="ad-help">{hint}</span>}
        </div>
      )}
      <input
        ref={input}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          handle(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </Field>
  )
}

// ---------- Side drawer (forms) ----------
export function Drawer({ open, title, onClose, children, footer }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  // Rendered at the top of the admin so page animations can't squeeze it
  return createPortal(
    <>
      <div className="ad-drawer-bg" onClick={onClose} />
      <aside className="ad-drawer" role="dialog" aria-label={title}>
        <div className="ad-drawer-head">
          <div className="ad-card-title">{title}</div>
          <IconBtn icon="close" label="Close" onClick={onClose} />
        </div>
        <div className="ad-drawer-body">{children}</div>
        {footer && <div className="ad-drawer-foot">{footer}</div>}
      </aside>
    </>,
    document.querySelector('.ad') || document.body
  )
}

export function Empty({ children }) {
  return <div className="ad-empty">{children}</div>
}

export function Loading() {
  return (
    <div className="ad-loading">
      <span />
      Loading…
    </div>
  )
}

export const timeAgo = (iso) => {
  const t = new Date(iso).getTime()
  if (!t) return ''
  const s = Math.max(0, (Date.now() - t) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  if (s < 172800) return 'Yesterday'
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export const initials = (name) =>
  String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?'

const AVATAR_COLORS = ['#095AFA', '#A855F7', '#10B981', '#F59E0B', '#EC4899', '#0EA5E9']
export const colorFor = (s) => AVATAR_COLORS[[...String(s || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length]
