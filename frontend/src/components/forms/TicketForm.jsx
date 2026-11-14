import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/common/FormField"
import { SimpleSelect } from "@/components/common/SimpleSelect"
import { customerService, ticketService } from "@/services"
import { PAYMENT_STATUS, TICKET_STATUS } from "@/config/constants"
import { formatCurrency, toInputDate, today } from "@/utils/format"
import { getErrorMessage } from "@/utils/error"

const empty = () => ({
  passengerName: "",
  passport: "",
  phone: "",
  issueDate: today(),
  flightDate: "",
  route: "",
  airline: "",
  pnr: "",
  fare: "",
  commission: "0",
  tax: "0",
  count: "1",
  reference: "",
  customerId: "none",
  status: "issued",
  paymentStatus: "unpaid",
  notes: "",
})

export function TicketForm({ open, onOpenChange, ticket, onSaved }) {
  const [form, setForm] = useState(empty())
  const [customers, setCustomers] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    customerService
      .list({ limit: 500 })
      .then((r) => setCustomers(r.data || []))
      .catch(() => setCustomers([]))
    if (ticket) {
      setForm({
        passengerName: ticket.passenger?.name || "",
        passport: ticket.passenger?.passport || "",
        phone: ticket.passenger?.phone || "",
        issueDate: toInputDate(ticket.issueDate),
        flightDate: toInputDate(ticket.flightDate),
        route: ticket.route || "",
        airline: ticket.airline || "",
        pnr: ticket.pnr || "",
        fare: String(ticket.fare ?? ""),
        commission: String(ticket.commission ?? 0),
        tax: String(ticket.tax ?? 0),
        count: String(ticket.count ?? 1),
        reference: ticket.reference || "",
        customerId: ticket.customer?._id || "none",
        status: ticket.status || "issued",
        paymentStatus: ticket.paymentStatus || "unpaid",
        notes: ticket.notes || "",
      })
    } else {
      setForm(empty())
    }
  }, [open, ticket])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const setVal = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  const total = Number(form.fare || 0) + Number(form.tax || 0) - Number(form.commission || 0)

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const customerId = form.customerId === "none" ? null : form.customerId
      const common = {
        issueDate: form.issueDate,
        flightDate: form.flightDate,
        route: form.route,
        airline: form.airline,
        pnr: form.pnr,
        fare: Number(form.fare),
        commission: Number(form.commission || 0),
        tax: Number(form.tax || 0),
        count: Number(form.count || 1),
        reference: form.reference,
        status: form.status,
        paymentStatus: form.paymentStatus,
        notes: form.notes,
      }
      if (ticket) {
        await ticketService.update(ticket._id, {
          ...common,
          passenger: { name: form.passengerName, passport: form.passport, phone: form.phone },
          totalAmount: total,
          customer: customerId,
        })
        toast.success("Ticket updated")
      } else {
        await ticketService.create({
          ...common,
          passengerName: form.passengerName,
          passport: form.passport,
          phone: form.phone,
          customerId,
        })
        toast.success("Ticket created")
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
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{ticket ? "Edit ticket" : "New ticket"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Passenger name" required className="sm:col-span-2">
              <Input required value={form.passengerName} onChange={set("passengerName")} />
            </FormField>
            <FormField label="Passport">
              <Input value={form.passport} onChange={set("passport")} />
            </FormField>
            <FormField label="Phone">
              <Input value={form.phone} onChange={set("phone")} />
            </FormField>
            <FormField label="Issue date" required>
              <Input type="date" required value={form.issueDate} onChange={set("issueDate")} />
            </FormField>
            <FormField label="Flight date" required>
              <Input type="date" required value={form.flightDate} onChange={set("flightDate")} />
            </FormField>
            <FormField label="Route / sector" required>
              <Input required placeholder="DAC-SHJ-DMM" value={form.route} onChange={set("route")} />
            </FormField>
            <FormField label="Airline" required>
              <Input required placeholder="G9, EK, QR" value={form.airline} onChange={set("airline")} />
            </FormField>
            <FormField label="PNR" required>
              <Input required value={form.pnr} onChange={set("pnr")} />
            </FormField>
            <FormField label="Reference name" required>
              <Input required placeholder="Jahangir Vai / Direct" value={form.reference} onChange={set("reference")} />
            </FormField>
            <FormField label="Fare (BDT)" required>
              <Input type="number" min="0" required value={form.fare} onChange={set("fare")} />
            </FormField>
            <FormField label="Tax (BDT)">
              <Input type="number" min="0" value={form.tax} onChange={set("tax")} />
            </FormField>
            <FormField label="Commission (BDT)">
              <Input type="number" min="0" value={form.commission} onChange={set("commission")} />
            </FormField>
            <FormField label="Passengers (count)">
              <Input type="number" min="1" value={form.count} onChange={set("count")} />
            </FormField>
            <FormField label="Status">
              <SimpleSelect value={form.status} onValueChange={setVal("status")} options={TICKET_STATUS} />
            </FormField>
            <FormField label="Payment status">
              <SimpleSelect value={form.paymentStatus} onValueChange={setVal("paymentStatus")} options={PAYMENT_STATUS} />
            </FormField>
            <FormField label="Customer (posts an invoice to the ledger)" className="sm:col-span-2">
              <SimpleSelect
                value={form.customerId}
                onValueChange={setVal("customerId")}
                options={[
                  { value: "none", label: "No customer" },
                  ...customers.map((c) => ({ value: c._id, label: `${c.name} (${c.accountCode})` })),
                ]}
              />
            </FormField>
            <FormField label="Notes" className="sm:col-span-2">
              <Textarea value={form.notes} onChange={set("notes")} />
            </FormField>
          </div>

          <div className="rounded-md bg-muted p-3 text-sm font-semibold">Total amount: {formatCurrency(total)}</div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />}
              {ticket ? "Update ticket" : "Save ticket"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
