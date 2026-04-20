/**
 * Button — Reusable button component dengan beberapa variant.
 *
 * @param {'primary'|'secondary'|'danger'|'ghost'} variant
 * @param {'sm'|'md'|'lg'} size
 * @param {boolean} isLoading - Tampilkan spinner + disable saat loading
 * @param {boolean} fullWidth
 */
const VARIANT_STYLES = {
  primary: 'bg-white hover:bg-zinc-200 text-black border-2 border-transparent focus:ring-2 focus:ring-primary-500 focus:outline-none focus:ring-offset-2 focus:ring-offset-surface',
  secondary: 'bg-transparent hover:bg-white hover:text-black text-white border-2 border-white focus:ring-2 focus:ring-primary-500 focus:outline-none',
  danger: 'bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30',
  ghost: 'bg-transparent hover:bg-white/10 text-zinc-300 hover:text-white',
}

const SIZE_STYLES = {
  sm: 'pl-3 pr-4 py-1.5 text-sm rounded-full',
  md: 'pl-4 pr-[26px] py-3 text-base rounded-full gap-3',
  lg: 'pl-5 pr-8 py-4 text-lg rounded-full gap-3',
}

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => {
  const isDisabled = disabled || isLoading

  return (
    <button
      disabled={isDisabled}
      className={`
        inline-flex items-center justify-center gap-2 font-semibold
        transition-all duration-200 active:scale-[0.98]
        disabled:opacity-50 disabled:cursor-not-allowed
        ${VARIANT_STYLES[variant] || VARIANT_STYLES.primary}
        ${SIZE_STYLES[size] || SIZE_STYLES.md}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      {...props}
    >
      {isLoading && (
        <svg className="animate-spin w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  )
}

export default Button
