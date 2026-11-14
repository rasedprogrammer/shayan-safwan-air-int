import { useState } from "react"
import { CheckCircle2, Lock, Plus } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { PageHeader } from "@/components/common/PageHeader"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { FinancialYearForm } from "@/components/forms/FinancialYearForm"
import { useAuth } from "@/context/AuthContext"
import { useFetch } from "@/hooks/useFetch"
import { financialYearService } from "@/services"
import { formatCurrency, formatDate } from "@/utils/format"
import { getErrorMessage } from "@/utils/error"

export default function FinancialYears() {
  const { hasRole } = useAuth()
  const isAdmin = hasRole("admin")
  const { data, loading, refetch } = useFetch(() => financialYearService.list(), [])
  const [formOpen, setFormOpen] = useState(false)
  const [closing, setClosing] = useState(null)
  const [busy, setBusy] = useState(false)

  const activate = async (fy) => {
    try {
      await financialYearService.activate(fy._id)
      toast.success(`${fy.name} is now active`)
      refetch()
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
  }

  const close = async () => {
    setBusy(true)
    try {
      await financialYearService.close(closing._id)
      toast.success("Financial year closed")
      setClosing(null)
      refetch()
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const years = Array.isArray(data) ? data : []

  return (
    <div>
      <PageHeader
        title="Financial year"
        description="Open, activate and close accounting periods"
        actions={
          isAdmin && (
            <Button onClick={() => setFormOpen(true)}>
              <Plus /> New financial year
            </Button>
          )
        }
      />

      {loading ? (
        <Skeleton className="h-32 w-full" />
      ) : years.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No financial years yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {years.map((fy) => (
            <Card key={fy._id} className={fy.isActive ? "border-emerald-500" : ""}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-lg font-bold">{fy.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(fy.startDate)} to {formatDate(fy.endDate)}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {fy.isActive && <Badge variant="success">Active</Badge>}
                    {fy.isClosed && <Badge variant="secondary">Closed</Badge>}
                  </div>
                </div>

                {fy.isClosed && (
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <p className="text-muted-foreground">Revenue</p>
                      <p className="font-semibold">{formatCurrency(fy.totalRevenue)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Expenses</p>
                      <p className="font-semibold">{formatCurrency(fy.totalExpenses)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Closing</p>
                      <p className="font-semibold">{formatCurrency(fy.closingBalance)}</p>
                    </div>
                  </div>
                )}

                {isAdmin && !fy.isClosed && (
                  <div className="flex gap-2">
                    {!fy.isActive && (
                      <Button size="sm" onClick={() => activate(fy)}>
                        <CheckCircle2 /> Activate
                      </Button>
                    )}
                    {fy.isActive && (
                      <Button size="sm" variant="destructive" onClick={() => setClosing(fy)}>
                        <Lock /> Close year
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <FinancialYearForm open={formOpen} onOpenChange={setFormOpen} onSaved={refetch} />
      <ConfirmDialog
        open={!!closing}
        onOpenChange={(o) => !o && setClosing(null)}
        title="Close this financial year?"
        description="Totals will be calculated and the year can no longer be activated."
        confirmText="Close year"
        loading={busy}
        onConfirm={close}
      />
    </div>
  )
}
