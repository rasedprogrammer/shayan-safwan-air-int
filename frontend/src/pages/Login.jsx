import { useState } from "react"
import { Navigate, useLocation } from "react-router-dom"
import { Loader2, Plane } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FormField } from "@/components/common/FormField"
import { useAuth } from "@/context/AuthContext"
import { getErrorMessage } from "@/utils/error"

const DEMO = [
  { label: "Admin", email: "admin@shayansafwanairint.com", password: "Admin@123" },
  { label: "Sales", email: "sales@shayansafwanairint.com", password: "Sales@123" },
  { label: "Accountant", email: "accounts@shayansafwanairint.com", password: "Accounts@123" },
]

export default function Login() {
  const { user, login } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to={location.state?.from?.pathname || "/dashboard"} replace />

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const u = await login(email, password)
      toast.success(`Welcome back, ${u.name}`)
    } catch (err) {
      toast.error(getErrorMessage(err, "Login failed"))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-900 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Plane className="h-7 w-7" />
          </div>
          <CardTitle className="text-2xl">Shayan Safwan Air International</CardTitle>
          <CardDescription>Sign in to the back office</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <FormField label="Email">
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@shayansafwanairint.com" />
            </FormField>
            <FormField label="Password">
              <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </FormField>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="animate-spin" />}
              Sign in
            </Button>
          </form>

          <div className="mt-6 rounded-md bg-muted p-3">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">Demo accounts (after running the backend seed)</p>
            <div className="flex flex-wrap gap-2">
              {DEMO.map((d) => (
                <Button
                  key={d.label}
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEmail(d.email)
                    setPassword(d.password)
                  }}
                >
                  {d.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
