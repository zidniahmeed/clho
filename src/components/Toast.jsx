import { useEffect, useState, useCallback } from 'react'

/**
 * Toast — Sistem notifikasi global yang listen ke event `api:error`
 * dari axiosInstance. Desain decoupled: tidak perlu import di setiap komponen.
 *
 * Fitur:
 * - Auto-dismiss setelah 4 detik
 * - Tombol "Retry" untuk error yang retryable (network error / 5xx)
 * - Tombol tutup manual
 * - Stack multiple toast
 *
 * Cara pakai: Render sekali di App.jsx → <Toast />
 * Trigger otomatis dari axiosInstance interceptor via:
 *   window.dispatchEvent(new CustomEvent('api:error', { detail: toastPayload }))
 *
 * Atau trigger manual dari komponen lain:
 *   window.dispatchEvent(new CustomEvent('api:error', {
 *     detail: { type: 'error', message: 'Terjadi kesalahan' }
 *   }))
 */

let toastIdCounter = 0

const ICONS = {
  error: { emoji: '❌', color: 'border-red-500/40 bg-red-500/10 text-red-300' },
  success: { emoji: '✅', color: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' },
  info: { emoji: 'ℹ️', color: 'border-blue-500/40 bg-blue-500/10 text-blue-300' },
  warning: { emoji: '⚠️', color: 'border-amber-500/40 bg-amber-500/10 text-amber-300' },
}

const Toast = () => {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((payload) => {
    const id = ++toastIdCounter
    const toast = {
      id,
      type: payload.type || 'error',
      message: payload.message || 'Terjadi kesalahan.',
      retryable: payload.retryable ?? false,
      retryFn: payload.retryFn ?? null,
    }
    setToasts((prev) => [...prev.slice(-3), toast]) // maks 4 toast sekaligus

    // Auto-dismiss
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // Expose fungsi addToast secara global untuk dipakai manual jika perlu
  useEffect(() => {
    window.__addToast = addToast
  }, [addToast])

  // Listen ke event global dari axiosInstance
  useEffect(() => {
    const handler = (e) => addToast(e.detail)
    window.addEventListener('api:error', handler)
    return () => window.removeEventListener('api:error', handler)
  }, [addToast])

  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      aria-label="Notifikasi"
      className="fixed top-5 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((toast) => {
        const style = ICONS[toast.type] || ICONS.error
        return (
          <div
            key={toast.id}
            className={`
              pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-2xl border
              shadow-2xl backdrop-blur-md animate-slide-up
              ${style.color}
            `}
          >
            <span className="text-lg flex-shrink-0 mt-0.5">{style.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium leading-snug">{toast.message}</p>
              {toast.retryable && toast.retryFn && (
                <button
                  onClick={() => { toast.retryFn(); dismiss(toast.id) }}
                  className="text-xs font-semibold mt-1 underline underline-offset-2 hover:opacity-70 transition-opacity"
                >
                  Coba lagi
                </button>
              )}
            </div>
            <button
              onClick={() => dismiss(toast.id)}
              className="flex-shrink-0 text-current opacity-50 hover:opacity-100 transition-opacity text-sm"
            >
              ✕
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default Toast

/**
 * Helper untuk trigger toast dari komponen manapun tanpa import.
 * @example
 * import { showToast } from '../components/Toast'
 * showToast({ type: 'success', message: 'Berhasil!' })
 */
export const showToast = (payload) => {
  if (typeof window.__addToast === 'function') {
    window.__addToast(payload)
  }
}
