import type { ReactElement } from 'react'

// Drapeaux des pays de l'UEMOA, dessinés en SVG (les émojis drapeaux ne
// s'affichent pas sous Windows). Format 3:2.

const STAR =
  'M0,-1 L0.2245,-0.309 L0.951,-0.309 L0.3633,0.118 L0.5878,0.809 L0,0.382 L-0.5878,0.809 L-0.3633,0.118 L-0.951,-0.309 L-0.2245,-0.309 Z'

function Star({ x, y, size, color }: { x: number; y: number; size: number; color: string }) {
  return <path d={STAR} fill={color} transform={`translate(${x} ${y}) scale(${size})`} />
}

const FLAGS: Record<string, () => ReactElement> = {
  Sénégal: () => (
    <>
      <rect width="10" height="20" fill="#00853F" />
      <rect x="10" width="10" height="20" fill="#FDEF42" />
      <rect x="20" width="10" height="20" fill="#E31B23" />
      <Star x={15} y={10.4} size={3.2} color="#00853F" />
    </>
  ),
  "Côte d'Ivoire": () => (
    <>
      <rect width="10" height="20" fill="#F77F00" />
      <rect x="10" width="10" height="20" fill="#FFFFFF" />
      <rect x="20" width="10" height="20" fill="#009E60" />
    </>
  ),
  Mali: () => (
    <>
      <rect width="10" height="20" fill="#14B53A" />
      <rect x="10" width="10" height="20" fill="#FCD116" />
      <rect x="20" width="10" height="20" fill="#CE1126" />
    </>
  ),
  Bénin: () => (
    <>
      <rect width="12" height="20" fill="#008751" />
      <rect x="12" width="18" height="10" fill="#FCD116" />
      <rect x="12" y="10" width="18" height="10" fill="#E8112D" />
    </>
  ),
  'Burkina Faso': () => (
    <>
      <rect width="30" height="10" fill="#EF2B2D" />
      <rect y="10" width="30" height="10" fill="#009E49" />
      <Star x={15} y={10.4} size={3.2} color="#FCD116" />
    </>
  ),
  Niger: () => (
    <>
      <rect width="30" height="6.67" fill="#E05206" />
      <rect y="6.67" width="30" height="6.67" fill="#FFFFFF" />
      <rect y="13.33" width="30" height="6.67" fill="#0DB02B" />
      <circle cx="15" cy="10" r="2.2" fill="#E05206" />
    </>
  ),
  Togo: () => (
    <>
      {[0, 1, 2, 3, 4].map((index) => (
        <rect key={index} y={index * 4} width="30" height="4" fill={index % 2 ? '#FFCE00' : '#006A4E'} />
      ))}
      <rect width="12" height="12" fill="#D21034" />
      <Star x={6} y={6.3} size={3.6} color="#FFFFFF" />
    </>
  ),
  'Guinée-Bissau': () => (
    <>
      <rect width="30" height="10" fill="#FCD116" />
      <rect y="10" width="30" height="10" fill="#009E49" />
      <rect width="10" height="20" fill="#CE1126" />
      <Star x={5} y={10.4} size={3} color="#000000" />
    </>
  ),
}

/** Petit drapeau du pays (rien si le pays n'est pas de l'UEMOA). */
export function CountryFlag({
  country,
  className = 'h-3.5 w-[21px]',
}: {
  country: string | null
  className?: string
}) {
  const Flag = country ? FLAGS[country] : undefined
  if (!Flag) return null
  return (
    <svg
      viewBox="0 0 30 20"
      className={['inline-block flex-none rounded-[2px] ring-1 ring-black/10', className].join(' ')}
      role="img"
      aria-label={`Drapeau : ${country}`}
    >
      <Flag />
    </svg>
  )
}
