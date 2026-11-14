import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export function FilterBar({ search, onSearch, from, to, onFrom, onTo, onReset, showDates = true, children }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <div className="relative min-w-[220px] flex-1">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search..."
          value={search || ""}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
      {children}
      {showDates && (
        <>
          <Input type="date" className="w-[150px]" value={from || ""} onChange={(e) => onFrom(e.target.value)} aria-label="From date" />
          <Input type="date" className="w-[150px]" value={to || ""} onChange={(e) => onTo(e.target.value)} aria-label="To date" />
        </>
      )}
      <Button variant="ghost" onClick={onReset}>
        <X /> Reset
      </Button>
    </div>
  )
}
