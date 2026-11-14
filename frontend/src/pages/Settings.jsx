import { useState } from "react"
import { Database, Loader2, Moon, Sun } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { PageHeader } from "@/components/common/PageHeader"
import { FormField } from "@/components/common/FormField"
import { StatusBadge } from "@/components/common/StatusBadge"
import { useAuth } from "@/context/AuthContext"
import { useTheme } from "@/context/ThemeContext"
import { authService, customerService, ledgerService, ticketService, voucherService } from "@/services"
import { COMPANY } from "@/config/constants"
import { downloadJSON } from "@/utils/export"
import { getErrorMessage } from "@/utils/error"
import { initials, today } from "@/utils/format"

export default function Settings() {
  const { user, hasRole } = useAuth()
  const { theme, toggle } = useTheme()
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" })
  const [saving, setSaving] = useState(false)
  const [backingUp, setBackingUp] = useState(false)

  const changePassword = async (e) => {
    e.preventDefault()
    if (pw.newPassword !== pw.confirm) return toast.error("New passwords do not match")
    setSaving(true)
    try {
      await authService.updatePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword })
      toast.success("Password updated")
      setPw({ currentPassword: "", newPassword: "", confirm: "" })
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const backup = async () => {
    setBackingUp(true)
    try {
      const results = await Promise.allSettled([
        ticketService.list({ limit: 10000 }),
        customerService.list({ limit: 10000 }),
        ledgerService.list({ limit: 10000 }),
        voucherService.list({ limit: 10000 }),
      ])
      const pick = (r) => (r.status === "fulfilled" ? r.value.data || [] : [])
      downloadJSON(`shayansafwanairint-backup-${today()}.json`, {
        exportedAt: new Date().toISOString(),
        tickets: pick(results[0]),
        customers: pick(results[1]),
        ledgers: pick(results[2]),
        vouchers: pick(results[3]),
      })
      toast.success("Backup downloaded (modules you cannot access are exported empty)")
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBackingUp(false)
    }
  }

  return (
    <div>
      <PageHeader title="Settings" description="Your profile, security and preferences" />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-14 w-14">
                <AvatarFallback className="text-base">{initials(user?.name)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{user?.name}</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
                <div className="mt-1">
                  <StatusBadge value={user?.role} />
                </div>
              </div>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Appearance</p>
                <p className="text-xs text-muted-foreground">Switch between light and dark mode</p>
              </div>
              <Button variant="outline" onClick={toggle}>
                {theme === "dark" ? <Sun /> : <Moon />}
                {theme === "dark" ? "Light" : "Dark"}
              </Button>
            </div>
            <Separator />
            <div className="text-sm">
              <p className="font-medium">{COMPANY.name}</p>
              <p className="text-muted-foreground">{COMPANY.address}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Change password</CardTitle>
            <CardDescription>Use at least 6 characters.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={changePassword} className="space-y-4">
              <FormField label="Current password" required>
                <Input type="password" required value={pw.currentPassword} onChange={(e) => setPw((p) => ({ ...p, currentPassword: e.target.value }))} />
              </FormField>
              <FormField label="New password" required>
                <Input type="password" required minLength={6} value={pw.newPassword} onChange={(e) => setPw((p) => ({ ...p, newPassword: e.target.value }))} />
              </FormField>
              <FormField label="Confirm new password" required>
                <Input type="password" required minLength={6} value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} />
              </FormField>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="animate-spin" />}
                Update password
              </Button>
            </form>
          </CardContent>
        </Card>

        {hasRole("admin") && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Data backup</CardTitle>
              <CardDescription>
                Downloads tickets, customers, ledger entries and vouchers as one JSON file. This is a data export, not a
                database restore tool; use mongodump on the server for full backups.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" onClick={backup} disabled={backingUp}>
                {backingUp ? <Loader2 className="animate-spin" /> : <Database />}
                Download JSON backup
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
