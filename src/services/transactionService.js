import axiosInstance from '../api/axiosInstance'

/**
 * transactionService — Abstraksi API call untuk transaksi & saldo.
 * Sesuai instruction.md section 4:
 *   - POST /transactions : catat riwayat
 *   - PATCH /users/:id   : update saldo user
 */
const transactionService = {
  /**
   * create — POST transaksi baru ke json-server.
   * @param {object} payload - Data transaksi
   * @returns {Promise<object>} Transaksi yang tersimpan (dengan ID dari server)
   */
  create: (payload) =>
    axiosInstance.post('/transactions', payload).then((res) => res.data),

  /**
   * deductBalance — PATCH saldo user setelah pembayaran Z-Wallet.
   * Logic: newBalance = previousBalance - price (dilakukan di sisi service, bukan store)
   *
   * @param {number} userId          - ID user yang membeli
   * @param {number} price           - Harga paket
   * @param {number} previousBalance - Saldo sebelum transaksi (untuk perhitungan)
   * @returns {Promise<object>} Updated user data dari server
   */
  deductBalance: (userId, price, previousBalance) =>
    axiosInstance
      .patch(`/users/${userId}`, { balance: previousBalance - price })
      .then((res) => res.data),

  /**
   * getByUser — Ambil riwayat transaksi user tertentu.
   * @param {number} userId
   * @param {number} page  - Pagination page
   * @param {number} limit - Items per page
   */
  getByUser: (userId, page = 1, limit = 10) =>
    axiosInstance
      .get('/transactions', {
        params: { userId, _page: page, _limit: limit, _sort: 'createdAt', _order: 'desc' },
      })
      .then((res) => ({
        data: res.data,
        total: parseInt(res.headers['x-total-count'] || '0', 10),
      })),
}

export default transactionService
