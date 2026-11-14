export const formatCurrency = (n) => "৳" + Number(n || 0).toLocaleString("en-US")

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB") : "—")

export const toInputDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "")

export const today = () => new Date().toISOString().slice(0, 10)

export const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()

export const titleCase = (s = "") =>
  String(s)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())

export const sum = (arr = [], fn) => arr.reduce((t, x) => t + Number(fn ? fn(x) : x) || t, 0)
