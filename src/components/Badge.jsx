/**
 * Badge — Komponen chip kategori untuk Package Card.
 * Sesuai instruction-fe.md section 1: badge kategori (Popular/Promo/Best Value).
 *
 * @param {'Popular'|'Promo'|'Best Value'} variant
 * @param {string} className - Additional classes
 */
const VARIANT_STYLES = {
  Popular: 'bg-white/20 text-white',
  Promo: 'bg-emerald-500/20 text-emerald-300',
  'Best Value': 'bg-primary-500/20 text-primary-300',
}

const Badge = ({ variant = 'Popular', children, className = '' }) => {
  const styles = VARIANT_STYLES[variant] || 'bg-white/10 text-zinc-300'

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold
                  border uppercase tracking-wide ${styles} ${className}`}
    >
      {children ?? variant}
    </span>
  )
}

export default Badge
