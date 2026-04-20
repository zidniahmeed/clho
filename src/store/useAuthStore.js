import { create } from 'zustand'
import axiosInstance from '../api/axiosInstance'

/**
 * useAuthStore — Zustand store untuk autentikasi & saldo user.
 *
 * State:
 *   user           : Object user yang sedang login (null jika belum login)
 *   isAuthenticated: Boolean status autentikasi
 *   isLoading      : Boolean saat proses login berlangsung
 *   error          : Pesan error login (null jika tidak ada)
 *
 * Actions:
 *   login(email, password) — Dummy auth via GET /users?email=
 *   logout()               — Hapus session dari store & localStorage
 *   initAuth()             — Rehydrate dari localStorage saat app mount
 *   updateBalance(amount)  — Sinkronisasi saldo setelah PATCH /users/:id
 *   clearError()           — Reset error state
 */

const STORAGE_KEY = 'auth_user'

const useAuthStore = create((set, get) => ({
  // ─── State ─────────────────────────────────────────────────────────────────
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  // ─── Actions ───────────────────────────────────────────────────────────────

  /**
   * login — Dummy authentication via json-server.
   * GET /users?email=<email> — lalu validasi password secara lokal.
   * (json-server tidak punya endpoint auth native)
   */
  login: async (email, password) => {
    set({ isLoading: true, error: null })
    try {
      const response = await axiosInstance.get('/users', {
        params: { email },
      })

      const users = response.data
      const user = users.find(
        (u) => u.email === email && u.password === password
      )

      if (!user) {
        set({ isLoading: false, error: 'Email atau password salah.' })
        return { success: false }
      }

      // Simpan ke localStorage (exclude password untuk keamanan)
      const { password: _, ...safeUser } = user
      localStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser))

      set({
        user: safeUser,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      })

      return { success: true, user: safeUser }
    } catch (err) {
      const message = err?.toastPayload?.message || 'Login gagal. Coba lagi.'
      set({ isLoading: false, error: message })
      return { success: false }
    }
  },

  /**
   * logout — Hapus session user dari store dan localStorage.
   */
  logout: () => {
    localStorage.removeItem(STORAGE_KEY)
    set({ user: null, isAuthenticated: false, error: null })
  },

  /**
   * initAuth — Rehydrate state dari localStorage saat app pertama kali mount.
   * Dipanggil di App.jsx via useEffect.
   */
  initAuth: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const user = JSON.parse(raw)
        set({ user, isAuthenticated: true })
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
  },

  /**
   * updateBalance — Sinkronisasi saldo user setelah transaksi sukses / rollback.
   * Dipanggil oleh checkoutStore setelah PATCH /users/:id berhasil.
   * @param {number} newBalance - Saldo baru yang diterima dari server response
   */
  updateBalance: (newBalance) => {
    set((state) => {
      if (!state.user) return {}
      const updatedUser = { ...state.user, balance: newBalance }
      // Sinkronkan juga ke localStorage agar saldo persist setelah refresh
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser))
      return { user: updatedUser }
    })
  },

  /**
   * clearError — Reset error state (misal saat user menutup dialog error)
   */
  clearError: () => set({ error: null }),
}))

export default useAuthStore
