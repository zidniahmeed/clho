import axiosInstance from '../api/axiosInstance'

/**
 * packageService — Abstraksi API call untuk data paket internet.
 * Menggunakan server-side pagination via json-server query params.
 * Sesuai instruction.md section 5: gunakan _page dan _limit.
 */
const packageService = {
  /**
   * getAll — Fetch paket dengan pagination & filter.
   * json-server mengembalikan total count di header X-Total-Count.
   *
   * @param {number} page    - Halaman saat ini (1-indexed)
   * @param {object} filters - { provider, category, minPrice, maxPrice, query }
   * @param {number} limit   - Jumlah item per halaman (default 9)
   * @returns {{ data: Array, total: number }}
   */
  getAll: async (page = 1, filters = {}, limit = 9) => {
    const params = { _page: page, _limit: limit }

    if (filters.provider) params.provider = filters.provider
    if (filters.category) params.category = filters.category
    if (filters.query)    params.name_like = filters.query  // json-server full-text search

    // Price range filter (json-server: _gte dan _lte)
    if (filters.minPrice) params['price_gte'] = Number(filters.minPrice)
    if (filters.maxPrice) params['price_lte'] = Number(filters.maxPrice)

    // Quota minimum filter
    if (filters.minQuota) params['quota_gte'] = Number(filters.minQuota)

    const response = await axiosInstance.get('/packages', { params })
    const total = parseInt(response.headers['x-total-count'] || '0', 10)

    return { data: response.data, total }
  },

  /**
   * getById — Ambil detail satu paket berdasarkan ID.
   * @param {string} id
   */
  getById: (id) =>
    axiosInstance.get(`/packages/${id}`).then((res) => res.data),

  /**
   * getSimilar — Ambil paket serupa berdasarkan provider atau category.
   * Digunakan di halaman detail untuk Cross-selling.
   * @param {string} currentId   - ID paket saat ini (di-exclude dari hasil)
   * @param {object} params      - { provider, category }
   */
  getSimilar: async (currentId, { provider, category } = {}) => {
    const queries = []
    if (provider) queries.push(axiosInstance.get('/packages', { params: { provider, _limit: 4 } }))
    if (category) queries.push(axiosInstance.get('/packages', { params: { category, _limit: 4 } }))

    const results = await Promise.all(queries)
    const allPackages = results.flatMap((r) => r.data)

    // Deduplicate & exclude paket saat ini
    const seen = new Set([currentId])
    return allPackages.filter((p) => {
      if (seen.has(p.id)) return false
      seen.add(p.id)
      return true
    }).slice(0, 4)
  },
}

export default packageService
