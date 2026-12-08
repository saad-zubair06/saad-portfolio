import { Btn, Card, ChipInput, Columns, Grid, Input, TextArea, ToggleRow, useAdmin, useDraft } from '../ui.jsx'
import { ImageList } from '../rows.jsx'
import { insertRow, listRows } from '../api.js'

const FYP_DEFAULTS = { name: '', supervisor: '', description: '', details: '', tech: [], url: '', github: '', images: [], show: true }

export default function FypEdit() {
  const { content, toast } = useAdmin()
  const [draft, set] = useDraft(content, ['fyp'], { fyp: FYP_DEFAULTS })
  const f = { ...FYP_DEFAULTS, ...(draft.fyp || {}) }
  const up = (patch) => set('fyp', patch)

  const addToProjects = async () => {
    if (!f.name.trim()) return toast('Write the project name first.', 'error')
    try {
      const list = await listRows('projects')
      if (list.find((p) => p.name.trim().toLowerCase() === f.name.trim().toLowerCase())) {
        return toast('A project with this name is already in Projects.', 'error')
      }
      await insertRow('projects', {
        name: f.name.trim(),
        tag: 'FINAL YEAR PROJECT',
        description: f.description || f.details || '',
        tech: f.tech || [],
        live_url: f.url || null,
        github_url: f.github || null,
        images: f.images || [],
        accent: '#A855F7',
        visible: true,
        sort: Math.max(0, ...list.map((p) => p.sort || 0)) + 1,
      })
      toast('Added to Projects ✓')
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  return (
    <div className="ad-page">
      <Columns>
        <div>
          <Card title="Project details" sub="Shown on the purple Final Year Project tile in Education.">
            <Grid cols={2}>
              <Input label="Project name" placeholder="e.g. CityPulse AI" value={f.name} onChange={(v) => up({ name: v })} />
              <Input label="Supervisor (optional)" placeholder="Dr. …" value={f.supervisor} onChange={(v) => up({ supervisor: v })} />
            </Grid>
            <Input label="One line" placeholder="What it does and who it helps" value={f.description} onChange={(v) => up({ description: v })} showCount />
            <TextArea label="Full description (optional)" rows={4} value={f.details} onChange={(v) => up({ details: v })} help="Used when you add it to Projects." />
            <ChipInput label="Built with" values={f.tech || []} onChange={(v) => up({ tech: v })} placeholder="Add tech + Enter" />
          </Card>
          <Card title="Links">
            <Grid cols={2}>
              <Input label="Live demo" placeholder="https://" value={f.url} onChange={(v) => up({ url: v })} />
              <Input label="GitHub" placeholder="https://github.com/…" value={f.github} onChange={(v) => up({ github: v })} />
            </Grid>
          </Card>
        </div>
        <div>
          <Card title="Screenshots">
            <ImageList label="Images" values={f.images || []} onChange={(v) => up({ images: v })} folder="fyp" max={6} hint="1600 × 1000 · the first one appears on the tile" />
          </Card>
          <Card title="Display">
            <ToggleRow label="Show on the Education tile" help="Needs a project name." on={f.show !== false} onChange={(v) => up({ show: v })} />
            <div className="ad-divider" />
            <div className="ad-toggle-row">
              <div>
                <div>Also add it to Projects</div>
                <div className="ad-help">Creates a project card with the “FINAL YEAR PROJECT” tag. Save first.</div>
              </div>
              <Btn onClick={addToProjects}>Add to Projects</Btn>
            </div>
          </Card>
        </div>
      </Columns>
    </div>
  )
}
