import { useState } from "react"
import { Download, Plus, Printer, XCircle } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageHeader } from "@/components/common/PageHeader"
import { FilterBar } from "@/components/common/FilterBar"
import { DataTable } from "@/components/common/DataTable"
import { Pagination } from "@/components/common/Pagination"
import { SimpleSelect } from "@/components/common/SimpleSelect"
import { StatCard } from "@/components/common/StatCard"
import { StatusBadge } from "@/components/common/StatusBadge"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { VoucherForm } from "@/components/forms/VoucherForm"
import { useFetch } from "@/hooks/useFetch"
import { useListQuery } from "@/hooks/useListQuery"
import { voucherService } from "@/services"
import { VOUCHER_TYPES } from "@/config/constants"
import { downloadCSV } from "@/utils/export"
import { printVoucher } from "@/utils/print"
import { formatCurrency, formatDate, titleCase, today } from "@/utils/format"
import { getErrorMessage } from "@/utils/error"

const TONES = { cash_receipt: "green", bank_receipt: "blue", cash_payment: "red", bank_payment: "orange" }

export default function Vouchers() {
  const { rows, pagination, loading, params, setParam, setPage, reset, refetch } = useListQuery(voucherService.list)
  const { data: stats, refetch: refetchStats } = useFetch(() => voucherService.stats(), [])
  const [formOpen, setFormOpen] = useState(false)
  const [cancelling, setCancelling] = useState(null)
  const [busy, setBusy] = useState(false)

  const reload = () => {
    refetch()
    refetchStats()
  }

  const confirmCancel = async () => {
    setBusy(true)
    try {
      await voucherService.remove(cancelling._id)
      toast.success("Voucher cancelled")
      setCancelling(null)
      reload()
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const exportCsv = () =>
    downloadCSV(
      `vouchers-${today()}.csv`,
      ["Voucher no", "Date", "Type", "From", "To", "Mode", "Status", "Amount"],
      rows.map((v) => [v.voucherNo, formatDate(v.date), v.voucherType, v.accountFrom, v.accountTo, v.paymentMode, v.status, v.amount])
    )

  const columns = [
    { header: "Voucher no.", cell: (v) => <span className="font-mono text-xs font-semibold text-primary">{v.voucherNo}</span> },
    { header: "Date", cell: (v) => formatDate(v.date) },
    { header: "Type", cell: (v) => <StatusBadge value={v.voucherType} /> },
    { header: "From", accessor: "accountFrom" },
    { header: "To", accessor: "accountTo" },
    { header: "Mode", cell: (v) => titleCase(v.paymentMode) },
    { header: "Status", cell: (v) => <StatusBadge value={v.status} /> },
    { header: "Amount", align: "right", cell: (v) => <span className="font-semibold">{formatCurrency(v.amount)}</span> },
    {
      header: "Actions",
      align: "right",
      cell: (v) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon" title="Print" onClick={() => printVoucher(v)}>
            <Printer />
          </Button>
          <Button variant="ghost" size="icon" title="Cancel voucher" disabled={v.status === "cancelled"} onClick={() => setCancelling(v)}>
            <XCircle className="text-destructive" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Vouchers"
        description="Cash and bank receipts and payments"
        actions={
          <>
            <Button variant="outline" onClick={exportCsv} disabled={!rows.length}>
              <Download /> Export CSV
            </Button>
            <Button onClick={() => setFormOpen(true)}>
              <Plus /> New voucher
            </Button>
          </>
        }
      />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {VOUCHER_TYPES.map((t) => {
          const s = (stats || []).find((x) => x._id === t.value)
          return (
            <StatCard key={t.value} title={t.label} value={formatCurrency(s?.total)} hint={`${s?.count || 0} vouchers`} tone={TONES[t.value]} />
          )
        })}
      </div>

      <Card>
        <CardContent className="p-4">
          <FilterBar
            showDates
            search={params.search}
            onSearch={(v) => setParam("search", v)}
            from={params.startDate}
            to={params.endDate}
            onFrom={(v) => setParam("startDate", v)}
            onTo={(v) => setParam("endDate", v)}
            onReset={reset}
          >
            <SimpleSelect
              className="w-[170px]"
              value={params.voucherType || "all"}
              onValueChange={(v) => setParam("voucherType", v)}
              options={[{ value: "all", label: "All types" }, ...VOUCHER_TYPES]}
            />
          </FilterBar>
          <DataTable columns={columns} rows={rows} loading={loading} emptyText="No vouchers found." />
          <Pagination pagination={pagination} onPageChange={setPage} />
        </CardContent>
      </Card>

      <VoucherForm open={formOpen} onOpenChange={setFormOpen} onSaved={reload} />
      <ConfirmDialog
        open={!!cancelling}
        onOpenChange={(o) => !o && setCancelling(null)}
        title="Cancel this voucher?"
        description={`Voucher ${cancelling?.voucherNo || ""} will be marked as cancelled.`}
        confirmText="Cancel voucher"
        loading={busy}
        onConfirm={confirmCancel}
      />
    </div>
  )
}
