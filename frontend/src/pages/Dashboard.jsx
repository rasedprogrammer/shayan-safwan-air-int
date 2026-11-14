import { Link } from "react-router-dom"
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Banknote, Plane, TrendingUp, Users } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/common/PageHeader"
import { StatCard } from "@/components/common/StatCard"
import { StatusBadge } from "@/components/common/StatusBadge"
import { useAuth } from "@/context/AuthContext"
import { useFetch } from "@/hooks/useFetch"
import { customerService, reportService, ticketService, voucherService } from "@/services"
import { CHART_COLORS } from "@/config/constants"
import { formatCurrency, formatDate, titleCase } from "@/utils/format"

export default function Dashboard() {
  const { user, hasPermission } = useAuth()

  const { data, loading } = useFetch(async () => {
    const safe = (p) => p.then((r) => r.data).catch(() => null)
    const [ticketStats, customerStats, income, recent, voucherStats] = await Promise.all([
      hasPermission("tickets") ? safe(ticketService.stats()) : null,
      hasPermission("customers") ? safe(customerService.stats()) : null,
      hasPermission("reports") ? safe(reportService.incomeStatement()) : null,
      hasPermission("tickets") ? ticketService.list({ limit: 6 }).then((r) => r.data).catch(() => []) : [],
      hasPermission("vouchers") ? safe(voucherService.stats()) : null,
    ])
    return { ticketStats, customerStats, income, recent, voucherStats }
  }, [])

  const summary = data?.ticketStats?.summary || {}
  const airlines = (data?.ticketStats?.airlineBreakdown || []).map((a) => ({ name: a._id, value: a.revenue }))
  const routes = (data?.ticketStats?.routeBreakdown || []).slice(0, 6).map((r) => ({ name: r._id, tickets: r.count }))
  const refs = data?.ticketStats?.refBreakdown || []

  return (
    <div>
      <PageHeader title="Dashboard" description={`Welcome back, ${user?.name}`} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total revenue"
          value={formatCurrency(summary.revenue)}
          hint={`${summary.issued ?? 0} issued tickets`}
          icon={TrendingUp}
          tone="blue"
          loading={loading}
        />
        <StatCard
          title="Tickets"
          value={summary.total ?? 0}
          hint={`${summary.cancelled ?? 0} cancelled`}
          icon={Plane}
          tone="green"
          loading={loading}
        />
        <StatCard
          title="Customers"
          value={data?.customerStats?.total ?? 0}
          hint="Registered accounts"
          icon={Users}
          tone="purple"
          loading={loading}
        />
        <StatCard
          title="Outstanding"
          value={formatCurrency(data?.customerStats?.outstanding)}
          hint="Total customer balance"
          icon={Banknote}
          tone="orange"
          loading={loading}
        />
      </div>

      {data?.income && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-base">Income statement</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Revenue</p>
              <p className="text-xl font-bold text-emerald-600">{formatCurrency(data.income.revenue?.totalRevenue)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Expenses</p>
              <p className="text-xl font-bold text-red-600">{formatCurrency(data.income.expenses?.totalExpenses)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Net income</p>
              <p className="text-xl font-bold">{formatCurrency(data.income.netIncome)}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue by airline</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {airlines.length === 0 ? (
              <p className="pt-20 text-center text-sm text-muted-foreground">No data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={airlines} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} label>
                    {airlines.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(v)} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top routes (tickets)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {routes.length === 0 ? (
              <p className="pt-20 text-center text-sm text-muted-foreground">No data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={routes}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="tickets" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Recent tickets</CardTitle>
            {hasPermission("tickets") && (
              <Button variant="ghost" size="sm" asChild>
                <Link to="/tickets">View all</Link>
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-2">
            {(data?.recent || []).length === 0 && <p className="text-sm text-muted-foreground">No tickets to show.</p>}
            {(data?.recent || []).map((t) => (
              <div key={t._id} className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <p className="text-sm font-medium">{t.passenger?.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {t.route} · {t.airline} · {formatDate(t.issueDate)} · {t.reference}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{formatCurrency(t.totalAmount)}</p>
                  <StatusBadge value={t.paymentStatus} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Vouchers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {(data?.voucherStats || []).length === 0 && <p className="text-sm text-muted-foreground">No vouchers yet.</p>}
              {(data?.voucherStats || []).map((v) => (
                <div key={v._id} className="flex items-center justify-between text-sm">
                  <span>{titleCase(v._id)}</span>
                  <span className="font-semibold">{formatCurrency(v.total)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">By reference</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {refs.length === 0 && <p className="text-sm text-muted-foreground">No data yet.</p>}
              {refs.slice(0, 5).map((r) => (
                <div key={r._id} className="flex items-center justify-between text-sm">
                  <span>
                    {r._id} <span className="text-muted-foreground">({r.count})</span>
                  </span>
                  <span className="font-semibold">{formatCurrency(r.revenue)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
