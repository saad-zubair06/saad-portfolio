import { useState } from 'react'
import { Btn, Card, ColorField, Field, Grid, Icon, Input, ToggleRow, Upload, useAdmin, useDraft } from '../ui.jsx'
import { DEFAULTS } from '../../lib/content.js'

const LOGO_COLORS = ['#095AFA', '#7C3AED', '#10B981', '#F59E0B', '#EF4444']

const CURTAINS = [
  ['glass', 'Glass blue', 'linear-gradient(135deg, rgba(9,90,250,0.6), rgba(13,21,37,0.8))'],
  ['clear', 'Clear glass', 'linear-gradient(135deg, rgba(255,255,255,0.25), rgba(255,255,255,0.05))'],
  ['dark', 'Dark', '#060C19'],
  ['gradient', 'Gradient', 'linear-gradient(135deg,#095AFA,#A855F7)'],
  ['image', 'Image', 'linear-gradient(135deg,#334155,#0F172A)'],
]

const SHEET = (b) => {
  const dim = Math.max(0, Math.min(90, Number(b.curtainDim ?? 45))) / 100
  switch (b.curtain) {
    case 'clear':
      return 'rgba(255,255,255,0.08)'
    case 'dark':
      return 'rgba(6,12,25,0.82)'
    case 'gradient':
      return 'linear-gradient(135deg, rgba(9,90,250,0.55), rgba(168,85,247,0.45))'
    case 'image':
      return b.curtainImage
        ? `linear-gradient(rgba(6,12,25,${dim}), rgba(6,12,25,${dim})), url("${b.curtainImage}") center / cover`
        : 'rgba(6,12,25,0.82)'
    default:
      return 'linear-gradient(160deg, rgba(47,123,255,0.28), rgba(6,12,25,0.35))'
  }
}

export default function Branding() {
  const { content } = useAdmin()
  const [draft, set] = useDraft(content, ['branding'], { branding: DEFAULTS.branding })
  const b = { ...DEFAULTS.branding, ...(draft.branding || {}) }
  const up = (patch) => set('branding', patch)
  const [playN, setPlayN] = useState(0)

  const logoBg = b.logoColor || '#095AFA'
  const logo = b.logoUrl ? <img src={b.logoUrl} alt="" /> : b.logoText || 'SZ'

  return (
    <div className="ad-page">
      <div className="ad-columns">
        <div>
          <Card title="Navbar logo" sub="The round logo at the start of the navbar.">
            <Grid cols={2}>
              <Input label="Logo text" value={b.logoText} maxLength={3} onChange={(v) => up({ logoText: v.slice(0, 3) })} help="Up to 3 letters." />
              <Field label="Logo colour">
                <div className="ad-swatches">
                  {LOGO_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`Colour ${c}`}
                      className={`ad-swatch ${logoBg.toUpperCase() === c ? 'is-on' : ''}`}
                      style={{ background: c }}
                      onClick={() => up({ logoColor: c })}
                    />
                  ))}
                  <input type="color" className="ad-swatch-pick" value={/^#[0-9a-f]{6}$/i.test(logoBg) ? logoBg : '#095AFA'} onChange={(e) => up({ logoColor: e.target.value.toUpperCase() })} title="Custom colour" />
                </div>
              </Field>
            </Grid>
            <Upload label="Or upload a logo image" value={b.logoUrl} onChange={(url) => up({ logoUrl: url })} folder="branding" hint="PNG or SVG, square, at least 128 × 128" />
          </Card>

          <Card title="Page transition" sub="The glass curtain shown when moving between sections.">
            <Field label="Background">
              <div className="ad-curtain-opts">
                {CURTAINS.map(([k, label, sw]) => (
                  <button key={k} type="button" className={`ad-curtain-opt ${b.curtain === k || (!b.curtain && k === 'glass') ? 'is-on' : ''}`} onClick={() => up({ curtain: k })}>
                    <span style={{ background: k === 'image' && b.curtainImage ? `url("${b.curtainImage}") center / cover` : sw }} />
                    {label}
                  </button>
                ))}
              </div>
            </Field>

            {b.curtain === 'image' && (
              <>
                <Upload label="Curtain image" value={b.curtainImage} onChange={(url) => up({ curtainImage: url })} folder="branding" hint="JPG, PNG or WebP · 1920 × 1080" />
                <Field label={`Darken image · ${b.curtainDim ?? 45}%`}>
                  <input type="range" min="0" max="90" value={b.curtainDim ?? 45} onChange={(e) => up({ curtainDim: Number(e.target.value) })} className="ad-range" />
                </Field>
              </>
            )}

            <Grid cols={2}>
              <Field label={`Blur · ${b.blur ?? 18}px`}>
                <input type="range" min="0" max="40" value={b.blur ?? 18} onChange={(e) => up({ blur: Number(e.target.value) })} className="ad-range" />
              </Field>
              <Input label="Label under logo" value={b.curtainLabel} onChange={(v) => up({ curtainLabel: v })} />
            </Grid>
            <ToggleRow label="Show logo on the curtain" on={b.curtainLogo !== false} onChange={(v) => up({ curtainLogo: v })} />
          </Card>

          <Card title="Colours & favicon">
            <Grid cols={2}>
              <ColorField label="Dark theme primary" value={b.darkPrimary} onChange={(v) => up({ darkPrimary: v })} />
              <ColorField label="Light theme primary" value={b.lightPrimary} onChange={(v) => up({ lightPrimary: v })} />
            </Grid>
            <Upload label="Favicon" value={b.faviconUrl} onChange={(url) => up({ faviconUrl: url })} folder="branding" hint="32 × 32 PNG · the small icon in the browser tab" />
          </Card>
        </div>

        <div>
          <Card title="Live preview" actions={<Btn small icon="play" onClick={() => setPlayN(Date.now())}>Play transition</Btn>}>
            <div className="ad-preview" style={{ '--pv-primary': b.darkPrimary || '#095AFA' }}>
              <div className="ad-preview-nav">
                <span className="ad-preview-logo" style={{ background: b.logoUrl ? 'transparent' : logoBg }}>
                  {logo}
                </span>
                <span>Home</span>
                <span>About</span>
                <span>Projects</span>
                <span>Contact</span>
              </div>
              <div className="ad-preview-name">
                Saad
                <br />
                <span>Zubair</span>
              </div>
              <div
                key={playN}
                className="ad-preview-curtain"
                style={{
                  background: SHEET(b),
                  backdropFilter: b.curtain === 'image' ? 'none' : `blur(${Math.round((b.blur ?? 18) / 2)}px)`,
                  WebkitBackdropFilter: b.curtain === 'image' ? 'none' : `blur(${Math.round((b.blur ?? 18) / 2)}px)`,
                  animation: playN ? 'adCurtain 1.6s cubic-bezier(.7,0,.3,1) both' : 'none',
                }}
              >
                <div className="ad-preview-label">
                  {b.curtainLogo !== false && (
                    <span className="ad-preview-logo" style={{ width: 52, height: 52, fontSize: 18, background: b.logoUrl ? 'transparent' : logoBg }}>
                      {logo}
                    </span>
                  )}
                  <b>About</b>
                  {b.curtainLabel && <small>{b.curtainLabel}</small>}
                </div>
              </div>
            </div>
            <div className="ad-help">
              <Icon name="eye" size={13} style={{ verticalAlign: -2, marginRight: 6 }} />
              The curtain stays visible here so you can see it. Press Play to watch it move.
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
