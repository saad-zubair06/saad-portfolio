import { useRef, useState } from 'react'
import { Btn, Card, Field, Grid, IconBtn, Input, TextArea, ToggleRow, Upload, useAdmin, useDraft } from '../ui.jsx'
import { DEFAULTS } from '../../lib/content.js'
import { DEFAULT_AUDIO, DEFAULT_CAPTIONS, DEFAULT_CARDS, DEFAULT_PHOTO } from '../../components/About.jsx'

const INTRO_DEFAULTS = { mode: 'audio', fileUrl: null, captions: [] }

const fmt = (t) => {
  const s = Math.max(0, Math.round(t || 0))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const capsOf = (intro) => {
  const list = Array.isArray(intro.captions) ? intro.captions : []
  if (list.length) return list.map((c) => (Array.isArray(c) ? { t: c[0], text: c[1] } : { t: c.t ?? 0, text: c.text ?? '' }))
  // No custom file yet → start from the captions of the built-in intro
  return intro.fileUrl ? [] : DEFAULT_CAPTIONS.map(([t, text]) => ({ t, text }))
}

export default function AboutEdit() {
  const { content } = useAdmin()
  const [draft, set] = useDraft(content, ['about', 'intro'], { about: DEFAULTS.about, intro: INTRO_DEFAULTS })
  const a = { ...DEFAULTS.about, ...(draft.about || {}) }
  const intro = { ...INTRO_DEFAULTS, ...(draft.intro || {}) }
  const upA = (patch) => set('about', patch)
  const upI = (patch) => set('intro', patch)

  const cards = DEFAULT_CARDS.map((c, i) => {
    const x = Array.isArray(a.cards) ? a.cards[i] : null
    return { title: x?.title ?? c[0], desc: x?.desc ?? c[1], color: c[3] }
  })
  const setCard = (i, patch) => {
    const next = cards.map((c, j) => ({ title: c.title, desc: c.desc, ...(j === i ? patch : {}) }))
    upA({ cards: next })
  }

  const caps = capsOf(intro)
  const setCaps = (list) => upI({ captions: list.map((c) => ({ t: Number(c.t) || 0, text: c.text })) })

  const player = useRef(null)
  const [time, setTime] = useState(0)
  const src = intro.fileUrl || DEFAULT_AUDIO
  const isVideo = intro.mode === 'video'

  return (
    <div className="ad-page">
      <div className="ad-columns">
        <div>
          <Card title="About text">
            <Input label="Heading" value={a.heading} onChange={(v) => upA({ heading: v })} help="Wrap words in *stars* to make them blue." showCount />
            <TextArea label="Paragraph" rows={4} value={a.paragraph} onChange={(v) => upA({ paragraph: v })} help="Wrap words in **double stars** to make them bold." showCount />
          </Card>

          <Card title="Highlight cards" sub="The 4 coloured cards next to your intro.">
            {cards.map((c, i) => (
              <div key={i} className="ad-card-row">
                <span className="ad-card-row-dot" style={{ background: c.color }} />
                <Grid cols={2} gap={10}>
                  <Input label={`Card ${i + 1} title`} value={c.title} onChange={(v) => setCard(i, { title: v })} />
                  <Input label="Text" value={c.desc} onChange={(v) => setCard(i, { desc: v })} />
                </Grid>
              </div>
            ))}
          </Card>

          <Card title="Photo & resume">
            <Upload label="About photo (audio mode)" value={a.photoUrl} onChange={(url) => upA({ photoUrl: url })} folder="about" hint={`PNG with transparent background · now using ${DEFAULT_PHOTO}`} />
            <Upload
              label="Resume (PDF)"
              value={a.resumeUrl}
              onChange={(url) => upA({ resumeUrl: url })}
              folder="resume"
              accept="application/pdf"
              preview="file"
              hint="Used by the “Download resume” button"
            />
            <ToggleRow label="Show “Download resume” button" help="The button only appears when a PDF is uploaded." on={a.showResume !== false} onChange={(v) => upA({ showResume: v })} />
          </Card>
        </div>

        <div>
          <Card title="Speaking intro" sub="Audio now, or your lip-sync AI video later.">
            <div className="ad-seg">
              {[
                ['audio', 'Audio + photo'],
                ['video', 'Video'],
              ].map(([k, l]) => (
                <button key={k} type="button" className={intro.mode === k ? 'is-on' : ''} onClick={() => upI({ mode: k })}>
                  {l}
                </button>
              ))}
            </div>

            <Upload
              label={isVideo ? 'Intro video (MP4)' : 'Intro audio'}
              value={intro.fileUrl}
              onChange={(url) => upI({ fileUrl: url })}
              folder="intro"
              accept={isVideo ? 'video/mp4,video/webm' : 'audio/*'}
              preview="file"
              hint={isVideo ? 'MP4 · up to 25 MB' : 'MP3 or M4A · the built-in intro is used until you upload one'}
            />

            {isVideo && !intro.fileUrl && <div className="ad-help">Upload a video to use video mode. Until then the site keeps using the audio intro.</div>}

            <Field label={`Preview · ${fmt(time)}`}>
              {isVideo && intro.fileUrl ? (
                <video ref={player} src={src} controls className="ad-player-video" onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} />
              ) : (
                <audio ref={player} src={src} controls className="ad-player" onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} />
              )}
            </Field>

            <div className="ad-card-head" style={{ alignItems: 'center' }}>
              <span className="ad-label" style={{ flex: 1 }}>
                Captions (seconds → text)
              </span>
              <Btn
                small
                icon="plus"
                onClick={() => setCaps([...caps, { t: Math.round((player.current?.currentTime || 0) * 10) / 10, text: '' }].sort((x, y) => x.t - y.t))}
              >
                Add line at {fmt(time)}
              </Btn>
            </div>
            <div className="ad-caps">
              {caps.length === 0 && <div className="ad-help">No captions. Play the file and press “Add line” where each sentence starts.</div>}
              {caps.map((c, i) => (
                <div key={i} className="ad-cap">
                  <input
                    className="ad-input"
                    type="number"
                    step="0.1"
                    min="0"
                    value={c.t}
                    onChange={(e) => setCaps(caps.map((x, j) => (j === i ? { ...x, t: e.target.value } : x)))}
                    title="Starts at (seconds)"
                  />
                  <textarea className="ad-input ad-textarea" rows={3} value={c.text} onChange={(e) => setCaps(caps.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
                  <IconBtn icon="trash" label="Delete line" danger onClick={() => setCaps(caps.filter((_, j) => j !== i))} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
