// "*word*" → blue word, "**word**" → bold word
export function rich(text, boldColor = 'var(--text)') {
  const parts = String(text ?? '').split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4)
      return (
        <strong key={i} style={{ color: boldColor }}>
          {p.slice(2, -2)}
        </strong>
      )
    if (p.startsWith('*') && p.endsWith('*') && p.length > 2)
      return (
        <span key={i} style={{ color: 'var(--name)' }}>
          {p.slice(1, -1)}
        </span>
      )
    return p
  })
}
