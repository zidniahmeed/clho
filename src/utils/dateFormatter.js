/**
 * dateFormatter — Utilitas format tanggal untuk tampilan UI.
 */

/**
 * formatDate — Format ISO date string ke format tanggal Indonesia.
 * @param {string} isoString - ISO 8601 date string
 * @returns {string} e.g. "18 April 2026"
 */
export const formatDate = (isoString) => {
  if (!isoString) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(isoString))
}

/**
 * formatDateTime — Format ISO date string ke format tanggal + waktu.
 * @param {string} isoString
 * @returns {string} e.g. "18 April 2026, 07.35 WIB"
 */
export const formatDateTime = (isoString) => {
  if (!isoString) return '-'
  const date = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(isoString))
  return `${date} WIB`
}

/**
 * formatRelative — Format tanggal relatif (e.g. "2 jam lalu").
 * @param {string} isoString
 * @returns {string}
 */
export const formatRelative = (isoString) => {
  if (!isoString) return '-'
  const rtf = new Intl.RelativeTimeFormat('id', { numeric: 'auto' })
  const diff = (new Date(isoString) - new Date()) / 1000

  const thresholds = [
    { unit: 'year',   sec: 31536000 },
    { unit: 'month',  sec: 2592000 },
    { unit: 'week',   sec: 604800 },
    { unit: 'day',    sec: 86400 },
    { unit: 'hour',   sec: 3600 },
    { unit: 'minute', sec: 60 },
    { unit: 'second', sec: 1 },
  ]

  for (const { unit, sec } of thresholds) {
    if (Math.abs(diff) >= sec) {
      return rtf.format(Math.round(diff / sec), unit)
    }
  }
  return 'baru saja'
}
