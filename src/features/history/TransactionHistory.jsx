import { useEffect, useState } from 'react'
import useAuthStore from '../../store/useAuthStore'
import transactionService from '../../services/transactionService'
import { formatCurrency } from '../../utils/formatCurrency'
import { formatDateTime, formatRelative } from '../../utils/dateFormatter'
import Skeleton from '../../components/Skeleton'

/**
 * TransactionHistory — Halaman riwayat transaksi user (Protected Route).
 * Fetch dari GET /transactions?userId=:id dengan pagination.
 * Shell — implementasi lengkap (infinite scroll / pagination) di fase berikutnya.
 */
const TransactionHistory = () => {
  const user = useAuthStore((state) => state.user)
  const [transactions, setTransactions] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    setIsLoading(true)
    transactionService
      .getByUser(user.id, 1, 20)
      .then(({ data }) => setTransactions(data))
      .finally(() => setIsLoading(false))
  }, [user])

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-4xl font-light text-white tracking-tight mb-10">Riwayat Transaksi</h1>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="glass-card p-4 animate-pulse">
              <div className="flex items-center gap-4">
                <Skeleton className="w-10 h-10 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3 rounded" />
                  <Skeleton className="h-3 w-1/4 rounded" />
                </div>
                <Skeleton className="h-5 w-24 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📭</div>
          <h3 className="text-lg font-semibold text-white mb-1">Belum ada transaksi</h3>
          <p className="text-gray-400 text-sm">Yuk beli paket data pertama kamu!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((tx) => (
            <div key={tx.id} className="glass-card p-5 flex items-center gap-5 hover:border-zinc-700 transition-all cursor-default">
              <div className="w-12 h-12 rounded-full bg-forest border border-surface-border
                              flex items-center justify-center flex-shrink-0 shadow-inner">
                <svg className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-lg font-medium text-white truncate">{tx.packageName}</p>
                <p className="text-sm text-zinc-400 mt-1">{tx.provider} · {formatRelative(tx.createdAt)}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-lg font-medium text-white">{formatCurrency(tx.price)}</p>
                <p className="text-sm text-zinc-500 mt-1">{tx.paymentMethod}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TransactionHistory
