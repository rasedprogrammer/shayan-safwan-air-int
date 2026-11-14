export function getErrorMessage(err, fallback = "Something went wrong") {
  if (!err) return fallback
  if (typeof err === "string") return err
  if (Array.isArray(err.errors) && err.errors.length) return err.errors.join(", ")
  return err.message || fallback
}
