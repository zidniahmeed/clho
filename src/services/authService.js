import axiosInstance from '../api/axiosInstance'

/**
 * authService — Abstraksi semua API call yang berkaitan dengan autentikasi.
 * Sesuai pola instruction-fe.md: jangan panggil axios langsung di komponen.
 */
const authService = {
  /**
   * findByEmail — Cari user berdasarkan email di json-server.
   * Digunakan di authStore.login() untuk dummy auth.
   * @param {string} email
   * @returns {Promise<Array>} Array of matching users
   */
  findByEmail: (email) =>
    axiosInstance.get('/users', { params: { email } }).then((res) => res.data),

  /**
   * getUserById — Ambil data user terbaru dari server.
   * Berguna untuk refresh saldo setelah transaksi.
   * @param {number} id
   */
  getUserById: (id) =>
    axiosInstance.get(`/users/${id}`).then((res) => res.data),

  /**
   * updateUser — PATCH user data (partial update).
   * @param {number} id
   * @param {object} payload - Partial user data
   */
  updateUser: (id, payload) =>
    axiosInstance.patch(`/users/${id}`, payload).then((res) => res.data),
}

export default authService
