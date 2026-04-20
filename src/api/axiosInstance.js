import axios from 'axios'

/**
 * axiosInstance — Singleton HTTP client untuk semua request ke json-server.
 * Base URL: http://localhost:3001 (json-server mock backend)
 *
 * Interceptors:
 * - Request  : Inject Authorization header dari localStorage (future-ready)
 * - Response : Tangkap error global, emit custom event untuk Toast notification
 */
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// ─── Request Interceptor ───────────────────────────────────────────────────────
axiosInstance.interceptors.request.use(
  (config) => {
    // Ambil token dari localStorage (dummy auth, siap untuk JWT di masa depan)
    const raw = localStorage.getItem('auth_user')
    if (raw) {
      try {
        const user = JSON.parse(raw)
        if (user?.token) {
          config.headers.Authorization = `Bearer ${user.token}`
        }
      } catch {
        // Ignore parse error — localStorage mungkin corrupt
        localStorage.removeItem('auth_user')
      }
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ─── Response Interceptor ──────────────────────────────────────────────────────
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const isNetworkError = !error.response
    const status = error.response?.status

    // Payload yang akan dikirim ke Toast handler (via custom event)
    const toastPayload = {
      type: 'error',
      isNetworkError,
      status,
      message: isNetworkError
        ? 'Koneksi gagal. Periksa internet Anda.'
        : error.response?.data?.message || `Error ${status}: Terjadi kesalahan.`,
      retryable: isNetworkError || status >= 500,
    }

    // Emit event global — decoupled dari komponen, dapat ditangkap oleh ToastProvider
    window.dispatchEvent(new CustomEvent('api:error', { detail: toastPayload }))

    // Logout otomatis jika 401 Unauthorized
    if (status === 401) {
      localStorage.removeItem('auth_user')
      window.dispatchEvent(new CustomEvent('auth:logout'))
    }

    return Promise.reject({ ...error, isNetworkError, toastPayload })
  }
)

export default axiosInstance
