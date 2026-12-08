import { useState } from 'react'
import { Btn, Card, ColorField, Drawer, Empty, Grid, IconBtn, Input, Loading, Select } from '../ui.jsx'
import { MoveBtns, useRows } from '../rows.jsx'

const CATS = ['Frontend', 'Backend', 'Database', 'Design', 'Tools']
const EMPTY = { name: '', category: 'Frontend', description: '', color: '#095AFA', ink: '#FFFFFF', glyph: '' }

function Key({ s, big }) {
  return (
    <span className={`ad-key ${big ? 'is-big' : ''}`}>
      <span style={{ background: s.color, color: s.ink }}>{s.glyph || String(s.name || '?').slice(0, 2)}</span>
      {big && <b>{s.name || 'Skill'}</b>}
    </span>
  )
}

export default function SkillsEdit() {
  const { rows, save, remove, move } = useRows('skills')
  const [cat, setCat] = useState('All')
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)

  if (!rows) return <Loading />
  const list = cat === 'All' ? rows : rows.filter((r) => r.category === cat)

  const submit = async () => {
    if (!form.name.trim()) return
    setBusy(true)
    try {
      await save({ ...form, name: form.name.trim(), glyph: form.glyph.trim().slice(0, 3) })
      setForm(null)
    } catch (e) {
      /* toast shown */
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ad-page">
      <Card>
        <div className="ad-card-head" style={{ alignItems: 'center' }}>
          <div className="ad-tabs">
            {['All', ...CATS].map((c) => (
              <button key={c} type="button" className={cat === c ? 'is-on' : ''} onClick={() => setCat(c)}>
                {c}
                <span>{c === 'All' ? rows.length : rows.filter((r) => r.category === c).length}</span>
              </button>
            ))}
          </div>
          <Btn kind="primary" icon="plus" onClick={() => setForm({ ...EMPTY, category: cat === 'All' ? 'Frontend' : cat })}>
            Add skill
          </Btn>
        </div>
      </Card>

      <Card>
        <div className="ad-table">
          <div className="ad-tr ad-th ad-skill-row">
            <span>KEY</span>
            <span>NAME</span>
            <span className="ad-hide-sm">CATEGORY</span>
            <span className="ad-hide-sm">ONE-LINE DETAIL</span>
            <span style={{ textAlign: 'right' }}>ACTIONS</span>
          </div>
          {list.length === 0 && <Empty>No skills in this category.</Empty>}
          {list.map((s, i) => (
            <div key={s.id} className="ad-tr ad-skill-row">
              <Key s={s} />
              <b>{s.name}</b>
              <span className="ad-hide-sm">
                <span className="ad-pill">{s.category}</span>
              </span>
              <span className="ad-hide-sm ad-help" style={{ fontSize: 13 }}>
                {s.description}
              </span>
              <span className="ad-row-tools">
                {cat === 'All' && <MoveBtns first={i === 0} last={i === list.length - 1} onUp={() => move(s, -1)} onDown={() => move(s, 1)} />}
                <IconBtn icon="edit" label="Edit" onClick={() => setForm({ ...EMPTY, ...s })} />
                <IconBtn icon="trash" label="Delete" danger onClick={() => remove(s, `“${s.name}”`)} />
              </span>
            </div>
          ))}
        </div>
        <div className="ad-help">The order here is the order of keys on the 3D keyboard{cat !== 'All' ? ' (switch to “All” to re-order)' : ''}.</div>
      </Card>

      <Drawer
        open={!!form}
        title={form?.id ? 'Edit skill' : 'Add skill'}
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
            <div className="ad-key-preview">
              <Key s={form} big />
            </div>
            <Grid cols={2}>
              <Input label="Name" placeholder="e.g. Tailwind CSS" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
              <Select label="Category" value={form.category} onChange={(v) => setForm({ ...form, category: v })} options={CATS} />
            </Grid>
            <Input label="One-line detail" placeholder="Shown when the key is pressed" value={form.description} onChange={(v) => setForm({ ...form, description: v })} showCount />
            <Input label="Key letters (1–3)" placeholder="e.g. Tw" value={form.glyph} maxLength={3} onChange={(v) => setForm({ ...form, glyph: v })} help="Typing the first letter of the name on the site selects this key." />
            <Grid cols={2}>
              <ColorField label="Key colour" value={form.color} onChange={(v) => setForm({ ...form, color: v })} />
              <ColorField label="Letter colour" value={form.ink} onChange={(v) => setForm({ ...form, ink: v })} />
            </Grid>
          </>
        )}
      </Drawer>
    </div>
  )
}
