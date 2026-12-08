import { useState } from 'react'
import { Btn, Card, ChipInput, ColorField, Drawer, Empty, Grid, Icon, IconBtn, Input, Loading, Select, TextArea, Toggle, ToggleRow } from '../ui.jsx'
import { ImageList, MoveBtns, useRows } from '../rows.jsx'

const TAGS = ['CLIENT PROJECT', 'PERSONAL PROJECT', 'FINAL YEAR PROJECT', 'IN PROGRESS']
const EMPTY = { name: '', tag: 'PERSONAL PROJECT', description: '', tech: [], live_url: '', github_url: '', accent: '#095AFA', images: [], visible: true }

const host = (u) => {
  try {
    return new URL(u).host
  } catch (e) {
    return u || ''
  }
}

export default function ProjectsEdit() {
  const { rows, save, patch, remove, move } = useRows('projects')
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)

  if (!rows) return <Loading />
  const query = q.trim().toLowerCase()
  const list = query ? rows.filter((p) => [p.name, p.tag, ...(p.tech || [])].some((x) => String(x || '').toLowerCase().includes(query))) : rows

  const submit = async () => {
    if (!form.name.trim()) return
    const live = form.live_url?.trim()
    setBusy(true)
    try {
      await save({
        ...form,
        name: form.name.trim(),
        live_url: live ? (/^https?:\/\//.test(live) ? live : `https://${live}`) : null,
        github_url: form.github_url?.trim() || null,
      })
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
          <div className="ad-search">
            <Icon name="search" size={16} />
            <input placeholder="Search projects…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Btn kind="primary" icon="plus" onClick={() => setForm({ ...EMPTY })}>
            Add project
          </Btn>
        </div>
      </Card>

      <Card>
        <div className="ad-table">
          <div className="ad-tr ad-th ad-project-row">
            <span>PROJECT</span>
            <span className="ad-hide-sm">TAG</span>
            <span className="ad-hide-sm">TECH</span>
            <span>VISIBLE</span>
            <span style={{ textAlign: 'right' }}>ACTIONS</span>
          </div>
          {list.length === 0 && <Empty>{rows.length ? 'Nothing matches.' : 'No projects yet.'}</Empty>}
          {list.map((p, i) => (
            <div key={p.id} className="ad-tr ad-project-row" style={{ opacity: p.visible ? 1 : 0.55 }}>
              <div className="ad-proj">
                <span className="ad-proj-thumb" style={{ background: p.images?.[0] ? `url("${p.images[0]}") top / cover` : `linear-gradient(135deg, ${p.accent || '#095AFA'}, #0B1222)` }} />
                <div style={{ minWidth: 0 }}>
                  <b>{p.name}</b>
                  <div className="ad-help">{p.live_url ? host(p.live_url) : 'No live demo yet'}</div>
                </div>
              </div>
              <span className="ad-hide-sm">
                <span className="ad-pill" style={{ background: `${p.accent || '#095AFA'}2e`, color: '#dbe6ff' }}>
                  {p.tag}
                </span>
              </span>
              <span className="ad-hide-sm ad-help" style={{ fontSize: 12.5 }}>
                {(p.tech || []).join(' · ')}
              </span>
              <span>
                <Toggle on={p.visible} onChange={(v) => patch(p.id, { visible: v })} label="Show on website" />
              </span>
              <span className="ad-row-tools">
                {!query && <MoveBtns first={i === 0} last={i === list.length - 1} onUp={() => move(p, -1)} onDown={() => move(p, 1)} />}
                <IconBtn icon="edit" label="Edit" onClick={() => setForm({ ...EMPTY, ...p, live_url: p.live_url || '', github_url: p.github_url || '' })} />
                <IconBtn icon="trash" label="Delete" danger onClick={() => remove(p, `“${p.name}”`)} />
              </span>
            </div>
          ))}
        </div>
        <div className="ad-help">Use the arrows to change the order on your site. Hidden projects stay here but visitors don’t see them.</div>
      </Card>

      <Drawer
        open={!!form}
        title={form?.id ? 'Edit project' : 'Add project'}
        onClose={() => setForm(null)}
        footer={
          <>
            <Btn onClick={() => setForm(null)}>Cancel</Btn>
            <Btn kind="primary" icon="save" onClick={submit} disabled={busy || !form?.name?.trim()}>
              {busy ? 'Saving…' : 'Save project'}
            </Btn>
          </>
        }
      >
        {form && (
          <>
            <Input label="Project name" placeholder="e.g. Restaurant website" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <Grid cols={2}>
              <Select label="Tag" value={form.tag} onChange={(v) => setForm({ ...form, tag: v })} options={TAGS.includes(form.tag) ? TAGS : [form.tag, ...TAGS]} />
              <ColorField label="Accent colour" value={form.accent} onChange={(v) => setForm({ ...form, accent: v })} />
            </Grid>
            <TextArea label="Short description" rows={3} placeholder="One or two lines about what it does and who it helps." value={form.description} onChange={(v) => setForm({ ...form, description: v })} showCount />
            <ChipInput label="Built with" values={form.tech || []} onChange={(v) => setForm({ ...form, tech: v })} placeholder="Add tech + Enter" />
            <Grid cols={2}>
              <Input label="Live demo URL" placeholder="https://" value={form.live_url} onChange={(v) => setForm({ ...form, live_url: v })} />
              <Input label="GitHub URL (optional)" placeholder="https://github.com/…" value={form.github_url} onChange={(v) => setForm({ ...form, github_url: v })} />
            </Grid>
            <ImageList
              label="Screenshots"
              values={form.images || []}
              onChange={(v) => setForm({ ...form, images: v })}
              folder="projects"
              max={6}
              hint="1600 × 1000 JPG, PNG or WebP · the first one is the cover"
            />
            <ToggleRow label="Show on website" on={form.visible !== false} onChange={(v) => setForm({ ...form, visible: v })} />
          </>
        )}
      </Drawer>
    </div>
  )
}
