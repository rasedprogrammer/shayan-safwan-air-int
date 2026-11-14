import { Badge } from "@/components/ui/badge"
import { titleCase } from "@/utils/format"

const MAP = {
  issued: "success",
  cancelled: "danger",
  refunded: "warning",
  paid: "success",
  unpaid: "danger",
  partial: "warning",
  approved: "success",
  pending: "warning",
  active: "success",
  inactive: "secondary",
  cash_receipt: "success",
  bank_receipt: "info",
  cash_payment: "danger",
  bank_payment: "warning",
  agent: "purple",
  corporate: "info",
  individual: "secondary",
  admin: "danger",
  sales_manager: "info",
  accountant: "success",
  staff: "secondary",
  debit: "danger",
  credit: "success",
}

export function StatusBadge({ value }) {
  if (!value) return null
  return <Badge variant={MAP[value] || "secondary"}>{titleCase(value)}</Badge>
}
