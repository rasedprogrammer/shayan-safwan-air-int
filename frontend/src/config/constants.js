export const TICKET_STATUS = [
  { value: "issued", label: "Issued" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
]

export const PAYMENT_STATUS = [
  { value: "unpaid", label: "Unpaid" },
  { value: "partial", label: "Partial" },
  { value: "paid", label: "Paid" },
]

export const VOUCHER_TYPES = [
  { value: "cash_receipt", label: "Cash Receipt" },
  { value: "cash_payment", label: "Cash Payment" },
  { value: "bank_receipt", label: "Bank Receipt" },
  { value: "bank_payment", label: "Bank Payment" },
]

export const PAYMENT_MODES = [
  { value: "cash", label: "Cash" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "cheque", label: "Cheque" },
  { value: "mobile_banking", label: "Mobile Banking" },
]

export const CUSTOMER_TYPES = [
  { value: "individual", label: "Individual" },
  { value: "corporate", label: "Corporate" },
  { value: "agent", label: "Agent" },
]

export const TRANSACTION_TYPES = [
  { value: "debit", label: "Debit (receivable)" },
  { value: "credit", label: "Credit (payment)" },
]

export const ROLES = [
  { value: "admin", label: "Admin" },
  { value: "sales_manager", label: "Sales Manager" },
  { value: "accountant", label: "Accountant" },
  { value: "staff", label: "Staff" },
]

export const PERMISSIONS = ["tickets", "customers", "ledgers", "vouchers", "reports", "settings"]

export const CHART_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"]

export const COMPANY = {
  name: "Shayan Safwan Air International",
  address: "Estern Arzoo Complex (4th Floor), 61 Bijoy Nagar, Dhaka",
}
