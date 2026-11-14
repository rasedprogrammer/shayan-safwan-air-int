import { NavLink } from "react-router-dom"
import { Plane } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { NAV_ITEMS } from "@/config/navigation"
import { cn } from "@/lib/utils"

export function Sidebar({ open, onClose }) {
  const { hasPermission, hasRole } = useAuth()

  const items = NAV_ITEMS.filter(
    (i) => (!i.permission || hasPermission(i.permission)) && (!i.roles || hasRole(...i.roles))
  )

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={onClose} />}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r bg-card transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center gap-3 border-b px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Plane className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight">Shayan Safwan Air International</p>
            <p className="text-xs text-muted-foreground">Back Office</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t p-4 text-xs text-muted-foreground">v2.0.0</div>
      </aside>
    </>
  )
}
