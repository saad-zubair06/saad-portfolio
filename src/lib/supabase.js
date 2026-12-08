import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_KEY

if (!url || !key) {
  console.error('Supabase URL ya key missing hai. .env.local file check karein.')
}

export const supabase = createClient(url, key)