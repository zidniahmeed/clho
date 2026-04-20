import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import useAuthStore from '../store/useAuthStore'
import { formatBalance } from '../utils/formatCurrency'

/**
 * Navbar — Navigasi utama dengan tampilan saldo Z-Wallet real-time.
 * Sesuai instruction-fe.md section 1: saldo ditampilkan di Navbar
 * agar user merasa aman sebelum berbelanja.
 */
const Navbar = () => {
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuthStore()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    setIsMobileMenuOpen(false)
    navigate('/login')
  }

  return (
    <nav className="sticky top-0 z-50 bg-forest/80 backdrop-blur-md border-b border-surface-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center
                            group-hover:bg-zinc-200 transition-colors shadow-lg shadow-white/10">
              <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                  d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="font-bold text-white text-lg tracking-tight">DataZone</span>
          </Link>

          {/* Nav Links */}
          <div className="hidden sm:flex items-center gap-1">
            <Link to="/" className="px-3 py-2 rounded-lg text-zinc-400 hover:text-white
                                     hover:bg-white/5 text-[18px] font-medium tracking-[0.72px] transition-colors">
              Paket
            </Link>
            {isAuthenticated && (
              <Link to="/history" className="px-3 py-2 rounded-lg text-zinc-400 hover:text-white
                                              hover:bg-white/5 text-[18px] font-medium tracking-[0.72px] transition-colors">
                Riwayat
              </Link>
            )}
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-3">
            {isAuthenticated && user ? (
              <>
                {/* Z-Wallet Balance — Real-time dari authStore */}
                <div id="navbar-balance" className="hidden sm:flex items-center gap-2 bg-primary-500/10
                     border border-primary-500/20 rounded-full pl-3 pr-4 py-1.5 focus:ring-2 focus:ring-primary-500 focus:outline-none">
                  <div className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
                  <span className="text-xs text-zinc-400 font-medium">Z-Wallet</span>
                  <span className="text-sm font-bold text-primary-400">
                    {formatBalance(user.balance)}
                  </span>
                </div>

                {/* User Avatar & Dropdown */}
                <div className="relative group">
                  <button id="navbar-user-btn" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-8 h-8 rounded-full ring-2 ring-primary-500/40"
                    />
                    <span className="hidden sm:block text-sm font-medium text-zinc-300">
                      {user.name.split(' ')[0]}
                    </span>
                  </button>

                  {/* Dropdown */}
                  <div className="absolute right-0 top-full mt-2 w-48 glass-card p-1.5
                                  opacity-0 invisible group-hover:opacity-100 group-hover:visible
                                  transition-all duration-200 shadow-xl">
                    <div className="px-3 py-2 border-b border-surface-border mb-1">
                      <p className="text-xs font-medium text-white truncate">{user.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>
                    <Link to="/history"
                      className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300
                                 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                      Riwayat Transaksi
                    </Link>
                    <button
                      id="navbar-logout-btn"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400
                                 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors">
                      Keluar
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <Link
                to="/login"
                id="navbar-login-btn"
                className="bg-white hover:bg-zinc-200 text-black text-sm font-semibold
                           pl-4 pr-[26px] py-3 rounded-full transition-all duration-200 shadow-lg
                           focus:ring-2 focus:ring-primary-500 focus:outline-none"
              >
                Masuk
              </Link>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="sm:hidden ml-2 p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors focus:outline-none"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="sm:hidden bg-forest-dark border-b border-surface-border shadow-2xl absolute w-full animate-slide-up">
          <div className="px-4 pt-2 pb-6 space-y-3">
            <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 rounded-xl text-white font-medium hover:bg-white/5 transition-colors">
              Paket Data
            </Link>
            
            {isAuthenticated ? (
              <>
                <Link to="/history" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 rounded-xl text-white font-medium hover:bg-white/5 transition-colors">
                  Riwayat Transaksi
                </Link>
                <div className="px-4 py-3 border-t border-surface-border mt-2">
                  <div className="flex items-center gap-3 mb-4">
                    <img src={user.avatar} alt="Avatar" className="w-10 h-10 rounded-full" />
                    <div>
                      <p className="text-sm font-medium text-white">{user.name}</p>
                      <p className="text-xs text-zinc-400">{user.email}</p>
                    </div>
                  </div>
                  <div className="bg-forest border border-surface-border rounded-xl p-3 mb-4 flex items-center justify-between">
                    <span className="text-xs text-zinc-400 font-medium tracking-widest uppercase">Z-Wallet</span>
                    <span className="text-sm font-bold text-primary-400">{formatBalance(user.balance)}</span>
                  </div>
                  <button onClick={handleLogout} className="w-full bg-red-500/10 text-red-400 font-medium py-3 rounded-xl hover:bg-red-500/20 transition-colors">
                    Keluar Akun
                  </button>
                </div>
              </>
            ) : (
              <div className="pt-2">
                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="block w-full text-center bg-white text-black font-semibold py-3.5 rounded-full shadow-lg transition-colors">
                  Masuk Sistem
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
