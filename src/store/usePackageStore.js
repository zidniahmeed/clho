import { create } from 'zustand'
import packageService from '../services/packageService'

/**
 * usePackageStore — Zustand store untuk data paket, filter, dan pagination.
 * Sesuai blueprint instruction-fe.md section 2.
 *
 * State:
 *   packages    : Array paket yang ditampilkan saat ini
 *   totalData   : Total paket (untuk hitung total halaman)
 *   currentPage : Halaman saat ini (1-indexed)
 *   isLoading   : Loading state saat fetch
 *   filters     : { provider, category, minPrice, maxPrice, query }
 *
 * Actions:
 *   fetchPackages(page, filters) — Fetch paket dengan pagination & filter
 *   setFilters(newFilters)       — Update filter & reset ke halaman 1
 *   resetFilters()               — Kembalikan filter ke default
 */

const DEFAULT_FILTERS = {
  provider: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  query: '',
  minQuota: '',
}

const PAGE_LIMIT = 9 // 9 paket per halaman sesuai spec instruction.md

const usePackageStore = create((set, get) => ({
  // ─── State ─────────────────────────────────────────────────────────────────
  packages: [],
  totalData: 0,
  currentPage: 1,
  isLoading: false,
  filters: { ...DEFAULT_FILTERS },
  errorMessage: '',
  isSlowNetwork: false,

  // ─── Actions ───────────────────────────────────────────────────────────────

  /**
   * fetchPackages — Fetch paket dari json-server dengan server-side pagination.
   * Menggunakan query params _page, _limit sesuai instruction.md section 5.
   */
  fetchPackages: async (page = 1, filters = {}) => {
    // Reset error & slow flag before new request
    set({ isLoading: true, errorMessage: '', isSlowNetwork: false })
    // Set a timeout to flag slow network after 3 seconds
    const slowTimer = setTimeout(() => {
      set({ isSlowNetwork: true })
    }, 3000)
    try {
      const activeFilters = { ...get().filters, ...filters }
      const { data, total } = await packageService.getAll(page, activeFilters, PAGE_LIMIT)
      clearTimeout(slowTimer)
      set({
        packages: data,
        totalData: total,
        currentPage: page,
        isLoading: false,
        isSlowNetwork: false,
      })
    } catch (err) {
      clearTimeout(slowTimer)
      set({
        isLoading: false,
        errorMessage: err.message || 'Gagal memuat paket.',
        isSlowNetwork: false,
      })
    }
  },

  /**
   * setFilters — Update filter dan langsung fetch ulang dari halaman 1.
   * @param {object} newFilters - Partial filter object
   */
  setFilters: (newFilters) => {
    set((state) => ({ filters: { ...state.filters, ...newFilters } }))
    get().fetchPackages(1)
  },

  /**
   * resetFilters — Reset semua filter ke default dan fetch ulang.
   */
  resetFilters: () => {
    set({ filters: { ...DEFAULT_FILTERS } })
    get().fetchPackages(1)
  },
}))

export default usePackageStore
