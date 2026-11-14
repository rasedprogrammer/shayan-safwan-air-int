import api from "./api"

export const voucherService = {
  list: (params) => api.get("/vouchers", { params }),
  create: (data) => api.post("/vouchers", data),
  update: (id, data) => api.put(`/vouchers/${id}`, data),
  remove: (id) => api.delete(`/vouchers/${id}`),
  stats: () => api.get("/vouchers/stats"),
}
