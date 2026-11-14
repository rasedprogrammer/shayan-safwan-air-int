import { useState } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageHeader } from "@/components/common/PageHeader"
import { DataTable } from "@/components/common/DataTable"
import { StatusBadge } from "@/components/common/StatusBadge"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { UserForm } from "@/components/forms/UserForm"
import { useAuth } from "@/context/AuthContext"
import { useFetch } from "@/hooks/useFetch"
import { authService } from "@/services"
import { formatDate } from "@/utils/format"
import { getErrorMessage } from "@/utils/error"

export default function Users() {
  const { user: me } = useAuth()
  const { data, loading, refetch } = useFetch(() => authService.users(), [])
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  const confirmDelete = async () => {
    setBusy(true)
    try {
      await authService.deleteUser(deleting._id)
      toast.success("User deleted")
      setDeleting(null)
      refetch()
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const columns = [
    {
      header: "User",
      cell: (u) => (
        <div>
          <p className="font-medium">{u.name}</p>
          <p className="text-xs text-muted-foreground">{u.email}</p>
        </div>
      ),
    },
    { header: "Role", cell: (u) => <StatusBadge value={u.role} /> },
    {
      header: "Permissions",
      cell: (u) =>
        u.role === "admin" ? (
          <Badge variant="outline">All</Badge>
        ) : (
          <div className="flex flex-wrap gap-1">
            {(u.permissions || []).map((p) => (
              <Badge key={p} variant="outline">
                {p}
              </Badge>
            ))}
          </div>
        ),
    },
    { header: "Status", cell: (u) => <StatusBadge value={u.isActive ? "active" : "inactive"} /> },
    { header: "Last login", cell: (u) => (u.lastLogin ? formatDate(u.lastLogin) : "Never") },
    {
      header: "Actions",
      align: "right",
      cell: (u) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            title="Edit"
            onClick={() => {
              setEditing(u)
              setFormOpen(true)
            }}
          >
            <Pencil />
          </Button>
          <Button variant="ghost" size="icon" title="Delete" disabled={u._id === me?._id} onClick={() => setDeleting(u)}>
            <Trash2 className="text-destructive" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="User management"
        description="Create users, assign roles and permissions"
        actions={
          <Button
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <Plus /> New user
          </Button>
        }
      />
      <Card>
        <CardContent className="p-4">
          <DataTable columns={columns} rows={Array.isArray(data) ? data : []} loading={loading} emptyText="No users found." />
        </CardContent>
      </Card>

      <UserForm open={formOpen} onOpenChange={setFormOpen} user={editing} onSaved={refetch} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this user?"
        description={`${deleting?.name || ""} will lose access immediately.`}
        confirmText="Delete"
        loading={busy}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
