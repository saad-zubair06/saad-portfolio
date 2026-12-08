import { useRef, useState } from 'react'
import { Card, ChipInput, Grid, Input, TextArea, ToggleRow, useAdmin, useDraft, Icon } from '../ui.jsx'
import { uploadFile } from '../api.js'
import { DEFAULTS } from '../../lib/content.js'

const FACES = [
  ['ul', 'Up-left'],
  ['u', 'Up'],
  ['ur', 'Up-right'],
  ['l', 'Left'],
  ['c', 'Centre'],
  ['r', 'Right'],
  ['dl', 'Down-left'],
  ['d', 'Down'],
  ['dr', 'Down-right'],
]

function FaceBox({ k, label, url, onChange }) {
  const { toast } = useAdmin()
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const src = url || `/avatar/${k}.webp`

  const pick = async (file) => {
    if (!file) return
    setBusy(true)
    try {
      onChange(await uploadFile(file, 'faces'))
      toast('Face uploaded ✓')
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ad-face">
      <button type="button" className="ad-face-img" onClick={() => input.current?.click()} title={`Replace ${label}`}>
        <img src={src} alt="" />
        <span className="ad-face-over">{busy ? 'Uploading…' : <Icon name="upload" size={18} />}</span>
      </button>
      <div className="ad-face-label">
        {label}
        {url && (
          <button type="button" onClick={() => onChange(null)} title="Use the original photo">
            reset
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/png,image/webp"
        hidden
        onChange={(e) => {
          pick(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </div>
  )
}

export default function HeroEdit() {
  const { content } = useAdmin()
  const [draft, set] = useDraft(content, ['hero'], { hero: DEFAULTS.hero })
  const h = { ...DEFAULTS.hero, ...(draft.hero || {}) }
  const up = (patch) => set('hero', patch)
  const faces = h.faces || {}

  return (
    <div className="ad-page">
      <div className="ad-columns">
        <div>
          <Card title="Main text">
            <Grid cols={2}>
              <Input label="Name" value={h.name} onChange={(v) => up({ name: v })} help="The last word turns blue." />
              <Input label="Small line" value={h.smallLine} onChange={(v) => up({ smallLine: v })} />
            </Grid>
            <Grid cols={2}>
              <Input label="Typing prefix" value={h.typingPrefix} onChange={(v) => up({ typingPrefix: v })} />
              <ChipInput label="Typing words" values={h.typingWords || []} onChange={(v) => up({ typingWords: v })} placeholder="Add word + Enter" />
            </Grid>
            <TextArea label="Paragraph" rows={3} value={h.paragraph} onChange={(v) => up({ paragraph: v })} showCount />
            <div className="ad-divider" />
            <Grid cols={2}>
              <Input label="Badge text" value={h.badge} onChange={(v) => up({ badge: v })} />
              <div style={{ alignSelf: 'end', paddingBottom: 10 }}>
                <ToggleRow label="Show the badge" on={h.showBadge !== false} onChange={(v) => up({ showBadge: v })} />
              </div>
            </Grid>
          </Card>

          <Card title="Orbiting skill chips" sub="These circle around your photo in the hero. Colours come from your Skills.">
            <ChipInput label="Chips around your photo" values={h.orbit || []} onChange={(v) => up({ orbit: v })} placeholder="Add chip + Enter" />
          </Card>
        </div>

        <div>
          <Card title="Face images (follow the cursor)" sub="9 photos, one for each direction you look. Click a box to replace it.">
            <div className="ad-faces">
              {FACES.map(([k, label]) => (
                <FaceBox key={k} k={k} label={label} url={faces[k]} onChange={(url) => up({ faces: { ...faces, [k]: url } })} />
              ))}
            </div>
            <div className="ad-help">Use square PNG or WebP photos with a transparent background, all the same size and position.</div>
          </Card>
        </div>
      </div>
    </div>
  )
}
