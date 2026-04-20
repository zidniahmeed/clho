/**
 * formatCurrency — Format angka ke format Rupiah (IDR).
 * @param {number} amount - Jumlah dalam satuan Rupiah
 * @param {boolean} compact - Jika true, gunakan format pendek (e.g. 45K, 1,2Jt)
 * @returns {string}
 *
 * @example
 * formatCurrency(45000)        // "Rp 45.000"
 * formatCurrency(1200000)      // "Rp 1.200.000"
 * formatCurrency(45000, true)  // "Rp 45K"
 */
export const formatCurrency = (amount, compact = false) => {
  if (amount === null || amount === undefined) return 'Rp -'

  if (compact) {
    if (amount >= 1_000_000) return `Rp ${(amount / 1_000_000).toFixed(1).replace('.0', '')}Jt`
    if (amount >= 1_000)     return `Rp ${(amount / 1_000).toFixed(0)}K`
  }

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * formatBalance — Format saldo khusus untuk Navbar (selalu compact + singkat).
 * @param {number} balance
 * @returns {string}
 */
export const formatBalance = (balance) => formatCurrency(balance, true)
