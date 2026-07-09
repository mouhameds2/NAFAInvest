import { useState } from 'react'

type BrandLogoProps = {
  size?: 'sm' | 'md' | 'lg'
}

const sizeClass = {
  sm: 'h-10 w-10 text-[10px]',
  md: 'h-11 w-11 text-xs',
  lg: 'h-14 w-14 text-sm',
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
    <img
      src="/logo-nafa-invest.png"
      alt="Logo NAFA Invest"
      onError={() => setFailed(true)}
      className={['shrink-0 rounded-md border border-mist bg-white object-contain', sizeClass[size]].join(
        ' ',
      )}
    />
  )
}
