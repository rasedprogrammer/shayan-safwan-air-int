import api from "./api"

export const ledgerService = {
  list: (params) => api.get("/ledgers", { params }),
  create: (data) => api.post("/ledgers", data),
  byCustomer: (customerId, params) => api.get(`/ledgers/customer/${customerId}`, { params }),
  remove: (id) => api.delete(`/ledgers/${id}`),
}
