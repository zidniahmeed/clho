/**
 * Skeleton — Komponen loading placeholder sesuai instruction-fe.md section 3.
 * Meniru bentuk Package Card saat data sedang di-fetch dari json-server.
 */

/**
 * SkeletonCard — Placeholder untuk Package Card
 */
export const SkeletonCard = () => (
  <div className="glass-card p-5 space-y-4 animate-pulse">
    <div className="flex items-start justify-between">
      <div className="skeleton h-5 w-16 rounded-full" />
      <div className="skeleton h-5 w-20 rounded-full" />
    </div>
    <div className="space-y-2">
      <div className="skeleton h-4 w-3/4 rounded" />
      <div className="skeleton h-3 w-full rounded" />
      <div className="skeleton h-3 w-2/3 rounded" />
    </div>
    <div className="flex items-center justify-between pt-2">
      <div className="skeleton h-8 w-24 rounded-lg" />
      <div className="skeleton h-9 w-20 rounded-xl" />
    </div>
  </div>
)

/**
 * SkeletonText — Placeholder inline text
 */
export const SkeletonText = ({ className = '' }) => (
  <div className={`skeleton rounded ${className}`} />
)

/**
 * Skeleton — Generic skeleton block
 */
const Skeleton = ({ className = '' }) => (
  <div className={`skeleton ${className}`} />
)

export default Skeleton
