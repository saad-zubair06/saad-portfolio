import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import './CertModal.css'

const THUMBS = [
  'linear-gradient(145deg,#EF4444,#F97316)',
  'linear-gradient(145deg,#095AFA,#38BDF8)',
  'linear-gradient(145deg,#A855F7,#EC4899)',
  'linear-gradient(145deg,#10B981,#22C55E)',
  'linear-gradient(145deg,#F59E0B,#F97316)',
]

const isPdf = (url) => /\.pdf($|\?)/i.test(url || '')

function Medal({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 13.5L7 22l5-3 5 3-1.5-8.5" />
    </svg>
  )
}

// Glass popup: one certificate, or the list of all certificates
export default function CertModal({ modal, certs = [], onClose, onAll, onOpen }) {
  useEffect(() => {
    if (!modal) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [modal, onClose])

  if (!modal) return null

  return createPortal(
    <div className="cm-backdrop" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={modal.title} className="cm-box" onClick={(e) => e.stopPropagation()}>
        <div className="cm-head">
          {modal.back && (
            <button type="button" className="cm-round" aria-label="Back to all certificates" onClick={onAll}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </button>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="cm-title">{modal.title}</div>
            {modal.sub && <div className="cm-sub">{modal.sub}</div>}
          </div>
          <button type="button" className="cm-round" aria-label="Close" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {modal.k === 'one' && (
          <>
            <div className="cm-view">
              {!modal.url ? (
                <div className="cm-empty">
                  <Medal size={44} />
                  <div>Certificate scan not added yet</div>
                </div>
              ) : isPdf(modal.url) ? (
                <iframe src={modal.url} title={modal.title} className="cm-pdf" />
              ) : (
                <img src={modal.url} alt={modal.title} className="cm-img" />
              )}
            </div>
            {modal.url && (
              <div className="cm-actions">
                <a href={modal.url} target="_blank" rel="noreferrer" download className="btn btn-primary" style={{ padding: '12px 18px', fontSize: 14 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
                  </svg>
                  Download
                </a>
              </div>
            )}
          </>
        )}

        {modal.k === 'all' && (
          <div className="cm-grid">
            {certs.map((c, i) => (
              <button key={c.id} type="button" className="cm-item" onClick={() => onOpen(c)}>
                <div className="cm-thumb" style={{ background: THUMBS[i % THUMBS.length] }}>
                  {c.file_url && !isPdf(c.file_url) ? <img src={c.file_url} alt="" /> : <Medal />}
                </div>
                <div className="cm-item-text">
                  <div className="cm-item-name">{c.name}</div>
                  <div className="cm-sub">{[c.institute, c.year].filter(Boolean).join(' · ')}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}
