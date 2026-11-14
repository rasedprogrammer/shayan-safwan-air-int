import api from "./api"

export const reportService = {
  dailySales: (params) => api.get("/reports/daily-sales", { params }),
  ledgerSummary: (params) => api.get("/reports/ledger-summary", { params }),
  incomeStatement: (params) => api.get("/reports/income-statement", { params }),
  customerOutstanding: () => api.get("/reports/customer-outstanding"),
  trialBalance: () => api.get("/reports/trial-balance"),
}
