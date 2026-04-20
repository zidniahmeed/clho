import { formatCurrency } from '../../utils/formatCurrency'

/**
 * PaymentMethodItem — Komponen item pilihan metode pembayaran.
 * Menampilkan badge "Saldo tidak cukup" jika user memilih Z-Wallet
 * tapi saldo tidak mencukupi.
 *
 * @param {object}  paymentMethod   - Data metode pembayaran dari json-server
 * @param {boolean} isSelected      - Apakah item ini sedang dipilih
 * @param {boolean} isInsufficient  - Apakah saldo tidak mencukupi (hanya untuk Z-Wallet)
 * @param {number}  userBalance     - Saldo user saat ini (untuk Z-Wallet display)
 * @param {func}    onSelect        - Callback saat item diklik
 */
const PaymentMethodItem = ({
  paymentMethod,
  isSelected,
  isInsufficient,
  userBalance,
  onSelect,
}) => {
  const isWallet = paymentMethod.isBalance
  const isDisabled = isWallet && isInsufficient

  return (
    <button
      type="button"
      onClick={() => !isDisabled && onSelect(paymentMethod)}
      disabled={isDisabled}
      className={`
        w-full flex items-center gap-3 p-4 rounded-xl border text-left
        transition-all duration-200 shadow-sm
        ${isSelected
          ? 'border-primary-500 bg-forest shadow-md shadow-primary-500/10'
          : isDisabled
            ? 'border-surface-border bg-surface-card/30 opacity-50 cursor-not-allowed'
            : 'border-surface-border bg-surface-card hover:border-zinc-600 hover:bg-forest cursor-pointer'
        }
      `}
    >
      {/* Icon */}
      <div className={`
        w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
        ${isSelected ? 'bg-primary-500/20' : 'bg-white/5'}
      `}>
        {isWallet ? (
          <svg className={`w-5 h-5 ${isSelected ? 'text-primary-300' : 'text-gray-400'}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          </svg>
        ) : (
          <svg className={`w-5 h-5 ${isSelected ? 'text-primary-300' : 'text-gray-400'}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
          </svg>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className={`font-semibold text-sm ${isSelected ? 'text-primary-200' : 'text-white'}`}>
          {paymentMethod.name}
        </p>
        <p className="text-xs text-gray-500">{paymentMethod.type}</p>

        {/* Z-Wallet: tampilkan saldo */}
        {isWallet && userBalance !== undefined && (
          <p className={`text-xs mt-0.5 font-medium ${isInsufficient ? 'text-red-400' : 'text-emerald-400'}`}>
            Saldo: {formatCurrency(userBalance)}
            {isInsufficient && ' — Tidak mencukupi'}
          </p>
        )}
      </div>

      {/* Radio indicator */}
      <div className={`
        w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center
        ${isSelected ? 'border-primary-500 bg-primary-500' : 'border-gray-600'}
      `}>
        {isSelected && (
          <div className="w-2 h-2 rounded-full bg-white" />
        )}
      </div>
    </button>
  )
}

export default PaymentMethodItem
