import { useState } from 'react'
import Reveal from './Reveal.jsx'
import { rich } from '../lib/rich.jsx'
import CertModal from './CertModal.jsx'
import { DegArt, FypArt, CrsArt, IntArt, MatArt, CertArt } from './EduArt.jsx'
import './Education.css'

// Colour pair for each card (from the design)
const COLORS = {
  deg: [[9, 90, 250], [56, 189, 248]],
  fyp: [[168, 85, 247], [236, 72, 153]],
  crs: [[245, 158, 11], [249, 115, 22]],
  int: [[16, 185, 129], [34, 197, 94]],
  mat: [[20, 184, 166], [6, 182, 212]],
  cert: [[239, 68, 68], [249, 115, 22]],
}

const rg = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`

const ICONS = {
  cap: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7',
  school: 'M3 21h18M5 21V9l7-5 7 5v12M10 21v-5h4v5',
  medal: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 13.5L7 22l5-3 5 3-1.5-8.5',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z',
}

function Icon({ d, size = 22, eye }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
      {eye && <circle cx="12" cy="12" r="3" />}
    </svg>
  )
}

// A card that tilts in 3D under the mouse
function TiltCard({ k, dark, big, className = '', style, art, artStyle, artFloat, children }) {
  const [h, setH] = useState(null)
  const [c1, c2] = COLORS[k]
  const nx = h ? h.x : 0
  const ny = h ? h.y : 0
  const m = big ? 0.6 : 1

  const vars = {
    '--a1': rg(c1, 1),
    '--a2': rg(c2, 1),
    '--chip': dark ? rg(c1, 0.16) : rg(c1, 0.1),
    '--ghost': dark ? rg(c1, 0.1) : rg(c1, 0.08),
    '--card-border': h ? rg(c1, 0.7) : rg(c1, dark ? 0.28 : 0.22),
    '--icon-bg': `linear-gradient(145deg, ${rg(c1, 1)}, ${rg(c2, 1)})`,
    '--icon-sh': h
      ? `0 12px 26px ${rg(c1, 0.6)}, inset 0 1px 0 rgba(255,255,255,0.45)`
      : `0 6px 14px ${rg(c1, 0.35)}, inset 0 1px 0 rgba(255,255,255,0.4)`,
  }

  return (
    <div className={`edu-tilt-wrap ${className}`} style={style}>
      <div
        className="edu-card"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setH({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 })
        }}
        onPointerLeave={() => setH(null)}
        style={{
          ...vars,
          transform: `rotateX(${(-ny * 10 * m).toFixed(2)}deg) rotateY(${(nx * 12 * m).toFixed(2)}deg) translateZ(${h ? 18 : 0}px)`,
          transition: h
            ? 'transform .08s linear, box-shadow .3s, border-color .3s'
            : 'transform .6s cubic-bezier(.34,1.56,.64,1), box-shadow .4s, border-color .4s',
          background: dark
            ? `linear-gradient(150deg, ${rg(c1, 0.24)}, ${rg(c2, 0.06)} 55%, rgba(13,21,37,0.78))`
            : `linear-gradient(150deg, ${rg(c1, 0.16)}, ${rg(c2, 0.05)} 55%, rgba(255,255,255,0.88))`,
          boxShadow: h
            ? `${(-nx * 16).toFixed(0)}px ${(20 - ny * 10).toFixed(0)}px 50px ${rg(c1, dark ? 0.38 : 0.26)}`
            : `0 10px 30px ${rg(c1, dark ? 0.1 : 0.08)}`,
        }}
      >
        <span
          aria-hidden="true"
          className="edu-glare"
          style={{
            opacity: h ? 1 : 0,
            background: `radial-gradient(circle at ${((nx + 1) * 50).toFixed(0)}% ${((ny + 1) * 50).toFixed(0)}%, rgba(255,255,255,${dark ? 0.16 : 0.55}), transparent 60%)`,
          }}
        />
        {art && (
          <div aria-hidden="true" className="edu-art" style={artStyle}>
            <div className={artFloat ? 'edu-art-float' : ''} style={{ width: '100%', height: '100%' }}>
              {art(rg(c1, 1), rg(c2, 1))}
            </div>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}

function ViewLink({ onClick, children = 'View certificate' }) {
  return (
    <button type="button" className="edu-link" onClick={onClick}>
      <Icon d={ICONS.eye} size={16} eye />
      {children}
    </button>
  )
}

// Grid layout depends on which cards have data
function buildAreas(has, cols) {
  const rows = []
  if (cols === 4) {
    rows.push(`deg deg ${has.fyp ? 'fyp fyp' : has.crs ? 'crs crs' : 'deg deg'}`)
    rows.push(`deg deg ${has.crs ? 'crs crs' : has.fyp ? 'fyp fyp' : 'deg deg'}`)
    const cells = []
    if (has.int) cells.push(['int', 1])
    if (has.mat) cells.push(['mat', 1])
    if (has.cert) cells.push(['cert', 2])
    if (cells.length) {
      let total = cells.reduce((s, c) => s + c[1], 0)
      let i = cells.length - 1
      while (total < 4) {
        cells[i][1]++
        total++
        i = (i - 1 + cells.length) % cells.length
      }
      rows.push(cells.map(([n, s]) => Array(s).fill(n).join(' ')).join(' '))
    }
  } else {
    rows.push('deg deg')
    if (has.fyp) rows.push('fyp fyp')
    if (has.crs) rows.push('crs crs')
    if (has.int && has.mat) rows.push('int mat')
    else if (has.int) rows.push('int int')
    else if (has.mat) rows.push('mat mat')
    if (has.cert) rows.push('cert cert')
  }
  return rows.map((r) => `"${r}"`).join(' ')
}

const filled = (row) => !!(row && (row.title || row.institute || row.years))

export default function Education({ education = [], certificates = [], courses = [], fyp = {}, options = {}, theme, t = {} }) {
  const dark = theme !== 'light'
  const [modal, setModal] = useState(null)

  const byLevel = (lvl) => education.find((e) => e.level === lvl) || {}
  const deg = byLevel('degree')
  const int = byLevel('intermediate')
  const mat = byLevel('matric')

  const certs = [...certificates].sort((a, b) => (b.featured === true) - (a.featured === true) || (a.sort ?? 0) - (b.sort ?? 0))
  const top = certs.slice(0, 2)

  const has = {
    fyp: !!fyp?.name && fyp.show !== false,
    crs: courses.length > 0,
    int: filled(int),
    mat: filled(mat),
    cert: certs.length > 0,
  }

  const place = (row) => [row.institute, row.city].filter(Boolean).join(' · ')
  const ghost = (String(deg.years || '').match(/(\d{2})\D*$/) || [])[1] || '26'

  const openOne = (title, sub, url, back = false) => setModal({ k: 'one', title, sub, url, back })
  const openAll = () => setModal({ k: 'all', title: 'Certifications', sub: `${certs.length} certificates` })

  const gridVars = {
    '--areas-d': buildAreas(has, 4),
    '--areas-m': buildAreas(has, 2),
  }

  return (
    <section id="education" aria-label="Education" className="edu">
      <div className="container edu-inner">
        <Reveal as="p" className="edu-kicker mono">
          <span />
          {t.kicker || 'EDUCATION'}
        </Reveal>
        <Reveal as="h2" delay={0.08} className="edu-heading">
          {rich(t.heading || 'Learning that shaped *how I build*.')}
        </Reveal>

        <div className="edu-grid" style={gridVars}>
          {/* Degree */}
          <Reveal dir="left" delay={0.1} className="edu-cell" style={{ gridArea: 'deg' }}>
            <TiltCard
              k="deg"
              dark={dark}
              big
              className="edu-deg"
              art={(a1, a2) => <DegArt a1={a1} a2={a2} />}
              artStyle={{ right: 26, top: 22, width: 230, height: 210, transform: 'translateZ(50px)' }}
              artFloat
            >
              <span className="edu-icon edu-icon-lg" style={{ transform: 'translateZ(40px)' }}>
                <Icon d={ICONS.cap} size={28} />
              </span>
              <div className="edu-label mono" style={{ color: 'var(--accent)', marginTop: 28 }}>
                BACHELOR'S DEGREE
              </div>
              <h3 className="edu-deg-title">{deg.title || 'BS Software Engineering'}</h3>
              {place(deg) && <p className="edu-deg-place">{place(deg)}</p>}
              <div className="edu-chips">
                {deg.years && <span className="edu-chip-lg">{deg.years}</span>}
                {deg.grade && options.showGrade !== false && <span className="edu-chip-lg">{deg.grade}</span>}
                {deg.status && options.showStatus !== false && <span className="edu-chip-lg edu-chip-green">{deg.status}</span>}
              </div>
              {deg.certificate_url && (
                <button
                  type="button"
                  className="edu-btn"
                  onClick={() => openOne(deg.title || 'Degree', [deg.institute, deg.years].filter(Boolean).join(' · '), deg.certificate_url)}
                >
                  <Icon d={ICONS.eye} size={16} eye />
                  View degree
                </button>
              )}
              <div aria-hidden="true" className="edu-ghost">
                {ghost}
              </div>
            </TiltCard>
          </Reveal>

          {/* Final year project */}
          {has.fyp && (
            <Reveal dir="right" delay={0.22} className="edu-cell" style={{ gridArea: 'fyp' }}>
              <TiltCard
                k="fyp"
                dark={dark}
                className="edu-fyp"
                art={(a1, a2) =>
                  fyp.images?.[0] ? (
                    <img src={fyp.images[0]} alt="" className="edu-fyp-shot" style={{ borderColor: a1 }} />
                  ) : (
                    <FypArt a1={a1} a2={a2} />
                  )
                }
                artStyle={{ right: 26, top: '50%', marginTop: -80, width: 214, height: 156, transform: 'translateZ(44px)' }}
                artFloat
              >
                <div className="edu-row">
                  <span className="edu-icon" style={{ transform: 'translateZ(40px)' }}>
                    <Icon d={ICONS.code} />
                  </span>
                  <div className="edu-label mono">FINAL YEAR PROJECT</div>
                </div>
                <h3 className="edu-fyp-title">{fyp.name}</h3>
                {fyp.description && <p className="edu-fyp-desc">{fyp.description}</p>}
                {Array.isArray(fyp.tech) && fyp.tech.length > 0 && (
                  <div className="edu-chips edu-chips-sm">
                    {fyp.tech.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                )}
                {fyp.url && (
                  <a href={fyp.url} target="_blank" rel="noreferrer" className="edu-link" style={{ marginTop: 14 }}>
                    View project →
                  </a>
                )}
              </TiltCard>
            </Reveal>
          )}

          {/* Key courses */}
          {has.crs && (
            <Reveal dir="right" delay={0.32} className="edu-cell" style={{ gridArea: 'crs' }}>
              <TiltCard
                k="crs"
                dark={dark}
                art={(a1, a2) => <CrsArt a1={a1} a2={a2} />}
                artStyle={{ right: 20, top: 14, width: 96, height: 72, transform: 'translateZ(40px)' }}
              >
                <div className="edu-row">
                  <span className="edu-icon" style={{ transform: 'translateZ(40px)' }}>
                    <Icon d={ICONS.book} />
                  </span>
                  <div className="edu-label mono">KEY COURSES</div>
                </div>
                <div className="edu-courses">
                  {courses.map((c) => (
                    <span key={c}>{c}</span>
                  ))}
                </div>
              </TiltCard>
            </Reveal>
          )}

          {/* Intermediate + Matric */}
          {[
            ['int', int, 'INTERMEDIATE', 'Intermediate', IntArt],
            ['mat', mat, 'MATRIC', 'Matric', MatArt],
          ].map(
            ([k, row, label, name, Art], i) =>
              has[k] && (
                <Reveal key={k} dir="flip" delay={0.3 + i * 0.12} className="edu-cell" style={{ gridArea: k }}>
                  <TiltCard
                    k={k}
                    dark={dark}
                    className="edu-small"
                    art={(a1, a2) => <Art a1={a1} a2={a2} />}
                    artStyle={{ right: 16, top: '50%', marginTop: -40, width: 124, height: 94, transform: 'translateZ(34px)' }}
                  >
                    <span className="edu-icon edu-icon-sm" style={{ transform: 'translateZ(40px)' }}>
                      <Icon d={ICONS.school} size={20} />
                    </span>
                    <div className="edu-label mono" style={{ marginTop: 18 }}>
                      {label}
                    </div>
                    <h3 className="edu-small-title">{row.title || name}</h3>
                    <p className="edu-small-place">{[row.institute, row.years].filter(Boolean).join(' · ')}</p>
                    {row.grade && options.showGrade !== false && <p className="edu-small-place">{row.grade}</p>}
                    {row.certificate_url && (
                      <ViewLink
                        onClick={() =>
                          openOne(`${name} — ${row.title || ''}`.replace(/ — $/, ''), [row.institute, row.years].filter(Boolean).join(' · '), row.certificate_url)
                        }
                      />
                    )}
                  </TiltCard>
                </Reveal>
              )
          )}

          {/* Certificates */}
          {has.cert && (
            <Reveal dir="flip" delay={0.54} className="edu-cell" style={{ gridArea: 'cert' }}>
              <TiltCard
                k="cert"
                dark={dark}
                art={(a1, a2) => <CertArt a1={a1} a2={a2} />}
                artStyle={{ right: 20, top: 12, width: 84, height: 72, transform: 'translateZ(40px)' }}
              >
                <div className="edu-row">
                  <span className="edu-icon edu-icon-sm" style={{ transform: 'translateZ(40px)' }}>
                    <Icon d={ICONS.medal} size={20} />
                  </span>
                  <div className="edu-label mono">CERTIFICATIONS</div>
                </div>
                <div className="edu-certs">
                  {top.map((c) => (
                    <div key={c.id} className="edu-cert-row">
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="edu-cert-name">{c.name}</div>
                        <div className="edu-cert-sub">{[c.institute, c.year].filter(Boolean).join(' · ')}</div>
                      </div>
                      {c.file_url && (
                        <button
                          type="button"
                          aria-label="View certificate"
                          className="edu-cert-eye"
                          onClick={() => openOne(c.name, [c.institute, c.year].filter(Boolean).join(' · '), c.file_url)}
                        >
                          <Icon d={ICONS.eye} size={16} eye />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {certs.length > 2 && (
                  <button type="button" className="edu-link" onClick={openAll} style={{ marginTop: 12 }}>
                    {t.viewAll || 'View all certificates'} ({certs.length}) →
                  </button>
                )}
              </TiltCard>
            </Reveal>
          )}
        </div>
      </div>

      <CertModal
        modal={modal}
        certs={certs}
        onClose={() => setModal(null)}
        onAll={openAll}
        onOpen={(c) => openOne(c.name, [c.institute, c.year].filter(Boolean).join(' · '), c.file_url, true)}
      />
    </section>
  )
}
