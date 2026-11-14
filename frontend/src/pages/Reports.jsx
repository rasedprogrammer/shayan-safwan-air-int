import { useEffect, useState } from "react"
import { Download, Printer } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { PageHeader } from "@/components/common/PageHeader"
import { reportService } from "@/services"
import { COMPANY } from "@/config/constants"
import { downloadCSV, esc, printHtml, tableHtml } from "@/utils/export"
import { formatCurrency, today } from "@/utils/format"
import { getErrorMessage } from "@/utils/error"

const fmt = formatCurrency

// Each report: fetch(range) -> API body, cards(data) -> KPI list, table(data) -> { head, rows }
const REPORTS = [
  {
    id: "income",
    label: "Income statement",
    ranged: true,
    fetch: (r) => reportService.incomeStatement({ startDate: r.startDate, endDate: r.endDate }),
    cards: (d) => [
      { label: "Revenue", value: fmt(d.revenue?.totalRevenue) },
      { label: "Commission", value: fmt(d.revenue?.totalCommission) },
      { label: "Expenses", value: fmt(d.expenses?.totalExpenses) },
      { label: "Net income", value: fmt(d.netIncome) },
    ],
    table: (d) => ({
      head: ["Item", "Amount"],
      rows: [
        ["Total revenue", fmt(d.revenue?.totalRevenue)],
        ["Total commission", fmt(d.revenue?.totalCommission)],
        ["Total tax", fmt(d.revenue?.totalTax)],
        ["Total expenses", fmt(d.expenses?.totalExpenses)],
        ["Net income", fmt(d.netIncome)],
      ],
    }),
  },
  {
    id: "daily",
    label: "Daily sales",
    daily: true,
    fetch: (r) => reportService.dailySales({ date: r.date }),
    cards: (d) => [
      { label: "Tickets", value: d.summary?.total || 0 },
      { label: "Revenue", value: fmt(d.summary?.revenue) },
      { label: "Commission", value: fmt(d.summary?.commission) },
    ],
    table: (d) => ({
      head: ["Ticket #", "Passenger", "Route", "Airline", "PNR", "Amount"],
      rows: (d.tickets || []).map((t) => [t.ticketNumber, t.passenger?.name, t.route, t.airline, t.pnr, fmt(t.totalAmount)]),
    }),
  },
  {
    id: "ledger",
    label: "Ledger summary",
    ranged: true,
    fetch: (r) => reportService.ledgerSummary({ startDate: r.startDate, endDate: r.endDate }),
    cards: (d) => [
      { label: "Accounts", value: d.length },
      { label: "Total debit", value: fmt(d.reduce((s, x) => s + x.totalDebit, 0)) },
      { label: "Total credit", value: fmt(d.reduce((s, x) => s + x.totalCredit, 0)) },
    ],
    table: (d) => ({
      head: ["Code", "Customer", "Debit", "Credit", "Balance"],
      rows: d.map((x) => [x.accountCode, x.customerName, fmt(x.totalDebit), fmt(x.totalCredit), fmt(x.balance)]),
    }),
  },
  {
    id: "outstanding",
    label: "Outstanding",
    fetch: () => reportService.customerOutstanding(),
    cards: (d) => [
      { label: "Customers with dues", value: d.count },
      { label: "Total outstanding", value: fmt(d.totalOutstanding) },
    ],
    table: (d) => ({
      head: ["Code", "Customer", "Phone", "Balance"],
      rows: (d.customers || []).map((c) => [c.accountCode, c.name, c.phone, fmt(c.currentBalance)]),
    }),
  },
  {
    id: "trial",
    label: "Trial balance",
    fetch: () => reportService.trialBalance(),
    cards: (d) => [
      { label: "Total debit", value: fmt(d.totalDebit) },
      { label: "Total credit", value: fmt(d.totalCredit) },
      { label: "Difference", value: fmt(d.difference) },
    ],
    table: (d) => ({
      head: ["Particular", "Debit", "Credit"],
      rows: [["Ledger totals", fmt(d.totalDebit), fmt(d.totalCredit)]],
    }),
  },
]

function ReportPanel({ report, range }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    report
      .fetch(range)
      .then((res) => !cancelled && setData(res.data))
      .catch((e) => !cancelled && (toast.error(getErrorMessage(e)), setData(null)))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [report, range.startDate, range.endDate, range.date])

  if (loading) return <Skeleton className="h-56 w-full" />
  if (!data) return <p className="py-10 text-center text-sm text-muted-foreground">No data available.</p>

  const cards = report.cards(data)
  const { head, rows } = report.table(data)

  const exportCsv = () => downloadCSV(`${report.id}-${today()}.csv`, head, rows)
  const print = () => {
    const kpi = cards.map((c) => `<p><b>${esc(c.label)}:</b> ${esc(c.value)}</p>`).join("")
    printHtml(report.label, kpi + tableHtml(head, rows), COMPANY)
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">{c.label}</p>
              <p className="text-xl font-bold">{c.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">{report.label}</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={exportCsv}>
              <Download /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={print}>
              <Printer /> Print / PDF
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                {head.map((h) => (
                  <TableHead key={h}>{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={head.length} className="h-20 text-center text-muted-foreground">
                    No rows
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((r, i) => (
                  <TableRow key={i}>
                    {r.map((c, j) => (
                      <TableCell key={j}>{c}</TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default function Reports() {
  const [tab, setTab] = useState(REPORTS[0].id)
  const [range, setRange] = useState({ startDate: "", endDate: "", date: today() })
  const report = REPORTS.find((r) => r.id === tab)

  return (
    <div>
      <PageHeader title="Reports" description="Financial and sales reports with CSV and print export" />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="h-auto flex-wrap">
            {REPORTS.map((r) => (
              <TabsTrigger key={r.id} value={r.id}>
                {r.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {report.ranged && (
          <div className="flex items-center gap-2">
            <Input type="date" className="w-[150px]" value={range.startDate} onChange={(e) => setRange((r) => ({ ...r, startDate: e.target.value }))} />
            <span className="text-sm text-muted-foreground">to</span>
            <Input type="date" className="w-[150px]" value={range.endDate} onChange={(e) => setRange((r) => ({ ...r, endDate: e.target.value }))} />
          </div>
        )}
        {report.daily && (
          <Input type="date" className="w-[170px]" value={range.date} onChange={(e) => setRange((r) => ({ ...r, date: e.target.value }))} />
        )}
      </div>

      <ReportPanel key={report.id} report={report} range={range} />
    </div>
  )
}
