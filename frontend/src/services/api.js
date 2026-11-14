import axios from "axios"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
  timeout: 20000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Success: return the response body ({ success, message, data, pagination }).
// Failure: reject with the backend error body so UI code can show err.message.
api.interceptors.response.use(
  (res) => res.data,
  (error) => {
    const status = error.response?.status
    const isLogin = error.config?.url?.includes("/auth/login")
    if (status === 401 && !isLogin) {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      if (!window.location.pathname.startsWith("/login")) window.location.assign("/login")
    }
    return Promise.reject(error.response?.data || { message: error.message || "Network error" })
  }
)

export default api
