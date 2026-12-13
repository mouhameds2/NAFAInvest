import { useState } from 'react'

type BrandLogoProps = {
  size?: 'sm' | 'md' | 'lg'
}

const sizeClass = {
  sm: 'h-11 w-11 text-[10px]',
  md: 'h-12 w-12 text-xs sm:h-14 sm:w-14',
  lg: 'h-16 w-16 text-sm',
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <span
        className={[
          'flex shrink-0 items-center justify-center rounded-md border border-gold/60 bg-ink font-bold text-gold',
          sizeClass[size],
        ].join(' ')}
        aria-label="Logo NAFA Invest"
      >
        NI
      </span>
    )
  }

  return (
    // Logo allégé (128/256 px, ~5-11 Ko) au lieu de l'original de 1,3 Mo.
    <picture className="shrink-0">
      <source type="image/webp" srcSet="/logo-nafa-invest-128.webp 1x, /logo-nafa-invest-256.webp 2x" />
      <img
        src="/logo-nafa-invest-128.png"
        srcSet="/logo-nafa-invest-128.png 1x, /logo-nafa-invest-256.png 2x"
        alt="Logo NAFA Invest"
        width={56}
        height={56}
        decoding="async"
        onError={() => setFailed(true)}
        className={['rounded-md border border-mist bg-white object-contain', sizeClass[size]].join(' ')}
      />
    </picture>
  )
}
