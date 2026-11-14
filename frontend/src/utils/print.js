import { COMPANY } from "@/config/constants"
import { esc, printHtml, tableHtml } from "@/utils/export"
import { formatCurrency, formatDate, titleCase } from "@/utils/format"

export function printTicket(t) {
  const rows = [
    ["Ticket #", t.ticketNumber],
    ["Passenger", t.passenger?.name],
    ["Passport", t.passenger?.passport || "—"],
    ["Route", t.route],
    ["Airline", t.airline],
    ["PNR", t.pnr],
    ["Issue date", formatDate(t.issueDate)],
    ["Flight date", formatDate(t.flightDate)],
    ["Reference", t.reference],
    ["Fare", formatCurrency(t.fare)],
    ["Tax", formatCurrency(t.tax)],
    ["Commission", formatCurrency(t.commission)],
  ]
  printHtml(
    "Ticket Invoice",
    tableHtml(["Field", "Details"], rows) + `<div class="total">TOTAL: ${esc(formatCurrency(t.totalAmount))}</div>`,
    COMPANY
  )
}

export function printVoucher(v) {
  const rows = [
    ["Voucher no.", v.voucherNo],
    ["Date", formatDate(v.date)],
    ["From", v.accountFrom],
    ["To", v.accountTo],
    ["Mode", titleCase(v.paymentMode)],
    ["Remarks", v.remarks || "—"],
  ]
  printHtml(
    titleCase(v.voucherType),
    tableHtml(["Field", "Details"], rows) + `<div class="total">AMOUNT: ${esc(formatCurrency(v.amount))}</div>`,
    COMPANY
  )
}

export function printStatement(customer, ledgers) {
  const rows = ledgers.map((l) => [
    formatDate(l.date),
    l.docNo,
    l.description || "",
    l.transactionType === "debit" ? formatCurrency(l.amount) : "—",
    l.transactionType === "credit" ? formatCurrency(l.amount) : "—",
    formatCurrency(l.balance),
  ])
  printHtml(
    `Ledger Statement - ${customer?.name || ""} (${customer?.accountCode || ""})`,
    tableHtml(["Date", "Doc no.", "Description", "Debit", "Credit", "Balance"], rows) +
      `<div class="total">Current balance: ${esc(formatCurrency(customer?.currentBalance))}</div>`,
    COMPANY
  )
}
