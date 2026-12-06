import { useState } from "react"
import { Download, Pencil, Plus, Printer, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageHeader } from "@/components/common/PageHeader"
import { FilterBar } from "@/components/common/FilterBar"
import { DataTable } from "@/components/common/DataTable"
import { Pagination } from "@/components/common/Pagination"
import { StatusBadge } from "@/components/common/StatusBadge"
import { SimpleSelect } from "@/components/common/SimpleSelect"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { TicketForm } from "@/components/forms/TicketForm"
import { useListQuery } from "@/hooks/useListQuery"
import { ticketService } from "@/services"
import { PAYMENT_STATUS, TICKET_STATUS } from "@/config/constants"
import { downloadCSV } from "@/utils/export"
import { printTicket } from "@/utils/print"
import { formatCurrency, formatDate, today } from "@/utils/format"
import { getErrorMessage } from "@/utils/error"

const withAll = (opts, label) => [{ value: "all", label }, ...opts]

export default function Tickets() {
  const { rows, pagination, loading, params, setParam, setPage, reset, refetch } = useListQuery(ticketService.list)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [cancelling, setCancelling] = useState(null)
  const [busy, setBusy] = useState(false)

  const sortedRows = [...rows].sort(
  (a, b) => new Date(b.ticketNumber) - new Date(a.ticketNumber)
)

  const confirmCancel = async () => {
    setBusy(true)
    try {
      await ticketService.remove(cancelling._id)
      toast.success("Ticket cancelled")
      setCancelling(null)
      refetch()
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const exportCsv = () =>
    downloadCSV(
      `tickets-${today()}.csv`,
      ["Ticket no", "Passenger", "Passport", "Route", "Airline", "PNR", "Reference", "Flight date", "Status", "Payment", "Amount"],
      rows.map((t) => [
        t.ticketNumber,
        t.passenger?.name,
        t.passenger?.passport,
        t.route,
        t.airline,
        t.pnr,
        t.reference,
        formatDate(t.flightDate),
        t.status,
        t.paymentStatus,
        t.totalAmount,
      ])
    )

  const columns = [
    { header: "Ticket #", cell: (t) => <span className="font-mono text-xs font-semibold text-primary">{t.ticketNumber}</span> },
    {
      header: "Passenger",
      cell: (t) => (
        <div>
          <p className="font-medium">{t.passenger?.name}</p>
          <p className="text-xs text-muted-foreground">{t.passenger?.passport || "—"}</p>
        </div>
      ),
    },
    {
      header: "Route",
      cell: (t) => (
        <div>
          <p className="font-medium">{t.route}</p>
          <p className="text-xs text-muted-foreground">{formatDate(t.flightDate)}</p>
        </div>
      ),
    },
    { header: "Airline", cell: (t) => <Badge variant="info">{t.airline}</Badge> },
    { header: "PNR", cell: (t) => <span className="font-mono text-xs">{t.pnr}</span> },
    { header: "Reference", accessor: "reference" },
    { header: "Status", cell: (t) => <StatusBadge value={t.status} /> },
    { header: "Payment", cell: (t) => <StatusBadge value={t.paymentStatus} /> },
    { header: "Amount", align: "right", cell: (t) => <span className="font-semibold">{formatCurrency(t.totalAmount)}</span> },
    {
      header: "Actions",
      align: "right",
      cell: (t) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            title="Edit"
            onClick={() => {
              setEditing(t)
              setFormOpen(true)
            }}
          >
            <Pencil />
          </Button>
          <Button variant="ghost" size="icon" title="Print invoice" onClick={() => printTicket(t)}>
            <Printer />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            title="Cancel ticket"
            disabled={t.status === "cancelled"}
            onClick={() => setCancelling(t)}
          >
            <Trash2 className="text-destructive" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Tickets"
        description="Issue, track and invoice flight tickets"
        actions={
          <>
            <Button variant="outline" onClick={exportCsv} disabled={!rows.length}>
              <Download /> Export CSV
            </Button>
            <Button
              onClick={() => {
                setEditing(null)
                setFormOpen(true)
              }}
            >
              <Plus /> New ticket
            </Button>
          </>
        }
      />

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
              className="w-[140px]"
              value={params.status || "all"}
              onValueChange={(v) => setParam("status", v)}
              options={withAll(TICKET_STATUS, "All status")}
            />
            <SimpleSelect
              className="w-[140px]"
              value={params.paymentStatus || "all"}
              onValueChange={(v) => setParam("paymentStatus", v)}
              options={withAll(PAYMENT_STATUS, "All payments")}
            />
          </FilterBar>

          <DataTable columns={columns} rows={sortedRows} loading={loading} emptyText="No tickets found." />
          <Pagination pagination={pagination} onPageChange={setPage} />
        </CardContent>
      </Card>

      <TicketForm open={formOpen} onOpenChange={setFormOpen} ticket={editing} onSaved={refetch} />
      <ConfirmDialog
        open={!!cancelling}
        onOpenChange={(o) => !o && setCancelling(null)}
        title="Cancel this ticket?"
        description={`Ticket ${cancelling?.ticketNumber || ""} will be marked as cancelled.`}
        confirmText="Cancel ticket"
        loading={busy}
        onConfirm={confirmCancel}
      />
    </div>
  )
}
