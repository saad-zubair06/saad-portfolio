import { supabase } from '../lib/supabase.js'

const BUCKET = 'media'

// ---------- Site content (key → JSON value) ----------
export async function loadContent() {
  const { data, error } = await supabase.from('site_content').select('key, value')
  if (error) throw error
  const out = {}
  for (const row of data || []) out[row.key] = row.value
  return out
}

export async function saveContent(entries) {
  // entries: { key: value, ... }
  const rows = Object.entries(entries).map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() }))
  if (!rows.length) return
  const { error } = await supabase.from('site_content').upsert(rows, { onConflict: 'key' })
  if (error) throw error
}

// ---------- Tables ----------
export async function listRows(table, order = 'sort', ascending = true) {
  const { data, error } = await supabase.from(table).select('*').order(order, { ascending })
  if (error) throw error
  return data || []
}

export async function insertRow(table, row) {
  const { data, error } = await supabase.from(table).insert(row).select().single()
  if (error) throw error
  return data
}

export async function updateRow(table, id, patch) {
  const { data, error } = await supabase.from(table).update(patch).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteRow(table, id) {
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) throw error
}

export async function countRows(table, filter) {
  let q = supabase.from(table).select('id', { count: 'exact', head: true })
  if (filter) q = filter(q)
  const { count, error } = await q
  if (error) throw error
  return count || 0
}

// ---------- File uploads (Supabase Storage, public "media" bucket) ----------
const safeName = (name) =>
  String(name || 'file')
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(-60)

export async function uploadFile(file, folder = 'misc') {
  if (!file) throw new Error('No file selected')
  if (file.size > 25 * 1024 * 1024) throw new Error('File is larger than 25 MB')
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safeName(file.name)}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: '31536000',
    upsert: false,
    contentType: file.type || undefined,
  })
  if (error) throw error
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return data.publicUrl
}

// Removes a file we uploaded earlier (ignores links that are not in our bucket)
export async function removeFile(url) {
  if (!url) return
  const marker = `/storage/v1/object/public/${BUCKET}/`
  const i = String(url).indexOf(marker)
  if (i < 0) return
  const path = decodeURIComponent(String(url).slice(i + marker.length).split('?')[0])
  await supabase.storage.from(BUCKET).remove([path])
}

export const fileNameOf = (url) => {
  if (!url) return ''
  const last = decodeURIComponent(String(url).split('?')[0].split('/').pop() || '')
  return last.replace(/^\d+-[a-z0-9]{5}-/, '')
}
