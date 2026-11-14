import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { getErrorMessage } from "@/utils/error"
import { useDebounce } from "./useDebounce"

// Generic paginated list hook: keeps filters in state, debounces search,
// calls `fetcher(params)` and exposes rows + pagination + helpers.
export function useListQuery(fetcher, initial = {}) {
  const [params, setParams] = useState({ page: 1, limit: 20, ...initial })
  const [rows, setRows] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)

  const debouncedSearch = useDebounce(params.search, 400)
  const query = { ...params, search: debouncedSearch }
  const key = JSON.stringify(query)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(async () => {
    setLoading(true)
    try {
      const clean = Object.fromEntries(
        Object.entries(query).filter(([, v]) => v !== "" && v !== undefined && v !== null && v !== "all")
      )
      const res = await fetcher(clean)
      setRows(res.data || [])
      setPagination(res.pagination || null)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [key])

  useEffect(() => {
    load()
  }, [load])

  const setParam = (name, value) =>
    setParams((p) => ({ ...p, [name]: value, page: name === "page" ? value : 1 }))

  const reset = () => setParams({ page: 1, limit: params.limit, ...initial })

  return {
    rows,
    pagination,
    loading,
    params,
    setParam,
    setPage: (p) => setParam("page", p),
    reset,
    refetch: load,
  }
}
