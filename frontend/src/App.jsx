import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import Login from "@/pages/Login"
import AppLayout from "@/components/layout/AppLayout"
import { ProtectedRoute } from "@/components/common/ProtectedRoute"
import { PageLoader } from "@/components/common/PageLoader"

const Dashboard = lazy(() => import("@/pages/Dashboard"))
const Tickets = lazy(() => import("@/pages/Tickets"))
const Customers = lazy(() => import("@/pages/Customers"))
const Ledger = lazy(() => import("@/pages/Ledger"))
const Vouchers = lazy(() => import("@/pages/Vouchers"))
const Reports = lazy(() => import("@/pages/Reports"))
const FinancialYears = lazy(() => import("@/pages/FinancialYears"))
const Users = lazy(() => import("@/pages/Users"))
const Settings = lazy(() => import("@/pages/Settings"))
const NotFound = lazy(() => import("@/pages/NotFound"))

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />

            <Route element={<ProtectedRoute permission="tickets" />}>
              <Route path="tickets" element={<Tickets />} />
            </Route>
            <Route element={<ProtectedRoute permission="customers" />}>
              <Route path="customers" element={<Customers />} />
            </Route>
            <Route element={<ProtectedRoute permission="ledgers" />}>
              <Route path="ledger" element={<Ledger />} />
            </Route>
            <Route element={<ProtectedRoute permission="vouchers" />}>
              <Route path="vouchers" element={<Vouchers />} />
            </Route>
            <Route element={<ProtectedRoute permission="reports" />}>
              <Route path="reports" element={<Reports />} />
            </Route>

            <Route path="financial-years" element={<FinancialYears />} />

            <Route element={<ProtectedRoute roles={["admin"]} />}>
              <Route path="users" element={<Users />} />
            </Route>

            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}
