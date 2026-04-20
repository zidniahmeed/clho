import { useState, useCallback, useRef } from 'react'

/**
 * usePagination — Custom hook untuk state pagination.
 * Digunakan bersama usePackageStore untuk kontrol halaman.
 *
 * @param {number} totalData  - Total item dari server (X-Total-Count)
 * @param {number} limit      - Item per halaman
 * @returns {{ currentPage, totalPages, goToPage, nextPage, prevPage, hasNext, hasPrev }}
 */
const usePagination = (totalData = 0, limit = 9) => {
  const [currentPage, setCurrentPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(totalData / limit))

  const goToPage = useCallback((page) => {
    const clamped = Math.min(Math.max(1, page), totalPages)
    setCurrentPage(clamped)
  }, [totalPages])

  const nextPage = useCallback(() => goToPage(currentPage + 1), [currentPage, goToPage])
  const prevPage = useCallback(() => goToPage(currentPage - 1), [currentPage, goToPage])

  return {
    currentPage,
    totalPages,
    goToPage,
    nextPage,
    prevPage,
    hasNext: currentPage < totalPages,
    hasPrev: currentPage > 1,
  }
}

export default usePagination
