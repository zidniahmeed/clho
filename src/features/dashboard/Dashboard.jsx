import useAuthStore from '../../store/useAuthStore'
import { formatCurrency } from '../../utils/formatCurrency'
import { Link } from 'react-router-dom'

/**
 * Dashboard — Halaman dashboard user (Protected Route).
 * Menampilkan info user, saldo Z-Wallet, dan shortcut ke fitur utama.
 * Shell — ekspansi di fase selanjutnya.
 */
const Dashboard = () => {
  const user = useAuthStore((state) => state.user)

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">Dashboard</h1>

      {user && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Profile Card */}
          <div className="glass-card p-6 flex items-center gap-4">
            <img src={user.avatar} alt={user.name} className="w-14 h-14 rounded-2xl ring-2 ring-primary-500/40" />
            <div>
              <p className="text-lg font-bold text-white">{user.name}</p>
              <p className="text-sm text-gray-400">{user.email}</p>
            </div>
          </div>

          {/* Balance Card */}
          <div className="glass-card p-6 bg-gradient-to-br from-primary-600/20 to-purple-600/10 border-primary-500/20">
            <p className="text-sm text-gray-400 mb-1">Saldo Z-Wallet</p>
            <p className="text-3xl font-extrabold gradient-text">{formatCurrency(user.balance)}</p>
            <p className="text-xs text-gray-500 mt-2">Update otomatis setiap transaksi</p>
          </div>

          {/* Quick Links */}
          <Link to="/" className="glass-card p-5 hover:border-primary-500/40 transition-all group">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center">
                <span className="text-xl">📦</span>
              </div>
              <div>
                <p className="font-semibold text-white">Beli Paket</p>
                <p className="text-xs text-gray-400">Browse semua paket data</p>
              </div>
            </div>
          </Link>

          <Link to="/history" className="glass-card p-5 hover:border-primary-500/40 transition-all group">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                <span className="text-xl">📋</span>
              </div>
              <div>
                <p className="font-semibold text-white">Riwayat</p>
                <p className="text-xs text-gray-400">Cek transaksi Anda</p>
              </div>
            </div>
          </Link>
        </div>
      )}
    </div>
  )
}

export default Dashboard
