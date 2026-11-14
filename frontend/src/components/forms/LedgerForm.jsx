import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/common/FormField"
import { SimpleSelect } from "@/components/common/SimpleSelect"
import { customerService, ledgerService } from "@/services"
import { TRANSACTION_TYPES } from "@/config/constants"
import { today } from "@/utils/format"
import { getErrorMessage } from "@/utils/error"

const empty = () => ({ date: today(), customerId: "", transactionType: "debit", amount: "", description: "", remarks: "" })

export function LedgerForm({ open, onOpenChange, defaultCustomerId, onSaved }) {
  const [form, setForm] = useState(empty())
  const [customers, setCustomers] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setForm({ ...empty(), customerId: defaultCustomerId || "" })
    customerService
      .list({ limit: 500 })
      .then((r) => setCustomers(r.data || []))
      .catch(() => setCustomers([]))
  }, [open, defaultCustomerId])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    if (!form.customerId) return toast.error("Select a customer")
    setSaving(true)
    try {
      await ledgerService.create({ ...form, amount: Number(form.amount) })
      toast.success("Ledger entry saved")
      onOpenChange(false)
      onSaved?.()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New ledger entry</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Date" required>
              <Input type="date" required value={form.date} onChange={set("date")} />
            </FormField>
            <FormField label="Customer" required>
              <SimpleSelect
                value={form.customerId || undefined}
                onValueChange={(v) => setForm((f) => ({ ...f, customerId: v }))}
                placeholder="Select customer"
                options={customers.map((c) => ({ value: c._id, label: `${c.name} (${c.accountCode})` }))}
              />
            </FormField>
            <FormField label="Transaction type" required>
              <SimpleSelect
                value={form.transactionType}
                onValueChange={(v) => setForm((f) => ({ ...f, transactionType: v }))}
                options={TRANSACTION_TYPES}
              />
            </FormField>
            <FormField label="Amount (BDT)" required>
              <Input type="number" min="0" required value={form.amount} onChange={set("amount")} />
            </FormField>
            <FormField label="Description" className="sm:col-span-2">
              <Input value={form.description} onChange={set("description")} />
            </FormField>
            <FormField label="Remarks" className="sm:col-span-2">
              <Textarea value={form.remarks} onChange={set("remarks")} />
            </FormField>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />}
              Save entry
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
