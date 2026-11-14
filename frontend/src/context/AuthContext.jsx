import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { authService } from "@/services"
import {AuthProvider as OldAuthProvider} from "./AuthContext.jsx"

const AuthContext = createContext(null)

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user"))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const [loading, setLoading] = useState(!!localStorage.getItem("token"))

  const logout = useCallback(() => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setUser(null)
  }, [])

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      setLoading(false)
      return
    }
    authService
      .me()
      .then((res) => {
        setUser(res.data)
        localStorage.setItem("user", JSON.stringify(res.data))
      })
      .catch(() => logout())
      .finally(() => setLoading(false))
  }, [logout])

  const login = useCallback(async (email, password) => {
    const res = await authService.login({ email, password })
    const { user: u, token } = res.data
    localStorage.setItem("token", token)
    localStorage.setItem("user", JSON.stringify(u))
    setUser(u)
    return u
  }, [])

  const value = useMemo(
    () => ({
      user,
      token: localStorage.getItem("token"),
      loading,
      login,
      logout,
      hasRole: (...roles) => !!user && roles.includes(user.role),
      hasPermission: (perm) => !!user && (user.role === "admin" || (user.permissions || []).includes(perm)),
    }),
    [user, loading, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider")
  return ctx
}
