import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/common/FormField"
import { SimpleSelect } from "@/components/common/SimpleSelect"
import { voucherService } from "@/services"
import { PAYMENT_MODES, VOUCHER_TYPES } from "@/config/constants"
import { today } from "@/utils/format"
import { getErrorMessage } from "@/utils/error"

const empty = () => ({
  date: today(),
  voucherType: "cash_receipt",
  accountFrom: "",
  accountTo: "",
  amount: "",
  paymentMode: "cash",
  chequeNo: "",
  bankName: "",
  remarks: "",
})

export function VoucherForm({ open, onOpenChange, onSaved }) {
  const [form, setForm] = useState(empty())
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) setForm(empty())
  }, [open])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const setVal = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, amount: Number(form.amount) }
      if (form.paymentMode !== "cheque") {
        delete payload.chequeNo
      }
      await voucherService.create(payload)
      toast.success("Voucher created")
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
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>New voucher</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Date" required>
              <Input type="date" required value={form.date} onChange={set("date")} />
            </FormField>
            <FormField label="Voucher type" required>
              <SimpleSelect value={form.voucherType} onValueChange={setVal("voucherType")} options={VOUCHER_TYPES} />
            </FormField>
            <FormField label="From account" required>
              <Input required value={form.accountFrom} onChange={set("accountFrom")} />
            </FormField>
            <FormField label="To account" required>
              <Input required value={form.accountTo} onChange={set("accountTo")} />
            </FormField>
            <FormField label="Amount (BDT)" required>
              <Input type="number" min="0" required value={form.amount} onChange={set("amount")} />
            </FormField>
            <FormField label="Payment mode">
              <SimpleSelect value={form.paymentMode} onValueChange={setVal("paymentMode")} options={PAYMENT_MODES} />
            </FormField>
            {form.paymentMode === "cheque" && (
              <FormField label="Cheque no.">
                <Input value={form.chequeNo} onChange={set("chequeNo")} />
              </FormField>
            )}
            {(form.paymentMode === "cheque" || form.paymentMode === "bank_transfer") && (
              <FormField label="Bank name">
                <Input value={form.bankName} onChange={set("bankName")} />
              </FormField>
            )}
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
              Save voucher
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
