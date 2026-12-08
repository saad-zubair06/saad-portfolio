import { useState } from 'react'
import { supabase } from '../../lib/supabase.js'
import { Btn, Card, Columns, Grid, Input, TextArea, ToggleRow, Upload, useAdmin, useDraft } from '../ui.jsx'

const SEO_DEFAULTS = {
  title: 'Saad Zubair — Software Developer',
  description: 'I build fast, professional websites and web apps for businesses.',
  shareImage: null,
  faviconUrl: null,
}
const SITE_DEFAULTS = { themeToggle: true, maintenance: false }

export default function Settings() {
  const { content, session, toast } = useAdmin()
  const [draft, set] = useDraft(content, ['seo', 'site'], { seo: SEO_DEFAULTS, site: SITE_DEFAULTS })
  const seo = { ...SEO_DEFAULTS, ...(draft.seo || {}) }
  const site = { ...SITE_DEFAULTS, ...(draft.site || {}) }

  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [busy, setBusy] = useState(false)

  const updatePassword = async () => {
    if (pw.length < 8) return toast('Use at least 8 characters.', 'error')
    if (pw !== pw2) return toast('The two passwords do not match.', 'error')
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password: pw })
    setBusy(false)
    if (error) return toast(error.message, 'error')
    setPw('')
    setPw2('')
    toast('Password updated ✓')
  }

  const logoutAll = async () => {
    if (!window.confirm('Log out from every device, including this one?')) return
    await supabase.auth.signOut({ scope: 'global' })
  }

  return (
    <div className="ad-page">
      <Columns>
        <div>
          <Card title="Account">
            <Input label="Login email" value={session?.user?.email || ''} onChange={() => {}} readOnly help="This is the email you log in with." />
            <Grid cols={2}>
              <Input label="New password" type="password" placeholder="••••••••" value={pw} onChange={setPw} autoComplete="new-password" />
              <Input label="Confirm" type="password" placeholder="••••••••" value={pw2} onChange={setPw2} autoComplete="new-password" />
            </Grid>
            <div>
              <Btn onClick={updatePassword} disabled={busy || !pw}>
                {busy ? 'Updating…' : 'Update password'}
              </Btn>
            </div>
          </Card>

          <Card title="Danger zone">
            <div className="ad-toggle-row">
              <div>
                <div>Log out from every device</div>
                <div className="ad-help">Use this if you logged in on a computer that is not yours.</div>
              </div>
              <Btn kind="danger" onClick={logoutAll}>
                Log out all
              </Btn>
            </div>
          </Card>
        </div>

        <div>
          <Card title="SEO & sharing" sub="What Google and WhatsApp / LinkedIn previews show.">
            <Input label="Site title" value={seo.title} onChange={(v) => set('seo', { title: v })} showCount />
            <TextArea label="Description (for Google)" rows={3} value={seo.description} onChange={(v) => set('seo', { description: v })} showCount help="Around 150 characters works best." />
            <Upload
              label="Share image"
              value={seo.shareImage}
              onChange={(url) => set('seo', { shareImage: url })}
              folder="seo"
              hint="1200 × 630 · shown on WhatsApp and LinkedIn"
            />
          </Card>

          <Card title="Site">
            <ToggleRow label="Show light / dark toggle" on={site.themeToggle !== false} onChange={(v) => set('site', { themeToggle: v })} />
            <div className="ad-divider" />
            <ToggleRow
              label="Maintenance mode (hide site)"
              help="Visitors see a short “Back soon” page. You can still use the admin."
              on={!!site.maintenance}
              onChange={(v) => set('site', { maintenance: v })}
            />
          </Card>
        </div>
      </Columns>
    </div>
  )
}
