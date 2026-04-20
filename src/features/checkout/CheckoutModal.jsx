import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useCheckoutStore from '../../store/useCheckoutStore'
import useAuthStore from '../../store/useAuthStore'
import axiosInstance from '../../api/axiosInstance'
import PaymentMethodItem from './PaymentMethodItem'
import Button from '../../components/Button'
import Badge from '../../components/Badge'
import { formatCurrency } from '../../utils/formatCurrency'

/**
 * CheckoutModal — Modal pembayaran utama (3-click flow).
 *
 * Flow sesuai instruction.md section 4:
 * 1. Tampil saat user klik "Beli" di PackageCard → openCheckout(pkg)
 * 2. User pilih payment method
 * 3. Validasi saldo jika Z-Wallet
 * 4. isSubmitting = true (anti-double click)
 * 5. Optimistic UI: potong saldo di store dulu
 * 6. POST /transactions + PATCH /users/:id
 * 7. Sukses → tampilkan struk digital di dalam modal
 * 8. Gagal → rollback saldo + tampilkan error
 */
const CheckoutModal = () => {
  const navigate = useNavigate()
  const {
    isOpen,
    selectedPackage,
    selectedPayment,
    isSubmitting,
    lastTransaction,
    error,
    closeCheckout,
    setPayment,
    processPayment,
    phoneNumber,
    setPhoneNumber,
  } = useCheckoutStore()

  const user = useAuthStore((state) => state.user)

  const [paymentMethods, setPaymentMethods] = useState([])
  const [loadingMethods, setLoadingMethods] = useState(false)

  // Fetch payment methods dari json-server saat modal dibuka
  useEffect(() => {
    if (!isOpen) return
    setLoadingMethods(true)
    axiosInstance
      .get('/payment_methods')
      .then((res) => setPaymentMethods(res.data))
      .finally(() => setLoadingMethods(false))
  }, [isOpen])

  // Tutup modal via ESC
  useEffect(() => {
    const handleEsc = (e) => { if (e.key === 'Escape' && !isSubmitting) closeCheckout() }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [isSubmitting, closeCheckout])

  // Lock body scroll saat modal buka
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen || !selectedPackage) return null

  const canPay = selectedPayment && !isSubmitting && phoneNumber?.trim().length >= 10
  const isWalletInsufficient = (pm) =>
    pm.isBalance && user && user.balance < selectedPackage.price

  const handlePay = async () => {
    const result = await processPayment()
    if (result?.success) {
      // Arahkan ke halaman history setelah 2.5 detik (struk sudah ditampilkan)
      // Modal tetap terbuka untuk menampilkan struk
    }
  }

  // ── Success State (Struk Digital) ─────────────────────────────────────────
  if (lastTransaction) {
    return (
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={closeCheckout}
        />

        {/* Card */}
        <div className="relative w-full max-w-md glass-card p-6 sm:p-8 animate-slide-up shadow-2xl">
          {/* Success Icon */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40
                            flex items-center justify-center mb-4 animate-fade-in">
              <svg className="w-8 h-8 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                  d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-white">Pembayaran Berhasil!</h2>
            <p className="text-sm text-gray-400 mt-1">Paket data kamu sudah aktif</p>
          </div>

          {/* Struk */}
          <div className="bg-surface rounded-2xl p-4 space-y-3 mb-6 border border-surface-border">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">Paket</span>
              <span className="text-sm font-semibold text-white">{lastTransaction.packageName}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">Provider</span>
              <span className="text-sm text-gray-300">{lastTransaction.provider}</span>
            </div>
            <div className="flex justify-between items-center bg-white/5 px-3 py-2 rounded-lg">
              <span className="text-xs text-gray-400">Target Nomor</span>
              <span className="text-sm font-medium gradient-text tracking-wider">{lastTransaction.phoneNumber}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">Metode Bayar</span>
              <span className="text-sm text-gray-300">{lastTransaction.paymentMethod}</span>
            </div>
            <div className="border-t border-surface-border pt-3 flex justify-between items-center">
              <span className="text-sm font-semibold text-gray-300">Total Bayar</span>
              <span className="text-lg font-bold gradient-text">{formatCurrency(lastTransaction.price)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">ID Transaksi</span>
              <span className="text-xs text-gray-400 font-mono">#{lastTransaction.id}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="secondary"
              fullWidth
              onClick={() => { closeCheckout(); navigate('/history') }}
            >
              Lihat Riwayat
            </Button>
            <Button fullWidth onClick={closeCheckout}>
              Selesai
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // ── Checkout Form ──────────────────────────────────────────────────────────
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => !isSubmitting && closeCheckout()}
      />

      {/* Modal */}
      <div className="relative w-full sm:max-w-md glass-card rounded-t-[20px] sm:rounded-[20px]
                      shadow-stacked animate-slide-up overflow-hidden border-[#1E2C31]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border">
          <h2 className="text-lg font-bold text-white">Konfirmasi Pembayaran</h2>
          {!isSubmitting && (
            <button
              id="checkout-close-btn"
              onClick={closeCheckout}
              className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center
                         text-gray-400 hover:text-white transition-colors"
            >
              ✕
            </button>
          )}
        </div>

        <div className="px-6 py-5 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Package Summary */}
          <div className="bg-forest border border-surface-border rounded-xl p-4 shadow-inner">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <p className="text-xs text-gray-500 mb-0.5">{selectedPackage.provider}</p>
                <p className="font-bold text-white">{selectedPackage.name}</p>
              </div>
              <Badge variant={selectedPackage.category} />
            </div>
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-3xl font-extrabold gradient-text">{selectedPackage.quota}</span>
              <span className="text-gray-400 text-sm">GB</span>
              <span className="text-gray-500 text-xs ml-1">· {selectedPackage.validity} hari</span>
            </div>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-surface-border">
              <span className="text-sm text-gray-400">Total Pembayaran</span>
              <span className="text-lg font-bold text-white tracking-tight">{formatCurrency(selectedPackage.price)}</span>
            </div>
          </div>

          {/* Phone Number Input */}
          <div>
            <p className="text-sm font-medium text-zinc-400 mb-3 uppercase tracking-widest">Nomor Tujuan</p>
            <input
              type="tel"
              placeholder="Contoh: 08123456789"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full bg-surface border border-zinc-700 rounded-xl px-4 py-3 text-white
                         placeholder-zinc-500 focus:outline-none focus:border-primary-500
                         focus:ring-1 focus:ring-primary-500 transition-colors shadow-inner"
            />
          </div>

          {/* Payment Methods */}
          <div>
            <p className="text-sm font-medium text-zinc-400 mb-3 uppercase tracking-widest">Pilih Metode Pembayaran</p>
            {loadingMethods ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="skeleton h-16 w-full rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {paymentMethods.map((pm) => (
                  <PaymentMethodItem
                    key={pm.id}
                    paymentMethod={pm}
                    isSelected={selectedPayment?.id === pm.id}
                    isInsufficient={isWalletInsufficient(pm)}
                    userBalance={pm.isBalance ? user?.balance : undefined}
                    onSelect={setPayment}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 animate-fade-in">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Z-Wallet info jika dipilih */}
          {selectedPayment?.isBalance && !isWalletInsufficient(selectedPayment) && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3 animate-fade-in">
              <p className="text-emerald-400 text-xs font-medium">
                Saldo akan dipotong {formatCurrency(selectedPackage.price)} dari Z-Wallet.
                Sisa: {formatCurrency((user?.balance || 0) - selectedPackage.price)}
              </p>
            </div>
          )}
        </div>

        {/* Footer — Tombol Bayar */}
        <div className="px-6 py-4 border-t border-surface-border bg-[#02090A]/80">
          <Button
            id="checkout-pay-btn"
            fullWidth
            size="lg"
            isLoading={isSubmitting}
            disabled={!canPay || (selectedPayment?.isBalance && isWalletInsufficient(selectedPayment))}
            onClick={handlePay}
          >
            {isSubmitting
              ? 'Memproses...'
              : `Bayar ${formatCurrency(selectedPackage.price)}`
            }
          </Button>
          <p className="text-xs text-zinc-500 text-center mt-3 tracking-wide">
            {!phoneNumber?.trim() ? 'Masukkan nomor tujuan terlebih dahulu' : !selectedPayment ? 'Pilih metode pembayaran terlebih dahulu' : 'Transaksi aman & terenkripsi'}
          </p>
        </div>
      </div>
    </div>
  )
}

export default CheckoutModal
