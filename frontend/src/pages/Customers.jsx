import { useState } from "react"
import { Link } from "react-router-dom"
import { BookOpen, Download, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageHeader } from "@/components/common/PageHeader"
import { FilterBar } from "@/components/common/FilterBar"
import { DataTable } from "@/components/common/DataTable"
import { Pagination } from "@/components/common/Pagination"
import { StatusBadge } from "@/components/common/StatusBadge"
import { SimpleSelect } from "@/components/common/SimpleSelect"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { CustomerForm } from "@/components/forms/CustomerForm"
import { useAuth } from "@/context/AuthContext"
import { useListQuery } from "@/hooks/useListQuery"
import { customerService } from "@/services"
import { CUSTOMER_TYPES } from "@/config/constants"
import { downloadCSV } from "@/utils/export"
import { formatCurrency, today } from "@/utils/format"
import { getErrorMessage } from "@/utils/error"

export default function Customers() {
  const { hasPermission } = useAuth()
  const { rows, pagination, loading, params, setParam, setPage, reset, refetch } = useListQuery(customerService.list)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  const confirmDelete = async () => {
    setBusy(true)
    try {
      await customerService.remove(deleting._id)
      toast.success("Customer deleted")
      setDeleting(null)
      refetch()
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const exportCsv = () =>
    downloadCSV(
      `customers-${today()}.csv`,
      ["Code", "Name", "Phone", "Email", "Type", "Balance"],
      rows.map((c) => [c.accountCode, c.name, c.phone, c.email, c.customerType, c.currentBalance])
    )

  const columns = [
    { header: "Code", cell: (c) => <span className="font-mono text-xs font-semibold text-primary">{c.accountCode}</span> },
    {
      header: "Customer",
      cell: (c) => (
        <div>
          <p className="font-medium">{c.name}</p>
          <p className="text-xs text-muted-foreground">{c.email || "—"}</p>
        </div>
      ),
    },
    { header: "Phone", accessor: "phone" },
    { header: "Type", cell: (c) => <StatusBadge value={c.customerType} /> },
    { header: "Status", cell: (c) => <StatusBadge value={c.isActive ? "active" : "inactive"} /> },
    { header: "Balance", align: "right", cell: (c) => <span className="font-semibold">{formatCurrency(c.currentBalance)}</span> },
    {
      header: "Actions",
      align: "right",
      cell: (c) => (
        <div className="flex justify-end gap-1">
          {hasPermission("ledgers") && (
            <Button variant="ghost" size="icon" title="Open ledger" asChild>
              <Link to={`/ledger?customer=${c._id}`}>
                <BookOpen />
              </Link>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            title="Edit"
            onClick={() => {
              setEditing(c)
              setFormOpen(true)
            }}
          >
            <Pencil />
          </Button>
          <Button variant="ghost" size="icon" title="Delete" onClick={() => setDeleting(c)}>
            <Trash2 className="text-destructive" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Customer and agent accounts with running balances"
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
              <Plus /> New customer
            </Button>
          </>
        }
      />

      <Card>
        <CardContent className="p-4">
          <FilterBar
            showDates={false}
            search={params.search}
            onSearch={(v) => setParam("search", v)}
            onReset={reset}
          >
            <SimpleSelect
              className="w-[160px]"
              value={params.customerType || "all"}
              onValueChange={(v) => setParam("customerType", v)}
              options={[{ value: "all", label: "All types" }, ...CUSTOMER_TYPES]}
            />
          </FilterBar>
          <DataTable columns={columns} rows={rows} loading={loading} emptyText="No customers found." />
          <Pagination pagination={pagination} onPageChange={setPage} />
        </CardContent>
      </Card>

      <CustomerForm open={formOpen} onOpenChange={setFormOpen} customer={editing} onSaved={refetch} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this customer?"
        description={`${deleting?.name || ""} will be permanently removed.`}
        confirmText="Delete"
        loading={busy}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
