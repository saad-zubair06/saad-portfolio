import { useEffect, useRef, useState } from 'react'
import { Card, ChipInput, Columns, Grid, Input, Loading, ToggleRow, Upload, useAdmin } from '../ui.jsx'
import { insertRow, listRows, updateRow } from '../api.js'

const LEVELS = [
  ['degree', "Bachelor's degree", 'e.g. BS Software Engineering'],
  ['intermediate', 'Intermediate', 'e.g. ICS / FSc Pre-Engineering'],
  ['matric', 'Matric', 'e.g. Science'],
]

const OPT_DEFAULTS = { showStatus: true, showGrade: true }

export default function EducationEdit() {
  const { content, setDirty, registerSave, saveContentKeys, toast } = useAdmin()
  const [rows, setRows] = useState(null)
  const [courses, setCourses] = useState(Array.isArray(content.courses) ? content.courses : [])
  const [opts, setOpts] = useState({ ...OPT_DEFAULTS, ...(content.eduOptions || {}) })
  const changed = useRef({ rows: new Set(), courses: false, opts: false })

  useEffect(() => {
    listRows('education')
      .then(async (list) => {
        // Make sure all three levels exist
        const missing = LEVELS.filter(([lvl]) => !list.find((r) => r.level === lvl))
        for (const [lvl] of missing) {
          try {
            list.push(await insertRow('education', { level: lvl, sort: LEVELS.findIndex((l) => l[0] === lvl) + 1 }))
          } catch (e) {
            /* ignore */
          }
        }
        setRows(list)
      })
      .catch((e) => {
        toast(e.message, 'error')
        setRows([])
      })
  }, [toast])

  // Header "Save changes" saves rows + courses + options
  useEffect(() => {
    registerSave(async () => {
      const c = changed.current
      for (const id of c.rows) {
        const r = rows.find((x) => x.id === id)
        if (r) {
          const { id: _id, ...data } = r
          await updateRow('education', id, data)
        }
      }
      const entries = {}
      if (c.courses) entries.courses = courses
      if (c.opts) entries.eduOptions = opts
      if (Object.keys(entries).length) await saveContentKeys(entries)
      changed.current = { rows: new Set(), courses: false, opts: false }
    })
    return () => registerSave(null)
  }, [rows, courses, opts, registerSave, saveContentKeys])

  const setRow = (id, patch) => {
    changed.current.rows.add(id)
    setDirty(true)
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }

  if (!rows) return <Loading />

  const byLevel = (lvl) => rows.find((r) => r.level === lvl)

  return (
    <div className="ad-page">
      <Columns>
        <div>
          {LEVELS.map(([lvl, title, ph]) => {
            const r = byLevel(lvl)
            if (!r) return null
            return (
              <Card key={lvl} title={title} sub={lvl === 'degree' ? 'The big card in Education.' : 'Leave the title empty to hide this card.'}>
                <Grid cols={2}>
                  <Input label={lvl === 'degree' ? 'Degree' : 'Title'} placeholder={ph} value={r.title} onChange={(v) => setRow(r.id, { title: v })} />
                  <Input label={lvl === 'degree' ? 'University' : lvl === 'intermediate' ? 'College' : 'School'} value={r.institute} onChange={(v) => setRow(r.id, { institute: v })} />
                  <Input label="City" placeholder="e.g. Islamabad, Pakistan" value={r.city} onChange={(v) => setRow(r.id, { city: v })} />
                  <Input label="Years" placeholder={lvl === 'degree' ? '2022 – 2026' : '2022'} value={r.years} onChange={(v) => setRow(r.id, { years: v })} />
                  <Input label={lvl === 'degree' ? 'CGPA' : 'Marks / grade'} placeholder={lvl === 'degree' ? 'CGPA 3.50' : 'e.g. 920 / 1100 · A+'} value={r.grade} onChange={(v) => setRow(r.id, { grade: v })} />
                  {lvl === 'degree' && <Input label="Status badge" placeholder="Graduated" value={r.status} onChange={(v) => setRow(r.id, { status: v })} />}
                </Grid>
                <Upload
                  label={lvl === 'degree' ? 'Degree scan' : 'Certificate scan'}
                  value={r.certificate_url}
                  onChange={(url) => setRow(r.id, { certificate_url: url })}
                  folder="education"
                  accept="image/*,application/pdf"
                  hint="JPG, PNG or PDF · opens with the “View” button"
                />
              </Card>
            )
          })}
        </div>
        <div>
          <Card title="Key courses" sub="Shown in the courses tile.">
            <ChipInput
              label="Courses"
              values={courses}
              onChange={(v) => {
                changed.current.courses = true
                setDirty(true)
                setCourses(v)
              }}
              placeholder="Add course + Enter"
            />
          </Card>
          <Card title="Degree card">
            <ToggleRow
              label="Show the status badge (e.g. Graduated)"
              on={opts.showStatus !== false}
              onChange={(v) => {
                changed.current.opts = true
                setDirty(true)
                setOpts((o) => ({ ...o, showStatus: v }))
              }}
            />
            <div className="ad-divider" />
            <ToggleRow
              label="Show CGPA / marks on the site"
              on={opts.showGrade !== false}
              onChange={(v) => {
                changed.current.opts = true
                setDirty(true)
                setOpts((o) => ({ ...o, showGrade: v }))
              }}
            />
          </Card>
        </div>
      </Columns>
    </div>
  )
}
