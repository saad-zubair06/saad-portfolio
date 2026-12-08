import { useState } from 'react'
import { Btn, Card, ChipInput, ColorField, Columns, Drawer, Empty, Grid, IconBtn, Input, Loading, TextArea, Upload, useAdmin, useDraft } from '../ui.jsx'
import { MoveBtns, useRows } from '../rows.jsx'

const EMPTY = { title: '', description: '', features: [], color: '#3B82F6', color2: '#22D3EE', image_url: null }

const STEP_DEFAULTS = [
  { title: 'Discuss', text: 'A quick call or WhatsApp chat to understand your goals and budget.' },
  { title: 'Design', text: 'A Figma mockup of your site that you review and approve.' },
  { title: 'Develop', text: 'I build it, test it on every screen and share progress.' },
  { title: 'Launch', text: 'Your site goes live on your domain, with help after launch.' },
]

export default function ServicesEdit() {
  const { content, go } = useAdmin()
  const { rows, save, remove, move } = useRows('services')
  const [draft, set] = useDraft(content, ['steps'], { steps: STEP_DEFAULTS })
  const steps = Array.isArray(draft.steps) && draft.steps.length ? draft.steps : STEP_DEFAULTS
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)

  const setStep = (i, patch) => set('steps', steps.map((s, j) => (j === i ? { ...s, ...patch } : s)))

  const submit = async () => {
    if (!form.title.trim()) return
    setBusy(true)
    try {
      await save({ ...form, title: form.title.trim() })
      setForm(null)
    } catch (e) {
      /* toast shown */
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ad-page">
      <Columns>
        <div>
          <Card
            title="Service cards"
            sub="Title, text, features, colours and picture for each card. Saved straight away."
            actions={
              <Btn kind="primary" small icon="plus" onClick={() => setForm({ ...EMPTY })}>
                Add service
              </Btn>
            }
          >
            {!rows ? (
              <Loading />
            ) : rows.length === 0 ? (
              <Empty>No services yet.</Empty>
            ) : (
              rows.map((s, i) => (
                <div key={s.id} className="ad-svc">
                  <span className="ad-svc-icon" style={{ background: `linear-gradient(145deg, ${s.color}, ${s.color2})` }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <b>{s.title}</b>
                    <div className="ad-help" style={{ fontSize: 13 }}>
                      {s.description}
                    </div>
                    <div className="ad-help">{(s.features || []).join(' · ')}</div>
                  </div>
                  <span className="ad-row-tools">
                    <MoveBtns first={i === 0} last={i === rows.length - 1} onUp={() => move(s, -1)} onDown={() => move(s, 1)} />
                    <IconBtn icon="edit" label="Edit" onClick={() => setForm({ ...EMPTY, ...s })} />
                    <IconBtn icon="trash" label="Delete" danger onClick={() => remove(s, `“${s.title}”`)} />
                  </span>
                </div>
              ))
            )}
          </Card>
        </div>
        <div>
          <Card title="How we work" sub="The 4 steps under the cards. Press Save changes after editing.">
            {steps.map((s, i) => (
              <div key={i} className="ad-step">
                <div className="ad-label">
                  <span>Step {i + 1}</span>
                  {steps.length > 2 && (
                    <button type="button" className="ad-link" onClick={() => set('steps', steps.filter((_, j) => j !== i))}>
                      remove
                    </button>
                  )}
                </div>
                <input className="ad-input" value={s.title} onChange={(e) => setStep(i, { title: e.target.value })} placeholder="Step title" />
                <textarea className="ad-input ad-textarea" rows={2} value={s.text} onChange={(e) => setStep(i, { text: e.target.value })} placeholder="One line about this step" />
              </div>
            ))}
            {steps.length < 6 && (
              <Btn small icon="plus" onClick={() => set('steps', [...steps, { title: '', text: '' }])}>
                Add step
              </Btn>
            )}
          </Card>
          <Card title="“Have an idea?” banner">
            <div className="ad-help" style={{ fontSize: 13 }}>
              The banner title, text and button are in Page text → Services.
            </div>
            <div>
              <Btn small onClick={() => go('text')}>
                Open Page text
              </Btn>
            </div>
          </Card>
        </div>
      </Columns>

      <Drawer
        open={!!form}
        title={form?.id ? 'Edit service' : 'Add service'}
        onClose={() => setForm(null)}
        footer={
          <>
            <Btn onClick={() => setForm(null)}>Cancel</Btn>
            <Btn kind="primary" icon="save" onClick={submit} disabled={busy || !form?.title?.trim()}>
              {busy ? 'Saving…' : 'Save'}
            </Btn>
          </>
        }
      >
        {form && (
          <>
            <Input label="Title" placeholder="e.g. Landing pages" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
            <TextArea label="Short text" rows={2} value={form.description} onChange={(v) => setForm({ ...form, description: v })} showCount />
            <ChipInput label="Features (4 work best)" values={form.features || []} onChange={(v) => setForm({ ...form, features: v })} placeholder="Add feature + Enter" />
            <Grid cols={2}>
              <ColorField label="Colour 1" value={form.color} onChange={(v) => setForm({ ...form, color: v })} />
              <ColorField label="Colour 2" value={form.color2} onChange={(v) => setForm({ ...form, color2: v })} />
            </Grid>
            <Upload
              label="Card picture (optional)"
              value={form.image_url}
              onChange={(url) => setForm({ ...form, image_url: url })}
              folder="services"
              hint="640 × 340 · without one, a built-in picture is used"
            />
          </>
        )}
      </Drawer>
    </div>
  )
}
