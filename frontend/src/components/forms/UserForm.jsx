import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { FormField } from "@/components/common/FormField"
import { SimpleSelect } from "@/components/common/SimpleSelect"
import { authService } from "@/services"
import { PERMISSIONS, ROLES } from "@/config/constants"
import { getErrorMessage } from "@/utils/error"
import { titleCase } from "@/utils/format"

const empty = { name: "", email: "", password: "", role: "staff", permissions: [], isActive: "true" }

export function UserForm({ open, onOpenChange, user, onSaved }) {
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setForm(
      user
        ? {
            name: user.name,
            email: user.email,
            password: "",
            role: user.role,
            permissions: user.permissions || [],
            isActive: String(user.isActive),
          }
        : empty
    )
  }, [open, user])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const togglePerm = (perm, checked) =>
    setForm((f) => ({
      ...f,
      permissions: checked ? [...new Set([...f.permissions, perm])] : f.permissions.filter((p) => p !== perm),
    }))

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const extra = { role: form.role, permissions: form.permissions, isActive: form.isActive === "true" }
      if (user) {
        await authService.updateUser(user._id, { name: form.name, ...extra })
        toast.success("User updated")
      } else {
        const res = await authService.register({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
        })
        await authService.updateUser(res.data.user._id, extra)
        toast.success("User created")
      }
      onOpenChange(false)
      onSaved?.()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{user ? "Edit user" : "New user"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Full name" required className="sm:col-span-2">
              <Input required value={form.name} onChange={set("name")} />
            </FormField>
            <FormField label="Email" required>
              <Input type="email" required disabled={!!user} value={form.email} onChange={set("email")} />
            </FormField>
            {!user && (
              <FormField label="Password" required>
                <Input type="password" required minLength={6} value={form.password} onChange={set("password")} />
              </FormField>
            )}
            <FormField label="Role">
              <SimpleSelect value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v }))} options={ROLES} />
            </FormField>
            <FormField label="Status">
              <SimpleSelect
                value={form.isActive}
                onValueChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
                options={[
                  { value: "true", label: "Active" },
                  { value: "false", label: "Inactive" },
                ]}
              />
            </FormField>
            <div className="space-y-2 sm:col-span-2">
              <Label>Permissions (admins always have full access)</Label>
              <div className="grid grid-cols-2 gap-2">
                {PERMISSIONS.map((p) => (
                  <label key={p} className="flex items-center gap-2 text-sm">
                    <Checkbox checked={form.permissions.includes(p)} onCheckedChange={(c) => togglePerm(p, !!c)} />
                    {titleCase(p)}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />}
              {user ? "Update user" : "Create user"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
