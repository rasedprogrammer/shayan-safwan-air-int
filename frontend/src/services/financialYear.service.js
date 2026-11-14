import api from "./api"

export const financialYearService = {
  list: () => api.get("/financial-years"),
  active: () => api.get("/financial-years/active"),
  create: (data) => api.post("/financial-years", data),
  activate: (id) => api.put(`/financial-years/${id}/activate`),
  close: (id) => api.put(`/financial-years/${id}/close`),
}
