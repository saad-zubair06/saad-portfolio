import { useState } from 'react'
import { Btn, Card, Drawer, Empty, Grid, Icon, IconBtn, Input, Loading, Upload } from '../ui.jsx'
import { MoveBtns, useRows } from '../rows.jsx'

const THUMBS = [
  'linear-gradient(145deg,#EF4444,#F97316)',
  'linear-gradient(145deg,#095AFA,#38BDF8)',
  'linear-gradient(145deg,#A855F7,#EC4899)',
  'linear-gradient(145deg,#10B981,#22C55E)',
  'linear-gradient(145deg,#F59E0B,#F97316)',
]
const isImage = (u) => /\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(u || '')
const EMPTY = { name: '', institute: '', year: '', file_url: null, featured: false }

export default function CertificatesEdit() {
  const { rows, save, patch, remove, move } = useRows('certificates')
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)

  if (!rows) return <Loading />
  const featured = rows.filter((r) => r.featured).length

  const submit = async () => {
    if (!form.name.trim()) return
    setBusy(true)
    try {
      await save(form)
      setForm(null)
    } catch (e) {
      /* toast already shown */
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ad-page">
      <Card>
        <div className="ad-card-head" style={{ alignItems: 'center' }}>
          <div className="ad-help" style={{ fontSize: 13.5 }}>
            Star <b style={{ color: '#FBBF24' }}>2</b> certificates to show them first on the Education tile. Starred now: {featured}
          </div>
          <Btn kind="primary" icon="plus" onClick={() => setForm({ ...EMPTY })}>
            Add certificate
          </Btn>
        </div>
      </Card>

      {rows.length === 0 ? (
        <Empty>No certificates yet. Press “Add certificate” to upload your first one.</Empty>
      ) : (
        <div className="ad-cert-grid">
          {rows.map((c, i) => (
            <div key={c.id} className="ad-cert">
              <div className="ad-cert-thumb" style={{ background: THUMBS[i % THUMBS.length] }}>
                {isImage(c.file_url) ? <img src={c.file_url} alt="" /> : <Icon name="cert" size={30} stroke={1.6} />}
                <button
                  type="button"
                  className={`ad-star ${c.featured ? 'is-on' : ''}`}
                  aria-label={c.featured ? 'Remove from first' : 'Show first'}
                  title={c.featured ? 'Shown first' : 'Show first'}
                  onClick={() => patch(c.id, { featured: !c.featured })}
                >
                  ★
                </button>
                {!c.file_url && <span className="ad-cert-missing">No scan yet</span>}
              </div>
              <div className="ad-cert-body">
                <div className="ad-cert-name">{c.name}</div>
                <div className="ad-help">{[c.institute, c.year].filter(Boolean).join(' · ') || '—'}</div>
                <div className="ad-cert-tools">
                  <MoveBtns first={i === 0} last={i === rows.length - 1} onUp={() => move(c, -1)} onDown={() => move(c, 1)} />
                  <span style={{ flex: 1 }} />
                  <IconBtn icon="edit" label="Edit" onClick={() => setForm({ ...c })} />
                  <IconBtn icon="trash" label="Delete" danger onClick={() => remove(c, `“${c.name}”`)} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Drawer
        open={!!form}
        title={form?.id ? 'Edit certificate' : 'Add certificate'}
        onClose={() => setForm(null)}
        footer={
          <>
            <Btn onClick={() => setForm(null)}>Cancel</Btn>
            <Btn kind="primary" icon="save" onClick={submit} disabled={busy || !form?.name?.trim()}>
              {busy ? 'Saving…' : 'Save'}
            </Btn>
          </>
        }
      >
        {form && (
          <>
            <Input label="Certificate name" placeholder="e.g. React – The Complete Guide" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <Grid cols={2}>
              <Input label="Institute" placeholder="e.g. Coursera" value={form.institute} onChange={(v) => setForm({ ...form, institute: v })} />
              <Input label="Year" placeholder="2025" value={form.year} onChange={(v) => setForm({ ...form, year: v })} />
            </Grid>
            <Upload
              label="Certificate scan"
              value={form.file_url}
              onChange={(url) => setForm({ ...form, file_url: url })}
              folder="certificates"
              accept="image/*,application/pdf"
              hint="JPG, PNG, WebP or PDF"
            />
            <label className="ad-check">
              <input type="checkbox" checked={!!form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
              Show this one first (starred)
            </label>
          </>
        )}
      </Drawer>
    </div>
  )
}
