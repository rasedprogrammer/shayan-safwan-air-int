import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/common/FormField"
import { SimpleSelect } from "@/components/common/SimpleSelect"
import { customerService } from "@/services"
import { CUSTOMER_TYPES } from "@/config/constants"
import { getErrorMessage } from "@/utils/error"

const empty = { name: "", phone: "", email: "", address: "", customerType: "individual", openingBalance: "0", notes: "" }

export function CustomerForm({ open, onOpenChange, customer, onSaved }) {
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setForm(
      customer
        ? {
            name: customer.name || "",
            phone: customer.phone || "",
            email: customer.email || "",
            address: customer.address || "",
            customerType: customer.customerType || "individual",
            openingBalance: String(customer.openingBalance ?? 0),
            notes: customer.notes || "",
          }
        : empty
    )
  }, [open, customer])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (customer) {
        const { openingBalance, ...rest } = form
        await customerService.update(customer._id, rest)
        toast.success("Customer updated")
      } else {
        await customerService.create({ ...form, openingBalance: Number(form.openingBalance || 0) })
        toast.success("Customer created")
      }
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
          <DialogTitle>{customer ? "Edit customer" : "New customer"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Name" required className="sm:col-span-2">
              <Input required value={form.name} onChange={set("name")} />
            </FormField>
            <FormField label="Phone" required>
              <Input required value={form.phone} onChange={set("phone")} />
            </FormField>
            <FormField label="Email">
              <Input type="email" value={form.email} onChange={set("email")} />
            </FormField>
            <FormField label="Type">
              <SimpleSelect
                value={form.customerType}
                onValueChange={(v) => setForm((f) => ({ ...f, customerType: v }))}
                options={CUSTOMER_TYPES}
              />
            </FormField>
            {!customer && (
              <FormField label="Opening balance (BDT)">
                <Input type="number" value={form.openingBalance} onChange={set("openingBalance")} />
              </FormField>
            )}
            <FormField label="Address" className="sm:col-span-2">
              <Textarea value={form.address} onChange={set("address")} />
            </FormField>
            <FormField label="Notes" className="sm:col-span-2">
              <Textarea value={form.notes} onChange={set("notes")} />
            </FormField>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />}
              {customer ? "Update" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
