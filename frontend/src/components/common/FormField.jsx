import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

export function FormField({ label, required, className, children }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label>
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      {children}
    </div>
  )
}
