import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import packageService from '../../services/packageService'
import useCheckoutStore from '../../store/useCheckoutStore'
import useAuthStore from '../../store/useAuthStore'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import { SkeletonCard } from '../../components/Skeleton'
import { formatCurrency } from '../../utils/formatCurrency'

/**
 * PackageDetail — Halaman detail satu paket internet.
 * Fitur:
 * - Spesifikasi lengkap paket
 * - Tombol "Beli" → openCheckout (CheckoutModal global)
 * - "Paket Serupa" (Cross-selling) — instruksi.md section 3
 */
const PackageDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { openCheckout } = useCheckoutStore()
  const { isAuthenticated } = useAuthStore(state => ({ isAuthenticated: state.isAuthenticated }))

  const [pkg, setPkg] = useState(null)
  const [similar, setSimilar] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  
  const user = useAuthStore((state) => state.user)
  const [inputPhone, setInputPhone] = useState(user?.phoneNumber || '')

  useEffect(() => {
    setIsLoading(true)
    setNotFound(false)
    window.scrollTo(0, 0)

    packageService.getById(id)
      .then((data) => {
        setPkg(data)
        // Fetch paket serupa berdasarkan provider & category
        return packageService.getSimilar(id, {
          provider: data.provider,
          category: data.category,
        })
      })
      .then(setSimilar)
      .catch(() => setNotFound(true))
      .finally(() => setIsLoading(false))
  }, [id])

  // ── Loading State ────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="skeleton h-8 w-1/3 rounded-xl" />
          <div className="glass-card p-8 space-y-4">
            <div className="skeleton h-6 w-1/4 rounded" />
            <div className="skeleton h-16 w-1/2 rounded" />
            <div className="skeleton h-4 w-full rounded" />
            <div className="skeleton h-4 w-3/4 rounded" />
            <div className="skeleton h-12 w-48 rounded-xl mt-6" />
          </div>
        </div>
      </div>
    )
  }

  // ── Not Found / Error State ──────────────────────────────────────────────
  if (notFound || !pkg) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="text-6xl mb-4">📦</div>
        <h2 className="text-2xl font-bold text-white mb-2">Paket tidak ditemukan</h2>
        <p className="text-gray-400 mb-6">Paket yang kamu cari tidak tersedia atau sudah tidak aktif.</p>
        <Button onClick={() => navigate('/')}>← Kembali ke Daftar Paket</Button>
      </div>
    )
  }

  // ── Detail View ──────────────────────────────────────────────────────────
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12 pb-32 sm:pb-16 relative">
      {/* Breadcrumb */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors group pt-4"
      >
        <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform"
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Semua Paket
      </button>

      {/* Main Card */}
      <div className="glass-card p-8 sm:p-12 animate-fade-in">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-bold text-zinc-400 bg-white/5 px-2.5 py-1 rounded-full uppercase tracking-wider">
                {pkg.provider}
              </span>
              <Badge variant={pkg.category} />
            </div>
            <h1 className="text-4xl sm:text-5xl font-light text-white tracking-tight">{pkg.name}</h1>
          </div>
          <div className="text-right">
            <p className="text-sm text-zinc-500 mb-1 font-medium">Harga</p>
            <p className="text-4xl font-light text-white tracking-tight">{formatCurrency(pkg.price)}</p>
          </div>
        </div>

        {/* Quota Hero */}
        <div className="bg-gradient-to-br from-forest-dark to-surface-card border border-surface-border
                        rounded-[20px] p-8 mb-10 flex flex-col md:flex-row items-center gap-8 shadow-stacked">
          <div className="text-center md:text-left">
            <p className="text-7xl font-light text-white leading-none tracking-tight">{pkg.quota}</p>
            <p className="text-zinc-400 text-sm font-medium mt-2 tracking-wide uppercase">Gigabytes</p>
          </div>
          <div className="flex-1 w-full">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-surface/50 border border-surface-border rounded-xl p-4">
                <p className="text-xs text-zinc-500 mb-1">Masa Aktif</p>
                <p className="text-lg font-medium text-white">{pkg.validity} hari</p>
              </div>
              <div className="bg-surface/50 border border-surface-border rounded-xl p-4">
                <p className="text-xs text-zinc-500 mb-1">Kategori</p>
                <p className="text-lg font-medium text-white">{pkg.category}</p>
              </div>
              <div className="bg-surface/50 border border-surface-border rounded-xl p-4">
                <p className="text-xs text-zinc-500 mb-1">Provider</p>
                <p className="text-lg font-medium text-white">{pkg.provider}</p>
              </div>
              <div className="bg-surface/50 border border-surface-border rounded-xl p-4">
                <p className="text-xs text-zinc-500 mb-1">Harga/GB</p>
                <p className="text-lg font-medium text-white">
                  {formatCurrency(Math.round(pkg.price / pkg.quota))}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mb-10">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest mb-4">
            Deskripsi
          </h2>
          <p className="text-zinc-300 leading-relaxed text-lg font-light">{pkg.description}</p>
        </div>

        {/* Input Target Nomor */}
        <div className="mb-10">
          <label htmlFor="detail-phone" className="block text-sm font-semibold text-zinc-400 uppercase tracking-widest mb-3">
            Nomor Tujuan
          </label>
          <input
            id="detail-phone"
            type="tel"
            placeholder="Contoh: 08123456789"
            value={inputPhone}
            onChange={(e) => setInputPhone(e.target.value)}
            className="w-full bg-surface border border-zinc-700 rounded-xl px-5 py-4 text-white text-lg
                       placeholder-zinc-500 focus:outline-none focus:border-primary-500
                       focus:ring-1 focus:ring-primary-500 transition-colors shadow-inner max-w-sm"
          />
        </div>

        {/* CTA (Desktop Only) */}
        <div className="hidden sm:flex flex-col sm:flex-row gap-3">
{isAuthenticated ? (
  <Button
    id={`detail-buy-btn-${pkg.id}`}
    size="lg"
    className="max-w-sm"
    onClick={() => openCheckout(pkg, inputPhone)}
  >
    🛒 Beli Sekarang — <span className="font-light">{formatCurrency(pkg.price)}</span>
  </Button>
) : (
  <Button
    id={`detail-login-btn-${pkg.id}`}
    size="lg"
    className="max-w-sm"
    variant="secondary"
    onClick={() => navigate('/login')}
  >
    Login
  </Button>
)}
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate('/')}
          >
            Lihat Semua Paket
          </Button>
        </div>
      </div>

      {/* Similar Packages (Cross-selling) */}
      {similar.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-white mb-4">
            Paket Serupa dari <span className="gradient-text">{pkg.provider}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {similar.map((s) => (
              <button
                key={s.id}
                onClick={() => navigate(`/packages/${s.id}`)}
                className="glass-card p-4 text-left flex flex-col gap-3 hover:border-primary-500/40
                           transition-all duration-200 animate-fade-in"
              >
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold text-gray-400 bg-white/5 px-2 py-0.5 rounded-lg">
                    {s.provider}
                  </span>
                  <Badge variant={s.category} />
                </div>
                <div>
                  <p className="font-medium text-white text-lg">{s.name}</p>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-3xl font-light text-white tracking-tight">{s.quota}</span>
                    <span className="text-zinc-400 text-sm">GB · {s.validity} hari</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-surface-border">
                  <span className="font-medium text-white text-lg">{formatCurrency(s.price)}</span>
                  <span className="text-sm text-zinc-400 font-medium group-hover:text-white transition-colors">Lihat →</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky CTA */}
      <div className="sm:hidden fixed bottom-0 left-0 w-full p-4 bg-forest-dark/95 backdrop-blur-xl border-t border-surface-border z-40 animate-slide-up shadow-stacked">
        <Button
          id={`mobile-buy-btn-${pkg.id}`}
          size="lg"
          fullWidth
          onClick={() => openCheckout(pkg, inputPhone)}
        >
          🛒 Beli Sekarang — <span className="font-light">{formatCurrency(pkg.price)}</span>
        </Button>
      </div>
    </div>
  )
}

export default PackageDetail
