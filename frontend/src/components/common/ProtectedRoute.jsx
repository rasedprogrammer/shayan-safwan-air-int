import { Navigate, Outlet, useLocation } from "react-router-dom"
import { ShieldAlert } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { PageLoader } from "./PageLoader"

function Forbidden() {
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-2 text-center">
      <ShieldAlert className="h-10 w-10 text-destructive" />
      <h2 className="text-lg font-semibold">Access denied</h2>
      <p className="text-sm text-muted-foreground">You do not have permission to open this page.</p>
    </div>
  )
}

export function ProtectedRoute({ permission, roles }) {
  const { user, loading, hasPermission, hasRole } = useAuth()
  const location = useLocation()

  if (loading) return <PageLoader />
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  if (roles && !hasRole(...roles)) return <Forbidden />
  if (permission && !hasPermission(permission)) return <Forbidden />
  return <Outlet />
}
