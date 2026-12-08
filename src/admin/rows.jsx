import { useCallback, useEffect, useRef, useState } from 'react'
import { deleteRow, insertRow, listRows, updateRow, uploadFile } from './api.js'
import { Field, Icon, IconBtn, useAdmin } from './ui.jsx'

// Rows of one Supabase table: load, add/edit, delete and re-order (saved straight away)
export function useRows(table, order = 'sort') {
  const { toast } = useAdmin()
  const [rows, setRows] = useState(null)

  const reload = useCallback(async () => {
    try {
      setRows(await listRows(table, order))
    } catch (e) {
      toast(e.message, 'error')
      setRows([])
    }
  }, [table, order, toast])

  useEffect(() => {
    reload()
  }, [reload])

  const save = async (row) => {
    const { id, created_at, ...data } = row
    try {
      if (id) {
        const updated = await updateRow(table, id, data)
        setRows((r) => r.map((x) => (x.id === id ? updated : x)))
        toast('Saved ✓')
        return updated
      }
      const maxSort = Math.max(0, ...(rows || []).map((x) => x.sort || 0))
      const created = await insertRow(table, { ...data, sort: data.sort ?? maxSort + 1 })
      setRows((r) => [...(r || []), created])
      toast('Added ✓')
      return created
    } catch (e) {
      toast(e.message, 'error')
      throw e
    }
  }

  const patch = async (id, data) => {
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...data } : x)))
    try {
      await updateRow(table, id, data)
    } catch (e) {
      toast(e.message, 'error')
      reload()
    }
  }

  const remove = async (row, what = 'this item') => {
    if (!window.confirm(`Delete ${what}? This cannot be undone.`)) return false
    try {
      await deleteRow(table, row.id)
      setRows((r) => r.filter((x) => x.id !== row.id))
      toast('Deleted')
      return true
    } catch (e) {
      toast(e.message, 'error')
      return false
    }
  }

  // Move a row up (-1) or down (1); every row gets a fresh sort number
  const move = async (row, dir, list = rows) => {
    const i = list.findIndex((x) => x.id === row.id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= list.length) return
    const order = [...list]
    ;[order[i], order[j]] = [order[j], order[i]]
    const changed = order.map((x, k) => ({ ...x, sort: k + 1 })).filter((x, k) => list.find((y) => y.id === x.id)?.sort !== k + 1)
    const newSort = Object.fromEntries(order.map((x, k) => [x.id, k + 1]))
    setRows((r) => r.map((x) => (newSort[x.id] ? { ...x, sort: newSort[x.id] } : x)).sort((p, q) => (p.sort ?? 0) - (q.sort ?? 0)))
    try {
      await Promise.all(changed.map((x) => updateRow(table, x.id, { sort: x.sort })))
    } catch (e) {
      toast(e.message, 'error')
      reload()
    }
  }

  return { rows, setRows, reload, save, patch, remove, move }
}

// Up / down buttons
export function MoveBtns({ onUp, onDown, first, last }) {
  return (
    <>
      <IconBtn icon="up" label="Move up" onClick={onUp} disabled={first} />
      <IconBtn icon="down" label="Move down" onClick={onDown} disabled={last} />
    </>
  )
}

// Several images (screenshots): upload, re-order, remove. First one is the cover.
export function ImageList({ label, values = [], onChange, folder = 'images', max = 6, hint }) {
  const { toast } = useAdmin()
  const input = useRef(null)
  const [busy, setBusy] = useState(0)

  const add = async (files) => {
    const list = [...files].slice(0, Math.max(0, max - values.length))
    if (!list.length) return toast(`Up to ${max} images`, 'error')
    setBusy(list.length)
    const urls = []
    for (const f of list) {
      try {
        urls.push(await uploadFile(f, folder))
      } catch (e) {
        toast(e.message, 'error')
      }
      setBusy((b) => b - 1)
    }
    onChange([...values, ...urls])
  }

  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= values.length) return
    const next = [...values]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }

  return (
    <Field label={`${label} (${values.length}/${max})`}>
      <div className="ad-shots">
        {values.map((url, i) => (
          <div key={url} className="ad-shot">
            <img src={url} alt="" />
            {i === 0 && <span className="ad-shot-cover">Cover</span>}
            <div className="ad-shot-tools">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move left">
                ‹
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === values.length - 1} aria-label="Move right">
                ›
              </button>
              <button type="button" onClick={() => onChange(values.filter((_, k) => k !== i))} aria-label="Remove">
                ✕
              </button>
            </div>
          </div>
        ))}
        {values.length < max && (
          <button
            type="button"
            className="ad-shot ad-shot-add"
            onClick={() => input.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              add(e.dataTransfer.files || [])
            }}
          >
            <Icon name={busy ? 'upload' : 'plus'} size={20} />
            <span>{busy ? `Uploading ${busy}…` : 'Add images'}</span>
          </button>
        )}
      </div>
      {hint && <span className="ad-help">{hint}</span>}
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          add(e.target.files || [])
          e.target.value = ''
        }}
      />
    </Field>
  )
}
