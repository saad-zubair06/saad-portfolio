import './Curtain.css'

// Page-transition curtain. phase: 'out' (covering) | 'in' (revealing)
export default function Curtain({ phase, label, branding = {} }) {
  if (!phase) return null

  const kind = branding.curtain === 'image' && branding.curtainImage ? 'image' : branding.curtain || 'glass'
  const dim = Math.max(0, Math.min(100, Number(branding.curtainDim ?? 45))) / 100
  const blur = Number(branding.blur ?? 18)
  const glassBlur = { backdropFilter: `blur(${blur}px) saturate(160%)`, WebkitBackdropFilter: `blur(${blur}px) saturate(160%)` }

  // Background styles picked in Admin → Branding
  const SHEETS = {
    glass: { background: 'var(--trans-bg)', ...glassBlur },
    clear: { background: 'rgba(255,255,255,0.08)', ...glassBlur },
    dark: { background: 'rgba(6,12,25,0.82)', ...glassBlur },
    gradient: { background: 'linear-gradient(135deg, rgba(9,90,250,0.55), rgba(168,85,247,0.45))', ...glassBlur },
    image: {
      backgroundImage: `linear-gradient(rgba(6,12,25,${dim}), rgba(6,12,25,${dim})), url("${branding.curtainImage}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    },
  }
  const sheetStyle = SHEETS[kind] || SHEETS.glass
  const ink = kind === 'glass' ? 'var(--trans-ink)' : '#FFFFFF'

  return (
    <div className="curtain" aria-hidden="true">
      <div
        className="curtain-sheet"
        style={{
          ...sheetStyle,
          animation:
            phase === 'out'
              ? 'wipeIn .38s cubic-bezier(.7,0,.3,1) forwards'
              : 'wipeOut .42s cubic-bezier(.7,0,.3,1) forwards',
        }}
      />
      <div
        className="curtain-label"
        style={{
          animation:
            phase === 'out'
              ? 'labelIn .28s .08s cubic-bezier(.2,.8,.2,1) both'
              : 'labelOut .25s cubic-bezier(.7,0,.3,1) forwards',
        }}
      >
        {branding.curtainLogo !== false && (
          <span className="curtain-logo" style={branding.logoColor ? { background: branding.logoColor } : undefined}>
            {branding.logoUrl ? <img src={branding.logoUrl} alt="" /> : branding.logoText || 'SZ'}
          </span>
        )}
        <span className="curtain-title" style={{ color: ink }}>
          {label}
        </span>
        {branding.curtainLabel && (
          <span className="curtain-sub mono" style={{ color: ink }}>
            {branding.curtainLabel}
          </span>
        )}
      </div>
    </div>
  )
}
