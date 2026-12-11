type Props = {
  value: string
  onChange: (value: string) => void
  className: string
  placeholder?: string
  'aria-label'?: string
}

const isNegative = (value: string) => /^\s*[-−]/.test(value)

/**
 * Champ de variation en % avec un bouton « +/− ».
 * Le pavé numérique de l'iPhone (inputMode="decimal") n'a pas de touche moins :
 * le bouton inverse le signe de la valeur saisie.
 */
export function SignedNumberInput({ value, onChange, className, placeholder, ...rest }: Props) {
  const negative = isNegative(value)
  const toggleSign = () => {
    const digits = value.replace(/^\s*[-−+]\s*/, '')
    onChange(negative ? digits : `-${digits}`)
  }

  return (
    <span className="relative block min-w-0">
      <input
        inputMode="decimal"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={[className, 'w-full min-w-0 pr-12', negative ? 'text-red-700' : ''].join(' ')}
        {...rest}
      />
      <button
        type="button"
        onClick={toggleSign}
        className={[
          'focus-ring absolute inset-y-1 right-1 w-10 rounded text-sm font-bold',
          negative ? 'bg-red-100 text-red-700' : 'bg-mist text-ink',
        ].join(' ')}
        aria-label={negative ? 'Rendre la variation positive' : 'Rendre la variation négative (baisse)'}
        title="Changer le signe (+/−)"
      >
        {negative ? '−' : '+/−'}
      </button>
    </span>
  )
}
