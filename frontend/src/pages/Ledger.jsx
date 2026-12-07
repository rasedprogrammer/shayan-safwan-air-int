import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Download, Plus, Printer, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageHeader } from "@/components/common/PageHeader"
import { FilterBar } from "@/components/common/FilterBar"
import { DataTable } from "@/components/common/DataTable"
import { Pagination } from "@/components/common/Pagination"
import { SimpleSelect } from "@/components/common/SimpleSelect"
import { StatCard } from "@/components/common/StatCard"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { LedgerForm } from "@/components/forms/LedgerForm"
import { useAuth } from "@/context/AuthContext"
import { useListQuery } from "@/hooks/useListQuery"
import { customerService, ledgerService, reportService } from "@/services"
import { TRANSACTION_TYPES } from "@/config/constants"
import { downloadCSV } from "@/utils/export"
import { printStatement } from "@/utils/print"
import { formatCurrency, formatDate, today } from "@/utils/format"
import { getErrorMessage } from "@/utils/error"
import { StatusBadge } from "@/components/common/StatusBadge"

export default function Ledger() {
  const { hasPermission } = useAuth()
  const [searchParams] = useSearchParams()
  const { rows, pagination, loading, params, setParam, setPage, reset, refetch } = useListQuery(ledgerService.list, {
    customer: searchParams.get("customer") || "",
  })
  const [customers, setCustomers] = useState([])
  const [totals, setTotals] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    customerService
      .list({ limit: 500 })
      .then((r) => setCustomers(r.data || []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!hasPermission("reports")) return
    reportService
      .trialBalance()
      .then((r) => setTotals(r.data))
      .catch(() => {})
  }, [rows, hasPermission])

  const confirmDelete = async () => {
    setBusy(true)
    try {
      await ledgerService.remove(deleting._id)
      toast.success("Entry deleted")
      setDeleting(null)
      refetch()
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const printCustomerStatement = async () => {
    try {
      // const res = await ledgerService.byCustomer(params.customer)
      const res = await ledgerService.byCustomer(params.customer, {
      ...(params.startDate && { startDate: params.startDate }),
      ...(params.endDate && { endDate: params.endDate }),
    })



      printStatement(
        res.data.customer, 
        res.data.ledgers,
        res.data.previousBalance
      )
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
  }

  const exportCsv = () =>
    downloadCSV(
      `ledger-${today()}.csv`,
      ["Date", "Doc no", "Customer", "Description", "Debit", "Credit", "Balance"],
      rows.map((l) => [
        formatDate(l.date),
        l.docNo,
        l.customer?.name,
        l.description,
        l.transactionType === "debit" ? l.amount : "",
        l.transactionType === "credit" ? l.amount : "",
        l.balance,
      ])
    )

  const columns = [
    { header: "Date", cell: (l) => formatDate(l.date) },
    { header: "Doc no.", cell: (l) => <span className="font-mono text-xs font-semibold text-primary">{l.docNo}</span> },
    { header: "Customer", cell: (l) => <span className="font-medium">{l.customer?.name || "—"}</span> },
    {
      header: "Description",
      cell: (l) => (
        <div>
          <p>{l.description || "—"}</p>
          {l.remarks && <p className="text-xs text-muted-foreground">{l.remarks}</p>}
        </div>
      ),
    },
    { header: "Type", cell: (l) => <StatusBadge value={l.transactionType} /> },
    {
      header: "Debit",
      align: "right",
      cell: (l) => (l.transactionType === "debit" ? <span className="font-semibold text-red-600">{formatCurrency(l.amount)}</span> : "—"),
    },
    {
      header: "Credit",
      align: "right",
      cell: (l) => (l.transactionType === "credit" ? <span className="font-semibold text-emerald-600">{formatCurrency(l.amount)}</span> : "—"),
    },
    { header: "Balance", align: "right", cell: (l) => <span className="font-semibold">{formatCurrency(l.balance)}</span> },
    {
      header: "",
      align: "right",
      cell: (l) => (
        <Button variant="ghost" size="icon" title="Delete" onClick={() => setDeleting(l)}>
          <Trash2 className="text-destructive" />
        </Button>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Ledger"
        description="Customer ledger entries and balances"
        actions={
          <>
            {params.customer && (
              <Button variant="outline" onClick={printCustomerStatement}>
                <Printer /> Print statement
              </Button>
            )}
            <Button variant="outline" onClick={exportCsv} disabled={!rows.length}>
              <Download /> Export CSV
            </Button>
            <Button onClick={() => setFormOpen(true)}>
              <Plus /> New entry
            </Button>
          </>
        }
      />

      {totals && (
        <div className="mb-4 grid gap-4 sm:grid-cols-3">
          <StatCard title="Total debit" value={formatCurrency(totals.totalDebit)} tone="red" />
          <StatCard title="Total credit" value={formatCurrency(totals.totalCredit)} tone="green" />
          <StatCard title="Difference" value={formatCurrency(totals.difference)} tone="blue" />
        </div>
      )}

      <Card>
        <CardContent className="p-4">
          <FilterBar
            search={params.search}
            onSearch={(v) => setParam("search", v)}
            from={params.startDate}
            to={params.endDate}
            onFrom={(v) => setParam("startDate", v)}
            onTo={(v) => setParam("endDate", v)}
            onReset={reset}
          >
            <SimpleSelect
              className="w-[220px]"
              value={params.customer || "all"}
              onValueChange={(v) => setParam("customer", v === "all" ? "" : v)}
              options={[
                { value: "all", label: "All customers" },
                ...customers.map((c) => ({ value: c._id, label: `${c.name} (${c.accountCode})` })),
              ]}
            />
            <SimpleSelect
              className="w-[160px]"
              value={params.transactionType || "all"}
              onValueChange={(v) => setParam("transactionType", v)}
              options={[{ value: "all", label: "Debit + Credit" }, ...TRANSACTION_TYPES]}
            />
          </FilterBar>
          <DataTable columns={columns} rows={rows} loading={loading} emptyText="No ledger entries found." />
          <Pagination pagination={pagination} onPageChange={setPage} />
        </CardContent>
      </Card>

      <LedgerForm open={formOpen} onOpenChange={setFormOpen} defaultCustomerId={params.customer} onSaved={refetch} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this entry?"
        description={`Entry ${deleting?.docNo || ""} will be removed. Customer balances are not recalculated automatically.`}
        confirmText="Delete"
        loading={busy}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
