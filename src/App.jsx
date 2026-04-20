import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import useAuthStore from './store/useAuthStore'
import Navbar from './components/Navbar'
import ProtectedRoute from './routes/ProtectedRoute'
import Login from './features/auth/Login'
import PackageList from './features/packages/PackageList'
import PackageDetail from './features/packages/PackageDetail'
import { SkeletonCard } from './components/Skeleton'
import CheckoutModal from './features/checkout/CheckoutModal'
import Toast from './components/Toast'

// ── Lazy-loaded routes (instruction-fe.md section 3) ────────────────────────
const TransactionHistory = lazy(() => import('./features/history/TransactionHistory'))
const Dashboard          = lazy(() => import('./features/dashboard/Dashboard'))

/**
 * PageLoader — Fallback UI saat lazy route sedang dimuat.
 */
const PageLoader = () => (
  <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
    {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
  </div>
)

/**
 * App — Root component dengan routing dan auth initialization.
 */
function App() {
  const initAuth = useAuthStore((state) => state.initAuth)

  // Rehydrate auth state dari localStorage saat app mount
  useEffect(() => {
    initAuth()
  }, [initAuth])

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-surface">
        <Navbar />
        <main>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public routes */}
              <Route path="/"                element={<PackageList />} />
              <Route path="/login"           element={<Login />} />
              <Route path="/packages/:id"    element={<PackageDetail />} />

              {/* Protected routes */}
              <Route
                path="/history"
                element={
                  <ProtectedRoute>
                    <TransactionHistory />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </Suspense>
        </main>

        {/* Global overlays — tersedia di semua halaman */}
        <CheckoutModal />
        <Toast />
      </div>
    </BrowserRouter>
  )
}

export default App
