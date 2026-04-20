import { useEffect } from 'react'
import useAuthStore from '../../store/useAuthStore'
import usePackageStore from '../../store/usePackageStore'
import { useNavigate } from 'react-router-dom'

import { SkeletonCard } from '../../components/Skeleton'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import { formatCurrency } from '../../utils/formatCurrency'
import useCheckoutStore from '../../store/useCheckoutStore'

/**
 * PackageList — Halaman utama daftar paket internet.
 * Fitur:
 * - Server-side pagination (9 per halaman)
 * - Filter: Provider, Kategori, Min/Max Harga, Min Quota
 * - Skeleton loading + empty state
 * - Klik nama/quota → navigasi ke PackageDetail
 */

const PROVIDERS = ['Telkomsel', 'XL', 'Indosat', 'Smartfren']
const CATEGORIES = ['Popular', 'Promo', 'Best Value']

const PackageList = () => {
  const navigate = useNavigate()
  const { packages, totalData, currentPage, isLoading, fetchPackages, setFilters, resetFilters, filters, errorMessage, isSlowNetwork } = usePackageStore()
  const { isAuthenticated } = useAuthStore(state => ({ isAuthenticated: state.isAuthenticated }))
  const { openCheckout } = useCheckoutStore()

  useEffect(() => {
    fetchPackages(1)
  }, [])

  const totalPages = Math.ceil(totalData / 9)
  const hasActiveFilter = filters.provider || filters.category || filters.minPrice || filters.maxPrice || filters.query

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      {/* Network slow indicator */}
      {isSlowNetwork && (
        <div className="mb-4 p-2 bg-yellow-500/10 border border-yellow-500/30 rounded-md text-yellow-300 text-sm text-center animate-pulse">
          Koneksi lambat… menunggu respons server.
        </div>
      )}
      {/* Error banner */}
      {errorMessage && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-md text-red-400 text-sm flex items-center justify-between">
          <span>{errorMessage}</span>
          <button onClick={() => fetchPackages(currentPage, filters)} className="ml-4 underline hover:text-red-300">
            Coba lagi
          </button>
        </div>
      )}
      {/* Header */}
      <div className="mb-16 lg:mb-20 text-center">
        <h1 className="text-5xl sm:text-7xl font-light text-white tracking-tight mb-4">
          Pilih Paket Data
        </h1>
        <p className="text-zinc-400 text-lg">{totalData} paket tersedia — beli dalam 3 klik!</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Filter Sidebar */}
        <aside className="w-full lg:w-[280px] flex-shrink-0 lg:sticky lg:top-24">
          <div className="bg-forest-dark border border-surface-border rounded-xl p-6 shadow-stacked">
            <h3 className="text-white font-medium mb-6 tracking-wide uppercase text-sm">Filter Paket</h3>

            {/* Search */}
            <div className="mb-6">
              <input
                id="filter-search"
                type="text"
                placeholder="Cari nama paket..."
                value={filters.query}
                onChange={(e) => setFilters({ query: e.target.value })}
                className="w-full bg-surface border border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-white
                           placeholder-zinc-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
              />
            </div>

            {/* Provider Pills */}
            <div className="mb-6">
              <p className="text-zinc-500 text-xs font-semibold mb-3 uppercase tracking-widest">Provider</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilters({ provider: '' })}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${!filters.provider ? 'bg-white text-black border-white' : 'bg-transparent text-zinc-400 border-zinc-700 hover:border-zinc-400'}`}
                >
                  Semua
                </button>
                {PROVIDERS.map((p) => (
                  <button
                    key={p}
                    onClick={() => setFilters({ provider: p })}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${filters.provider === p ? 'bg-white text-black border-white' : 'bg-transparent text-zinc-400 border-zinc-700 hover:border-zinc-400'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Pills */}
            <div className="mb-6">
              <p className="text-zinc-500 text-xs font-semibold mb-3 uppercase tracking-widest">Kategori</p>
              <div className="flex flex-col gap-1.5">
                <button
                  onClick={() => setFilters({ category: '' })}
                  className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${!filters.category ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-300'}`}
                >
                  Semua Kategori
                </button>
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setFilters({ category: c })}
                    className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${filters.category === c ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-300'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="mb-6">
              <p className="text-zinc-500 text-xs font-semibold mb-3 uppercase tracking-widest">Harga</p>
              <div className="flex items-center gap-2">
                <input
                  id="filter-min-price"
                  type="number"
                  placeholder="Min"
                  value={filters.minPrice}
                  onChange={(e) => setFilters({ minPrice: e.target.value })}
                  className="bg-surface border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white
                             placeholder-zinc-500 focus:outline-none focus:border-primary-500 w-full"
                />
                <span className="text-zinc-600 text-xs">—</span>
                <input
                  id="filter-max-price"
                  type="number"
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ maxPrice: e.target.value })}
                  className="bg-surface border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white
                             placeholder-zinc-500 focus:outline-none focus:border-primary-500 w-full"
                />
              </div>
            </div>

            {/* Min Quota */}
            <div className="mb-6">
              <p className="text-zinc-500 text-xs font-semibold mb-3 uppercase tracking-widest">Kuota Minimal</p>
              <div className="relative">
                <input
                  id="filter-min-quota"
                  type="number"
                  placeholder="0"
                  value={filters.minQuota || ''}
                  onChange={(e) => setFilters({ minQuota: e.target.value })}
                  className="w-full bg-surface border border-zinc-700 rounded-xl pl-4 pr-10 py-2.5 text-sm text-white
                             placeholder-zinc-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">GB</span>
              </div>
            </div>

            {hasActiveFilter && (
              <Button variant="ghost" size="sm" fullWidth onClick={resetFilters}>
                ✕ Reset Filter
              </Button>
            )}
          </div>
        </aside>

        {/* Package Grid */}
        <div className="flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {isLoading
              ? Array.from({ length: 9 }).map((_, i) => <SkeletonCard key={i} />)
              : packages.length === 0
                ? (
                  <div className="col-span-full flex flex-col items-center justify-center py-20 text-center bg-forest-dark/30 rounded-2xl border border-surface-border">
                    <div className="text-5xl mb-4 opacity-70">🔍</div>
                    <h3 className="text-lg font-semibold text-white mb-1">Paket tidak ditemukan</h3>
                    <p className="text-zinc-400 text-sm">Coba ubah filter atau kata kunci pencarian.</p>
                    {hasActiveFilter && (
                      <Button variant="secondary" size="sm" className="mt-6" onClick={resetFilters}>
                        Reset Filter
                      </Button>
                    )}
                  </div>
                )
                : packages.map((pkg) => (
                  <div key={pkg.id} className="glass-card p-6 flex flex-col gap-4 hover:-translate-y-1 hover:shadow-2xl
                                               transition-all duration-300 animate-fade-in group cursor-pointer border-[#1E2C31]">
                    <div className="flex items-start justify-between">
                      <span className="text-xs font-bold text-zinc-400 bg-white/5 px-2.5 py-1.5 rounded-full uppercase tracking-wider">
                        {pkg.provider}
                      </span>
                      <Badge variant={pkg.category}>{pkg.category}</Badge>
                    </div>

                    {/* Klik area → navigasi ke detail */}
                    <button
                      className="text-left mt-2"
                      onClick={() => navigate(`/packages/${pkg.id}`)}
                    >
                      <h3 className="font-semibold text-white text-[22px] leading-snug group-hover:text-zinc-300 transition-colors tracking-tight">
                        {pkg.name}
                      </h3>
                      <div className="flex items-baseline gap-1 mt-3">
                        <span className="text-5xl font-light text-white tracking-tight">{pkg.quota}</span>
                        <span className="text-zinc-400 text-sm font-medium ml-1">GB · {pkg.validity} hari</span>
                      </div>
                      <p className="text-zinc-400 text-sm mt-3 line-clamp-2 leading-relaxed font-light">{pkg.description}</p>
                    </button>

                    <div className="flex items-center justify-between pt-5 border-t border-surface-border mt-auto">
                      <span className="font-medium text-white text-xl tracking-tight">{formatCurrency(pkg.price)}</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => navigate(`/packages/${pkg.id}`)}
                          className="text-sm font-medium text-zinc-400 hover:text-white transition-colors px-2 py-1 mx-1"
                        >
                          Detail
                        </button>
                        {isAuthenticated ? (
                          <Button
                            id={`buy-btn-${pkg.id}`}
                            size="sm"
                            onClick={() => openCheckout(pkg)}
                          >
                            Beli
                          </Button>
                        ) : (
                          <Button
                            id={`login-btn-${pkg.id}`}
                            size="sm"
                            variant="secondary"
                            onClick={() => navigate('/login')}
                          >
                            Login
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
            }
          </div>

          {/* Pagination */}
          {totalPages > 1 && !isLoading && (
            <div className="flex items-center justify-center gap-2 mt-12 bg-forest-dark/50 py-4 rounded-full border border-surface-border">
              <Button
                variant="ghost"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => fetchPackages(currentPage - 1)}
              >
                ← Prev
              </Button>
              <span className="text-sm text-zinc-400 px-6 font-medium">
                Halaman {currentPage} dari {totalPages}
              </span>
              <Button
                variant="ghost"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => fetchPackages(currentPage + 1)}
              >
                Next →
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PackageList
