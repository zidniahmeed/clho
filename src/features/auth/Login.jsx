import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import useAuthStore from '../../store/useAuthStore'

/**
 * Login — Halaman autentikasi user.
 * Menggunakan dummy auth via json-server (GET /users?email=).
 * Setelah login sukses, redirect ke halaman asal atau '/' (paket list).
 */
const Login = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isLoading, error, clearError } = useAuthStore()

  const [form, setForm] = useState({ email: '', password: '' })

  const from = location.state?.from?.pathname || '/'

  const handleChange = (e) => {
    clearError()
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { email, password } = form
    if (!email || !password) return

    const result = await login(email, password)
    if (result.success) {
      navigate(from, { replace: true })
    }
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4 relative">
      {/* Theatrical Spotlight Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80vw] h-[80vh] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-forest/40 via-surface to-surface opacity-80 blur-3xl mix-blend-screen" />
      </div>

      <div className="relative w-full max-w-md animate-slide-up z-10">
        {/* Logo */}
        <div className="text-center mb-10 mt-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white mb-6 shadow-lg shadow-white/10">
            <svg className="w-8 h-8 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 className="text-4xl font-light text-white tracking-tight">DataZone</h1>
          <p className="text-zinc-400 mt-2 text-sm tracking-wide">Portal akses khusus Anda</p>
        </div>

        {/* Card */}
        <div className="glass-card p-10">
          <form onSubmit={handleSubmit} noValidate>
            {/* Error message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 mb-5 animate-fade-in">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Email */}
            <div className="mb-5">
              <label htmlFor="login-email" className="block text-sm font-medium text-zinc-300 mb-2">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="zidni@example.com"
                autoComplete="email"
                required
                className="w-full bg-surface border border-zinc-700 rounded-xl px-4 py-3.5 text-white
                           placeholder-zinc-500 focus:outline-none focus:border-primary-500
                           focus:ring-1 focus:ring-primary-500 transition-colors"
              />
            </div>

            {/* Password */}
            <div className="mb-8">
              <label htmlFor="login-password" className="block text-sm font-medium text-zinc-300 mb-2">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                autoComplete="current-password"
                required
                className="w-full bg-surface border border-zinc-700 rounded-xl px-4 py-3.5 text-white
                           placeholder-zinc-500 focus:outline-none focus:border-primary-500
                           focus:ring-1 focus:ring-primary-500 transition-colors"
              />
            </div>

            {/* Submit */}
            <button
              id="login-submit-btn"
              type="submit"
              disabled={isLoading || !form.email || !form.password}
              className="w-full bg-white hover:bg-zinc-200 disabled:opacity-50
                         disabled:cursor-not-allowed text-black font-semibold py-3.5 rounded-full
                         transition-all duration-200 focus:ring-2 focus:ring-primary-500 focus:outline-none"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Masuk...
                </span>
              ) : 'Masuk'}
            </button>
          </form>

          {/* Demo hint */}
          <div className="mt-8 pt-6 border-t border-surface-border">
            <p className="text-xs text-zinc-400 font-medium mb-2 uppercase tracking-widest">Demo Credentials</p>
            <p className="text-sm text-zinc-500 tracking-wide">Email: <span className="text-zinc-300">zidni@example.com</span></p>
            <p className="text-sm text-zinc-500 tracking-wide mt-1">Password: <span className="text-zinc-300">password123</span></p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
