import { useState, useEffect, useRef } from 'react'

/**
 * useDebounce — Custom hook untuk delay eksekusi nilai (search input).
 * Mencegah terlalu banyak API call saat user mengetik.
 *
 * @param {any}    value  - Nilai yang di-debounce
 * @param {number} delay  - Delay dalam ms (default 400ms)
 * @returns {any} Nilai yang sudah di-debounce
 *
 * @example
 * const debouncedQuery = useDebounce(searchQuery, 400)
 * useEffect(() => { fetchPackages(1, { query: debouncedQuery }) }, [debouncedQuery])
 */
const useDebounce = (value, delay = 400) => {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}

export default useDebounce
