/**
 * Arrow that slides out on hover while a fresh copy slides in behind it.
 * Diagonal (↗) for links that leave the site, straight (→) otherwise.
 */
export default function LinkArrow({ external = true }: { external?: boolean }) {
  const glyph = external ? '↗' : '→'
  return (
    <span className={`arrow-slide ${external ? 'arrow-diag' : ''}`} aria-hidden="true">
      <span>{glyph}</span>
      <span>{glyph}</span>
    </span>
  )
}
