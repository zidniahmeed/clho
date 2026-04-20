import { create } from 'zustand'
import transactionService from '../services/transactionService'
import useAuthStore from './useAuthStore'

/**
 * useCheckoutStore — Zustand store untuk proses checkout & transaksi.
 * Mengimplementasikan Optimistic UI sesuai instruction-fe.md section 4.
 *
 * State:
 *   selectedPackage  : Paket yang dipilih untuk dibeli
 *   selectedPayment  : Metode pembayaran yang dipilih
 *   isOpen           : Visibility checkout modal
 *   isSubmitting     : Anti-double click / race condition guard
 *   lastTransaction  : Data transaksi terakhir (untuk success page)
 *   error            : Pesan error checkout
 *
 * Actions:
 *   openCheckout(pkg) — Buka modal dengan paket yang dipilih
 *   closeCheckout()   — Tutup modal & reset state
 *   setPayment(pm)    — Pilih metode pembayaran
 *   processPayment()  — Eksekusi transaksi dengan Optimistic UI
 */

const useCheckoutStore = create((set, get) => ({
  // ─── State ─────────────────────────────────────────────────────────────────
  selectedPackage: null,
  selectedPayment: null,
  isOpen: false,
  isSubmitting: false,
  lastTransaction: null,
  error: null,
  phoneNumber: '',

  // ─── Actions ───────────────────────────────────────────────────────────────

  openCheckout: (pkg, passedPhone = null) => {
    const user = useAuthStore.getState().user;
    set({
      selectedPackage: pkg,
      selectedPayment: null,
      isOpen: true,
      error: null,
      lastTransaction: null,
      phoneNumber: passedPhone || user?.phoneNumber || '',
    })
  },

  closeCheckout: () => set({
    isOpen: false,
    selectedPackage: null,
    selectedPayment: null,
    isSubmitting: false,
    error: null,
    phoneNumber: '',
  }),

  setPayment: (paymentMethod) => set({ selectedPayment: paymentMethod, error: null }),
  setPhoneNumber: (number) => set({ phoneNumber: number }),

  /**
   * processPayment — Alur checkout dengan Optimistic UI.
   *
   * Flow:
   * 1. Validasi saldo jika Z-Wallet
   * 2. Set isSubmitting = true (disable tombol, anti-double click)
   * 3. Optimistic: kurangi saldo user di store SEBELUM request selesai
   * 4. POST /transactions + PATCH /users/:id (kurangi saldo di server)
   * 5. Jika sukses: update store dengan data server yang aktual
   * 6. Jika gagal: rollback saldo ke nilai semula + tampilkan error
   */
  processPayment: async () => {
    const { selectedPackage, selectedPayment } = get()
    const authStore = useAuthStore.getState()
    const user = authStore.user

    if (!selectedPackage || !selectedPayment || !user) return

    // Validasi saldo Z-Wallet
    if (selectedPayment.isBalance && user.balance < selectedPackage.price) {
      set({ error: 'Saldo Z-Wallet Anda tidak mencukupi.' })
      return
    }

    // Simpan saldo awal untuk rollback jika gagal
    const previousBalance = user.balance

    set({ isSubmitting: true, error: null })

    // ── Optimistic UI: kurangi saldo di store sebelum request selesai ──────
    if (selectedPayment.isBalance) {
      authStore.updateBalance(previousBalance - selectedPackage.price)
    }

    try {
      // Payload transaksi
      const transactionPayload = {
        userId: user.id,
        packageId: selectedPackage.id,
        packageName: selectedPackage.name,
        provider: selectedPackage.provider,
        price: selectedPackage.price,
        paymentMethod: selectedPayment.name,
        paymentMethodId: selectedPayment.id,
        phoneNumber: get().phoneNumber,
        status: 'success',
        createdAt: new Date().toISOString(),
      }

      // POST /transactions — catat riwayat
      const newTransaction = await transactionService.create(transactionPayload)

      // PATCH /users/:id — kurangi saldo di server (hanya jika Z-Wallet)
      if (selectedPayment.isBalance) {
        await transactionService.deductBalance(user.id, selectedPackage.price, previousBalance)
      }

      set({
        isSubmitting: false,
        lastTransaction: newTransaction,
      })

      return { success: true, transaction: newTransaction }
    } catch (err) {
      // ── Rollback: kembalikan saldo ke nilai semula ──────────────────────
      if (selectedPayment.isBalance) {
        authStore.updateBalance(previousBalance)
      }

      const message = err?.toastPayload?.message || 'Transaksi gagal. Silakan coba lagi.'
      set({ isSubmitting: false, error: message })

      return { success: false }
    }
  },
}))

export default useCheckoutStore
