import { Navigate, useLocation } from 'react-router-dom'
import useAuthStore from '../store/useAuthStore'

/**
 * ProtectedRoute — HOC untuk melindungi rute yang membutuhkan autentikasi.
 * Jika user belum login, redirect ke /login dengan menyimpan lokasi asal
 * (agar user diarahkan kembali setelah login sukses).
 *
 * @param {React.ReactNode} children - Komponen yang dilindungi
 *
 * @example
 * <Route path="/history" element={<ProtectedRoute><TransactionHistory /></ProtectedRoute>} />
 */
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}

export default ProtectedRoute
