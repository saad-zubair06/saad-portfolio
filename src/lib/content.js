import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'

// Used when a value is missing in the database
export const DEFAULTS = {
  hero: {
    badge: 'Available for work',
    showBadge: true,
    name: 'Saad Zubair',
    smallLine: 'SOFTWARE DEVELOPER · UI DESIGNER',
    typingPrefix: 'I build',
    typingWords: ['websites.', 'web apps.', 'UI designs.', 'React apps.'],
    paragraph:
      'Fast, responsive and accessible interfaces with clean code and motion that feels natural — from the first sketch to launch day.',
    orbit: ['React', 'HTML', 'CSS', 'JavaScript', 'Python', 'Node.js', 'UI/UX', 'SE Graduate'],
  },
  about: {
    heading: 'A developer who *designs*, a designer who *codes*.',
    paragraph:
      "I'm Saad Zubair, a software developer. I build fast, professional websites and web apps — from business sites to online stores — and make sure they look great on every device. Press **Introduce** and I'll tell you myself.",
    resumeUrl: null,
    showResume: true,
  },
  intro: {
    mode: 'audio',
    fileUrl: null,
    captions: [],
  },
  branding: {
    logoText: 'SZ',
    logoUrl: null,
    curtain: 'glass',
    curtainImage: null,
    curtainDim: 45,
    blur: 18,
    curtainLabel: 'SAAD ZUBAIR',
    curtainLogo: true,
    darkPrimary: '#095AFA',
    lightPrimary: '#0024CB',
  },
  contact: {
    whatsapp: '',
    email: '',
    linkedin: '',
    instagram: '',
    github: 'https://github.com/saad-zubair06',
  },
  fyp: {
    name: '',
    description: '',
    tech: [],
    url: '',
  },
  courses: [],
  sections: {
    hero: true,
    about: true,
    education: true,
    skills: true,
    projects: true,
    services: true,
    contact: true,
  },
}

function merge(key, value) {
  const base = DEFAULTS[key]
  if (base && value && typeof value === 'object' && !Array.isArray(value)) {
    const out = { ...base }
    for (const k of Object.keys(value)) {
      if (value[k] !== null && value[k] !== '' && value[k] !== undefined) out[k] = value[k]
      else if (!(k in out)) out[k] = value[k]
    }
    return out
  }
  return value ?? base
}

// Loads all site text/settings + skills once
export function useSiteData() {
  const [state, setState] = useState({
    loading: true,
    content: DEFAULTS,
    skills: [],
    education: [],
    certificates: [],
    projects: [],
    services: [],
    error: '',
  })

  useEffect(() => {
    let alive = true
    async function load() {
      const [c, s, e, ct, pr, sv] = await Promise.all([
        supabase.from('site_content').select('key, value'),
        supabase.from('skills').select('*').order('sort'),
        supabase.from('education').select('*').order('sort'),
        supabase.from('certificates').select('*').order('sort'),
        supabase.from('projects').select('*').eq('visible', true).order('sort'),
        supabase.from('services').select('*').order('sort'),
      ])
      if (!alive) return

      const content = { ...DEFAULTS }
      for (const row of c.data || []) content[row.key] = merge(row.key, row.value)

      // Brand colours from admin → CSS variables
      const root = document.documentElement
      if (content.branding?.darkPrimary) root.style.setProperty('--brand-dark', content.branding.darkPrimary)
      if (content.branding?.lightPrimary) root.style.setProperty('--brand-light', content.branding.lightPrimary)

      setState({
        loading: false,
        content,
        skills: s.data || [],
        education: e.data || [],
        certificates: ct.data || [],
        projects: pr.data || [],
        services: sv.data || [],
        error:
          [c, s, e, ct, pr, sv].map((r) => r.error?.message).find(Boolean) || '',
      })
    }
    load()
    return () => {
      alive = false
    }
  }, [])

  return state
}

// Turns a WhatsApp number into a wa.me link
export function whatsappLink(num) {
  const digits = String(num || '').replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}` : ''
}
