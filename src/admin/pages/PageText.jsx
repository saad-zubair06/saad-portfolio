import { useState } from 'react'
import { Card, Field, useAdmin, useDraft } from '../ui.jsx'
import { TEXT_SCHEMA, TEXT_DEFAULTS } from '../../lib/texts.js'
import { DEFAULTS } from '../../lib/content.js'
import { rich } from '../../lib/rich.jsx'

const TABS = Object.keys(TEXT_SCHEMA)

export default function PageText() {
  const { content } = useAdmin()
  const [draft, set] = useDraft(content, ['texts', 'hero', 'about'], {
    texts: TEXT_DEFAULTS,
    hero: DEFAULTS.hero,
    about: DEFAULTS.about,
  })
  const [tab, setTab] = useState('Hero')

  const get = (store, prop, def) => {
    if (store.startsWith('texts.')) {
      const g = store.slice(6)
      const v = draft.texts?.[g]?.[prop]
      return v ?? def
    }
    const v = draft[store]?.[prop]
    return v ?? def
  }

  const put = (store, prop, value) => {
    if (store.startsWith('texts.')) {
      const g = store.slice(6)
      set('texts', (cur) => ({ ...(cur || {}), [g]: { ...((cur || {})[g] || {}), [prop]: value } }))
    } else {
      set(store, { [prop]: value })
    }
  }

  const fields = TEXT_SCHEMA[tab]
  const heading = fields.find((f) => f[0] === 'Heading') || fields.find((f) => f[0] === 'Name') || fields[0]
  const headingValue = get(heading[1], heading[2], heading[3])

  return (
    <div className="ad-page">
      <div className="ad-tabs">
        {TABS.map((k) => (
          <button key={k} type="button" className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>
            {k}
            <span>{TEXT_SCHEMA[k].length}</span>
          </button>
        ))}
      </div>

      <div className="ad-columns">
        <div>
          <Card title={`${tab} text`}>
            {fields.map(([label, store, prop, def, help, long]) => {
              const v = get(store, prop, def)
              return (
                <Field key={store + prop} label={label} count={`${String(v ?? '').length} chars`} help={help}>
                  {long ? (
                    <textarea className="ad-input ad-textarea" rows={4} value={v ?? ''} onChange={(e) => put(store, prop, e.target.value)} />
                  ) : (
                    <input className="ad-input" value={v ?? ''} onChange={(e) => put(store, prop, e.target.value)} />
                  )}
                </Field>
              )
            })}
          </Card>
        </div>
        <div>
          <Card title="Tips">
            <ul className="ad-tips">
              <li>
                Changes show on the site after you press <b>Save changes</b>.
              </li>
              <li>
                Wrap words in <code>*stars*</code> to make them blue, like <span style={{ color: '#5B9BFF' }}>*great together*</span>.
              </li>
              <li>
                Wrap words in <code>**double stars**</code> to make them bold.
              </li>
              <li>Keep headings short so they fit on phones.</li>
              <li>Leave a box empty to use the original text.</li>
            </ul>
            <div className="ad-heading-preview">
              <div className="ad-label">{heading[0]} preview</div>
              <div className="ad-heading-preview-text">{rich(headingValue, '#FFFFFF')}</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
