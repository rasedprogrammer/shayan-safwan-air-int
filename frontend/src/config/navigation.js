import {
  LayoutDashboard,
  Plane,
  Users,
  BookOpen,
  Receipt,
  BarChart3,
  CalendarRange,
  ShieldCheck,
  Settings,
} from "lucide-react"

export const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/tickets", label: "Tickets", icon: Plane, permission: "tickets" },
  { to: "/customers", label: "Customers", icon: Users, permission: "customers" },
  { to: "/ledger", label: "Ledger", icon: BookOpen, permission: "ledgers" },
  { to: "/vouchers", label: "Vouchers", icon: Receipt, permission: "vouchers" },
  { to: "/reports", label: "Reports", icon: BarChart3, permission: "reports" },
  { to: "/financial-years", label: "Financial Year", icon: CalendarRange },
  { to: "/users", label: "Users", icon: ShieldCheck, roles: ["admin"] },
  { to: "/settings", label: "Settings", icon: Settings },
]
